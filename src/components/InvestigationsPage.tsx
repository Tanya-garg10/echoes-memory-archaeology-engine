import { useMemo, useState } from 'react';
import {
  ArrowRight,
  FolderKanban,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type { Investigation } from '../types';

interface InvestigationsPageProps {
  investigations: Investigation[];
  onNewInvestigation: () => void;
  onOpenInvestigation: (id: string) => void;
  onDeleteInvestigation: (id: string) => void;
  onRestoreDemo: () => void;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Unknown';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function statusMeta(inv: Investigation): { label: string; className: string } {
  if (inv.status === 'analyzing') return { label: 'Analyzing…', className: 'text-cyan-300' };
  if (inv.status === 'analyzed') return { label: 'Analyzed via Nexus', className: 'text-emerald-300' };
  if (inv.status === 'demo') return { label: 'Demo investigation', className: 'text-amber-300' };
  if (inv.status === 'error') return { label: 'Analysis error', className: 'text-rose-300' };
  return {
    label: inv.documents.length > 0 ? 'Ready to analyze' : 'Draft',
    className: 'text-[#a5a5bc]',
  };
}

export function InvestigationsPage({
  investigations,
  onNewInvestigation,
  onOpenInvestigation,
  onDeleteInvestigation,
  onRestoreDemo,
}: InvestigationsPageProps) {
  const [filter, setFilter] = useState<'all' | 'user' | 'demo'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return investigations
      .filter((inv) => {
        if (filter === 'user' && inv.isDemo) return false;
        if (filter === 'demo' && !inv.isDemo) return false;
        if (!q) return true;
        return (
          inv.title.toLowerCase().includes(q) ||
          inv.description.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [investigations, filter, query]);

  const hasDemo = investigations.some((i) => i.isDemo);

  return (
    <div className="echoes-page-enter space-y-6 pb-16">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-semibold text-white sm:text-3xl">
            Investigations
          </h1>
          <p className="mt-1 text-sm text-[#9c9cb4]">
            Organize user-created investigations separately from the fictional demo dataset.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {!hasDemo && (
            <button
              type="button"
              onClick={onRestoreDemo}
              className="rounded-lg border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#e4e4f2] hover:bg-white/[0.08] whitespace-nowrap shrink-0"
            >
              Restore Demo
            </button>
          )}
          <button
            type="button"
            onClick={onNewInvestigation}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium text-white hover:bg-violet-500 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            New Investigation
          </button>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#73738c]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search investigations…"
            className="w-full rounded-lg border border-white/10 bg-[#111119] py-2 pl-9 pr-3 text-xs text-white placeholder-[#73738c] focus:border-violet-400 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-white/[0.04] p-1">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'user', label: 'My Investigations' },
              { id: 'demo', label: 'Demo' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'bg-violet-600/30 text-violet-100'
                  : 'text-[#9090a8] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="echoes-glass rounded-2xl px-6 py-16 text-center">
          <FolderKanban className="mx-auto h-7 w-7 text-[#676780]" />
          <h2 className="mt-3 font-display text-lg font-medium text-white">
            No matching investigations
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-xs leading-relaxed text-[#9292ab]">
            {filter === 'user'
              ? 'You have not created a personal investigation yet. Start one with your own TXT, PDF, or DOCX files.'
              : 'Try adjusting your search or create a new investigation.'}
          </p>
          <button
            type="button"
            onClick={onNewInvestigation}
            className="mt-5 rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium text-white hover:bg-violet-500"
          >
            + New Investigation
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((inv) => {
            const st = statusMeta(inv);
            const eventsCount = inv.analysis?.timeline.length ?? 0;
            const gapsCount = inv.analysis?.missingChapter.length ?? 0;
            return (
              <article
                key={inv.id}
                className="echoes-glass group flex flex-col justify-between rounded-2xl p-6 transition-all hover:border-violet-400/30"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={st.className}>{st.label}</span>
                    <button
                      type="button"
                      onClick={() => onDeleteInvestigation(inv.id)}
                      aria-label={`Delete ${inv.title}`}
                      className="rounded-md p-1.5 text-[#75758d] transition-colors hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <h2 className="mt-2 font-display text-xl font-semibold text-white">
                    {inv.title}
                  </h2>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#a0a0b8]">
                    {inv.description}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#8888a0] tabular-nums">
                    <span>{inv.documents.length} docs</span>
                    <span aria-hidden="true">·</span>
                    <span>{eventsCount} events</span>
                    <span aria-hidden="true">·</span>
                    <span>{gapsCount} findings</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDate(inv.updatedAt)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenInvestigation(inv.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.05] px-3.5 py-2 text-xs font-medium text-white transition-colors group-hover:bg-violet-600 whitespace-nowrap shrink-0"
                  >
                    Open Workspace
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
