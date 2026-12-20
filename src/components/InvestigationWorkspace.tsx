import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Clock,
  FileText,
  Loader2,
  Network,
  PanelRightClose,
  PanelRightOpen,
  SearchX,
  Upload,
  X,
} from 'lucide-react';
import type { Investigation, VaultDocument, WorkspaceTab } from '../types';
import { ConnectionMapView } from './ConnectionMapView';
import { MissingChapterView } from './MissingChapterView';
import { StoryView } from './StoryView';
import { TimelineView } from './TimelineView';
import { VaultView } from './VaultView';

interface InvestigationWorkspaceProps {
  investigation: Investigation;
  activeTab: WorkspaceTab;
  isAnalyzing: boolean;
  onTabChange: (tab: WorkspaceTab) => void;
  onBack: () => void;
  onUpdateMeta: (id: string, title: string, description: string) => void;
  onAddDocuments: (invId: string, docs: VaultDocument[]) => void;
  onRemoveDocument: (invId: string, docId: string) => void;
  onRunAnalysis: (invId: string) => void;
  onDismissError: (invId: string) => void;
  onExportLogged: (invId: string) => void;
}

const WORKSPACE_TABS: Array<{
  id: WorkspaceTab;
  label: string;
  icon: typeof Clock;
}> = [
  { id: 'timeline', label: 'Timeline', icon: Clock },
  { id: 'evidence', label: 'Evidence', icon: FileText },
  { id: 'graph', label: 'Knowledge Graph', icon: Network },
  { id: 'missing', label: 'Missing Chapter', icon: SearchX },
  { id: 'story', label: 'Reconstructed Story', icon: BookOpen },
];

export function InvestigationWorkspace({
  investigation,
  activeTab,
  isAnalyzing,
  onTabChange,
  onBack,
  onUpdateMeta,
  onAddDocuments,
  onRemoveDocument,
  onRunAnalysis,
  onDismissError,
  onExportLogged,
}: InvestigationWorkspaceProps) {
  const [sideOpen, setSideOpen] = useState(true);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(
    investigation.documents[0]?.id ?? null
  );
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(investigation.title);
  const [descDraft, setDescDraft] = useState(investigation.description);

  function saveTitleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!titleDraft.trim()) return;
    onUpdateMeta(investigation.id, titleDraft.trim(), descDraft.trim());
    setEditingTitle(false);
  }

  function handleOpenDocByName(name: string) {
    const match = investigation.documents.find(
      (d) => d.name.toLowerCase() === name.trim().toLowerCase()
    );
    if (match) setSelectedDocId(match.id);
    onTabChange('evidence');
  }

  const statusDisplay = isAnalyzing
    ? { label: 'Analyzing via Fireworks Nexus…', className: 'text-cyan-300' }
    : investigation.status === 'analyzed'
    ? { label: 'Analyzed via Fireworks Nexus', className: 'text-emerald-300' }
    : investigation.status === 'demo'
    ? { label: 'Demo investigation (fictional data)', className: 'text-amber-300' }
    : investigation.status === 'error'
    ? { label: 'Analysis failed', className: 'text-rose-300' }
    : { label: 'Ready to analyze', className: 'text-[#a5a5bc]' };

  return (
    <div className="echoes-page-enter space-y-6 pb-16">
      {/* Workspace Header */}
      <div className="space-y-4 border-b border-white/[0.08] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs text-[#9595ad] transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Investigations
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSideOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-[#c7c7da] hover:bg-white/[0.07] whitespace-nowrap shrink-0"
            >
              {sideOpen ? (
                <>
                  <PanelRightClose className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Hide Panel</span>
                </>
              ) : (
                <>
                  <PanelRightOpen className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Show Panel</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onRunAnalysis(investigation.id)}
              disabled={isAnalyzing || investigation.documents.length === 0}
              className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Analyzing…
                </>
              ) : (
                'Analyze via Nexus'
              )}
            </button>
          </div>
        </div>

        {editingTitle ? (
          <form onSubmit={saveTitleEdit} className="space-y-2.5 max-w-2xl">
            <input
              type="text"
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              className="w-full rounded-lg border border-violet-400/50 bg-[#101018] px-3 py-1.5 font-display text-xl font-semibold text-white focus:outline-none"
            />
            <input
              type="text"
              value={descDraft}
              onChange={(e) => setDescDraft(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#101018] px-3 py-1.5 text-sm text-[#c5c5d8] focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded-md bg-violet-600 px-3 py-1 text-xs font-medium text-white"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setTitleDraft(investigation.title);
                  setDescDraft(investigation.description);
                  setEditingTitle(false);
                }}
                className="rounded-md border border-white/10 px-3 py-1 text-xs text-[#b5b5cc]"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div className="max-w-3xl">
              <button
                type="button"
                onClick={() => {
                  setTitleDraft(investigation.title);
                  setDescDraft(investigation.description);
                  setEditingTitle(true);
                }}
                title="Click to rename investigation"
                className="text-left font-display text-2xl font-semibold tracking-tight text-white hover:text-violet-200 sm:text-3xl"
              >
                {investigation.title}
              </button>
              <p className="mt-1 text-sm text-[#9e9eb8]">{investigation.description}</p>
            </div>

            <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#8b8ba4] tabular-nums shrink-0">
              <span className={statusDisplay.className}>{statusDisplay.label}</span>
              <span aria-hidden="true">·</span>
              <span>
                {investigation.documents.length} document
                {investigation.documents.length === 1 ? '' : 's'}
              </span>
            </div>
          </div>
        )}

        {/* Workspace Tab Navigation */}
        <div className="flex items-center gap-1 overflow-x-auto pt-1">
          {WORKSPACE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-violet-500/20 text-white'
                    : 'text-[#9292ab] hover:bg-white/[0.04] hover:text-[#e6e6f2]'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-violet-300' : 'text-[#7b7b92]'}`} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Explicit Error Alert */}
      {investigation.lastError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3.5 text-rose-100"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-rose-50">
                Fireworks Nexus request could not complete
              </p>
              <p className="text-xs text-rose-200/90">{investigation.lastError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onDismissError(investigation.id)}
            aria-label="Dismiss error"
            className="rounded-md p-1 text-rose-300 hover:bg-rose-500/20"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Demo Separation Banner */}
      {investigation.isDemo && investigation.analysis?.source === 'fictional_demo' && (
        <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-4 py-2.5 text-xs text-amber-200/95">
          Fictional demo dataset loaded for Project Aurora. Run “Analyze via Nexus” with a
          configured server key to replace this snapshot with live model analysis.
        </div>
      )}

      {/* Main Content + Collapsible Side Panel */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className={sideOpen ? 'min-w-0 lg:col-span-9' : 'min-w-0 lg:col-span-12'}>
          {activeTab === 'timeline' && (
            <TimelineView
              analysis={investigation.analysis}
              onOpenDocument={handleOpenDocByName}
              onGoToVault={() => onTabChange('evidence')}
            />
          )}
          {activeTab === 'evidence' && (
            <VaultView
              documents={investigation.documents}
              insights={investigation.analysis?.documentInsights || []}
              isAnalyzing={isAnalyzing}
              selectedDocId={selectedDocId}
              onSelectDoc={setSelectedDocId}
              onAddDocuments={(docs) => onAddDocuments(investigation.id, docs)}
              onRemoveDocument={(docId) => onRemoveDocument(investigation.id, docId)}
              onRunAnalysis={() => onRunAnalysis(investigation.id)}
              compactHeader
            />
          )}
          {activeTab === 'graph' && (
            <ConnectionMapView
              analysis={investigation.analysis}
              onOpenDocument={handleOpenDocByName}
              onGoToVault={() => onTabChange('evidence')}
            />
          )}
          {activeTab === 'missing' && (
            <MissingChapterView
              analysis={investigation.analysis}
              onOpenDocument={handleOpenDocByName}
              onGoToVault={() => onTabChange('evidence')}
            />
          )}
          {activeTab === 'story' && (
            <StoryView
              analysis={investigation.analysis}
              onOpenDocument={handleOpenDocByName}
              onGoToVault={() => onTabChange('evidence')}
              onExportReport={() => onExportLogged(investigation.id)}
            />
          )}
        </div>

        {/* Collapsible Side Panel */}
        {sideOpen && (
          <aside className="space-y-5 lg:col-span-3">
            <div className="echoes-glass rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xs font-semibold text-white">
                  Case Fragments
                </h2>
                <span className="font-mono text-[11px] tabular-nums text-[#7e7e96]">
                  {investigation.documents.length}
                </span>
              </div>

              {investigation.documents.length === 0 ? (
                <p className="text-xs text-[#84849e]">
                  No files attached yet. Upload documents in the Evidence tab.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {investigation.documents.map((doc) => (
                    <li key={doc.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDocId(doc.id);
                          onTabChange('evidence');
                        }}
                        className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                          selectedDocId === doc.id && activeTab === 'evidence'
                            ? 'bg-violet-500/20 text-white'
                            : 'text-[#b4b4cc] hover:bg-white/[0.04] hover:text-white'
                        }`}
                      >
                        <FileText className="h-3.5 w-3.5 shrink-0 text-cyan-300/80" />
                        <span className="truncate">{doc.name}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <button
                type="button"
                onClick={() => onTabChange('evidence')}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-[#e0e0f0] hover:bg-white/[0.07]"
              >
                <Upload className="h-3.5 w-3.5" />
                Manage Evidence
              </button>
            </div>

            {investigation.analysis?.usage && (
              <div className="echoes-glass rounded-xl p-4 space-y-2.5">
                <h2 className="font-display text-xs font-semibold text-white">
                  Nexus Run Telemetry
                </h2>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-[#8888a0]">Model</span>
                    <span className="truncate font-mono text-[11px] text-violet-300 max-w-[140px]">
                      {investigation.analysis.usage.model.split('/').pop()}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#8888a0]">Tokens</span>
                    <span className="font-mono text-[11px] tabular-nums text-white">
                      {investigation.analysis.usage.totalTokens.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#8888a0]">Requests</span>
                    <span className="font-mono text-[11px] tabular-nums text-white">
                      {investigation.analysis.usage.requestCount}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#8888a0]">Latency</span>
                    <span className="font-mono text-[11px] tabular-nums text-cyan-300">
                      {(investigation.analysis.usage.latencyMs / 1000).toFixed(1)}s
                    </span>
                  </div>
                </div>
              </div>
            )}

            {investigation.analysis && (
              <div className="echoes-glass rounded-xl p-4 space-y-2 text-xs">
                <h2 className="font-display text-xs font-semibold text-white">Summary Counts</h2>
                <div className="flex justify-between text-[#9d9db5]">
                  <span>Timeline events</span>
                  <span className="font-mono tabular-nums text-white">
                    {investigation.analysis.timeline.length}
                  </span>
                </div>
                <div className="flex justify-between text-[#9d9db5]">
                  <span>Graph nodes</span>
                  <span className="font-mono tabular-nums text-white">
                    {investigation.analysis.graphNodes.length}
                  </span>
                </div>
                <div className="flex justify-between text-[#9d9db5]">
                  <span>Missing findings</span>
                  <span className="font-mono tabular-nums text-white">
                    {investigation.analysis.missingChapter.length}
                  </span>
                </div>
                <div className="flex justify-between text-[#9d9db5]">
                  <span>Open questions</span>
                  <span className="font-mono tabular-nums text-amber-300">
                    {investigation.analysis.story.unansweredQuestions.length}
                  </span>
                </div>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
