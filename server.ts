import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import multer from 'multer';
import mammoth from 'mammoth';
import { extractText, getDocumentProxy } from 'unpdf';
import {
  FireworksApiError,
  FireworksConfigError,
  analyzeDocumentsAndTimeline,
  analyzeDocumentsOnly,
  analyzeEventsOnly,
  analyzeMissingChapter,
  analyzeRelationships,
  analyzeStory,
  combineUsage,
  getFireworksPublicStatus,
  testFireworksConnection,
} from './server/fireworks.ts';
import { AnalysisRequestSchema } from './server/schemas.ts';

// Load local .env files if present without overriding already-set runtime secrets
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_EXTENSIONS = new Set(['.txt', '.md', '.csv', '.json', '.pdf', '.docx']);
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_FILES = 10;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_BYTES,
    files: MAX_FILES,
  },
});

function sanitizeFilename(raw: string): string {
  const base = path.basename(raw || 'document.txt').replace(/[\x00-\x1f\x7f<>:"/\\|?*]+/g, '_');
  return base.slice(0, 180) || 'document.txt';
}

function getFileExtension(name: string): string {
  const idx = name.lastIndexOf('.');
  return idx >= 0 ? name.slice(idx).toLowerCase() : '';
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

async function extractFileContent(
  buffer: Buffer,
  safeName: string,
  ext: string
): Promise<string> {
  if (ext === '.pdf') {
    const uint8 = new Uint8Array(buffer);
    const pdf = await getDocumentProxy(uint8);
    const { text } = await extractText(pdf, { mergePages: true });
    return (Array.isArray(text) ? text.join('\n\n') : text || '').trim();
  }
  if (ext === '.docx') {
    const result = await mammoth.extractRawText({ buffer });
    return (result.value || '').trim();
  }
  return buffer.toString('utf8').replace(/\u0000/g, '').trim();
}

function sendError(res: express.Response, error: unknown) {
  if (error instanceof FireworksConfigError) {
    return res.status(error.statusCode).json({
      error: error.message,
      code: 'CONFIG_MISSING',
    });
  }
  if (error instanceof FireworksApiError) {
    return res.status(error.statusCode).json({
      error: error.message,
      code: 'NEXUS_API_ERROR',
      upstreamStatus: error.upstreamStatus,
    });
  }
  const message =
    error instanceof Error ? error.message : 'An unexpected server error occurred.';
  return res.status(500).json({ error: message, code: 'INTERNAL_ERROR' });
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '4mb' }));

  // Basic security headers for API responses (avoid X-Frame-Options so AI Studio iframe works)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // 1. Server configuration status (never leaks secrets)
  app.get('/api/config/status', (_req, res) => {
    res.json(getFireworksPublicStatus());
  });

  // 1b. Safe minimal Fireworks Nexus connectivity test (never exposes secrets)
  app.post('/api/config/test', async (_req, res) => {
    try {
      const result = await testFireworksConnection();
      res.status(result.ok ? 200 : result.httpStatus).json(result);
    } catch (error) {
      if (error instanceof FireworksConfigError) {
        return res.status(error.statusCode).json({
          ok: false,
          httpStatus: error.statusCode,
          error: error.message,
        });
      }
      sendError(res, error);
    }
  });

  // 2. Document extraction endpoint (TXT, MD, CSV, JSON, PDF, DOCX)
  app.post('/api/documents/extract', (req, res) => {
    upload.array('files', MAX_FILES)(req, res, async (multerErr) => {
      if (multerErr) {
        const message =
          multerErr instanceof multer.MulterError && multerErr.code === 'LIMIT_FILE_SIZE'
            ? 'Each uploaded file must be 10 MB or smaller.'
            : multerErr.message || 'File upload failed.';
        return res.status(400).json({ error: message });
      }

      const files = (req.files as Express.Multer.File[] | undefined) || [];
      if (files.length === 0) {
        return res.status(400).json({ error: 'Please select at least one TXT, PDF, or DOCX file.' });
      }

      const results = await Promise.all(
        files.map(async (file) => {
          const safeName = sanitizeFilename(file.originalname);
          const ext = getFileExtension(safeName);
          if (!ALLOWED_EXTENSIONS.has(ext)) {
            return {
              name: safeName,
              format: 'txt' as const,
              sizeBytes: file.size,
              ok: false,
              error: `Unsupported file type "${ext || 'unknown'}". Upload TXT, PDF, or DOCX files.`,
            };
          }
          try {
            const content = await extractFileContent(file.buffer, safeName, ext);
            if (!content) {
              return {
                name: safeName,
                format: ext.slice(1) as 'txt' | 'pdf' | 'docx' | 'md' | 'csv' | 'json',
                sizeBytes: file.size,
                ok: false,
                error:
                  ext === '.pdf'
                    ? 'No selectable text was found in this PDF. Scanned image-only PDFs are not supported without OCR.'
                    : 'The uploaded document appears to be empty.',
              };
            }
            const MAX_STORED = 200_000;
            const truncated = content.length > MAX_STORED;
            const finalText = truncated ? content.slice(0, MAX_STORED) : content;
            return {
              name: safeName,
              format: ext.slice(1) as 'txt' | 'pdf' | 'docx' | 'md' | 'csv' | 'json',
              sizeBytes: file.size,
              wordCount: countWords(finalText),
              charCount: finalText.length,
              content: finalText,
              truncated,
              ok: true,
            };
          } catch (err) {
            return {
              name: safeName,
              format: ext.slice(1) as 'txt' | 'pdf' | 'docx' | 'md' | 'csv' | 'json',
              sizeBytes: file.size,
              ok: false,
              error:
                err instanceof Error
                  ? `Could not extract text from ${safeName}: ${err.message}`
                  : `Could not extract text from ${safeName}.`,
            };
          }
        })
      );

      res.json({ files: results });
    });
  });

  // 3. Individual Fireworks Nexus endpoints
  app.post('/api/analyze/documents', async (req, res) => {
    const parsed = AnalysisRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid request payload.', details: parsed.error.issues });
    }
    try {
      const result = await analyzeDocumentsOnly(parsed.data.projectTitle, parsed.data.documents);
      res.json({
        documentInsights: result.data.documentInsights,
        usage: combineUsage([result.usage]),
        truncationNotice: result.truncationNotice,
      });
    } catch (error) {
      sendError(res, error);
    }
  });

  app.post('/api/analyze/events', async (req, res) => {
    const parsed = AnalysisRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid request payload.', details: parsed.error.issues });
    }
    try {
      const result = await analyzeEventsOnly(parsed.data.projectTitle, parsed.data.documents);
      res.json({
        events: result.data.events,
        usage: combineUsage([result.usage]),
        truncationNotice: result.truncationNotice,
      });
    } catch (error) {
      sendError(res, error);
    }
  });

  app.post('/api/analyze/timeline', async (req, res) => {
    const parsed = AnalysisRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid request payload.', details: parsed.error.issues });
    }
    try {
      const result = await analyzeDocumentsAndTimeline(
        parsed.data.projectTitle,
        parsed.data.documents
      );
      res.json({
        documentInsights: result.data.documentInsights,
        timeline: result.data.timeline,
        usage: combineUsage([result.usage]),
        truncationNotice: result.truncationNotice,
      });
    } catch (error) {
      sendError(res, error);
    }
  });

  app.post('/api/analyze/relationships', async (req, res) => {
    const parsed = AnalysisRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid request payload.', details: parsed.error.issues });
    }
    try {
      const result = await analyzeRelationships(parsed.data.projectTitle, parsed.data.documents);
      res.json({
        graphNodes: result.data.graphNodes,
        graphEdges: result.data.graphEdges,
        usage: combineUsage([result.usage]),
        truncationNotice: result.truncationNotice,
      });
    } catch (error) {
      sendError(res, error);
    }
  });

  app.post('/api/analyze/missing-chapter', async (req, res) => {
    const parsed = AnalysisRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid request payload.', details: parsed.error.issues });
    }
    try {
      const result = await analyzeMissingChapter(parsed.data.projectTitle, parsed.data.documents);
      res.json({
        missingChapter: result.data.missingChapter,
        usage: combineUsage([result.usage]),
        truncationNotice: result.truncationNotice,
      });
    } catch (error) {
      sendError(res, error);
    }
  });

  app.post('/api/analyze/story', async (req, res) => {
    const parsed = AnalysisRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid request payload.', details: parsed.error.issues });
    }
    try {
      const result = await analyzeStory(parsed.data.projectTitle, parsed.data.documents);
      res.json({
        story: result.data.story,
        usage: combineUsage([result.usage]),
        truncationNotice: result.truncationNotice,
      });
    } catch (error) {
      sendError(res, error);
    }
  });

  // 4. Full End-to-End Reconstruction Pipeline via Fireworks Nexus
  app.post('/api/analyze/full', async (req, res) => {
    const parsed = AnalysisRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Please upload at least one readable document before running analysis.',
        details: parsed.error.issues,
      });
    }
    try {
      const { projectTitle, documents } = parsed.data;
      // Stage 1: Document insights + strictly grounded timeline
      const stage1 = await analyzeDocumentsAndTimeline(projectTitle, documents);

      // Stages 2 & 3 in parallel, conditioned on Stage 1's grounded timeline
      const [relationships, missing, story] = await Promise.all([
        analyzeRelationships(projectTitle, documents, stage1.data.timeline),
        analyzeMissingChapter(projectTitle, documents, stage1.data.timeline),
        analyzeStory(projectTitle, documents, stage1.data.timeline),
      ]);

      res.json({
        source: 'fireworks_nexus',
        projectTitle,
        documentInsights: stage1.data.documentInsights,
        timeline: stage1.data.timeline,
        graphNodes: relationships.data.graphNodes,
        graphEdges: relationships.data.graphEdges,
        missingChapter: missing.data.missingChapter,
        story: story.data.story,
        usage: combineUsage([stage1.usage, relationships.usage, missing.usage, story.usage]),
        truncationNotice: stage1.truncationNotice,
      });
    } catch (error) {
      sendError(res, error);
    }
  });

  // Unknown API routes return clean JSON 404
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Vite dev middleware in development, static dist serving in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ECHOES server running on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start ECHOES server:', err);
  process.exit(1);
});
