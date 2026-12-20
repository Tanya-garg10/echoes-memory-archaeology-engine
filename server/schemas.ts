import { z } from 'zod';

export const DocumentInputSchema = z.object({
  id: z.string().min(1).max(120),
  name: z.string().min(1).max(260),
  content: z.string().min(1).max(500_000),
});

export const AnalysisRequestSchema = z.object({
  projectTitle: z.string().min(1).max(160).optional().default('Untitled Investigation'),
  documents: z.array(DocumentInputSchema).min(1).max(20),
});

export const EvidenceRefSchema = z.object({
  documentName: z.string(),
  excerpt: z.string(),
});

export const DocumentInsightSchema = z.object({
  documentId: z.string(),
  documentName: z.string(),
  summary: z.string(),
  mentionedDates: z.array(z.string()).default([]),
  people: z.array(z.string()).default([]),
  entities: z.array(z.string()).default([]),
  decisions: z.array(z.string()).default([]),
  importantStatements: z
    .array(
      z.object({
        quote: z.string(),
        context: z.string(),
      })
    )
    .default([]),
});

export const TimelineEventSchema = z.object({
  id: z.string(),
  title: z.string(),
  date: z.string().nullable().default(null),
  dateDisplay: z.string(),
  dateKnown: z.boolean(),
  description: z.string(),
  sourceDocument: z.string(),
  evidence: z.string(),
  confidence: z.enum(['high', 'medium', 'low', 'uncertain']).default('medium'),
  uncertaintyNote: z.string().optional(),
  participants: z.array(z.string()).default([]),
  category: z
    .enum(['proposal', 'meeting', 'concern', 'decision', 'milestone', 'pivot', 'observation'])
    .default('observation'),
});

export const GraphNodeSchema = z.object({
  id: z.string(),
  label: z.string(),
  kind: z.enum(['event', 'person', 'decision', 'document', 'milestone']),
  summary: z.string(),
  sourceDocument: z.string().optional(),
  evidence: z.string().optional(),
  dateDisplay: z.string().optional(),
});

export const GraphEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  relation: z.string(),
  evidence: z.string().optional(),
});

export const MissingChapterItemSchema = z.object({
  id: z.string(),
  kind: z.enum(['contradiction', 'missing_explanation', 'unresolved_decision', 'timeline_gap']),
  title: z.string(),
  description: z.string(),
  severity: z.enum(['high', 'medium', 'low']).default('medium'),
  classification: z.enum(['confirmed_fact', 'possible_interpretation']).default('confirmed_fact'),
  evidence: z.array(EvidenceRefSchema).default([]),
  suggestedQuestion: z.string(),
});

export const ReconstructedStorySchema = z.object({
  headline: z.string(),
  overview: z.string(),
  originalIdea: z.string(),
  keyDevelopments: z.string(),
  importantWarnings: z.string(),
  changesInDirection: z.string(),
  finalOutcome: z.string(),
  unansweredQuestions: z.array(z.string()).default([]),
  evidenceNotes: z.array(EvidenceRefSchema).default([]),
});

export const StageOneResponseSchema = z.object({
  documentInsights: z.array(DocumentInsightSchema),
  timeline: z.array(TimelineEventSchema),
});

export const RelationshipsResponseSchema = z.object({
  graphNodes: z.array(GraphNodeSchema),
  graphEdges: z.array(GraphEdgeSchema),
});

export const MissingChapterResponseSchema = z.object({
  missingChapter: z.array(MissingChapterItemSchema),
});

export const StoryResponseSchema = z.object({
  story: ReconstructedStorySchema,
});

export const DocumentsOnlyResponseSchema = z.object({
  documentInsights: z.array(DocumentInsightSchema),
});

export const EventsOnlyResponseSchema = z.object({
  events: z.array(TimelineEventSchema),
});

export type ValidatedDocInput = z.infer<typeof DocumentInputSchema>;
