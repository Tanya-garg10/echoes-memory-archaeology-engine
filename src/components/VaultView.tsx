import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  FileCode2,
  FileSpreadsheet,
  FileText,
  FileType,
  FolderOpen,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { DocumentInsight, FileFormat, VaultDocument } from '../types';

interface VaultViewProps {
  documents: VaultDocument[];
  insights: DocumentInsight[];
  isAnalyzing: boolean;
  selectedDocId: string | null;
  onSelectDoc: (id: string | null) => void;
  onAddDocuments: (docs: VaultDocument[]) => void;
  onRemoveDocument: (id: string) => void;
  onLoadDemo?: () => void;
  onRunAnalysis: () => void;
  compactHeader?: boolean;
  investigationLabel?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function FormatIcon({ format }: { format: FileFormat }) {
  if (format === 'pdf') return <FileType className="h-4 w-4 text-rose-300" />;
  if (format === 'docx') return <FileText className="h-4 w-4 text-cyan-300" />;
  if (format === 'csv') return <FileSpreadsheet className="h-4 w-4 text-emerald-300" />;
  if (format === 'json') return <FileCode2 className="h-4 w-4 text-amber-300" />;
  return <FileText className="h-4 w-4 text-violet-300" />;
}

export function VaultView({
  documents,
  insights,
  isAnalyzing,
  selectedDocId,
  onSelectDoc,
  onAddDocuments,
  onRemoveDocument,
  onLoadDemo,
  onRunAnalysis,
  compactHeader = false,
  investigationLabel,
}: VaultViewProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState<'all' | 'pdf' | 'docx' | 'txt'>('all');
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pasteName, setPasteName] = useState('');
  const [pasteContent, setPasteContent] = useState('');
  const [readerTab, setReaderTab] = useState<'text' | 'insights'>('text');

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((d) => {
      if (formatFilter === 'pdf' && d.format !== 'pdf') return false;
      if (formatFilter === 'docx' && d.format !== 'docx') return false;
      if (formatFilter === 'txt' && !['txt', 'md', 'csv', 'json'].includes(d.format)) return false;
      if (!q) return true;
      return d.name.toLowerCase().includes(q) || d.content.toLowerCase().includes(q);
    });
  }, [documents, query, formatFilter]);

  const activeDoc =
    documents.find((d) => d.id === selectedDocId) || filteredDocs[0] || documents[0] || null;

  const activeInsight = activeDoc
    ? insights.find(
        (ins) => ins.documentId === activeDoc.id || ins.documentName === activeDoc.name
      )
    : undefined;

  async function processFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setUploadErrors([]);
    setIsUploading(true);

    try {
      const formData = new FormData();
      files.forEach((file) => formData.append('files', file));

      const response = await fetch('/api/documents/extract', {
        method: 'POST',
        body: formData,
      });

      const payload = (await response.json()) as {
        error?: string;
        files?: Array<{
          name: string;
          format: FileFormat;
          sizeBytes: number;
          wordCount?: number;
          charCount?: number;
          content?: string;
          truncated?: boolean;
          ok: boolean;
          error?: string;
        }>;
      };

      if (!response.ok) {
        setUploadErrors([payload.error || 'Failed to upload and extract documents.']);
        return;
      }

      const added: VaultDocument[] = [];
      const errors: string[] = [];

      for (const item of payload.files || []) {
        if (item.ok && item.content) {
          added.push({
            id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: item.name,
            format: item.format,
            sizeBytes: item.sizeBytes,
            wordCount: item.wordCount || 0,
            charCount: item.charCount || item.content.length,
            content: item.content,
            uploadedAt: new Date().toISOString(),
            status: 'ready',
            truncated: item.truncated,
          });
        } else {
          errors.push(item.error || `Could not process ${item.name}.`);
        }
      }

      if (added.length > 0) {
        onAddDocuments(added);
        onSelectDoc(added[0].id);
        setReaderTab('text');
      }
      if (errors.length > 0) {
        setUploadErrors(errors);
      }
    } catch (err) {
      setUploadErrors([
        err instanceof Error ? err.message : 'Network error while uploading documents.',
      ]);
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  function handleSavePastedNote(e: React.FormEvent) {
    e.preventDefault();
    const text = pasteContent.trim();
    if (!text) return;
    const rawName = pasteName.trim() || `fragment_${documents.length + 1}.txt`;
    const finalName = rawName.includes('.') ? rawName : `${rawName}.txt`;
    const words = text.split(/\s+/).length;
    const doc: VaultDocument = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: finalName,
      format: 'txt',
      sizeBytes: new Blob([text]).size,
      wordCount: words,
      charCount: text.length,
      content: text,
      uploadedAt: new Date().toISOString(),
      status: 'ready',
    };
    onAddDocuments([doc]);
    onSelectDoc(doc.id);
    setPasteName('');
    setPasteContent('');
    setShowPasteModal(false);
  }

  return (
    <div className="echoes-page-enter space-y-6 pb-12">
      {/* Header row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          {compactHeader ? (
            <h2 className="font-display text-xl font-semibold text-white">Evidence & Documents</h2>
          ) : (
            <h1 className="font-display text-2xl font-semibold text-white sm:text-3xl">
              Memory Vault
            </h1>
          )}
          <p className="mt-1 text-sm text-[#9c9cb4]">
            {investigationLabel
              ? `Managing fragments inside ${investigationLabel}.`
              : 'Upload PDF, TXT, or DOCX files to extract readable text and inspect source evidence.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowPasteModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#e4e4f2] transition-colors hover:bg-white/[0.08] whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Paste Note
          </button>
          {onLoadDemo && (
            <button
              type="button"
              onClick={onLoadDemo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-[#e4e4f2] transition-colors hover:bg-white/[0.08] whitespace-nowrap shrink-0"
            >
              <FolderOpen className="h-3.5 w-3.5 text-violet-300" />
              Open Aurora Demo
            </button>
          )}
        </div>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files?.length) {
            void processFiles(e.dataTransfer.files);
          }
        }}
        className={`flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-9 text-center transition-all ${
          isDragging
            ? 'border-violet-400 bg-violet-500/10'
            : 'border-white/15 bg-[#111119]/80 hover:border-violet-400/40'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".txt,.pdf,.docx,.md,.csv,.json"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              void processFiles(e.target.files);
            }
          }}
        />
        {isUploading ? (
          <Loader2 className="h-7 w-7 animate-spin text-violet-400" />
        ) : (
          <Upload className="h-6 w-6 text-cyan-300" />
        )}
        <p className="mt-3 text-sm font-medium text-white">
          {isUploading ? 'Extracting document text…' : 'Drag & drop PDF, TXT, or DOCX files'}
        </p>
        <p className="mt-1 text-xs text-[#8989a2]">
          Max 10 MB per file · Up to 10 files per batch · Also supports MD, CSV, and JSON
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
          className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-violet-500 disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          Browse Files
        </button>
      </div>

      {/* Upload Errors */}
      {uploadErrors.length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <div className="space-y-1">
              <p className="font-medium text-rose-100">Some files could not be processed</p>
              {uploadErrors.map((err, i) => (
                <p key={i} className="text-xs text-rose-200/90">
                  {err}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Split: File Cards + Preview Reader */}
      {documents.length === 0 ? (
        <div className="echoes-glass rounded-2xl px-6 py-14 text-center">
          <FileText className="mx-auto h-7 w-7 text-[#62627b]" />
          <h3 className="mt-3 font-display text-base font-medium text-white">
            No documents in this vault yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#8d8da6]">
            Upload real project notes, PDFs, or DOCX files above—or paste a conversation fragment
            to begin reconstructing its timeline.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Document List */}
          <div className="echoes-glass flex flex-col rounded-2xl lg:col-span-5">
            <div className="space-y-2.5 border-b border-white/[0.07] p-3.5">
              <div className="flex items-center gap-2 rounded-lg bg-[#0b0b12] px-3 py-2 border border-white/[0.07]">
                <Search className="h-3.5 w-3.5 text-[#73738c]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search fragments…"
                  className="w-full bg-transparent text-xs text-white placeholder-[#73738c] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 rounded-lg bg-white/[0.04] p-0.5">
                  {(['all', 'pdf', 'docx', 'txt'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setFormatFilter(fmt)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium uppercase transition-colors ${
                        formatFilter === fmt
                          ? 'bg-violet-600/30 text-violet-100'
                          : 'text-[#8e8ea6] hover:text-white'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-[11px] tabular-nums text-[#7b7b94]">
                  {filteredDocs.length} / {documents.length}
                </span>
              </div>
            </div>

            <div className="divide-y divide-white/[0.06] max-h-[500px] overflow-y-auto">
              {filteredDocs.map((doc) => {
                const selected = activeDoc?.id === doc.id;
                return (
                  <div
                    key={doc.id}
                    className={`flex items-start gap-3 px-4 py-3.5 transition-colors ${
                      selected ? 'bg-violet-500/[0.1]' : 'hover:bg-white/[0.025]'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      <FormatIcon format={doc.format} />
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectDoc(doc.id)}
                      className="min-w-0 flex-1 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400"
                    >
                      <p className="truncate text-[13.5px] font-medium text-white">{doc.name}</p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[11.5px] text-[#84849d] tabular-nums">
                        <span className="uppercase">{doc.format}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatBytes(doc.sizeBytes)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{doc.wordCount.toLocaleString()} words</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            doc.status === 'ready' ? 'text-emerald-300/90' : 'text-rose-300'
                          }
                        >
                          {doc.status === 'ready' ? 'Ready' : 'Error'}
                        </span>
                        {doc.isDemo && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-amber-300/90">Demo</span>
                          </>
                        )}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveDocument(doc.id)}
                      aria-label={`Remove ${doc.name}`}
                      className="rounded-md p-1.5 text-[#75758d] transition-colors hover:bg-rose-500/15 hover:text-rose-300 shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-white/[0.07] p-4">
              <button
                type="button"
                onClick={onRunAnalysis}
                disabled={isAnalyzing}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-violet-500 disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Analyzing via Fireworks Nexus…
                  </>
                ) : (
                  <>
                    Run Fireworks Nexus Analysis
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Document Preview & Extracted Entities */}
          <div className="echoes-glass flex flex-col rounded-2xl lg:col-span-7">
            {activeDoc ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-3.5">
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-sm font-semibold text-white">
                      {activeDoc.name}
                    </h3>
                    <p className="text-[11.5px] text-[#84849d] tabular-nums">
                      {activeDoc.charCount.toLocaleString()} characters
                      {activeDoc.truncated ? ' · Truncated at 200k chars' : ''}
                      {activeDoc.isDemo ? ' · Fictional demo record' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 rounded-lg bg-white/[0.04] p-1">
                    <button
                      type="button"
                      onClick={() => setReaderTab('text')}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        readerTab === 'text'
                          ? 'bg-violet-600/30 text-violet-100'
                          : 'text-[#8e8ea6] hover:text-white'
                      }`}
                    >
                      Document Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => setReaderTab('insights')}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        readerTab === 'insights'
                          ? 'bg-violet-600/30 text-violet-100'
                          : 'text-[#8e8ea6] hover:text-white'
                      }`}
                    >
                      Extracted Entities
                    </button>
                  </div>
                </div>

                <div className="max-h-[500px] overflow-y-auto p-5">
                  {readerTab === 'text' ? (
                    <pre className="whitespace-pre-wrap break-words font-mono text-[12.5px] leading-[1.7] text-[#d8d8e6]">
                      {activeDoc.content}
                    </pre>
                  ) : activeInsight ? (
                    <div className="space-y-5 text-sm">
                      <div>
                        <p className="text-xs font-medium text-[#8a8aa4]">Document Summary</p>
                        <p className="mt-1.5 leading-relaxed text-[#e2e2ee]">
                          {activeInsight.summary}
                        </p>
                      </div>

                      <div className="grid gap-4 border-t border-white/[0.07] pt-4 sm:grid-cols-2">
                        <div>
                          <p className="text-xs font-medium text-[#8a8aa4]">People & Roles</p>
                          <p className="mt-1.5 text-[13px] text-[#d6d6e6]">
                            {activeInsight.people.length > 0
                              ? activeInsight.people.join(' · ')
                              : 'None explicitly mentioned'}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-[#8a8aa4]">Mentioned Dates</p>
                          <p className="mt-1.5 font-mono text-xs text-cyan-200">
                            {activeInsight.mentionedDates.length > 0
                              ? activeInsight.mentionedDates.join(' · ')
                              : 'No dates found'}
                          </p>
                        </div>
                      </div>

                      <div className="border-t border-white/[0.07] pt-4">
                        <p className="text-xs font-medium text-[#8a8aa4]">Entities & Systems</p>
                        <p className="mt-1.5 text-[13px] text-[#d6d6e6]">
                          {activeInsight.entities.length > 0
                            ? activeInsight.entities.join(' · ')
                            : 'None extracted'}
                        </p>
                      </div>

                      {activeInsight.decisions.length > 0 && (
                        <div className="border-t border-white/[0.07] pt-4">
                          <p className="text-xs font-medium text-[#8a8aa4]">Documented Decisions</p>
                          <ul className="mt-2 space-y-1.5 text-[13px] text-[#dadbe8]">
                            {activeInsight.decisions.map((d, idx) => (
                              <li key={idx} className="leading-relaxed">
                                • {d}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {activeInsight.importantStatements.length > 0 && (
                        <div className="border-t border-white/[0.07] pt-4">
                          <p className="text-xs font-medium text-[#8a8aa4]">Important Statements</p>
                          <div className="mt-2 space-y-3">
                            {activeInsight.importantStatements.map((s, idx) => (
                              <div
                                key={idx}
                                className="rounded-lg border border-white/[0.07] bg-[#0b0b12] p-3.5"
                              >
                                <p className="text-[13px] italic text-white">“{s.quote}”</p>
                                <p className="mt-1.5 text-xs text-[#9191a9]">{s.context}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="py-12 text-center">
                      <p className="text-sm text-[#a6a6be]">
                        No extracted insights for this document yet.
                      </p>
                      <p className="mt-1 text-xs text-[#7c7c94]">
                        Run Fireworks Nexus analysis to extract people, dates, decisions, and key
                        quotes.
                      </p>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex h-full items-center justify-center p-10 text-xs text-[#818199]">
                Select a document to inspect its extracted content.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Paste Note Modal */}
      {showPasteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Paste text fragment"
        >
          <form
            onSubmit={handleSavePastedNote}
            className="w-full max-w-lg rounded-2xl border border-white/12 bg-[#12121b] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-white">
                Add Text Fragment
              </h2>
              <button
                type="button"
                onClick={() => setShowPasteModal(false)}
                aria-label="Close dialog"
                className="rounded-lg p-1.5 text-[#8a8aa2] hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#9090aa]">
              Paste a meeting note, Slack export, or memo directly into the Memory Vault.
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#c0c0d6]" htmlFor="paste-name">
                  Filename
                </label>
                <input
                  id="paste-name"
                  type="text"
                  value={pasteName}
                  onChange={(e) => setPasteName(e.target.value)}
                  placeholder="e.g. architecture_sync_notes.txt"
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0b0b12] px-3 py-2 text-sm text-white placeholder-[#63637c] focus:border-violet-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#c0c0d6]" htmlFor="paste-body">
                  Content
                </label>
                <textarea
                  id="paste-body"
                  rows={8}
                  required
                  value={pasteContent}
                  onChange={(e) => setPasteContent(e.target.value)}
                  placeholder="Paste meeting notes, email thread, or decision log…"
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0b0b12] px-3 py-2 font-mono text-xs leading-relaxed text-white placeholder-[#63637c] focus:border-violet-400 focus:outline-none"
                />
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowPasteModal(false)}
                className="rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-[#c2c2d8] hover:bg-white/[0.05]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium text-white hover:bg-violet-500"
              >
                Add to Vault
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
