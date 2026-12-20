import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  Download,
  Menu,
  RotateCcw,
  Settings,
  User,
  X,
} from 'lucide-react';
import { ConnectionMapView } from './components/ConnectionMapView';
import { InvestigationsPage } from './components/InvestigationsPage';
import { InvestigationWorkspace } from './components/InvestigationWorkspace';
import { NewInvestigationModal } from './components/NewInvestigationModal';
import { OverviewPage } from './components/OverviewPage';
import { SettingsPage } from './components/SettingsPage';
import { VaultView } from './components/VaultView';
import {
  PROJECT_AURORA_ID,
  SAMPLE_ACTIVITY_EVENTS,
  createDemoInvestigation,
} from './data/projectAurora';
import type {
  ActivityEvent,
  AnalysisResult,
  Investigation,
  ServerConfigStatus,
  TopPage,
  VaultDocument,
  WorkspaceTab,
} from './types';

const STORAGE_INVESTIGATIONS = 'echoes.investigations.v2';
const STORAGE_ACTIVITIES = 'echoes.activities.v2';

const TOP_NAV: Array<{ id: TopPage; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'investigations', label: 'Investigations' },
  { id: 'vault', label: 'Memory Vault' },
  { id: 'graph', label: 'Knowledge Graph' },
  { id: 'settings', label: 'Settings' },
];

function parseHashRoute(): { page: TopPage; investigationId: string | null } {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  const invMatch = hash.match(/^\/investigations\/([^/]+)$/);
  if (invMatch) {
    return { page: 'investigations', investigationId: decodeURIComponent(invMatch[1]) };
  }
  if (hash === '/investigations') return { page: 'investigations', investigationId: null };
  if (hash === '/vault') return { page: 'vault', investigationId: null };
  if (hash === '/graph') return { page: 'graph', investigationId: null };
  if (hash === '/settings') return { page: 'settings', investigationId: null };
  return { page: 'overview', investigationId: null };
}

function writeHashRoute(page: TopPage, investigationId: string | null) {
  const target = investigationId
    ? `#/investigations/${encodeURIComponent(investigationId)}`
    : page === 'overview'
    ? '#/'
    : `#/${page}`;
  if (window.location.hash !== target) {
    window.location.hash = target;
  }
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function EchoesMark() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="3" y="5" width="18" height="3" rx="1.5" fill="url(#echoesGrad)" />
      <rect x="5" y="10.5" width="14" height="3" rx="1.5" fill="#A78BFA" fillOpacity="0.72" />
      <rect x="7" y="16" width="10" height="3" rx="1.5" fill="#22D3EE" fillOpacity="0.82" />
      <defs>
        <linearGradient id="echoesGrad" x1="3" y1="6.5" x2="21" y2="6.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8B5CF6" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function App() {
  const [route, setRoute] = useState<{ page: TopPage; investigationId: string | null }>(() =>
    parseHashRoute()
  );
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('timeline');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [vaultDocId, setVaultDocId] = useState<string | null>(null);
  const [selectedGlobalInvId, setSelectedGlobalInvId] = useState<string | null>(null);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [serverStatus, setServerStatus] = useState<ServerConfigStatus | null>(null);

  const profileRef = useRef<HTMLDivElement | null>(null);

  const [investigations, setInvestigations] = useState<Investigation[]>(() =>
    readStorage<Investigation[]>(STORAGE_INVESTIGATIONS, [createDemoInvestigation()])
  );
  const [activities, setActivities] = useState<ActivityEvent[]>(() =>
    readStorage<ActivityEvent[]>(STORAGE_ACTIVITIES, SAMPLE_ACTIVITY_EVENTS)
  );

  // Sync browser hash navigation
  useEffect(() => {
    const onHash = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Close profile menu on outside click
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  // Persist investigations & activity log
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_INVESTIGATIONS, JSON.stringify(investigations));
    } catch {
      // Ignore storage quota issues cleanly
    }
  }, [investigations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTIVITIES, JSON.stringify(activities.slice(0, 40)));
    } catch {
      // Ignore storage quota issues cleanly
    }
  }, [activities]);

  // Fetch honest Fireworks Nexus backend config status
  useEffect(() => {
    let cancelled = false;
    fetch('/api/config/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ServerConfigStatus | null) => {
        if (!cancelled && data) setServerStatus(data);
      })
      .catch(() => {
        // Leave null silently when offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function navigate(page: TopPage, investigationId: string | null = null) {
    setRoute({ page, investigationId });
    writeHashRoute(page, investigationId);
    setMobileMenuOpen(false);
    setProfileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function logActivity(
    type: ActivityEvent['type'],
    title: string,
    detail: string,
    investigationId?: string
  ) {
    setActivities((prev) => [
      {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        title,
        detail,
        timestamp: new Date().toISOString(),
        investigationId,
      },
      ...prev,
    ]);
  }

  const activeInvestigation = useMemo(() => {
    if (!route.investigationId) return null;
    return investigations.find((i) => i.id === route.investigationId) || null;
  }, [investigations, route.investigationId]);

  const globalTargetInv = useMemo(() => {
    if (selectedGlobalInvId) {
      const found = investigations.find((i) => i.id === selectedGlobalInvId);
      if (found) return found;
    }
    return investigations.find((i) => !i.isDemo) || investigations[0] || null;
  }, [investigations, selectedGlobalInvId]);

  function handleCreateInvestigation(title: string, description: string) {
    const now = new Date().toISOString();
    const created: Investigation = {
      id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      description,
      createdAt: now,
      updatedAt: now,
      isDemo: false,
      status: 'ready',
      documents: [],
      analysis: null,
    };
    setInvestigations((prev) => [created, ...prev]);
    setSelectedGlobalInvId(created.id);
    setWorkspaceTab('evidence');
    logActivity(
      'investigation_created',
      'Investigation created',
      `Created "${title}"`,
      created.id
    );
    navigate('investigations', created.id);
  }

  function handleUpdateInvestigationMeta(id: string, title: string, description: string) {
    setInvestigations((prev) =>
      prev.map((i) =>
        i.id === id
          ? { ...i, title, description, updatedAt: new Date().toISOString() }
          : i
      )
    );
    logActivity('investigation_updated', 'Investigation updated', `Updated "${title}"`, id);
  }

  function handleDeleteInvestigation(id: string) {
    const target = investigations.find((i) => i.id === id);
    setInvestigations((prev) => prev.filter((i) => i.id !== id));
    if (route.investigationId === id) {
      navigate('investigations');
    }
    if (target) {
      logActivity(
        'investigation_updated',
        'Investigation removed',
        `Removed "${target.title}" from workspace`
      );
    }
  }

  function handleRestoreDemo() {
    setInvestigations((prev) => {
      if (prev.some((i) => i.id === PROJECT_AURORA_ID)) return prev;
      return [...prev, createDemoInvestigation()];
    });
    logActivity(
      'investigation_updated',
      'Demo restored',
      'Restored Project Aurora fictional demo investigation',
      PROJECT_AURORA_ID
    );
  }

  function handleAddDocuments(invId: string, newDocs: VaultDocument[]) {
    let targetTitle = '';
    setInvestigations((prev) =>
      prev.map((inv) => {
        if (inv.id !== invId) return inv;
        targetTitle = inv.title;
        const existingNames = new Set(inv.documents.map((d) => d.name));
        const deduped = newDocs.map((doc) => {
          if (!existingNames.has(doc.name)) return doc;
          const dotIdx = doc.name.lastIndexOf('.');
          const base = dotIdx > 0 ? doc.name.slice(0, dotIdx) : doc.name;
          const ext = dotIdx > 0 ? doc.name.slice(dotIdx) : '';
          return { ...doc, name: `${base}_${Date.now().toString().slice(-3)}${ext}` };
        });
        return {
          ...inv,
          updatedAt: new Date().toISOString(),
          lastError: undefined,
          documents: [...inv.documents, ...deduped],
        };
      })
    );
    logActivity(
      'document_uploaded',
      newDocs.length === 1 ? 'Document uploaded' : 'Documents uploaded',
      `Added ${newDocs.length} fragment${newDocs.length === 1 ? '' : 's'} to ${targetTitle || 'investigation'}`,
      invId
    );
  }

  function handleRemoveDocument(invId: string, docId: string) {
    setInvestigations((prev) =>
      prev.map((inv) =>
        inv.id === invId
          ? {
              ...inv,
              updatedAt: new Date().toISOString(),
              documents: inv.documents.filter((d) => d.id !== docId),
            }
          : inv
      )
    );
  }

  function handleDismissError(invId: string) {
    setInvestigations((prev) =>
      prev.map((inv) => (inv.id === invId ? { ...inv, lastError: undefined } : inv))
    );
  }

  function handleClearUserData() {
    setInvestigations((prev) => prev.filter((i) => i.isDemo));
    setActivities(SAMPLE_ACTIVITY_EVENTS);
    setSelectedGlobalInvId(null);
    if (route.investigationId && !investigations.find((i) => i.id === route.investigationId)?.isDemo) {
      navigate('overview');
    }
  }

  function handleExportWorkspaceJson() {
    const blob = new Blob([JSON.stringify({ investigations, activities }, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'echoes_workspace_export.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    logActivity('report_exported', 'Workspace exported', 'Downloaded JSON backup of workspace');
  }

  async function handleRunAnalysis(invId: string) {
    const target = investigations.find((i) => i.id === invId);
    if (!target) return;
    const readyDocs = target.documents.filter(
      (d) => d.status === 'ready' && d.content.trim().length > 0
    );
    if (readyDocs.length === 0) {
      setInvestigations((prev) =>
        prev.map((i) =>
          i.id === invId
            ? {
                ...i,
                status: 'error',
                lastError: 'Upload at least one readable document before running analysis.',
              }
            : i
        )
      );
      return;
    }

    setAnalyzingId(invId);
    setInvestigations((prev) =>
      prev.map((i) =>
        i.id === invId ? { ...i, status: 'analyzing', lastError: undefined } : i
      )
    );

    try {
      const response = await fetch('/api/analyze/full', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectTitle: target.title,
          documents: readyDocs.map((d) => ({
            id: d.id,
            name: d.name,
            content: d.content,
          })),
        }),
      });

      const payload = (await response.json()) as AnalysisResult & { error?: string };

      if (!response.ok) {
        const message =
          payload.error ||
          'Fireworks Nexus analysis failed. Verify server configuration and try again.';
        setInvestigations((prev) =>
          prev.map((i) =>
            i.id === invId
              ? { ...i, status: 'error', lastError: message }
              : i
          )
        );
        return;
      }

      setInvestigations((prev) =>
        prev.map((i) =>
          i.id === invId
            ? {
                ...i,
                status: 'analyzed',
                updatedAt: new Date().toISOString(),
                lastError: undefined,
                analysis: payload,
              }
            : i
        )
      );

      logActivity(
        'events_extracted',
        'Events extracted',
        `${payload.timeline.length} events & ${payload.graphEdges.length} connections reconstructed via Fireworks Nexus (${target.title})`,
        invId
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? `Could not reach the analysis backend: ${err.message}`
          : 'Could not reach the analysis backend.';
      setInvestigations((prev) =>
        prev.map((i) =>
          i.id === invId ? { ...i, status: 'error', lastError: message } : i
        )
      );
    } finally {
      setAnalyzingId(null);
    }
  }

  function handleOpenGlobalUpload() {
    if (!globalTargetInv) {
      setNewModalOpen(true);
      return;
    }
    navigate('vault');
  }

  function handleOpenInvestigation(id: string) {
    setWorkspaceTab('timeline');
    navigate('investigations', id);
  }

  return (
    <div className="echoes-backdrop flex min-h-screen flex-col text-[#f1f1f6]">
      {/* Persistent Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#09090f]/82 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          {/* Brand Logo + Wordmark */}
          <button
            type="button"
            onClick={() => navigate('overview')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400 rounded-md"
          >
            <EchoesMark />
            <span className="font-display text-lg font-semibold tracking-tight text-white">
              ECHOES
            </span>
          </button>

          {/* Desktop Navigation Links */}
          <nav
            className="hidden items-center gap-1 md:flex"
            aria-label="Main navigation"
          >
            {TOP_NAV.map((item) => {
              const active = route.page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`relative rounded-lg px-3.5 py-2 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-white'
                      : 'text-[#9a9ab4] hover:text-[#ececf5]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3.5 -bottom-[11px] h-[2px] rounded-full bg-gradient-to-r from-violet-400 to-cyan-300"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* User Profile Menu & Mobile Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                aria-expanded={profileOpen}
                aria-label="Workspace profile menu"
                className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-[#e4e4f2] transition-colors hover:bg-white/[0.07] whitespace-nowrap shrink-0"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-500/20 text-violet-200">
                  <User className="h-3.5 w-3.5" />
                </span>
                <span className="hidden sm:inline">Workspace</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#8a8aa4]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-white/12 bg-[#12121c] p-1.5 shadow-2xl">
                  <div className="border-b border-white/[0.07] px-3 py-2.5">
                    <p className="text-xs font-semibold text-white">Local Memory Workspace</p>
                    <p className="mt-0.5 text-[11px] text-[#8d8da6]">
                      {investigations.filter((i) => !i.isDemo).length} personal ·{' '}
                      {investigations.some((i) => i.isDemo) ? 'Demo active' : 'No demo'}
                    </p>
                  </div>
                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => navigate('settings')}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-[#d6d6e6] hover:bg-white/[0.06]"
                    >
                      <Settings className="h-3.5 w-3.5 text-[#8a8aa4]" />
                      Settings & Nexus status
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        handleExportWorkspaceJson();
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-[#d6d6e6] hover:bg-white/[0.06]"
                    >
                      <Download className="h-3.5 w-3.5 text-[#8a8aa4]" />
                      Export workspace JSON
                    </button>
                    {!investigations.some((i) => i.isDemo) && (
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          handleRestoreDemo();
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-[#d6d6e6] hover:bg-white/[0.06]"
                      >
                        <RotateCcw className="h-3.5 w-3.5 text-violet-300" />
                        Restore Aurora demo
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((m) => !m)}
              aria-label="Toggle navigation menu"
              className="rounded-lg p-2 text-[#a0a0b8] hover:bg-white/[0.06] hover:text-white md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Dropdown */}
        {mobileMenuOpen && (
          <nav className="border-t border-white/[0.07] bg-[#0b0b12] px-4 py-3 md:hidden">
            <div className="flex flex-col space-y-1">
              {TOP_NAV.map((item) => {
                const active = route.page === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                      active
                        ? 'bg-violet-500/20 text-white'
                        : 'text-[#9a9ab4] hover:bg-white/[0.04] hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* Main Content Viewport */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-8 sm:px-6 lg:px-8">
        {route.page === 'overview' && (
          <OverviewPage
            investigations={investigations}
            activities={activities}
            onNewInvestigation={() => setNewModalOpen(true)}
            onUploadDocuments={handleOpenGlobalUpload}
            onOpenInvestigation={handleOpenInvestigation}
            onNavigate={(page) => navigate(page)}
            onRestoreDemo={handleRestoreDemo}
          />
        )}

        {route.page === 'investigations' && activeInvestigation && (
          <InvestigationWorkspace
            investigation={activeInvestigation}
            activeTab={workspaceTab}
            isAnalyzing={analyzingId === activeInvestigation.id}
            onTabChange={setWorkspaceTab}
            onBack={() => navigate('investigations')}
            onUpdateMeta={handleUpdateInvestigationMeta}
            onAddDocuments={handleAddDocuments}
            onRemoveDocument={handleRemoveDocument}
            onRunAnalysis={(id) => void handleRunAnalysis(id)}
            onDismissError={handleDismissError}
            onExportLogged={(id) =>
              logActivity(
                'report_exported',
                'Report exported',
                `Exported Markdown story from ${activeInvestigation.title}`,
                id
              )
            }
          />
        )}

        {route.page === 'investigations' && !activeInvestigation && (
          <InvestigationsPage
            investigations={investigations}
            onNewInvestigation={() => setNewModalOpen(true)}
            onOpenInvestigation={handleOpenInvestigation}
            onDeleteInvestigation={handleDeleteInvestigation}
            onRestoreDemo={handleRestoreDemo}
          />
        )}

        {route.page === 'vault' && (
          <div className="space-y-5">
            {investigations.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#111119] px-4 py-3 text-xs">
                <span className="text-[#9a9ab4]">Active vault investigation:</span>
                <div className="flex items-center gap-2">
                  <select
                    aria-label="Select investigation for memory vault"
                    value={globalTargetInv?.id || ''}
                    onChange={(e) => {
                      setSelectedGlobalInvId(e.target.value);
                      setVaultDocId(null);
                    }}
                    className="rounded-lg border border-white/10 bg-[#0b0b12] px-3 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
                  >
                    {investigations.map((inv) => (
                      <option key={inv.id} value={inv.id}>
                        {inv.title} {inv.isDemo ? '(Demo)' : ''}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setNewModalOpen(true)}
                    className="rounded-lg border border-white/12 px-3 py-1.5 text-xs font-medium text-[#e0e0f0] hover:bg-white/[0.06] whitespace-nowrap"
                  >
                    + New
                  </button>
                </div>
              </div>
            )}

            {globalTargetInv ? (
              <VaultView
                documents={globalTargetInv.documents}
                insights={globalTargetInv.analysis?.documentInsights || []}
                isAnalyzing={analyzingId === globalTargetInv.id}
                selectedDocId={vaultDocId}
                onSelectDoc={setVaultDocId}
                onAddDocuments={(docs) => handleAddDocuments(globalTargetInv.id, docs)}
                onRemoveDocument={(docId) => handleRemoveDocument(globalTargetInv.id, docId)}
                onRunAnalysis={() => void handleRunAnalysis(globalTargetInv.id)}
                investigationLabel={`${globalTargetInv.title}${globalTargetInv.isDemo ? ' (Demo)' : ''}`}
              />
            ) : (
              <div className="echoes-glass rounded-2xl px-6 py-16 text-center">
                <h1 className="font-display text-xl font-semibold text-white">Memory Vault</h1>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#9898b0]">
                  Create an investigation first to organize uploaded PDF, TXT, and DOCX fragments.
                </p>
                <button
                  type="button"
                  onClick={() => setNewModalOpen(true)}
                  className="mt-5 rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium text-white hover:bg-violet-500"
                >
                  + New Investigation
                </button>
              </div>
            )}
          </div>
        )}

        {route.page === 'graph' && (
          <div className="space-y-5">
            {investigations.length > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#111119] px-4 py-3 text-xs">
                <span className="text-[#9a9ab4]">Inspecting graph for:</span>
                <select
                  aria-label="Select investigation for knowledge graph"
                  value={globalTargetInv?.id || ''}
                  onChange={(e) => setSelectedGlobalInvId(e.target.value)}
                  className="rounded-lg border border-white/10 bg-[#0b0b12] px-3 py-1.5 text-xs text-white focus:border-violet-400 focus:outline-none"
                >
                  {investigations.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      {inv.title} {inv.isDemo ? '(Demo)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <ConnectionMapView
              analysis={globalTargetInv?.analysis || null}
              heading={
                globalTargetInv
                  ? `${globalTargetInv.title} — Knowledge Graph`
                  : 'Knowledge Graph'
              }
              onOpenDocument={(docName) => {
                if (globalTargetInv) {
                  const found = globalTargetInv.documents.find(
                    (d) => d.name.toLowerCase() === docName.trim().toLowerCase()
                  );
                  if (found) setVaultDocId(found.id);
                }
                navigate('vault');
              }}
              onGoToVault={() => navigate('vault')}
            />
          </div>
        )}

        {route.page === 'settings' && (
          <SettingsPage
            serverStatus={serverStatus}
            investigations={investigations}
            onExportWorkspace={handleExportWorkspaceJson}
            onRestoreDemo={handleRestoreDemo}
            onClearUserData={handleClearUserData}
          />
        )}
      </main>

      <NewInvestigationModal
        open={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        onCreate={handleCreateInvestigation}
      />
    </div>
  );
}
