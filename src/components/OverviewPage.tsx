import { useState } from 'react';
import {
  ArrowRight,
  Clock,
  FilePlus2,
  FileText,
  FolderKanban,
  GitBranch,
  HelpCircle,
  Layers,
  Network,
  Plus,
  RefreshCw,
  Upload,
} from 'lucide-react';
import type { ActivityEvent, Investigation, TopPage } from '../types';

const HERO_IMAGE_PATH = '/src/assets/images/echoes_archive_hero_1797787617070.jpg';

interface OverviewPageProps {
  investigations: Investigation[];
  activities: ActivityEvent[];
  onNewInvestigation: () => void;
  onUploadDocuments: () => void;
  onOpenInvestigation: (id: string) => void;
  onNavigate: (page: TopPage) => void;
  onRestoreDemo: () => void;
}

function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getStatusText(inv: Investigation): { label: string; className: string } {
  switch (inv.status) {
    case 'analyzing':
      return { label: 'Analyzing', className: 'text-cyan-300' };
    case 'analyzed':
      return { label: 'Analyzed via Nexus', className: 'text-emerald-300' };
    case 'demo':
      return { label: 'Demo investigation', className: 'text-amber-300' };
    case 'error':
      return { label: 'Attention needed', className: 'text-rose-300' };
    default:
      return {
        label: inv.documents.length > 0 ? 'Ready to analyze' : 'Awaiting documents',
        className: 'text-[#a5a5bc]',
      };
  }
}

export function OverviewPage({
  investigations,
  activities,
  onNewInvestigation,
  onUploadDocuments,
  onOpenInvestigation,
  onNavigate,
  onRestoreDemo,
}: OverviewPageProps) {
  const [imageError, setImageError] = useState(false);

  const featuredDemo =
    investigations.find((i) => i.isDemo) || investigations[0] || null;

  const totalFragments = investigations.reduce((sum, i) => sum + i.documents.length, 0);
  const totalEvents = investigations.reduce(
    (sum, i) => sum + (i.analysis?.timeline.length ?? 0),
    0
  );
  const totalConnections = investigations.reduce(
    (sum, i) => sum + (i.analysis?.graphEdges.length ?? 0),
    0
  );
  const totalUnresolved = investigations.reduce(
    (sum, i) =>
      sum +
      (i.analysis?.story.unansweredQuestions.length ?? 0),
    0
  );

  const featuredFragments = featuredDemo?.documents.length ?? 0;
  const featuredEvents = featuredDemo?.analysis?.timeline.length ?? 0;
  const featuredConnections = featuredDemo?.analysis?.graphEdges.length ?? 0;
  const featuredQuestions = featuredDemo?.analysis?.story.unansweredQuestions.length ?? 0;

  const recentInvestigations = [...investigations]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 4);

  return (
    <div className="echoes-page-enter space-y-10 pb-16">
      {/* 1. Welcome Section */}
      <section className="flex flex-col justify-between gap-6 pt-2 lg:flex-row lg:items-end">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-medium tracking-wide text-cyan-300/90">
            Every fragment has a story. Every story leaves traces.
          </p>
          <h1
            className="font-display text-3xl font-semibold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-[2.75rem]"
            style={{ textWrap: 'balance' }}
          >
            Welcome to your Memory Workspace.
          </h1>
          <p className="max-w-xl text-[15px] leading-relaxed text-[#a6a6bd]">
            Reconstruct forgotten context. Connect scattered information. Discover the story behind
            every decision.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNewInvestigation}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-violet-950/50 transition-all hover:bg-violet-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            New Investigation
          </button>
          <button
            type="button"
            onClick={onUploadDocuments}
            className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-[#ececf5] transition-all hover:border-white/20 hover:bg-white/[0.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 whitespace-nowrap shrink-0"
          >
            <Upload className="h-4 w-4 text-cyan-300" />
            Upload Documents
          </button>
        </div>
      </section>

      {/* 2. Featured Hero Investigation Card */}
      {featuredDemo ? (
        <section className="echoes-hero-card relative overflow-hidden rounded-2xl">
          <div className="grid items-stretch lg:grid-cols-12">
            <div className="relative z-10 flex flex-col justify-between p-7 sm:p-9 lg:col-span-7">
              <div className="space-y-3">
                <p className="text-xs text-[#9c9cb4]">
                  Featured investigation
                  {featuredDemo.isDemo && (
                    <>
                      <span aria-hidden="true"> · </span>
                      <span className="text-amber-300">Demo investigation</span>
                    </>
                  )}
                </p>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  {featuredDemo.title}
                </h2>
                <p className="max-w-lg text-[15px] leading-relaxed text-[#b2b2c8]">
                  {featuredDemo.description}
                </p>
              </div>

              <div className="mt-7 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-white/[0.08] py-4 sm:grid-cols-4">
                <div>
                  <p className="font-display text-xl font-semibold tabular-nums text-white">
                    {featuredFragments}
                  </p>
                  <p className="mt-0.5 text-xs text-[#8e8ea6]">Fragments</p>
                </div>
                <div>
                  <p className="font-display text-xl font-semibold tabular-nums text-white">
                    {featuredEvents}
                  </p>
                  <p className="mt-0.5 text-xs text-[#8e8ea6]">Events</p>
                </div>
                <div>
                  <p className="font-display text-xl font-semibold tabular-nums text-white">
                    {featuredConnections}
                  </p>
                  <p className="mt-0.5 text-xs text-[#8e8ea6]">Connections</p>
                </div>
                <div>
                  <p className="font-display text-xl font-semibold tabular-nums text-white">
                    {featuredQuestions}
                  </p>
                  <p className="mt-0.5 text-xs text-[#8e8ea6]">Open questions</p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenInvestigation(featuredDemo.id)}
                  className="inline-flex items-center gap-2 rounded-lg bg-violet-500 px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-violet-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 whitespace-nowrap shrink-0"
                >
                  Continue Investigation
                  <ArrowRight className="h-4 w-4" />
                </button>
                <span className="text-xs text-[#85859e]">
                  Updated {formatRelativeDate(featuredDemo.updatedAt)}
                </span>
              </div>
            </div>

            <div className="relative min-h-[220px] lg:col-span-5 lg:min-h-full">
              {!imageError ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Layered smoked glass plates suspended in charcoal light representing ECHOES memory reconstruction"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover object-center lg:h-full"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-950/50 via-[#0f1019] to-cyan-950/30 p-8">
                  <Layers className="h-16 w-16 text-violet-300/35" />
                </div>
              )}
              <div
                className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-[#131120] via-[#131120]/40 to-transparent lg:block"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#131120] via-transparent to-transparent lg:hidden"
                aria-hidden="true"
              />
            </div>
          </div>
        </section>
      ) : (
        <section className="echoes-hero-card rounded-2xl p-8 text-center">
          <FolderKanban className="mx-auto h-8 w-8 text-violet-300/80" />
          <h2 className="mt-3 font-display text-xl font-semibold text-white">
            Start your first investigation
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#9c9cb4]">
            Create a blank investigation for your own files or restore the Project Aurora fictional
            demo to explore how ECHOES reconstructs history.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onNewInvestigation}
              className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium text-white hover:bg-violet-500"
            >
              Create Investigation
            </button>
            <button
              type="button"
              onClick={onRestoreDemo}
              className="rounded-lg border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#e4e4f0] hover:bg-white/[0.08]"
            >
              Restore Project Aurora Demo
            </button>
          </div>
        </section>
      )}

      {/* 3. Workspace Statistics (4 refined glass cards, zero fake trend numbers) */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Total Memory Fragments',
            value: totalFragments,
            note:
              investigations.length > 0
                ? `Across ${investigations.length} investigation${investigations.length === 1 ? '' : 's'}`
                : 'No fragments uploaded yet',
            icon: FileText,
            accent: 'text-violet-300',
          },
          {
            label: 'Events Reconstructed',
            value: totalEvents,
            note: totalEvents > 0 ? 'Chronologically mapped' : 'Run analysis to extract',
            icon: Clock,
            accent: 'text-cyan-300',
          },
          {
            label: 'Connections Discovered',
            value: totalConnections,
            note: totalConnections > 0 ? 'Evidence-linked relations' : 'Run analysis to map',
            icon: Network,
            accent: 'text-violet-300',
          },
          {
            label: 'Unresolved Questions',
            value: totalUnresolved,
            note: totalUnresolved > 0 ? 'Open in Missing Chapter' : 'None flagged yet',
            icon: HelpCircle,
            accent: 'text-amber-300',
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="echoes-glass group rounded-xl p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-400/30"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[#9898b0]">{stat.label}</p>
                <Icon className={`h-4 w-4 ${stat.accent} opacity-80 transition-opacity group-hover:opacity-100`} />
              </div>
              <p className="mt-3 font-display text-3xl font-semibold tabular-nums text-white">
                {stat.value}
              </p>
              <p className="mt-1.5 text-xs text-[#7c7c96]">{stat.note}</p>
            </div>
          );
        })}
      </section>

      {/* 4. Recent Investigations + Recent Activity Split */}
      <section className="grid gap-8 lg:grid-cols-12">
        {/* Recent Investigations */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-semibold text-white">
              Recent Investigations
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('investigations')}
              className="inline-flex items-center gap-1 text-xs font-medium text-violet-300 transition-colors hover:text-violet-200 whitespace-nowrap shrink-0"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recentInvestigations.length === 0 ? (
            <div className="echoes-glass rounded-xl px-6 py-12 text-center">
              <FolderKanban className="mx-auto h-6 w-6 text-[#696982]" />
              <p className="mt-3 text-sm font-medium text-white">No investigations yet</p>
              <p className="mx-auto mt-1 max-w-sm text-xs text-[#8f8fa8]">
                Create a new investigation to upload documents and reconstruct their hidden
                timeline.
              </p>
              <button
                type="button"
                onClick={onNewInvestigation}
                className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium text-white hover:bg-violet-500"
              >
                + New Investigation
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentInvestigations.map((inv) => {
                const status = getStatusText(inv);
                return (
                  <div
                    key={inv.id}
                    className="echoes-glass group flex flex-col justify-between gap-4 rounded-xl p-5 transition-colors hover:border-white/15 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#8c8ca4]">
                        <span className={status.className}>{status.label}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {inv.documents.length} doc{inv.documents.length === 1 ? '' : 's'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Updated {formatRelativeDate(inv.updatedAt)}</span>
                      </div>
                      <h3 className="truncate font-display text-base font-semibold text-white">
                        {inv.title}
                      </h3>
                      <p className="line-clamp-1 text-[13px] text-[#9b9bb4]">
                        {inv.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenInvestigation(inv.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-[#e6e6f2] transition-colors group-hover:border-violet-400/35 group-hover:bg-violet-500/15 group-hover:text-white whitespace-nowrap shrink-0"
                    >
                      Open
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Activity Timeline */}
        <div className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-semibold text-white">Recent Activity</h2>
            {activities.some((a) => a.isSample) && (
              <span className="text-[11px] text-amber-300/90">Includes sample activity</span>
            )}
          </div>

          <div className="echoes-glass rounded-xl p-5">
            {activities.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#8a8aa2]">
                Activity from uploads, extractions, and analysis runs will appear here.
              </p>
            ) : (
              <ol className="relative space-y-5 pl-6">
                <div
                  className="pointer-events-none absolute bottom-2 left-[7px] top-2 w-px bg-white/[0.08]"
                  aria-hidden="true"
                />
                {activities.slice(0, 6).map((act) => {
                  const Icon =
                    act.type === 'document_uploaded'
                      ? FilePlus2
                      : act.type === 'events_extracted'
                      ? Clock
                      : act.type === 'relationship_discovered'
                      ? GitBranch
                      : RefreshCw;
                  return (
                    <li key={act.id} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-6 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#161622] text-violet-300 ring-1 ring-white/10"
                      >
                        <Icon className="h-2.5 w-2.5" />
                      </span>
                      <div className="space-y-0.5">
                        <p className="text-[13px] font-medium text-white">
                          {act.title}
                          {act.isSample && (
                            <span className="ml-2 text-[11px] font-normal text-amber-300/85">
                              Sample
                            </span>
                          )}
                        </p>
                        <p className="text-xs leading-relaxed text-[#9898b2]">{act.detail}</p>
                        <p className="font-mono text-[11px] tabular-nums text-[#707088]">
                          {formatRelativeDate(act.timestamp)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
