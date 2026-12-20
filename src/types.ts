export type DocumentStatus = 'ready' | 'extracting' | 'error';

export type FileFormat = 'txt' | 'pdf' | 'docx' | 'md' | 'csv' | 'json';

export interface VaultDocument {
  id: string;
  name: string;
  format: FileFormat;
  sizeBytes: number;
  wordCount: number;
  charCount: number;
  content: string;
  uploadedAt: string;
  status: DocumentStatus;
  errorMessage?: string;
  isDemo?: boolean;
  truncated?: boolean;
}

export interface DocumentInsight {
  documentId: string;
  documentName: string;
  summary: string;
  mentionedDates: string[];
  people: string[];
  entities: string[];
  decisions: string[];
  importantStatements: Array<{
    quote: string;
    context: string;
  }>;
}

export type ConfidenceLevel = 'high' | 'medium' | 'low' | 'uncertain';

export interface EvidenceRef {
  documentName: string;
  excerpt: string;
}

export interface TimelineEvent {
  id: string;
  title: string;
  date: string | null;
  dateDisplay: string;
  dateKnown: boolean;
  description: string;
  sourceDocument: string;
  evidence: string;
  confidence: ConfidenceLevel;
  uncertaintyNote?: string;
  participants: string[];
  category: 'proposal' | 'meeting' | 'concern' | 'decision' | 'milestone' | 'pivot' | 'observation';
}

export type GraphNodeKind = 'event' | 'person' | 'decision' | 'document' | 'milestone';

export interface GraphNodeData {
  id: string;
  label: string;
  kind: GraphNodeKind;
  summary: string;
  sourceDocument?: string;
  evidence?: string;
  dateDisplay?: string;
}

export interface GraphEdgeData {
  id: string;
  source: string;
  target: string;
  relation: string;
  evidence?: string;
}

export type MissingChapterKind =
  | 'contradiction'
  | 'missing_explanation'
  | 'unresolved_decision'
  | 'timeline_gap';

export type EvidenceNature = 'confirmed_fact' | 'possible_interpretation';

export interface MissingChapterItem {
  id: string;
  kind: MissingChapterKind;
  title: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
  classification: EvidenceNature;
  evidence: EvidenceRef[];
  suggestedQuestion: string;
}

export interface ReconstructedStory {
  headline: string;
  overview: string;
  originalIdea: string;
  keyDevelopments: string;
  importantWarnings: string;
  changesInDirection: string;
  finalOutcome: string;
  unansweredQuestions: string[];
  evidenceNotes: EvidenceRef[];
}

export interface UsageMetrics {
  model: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  latencyMs: number;
  requestCount: number;
  executedAt: string;
}

export interface AnalysisResult {
  source: 'fireworks_nexus' | 'fictional_demo';
  projectTitle: string;
  documentInsights: DocumentInsight[];
  timeline: TimelineEvent[];
  graphNodes: GraphNodeData[];
  graphEdges: GraphEdgeData[];
  missingChapter: MissingChapterItem[];
  story: ReconstructedStory;
  usage: UsageMetrics | null;
  truncationNotice?: string;
}

export interface ServerConfigStatus {
  configured: boolean;
  envVarPresent?: boolean;
  hasDotEnv?: boolean;
  model: string;
  baseUrlHost: string;
  isAutoRouter?: boolean;
  keyFormatChecks?: {
    hasExpectedFwPrefix: boolean;
    hasInternalWhitespace: boolean;
    hasNonAsciiChars: boolean;
    hadBearerPrefix: boolean;
    hadAssignmentPrefix: boolean;
    hadSurroundingQuotes: boolean;
  };
}

export type InvestigationStatus = 'ready' | 'analyzing' | 'analyzed' | 'demo' | 'error';

export interface Investigation {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  isDemo: boolean;
  status: InvestigationStatus;
  documents: VaultDocument[];
  analysis: AnalysisResult | null;
  lastError?: string;
}

export type ActivityType =
  | 'document_uploaded'
  | 'events_extracted'
  | 'relationship_discovered'
  | 'investigation_created'
  | 'investigation_updated'
  | 'report_exported';

export interface ActivityEvent {
  id: string;
  type: ActivityType;
  title: string;
  detail: string;
  timestamp: string;
  investigationId?: string;
  isSample?: boolean;
}

export type TopPage = 'overview' | 'investigations' | 'vault' | 'graph' | 'settings';

export type WorkspaceTab = 'timeline' | 'evidence' | 'graph' | 'missing' | 'story';
