import { useMemo, useState } from 'react';
import { Clock, FileText } from 'lucide-react';
import type { AnalysisResult, TimelineEvent } from '../types';

interface TimelineViewProps {
  analysis: AnalysisResult | null;
  onOpenDocument: (docName: string) => void;
  onGoToVault: () => void;
}

const CATEGORY_LABELS: Record<TimelineEvent['category'], string> = {
  proposal: 'Proposal',
  meeting: 'Meeting',
  concern: 'Concern',
  decision: 'Decision',
  milestone: 'Milestone',
  pivot: 'Pivot',
  observation: 'Observation',
};

function getEventMarker(ev: TimelineEvent): {
  label: string;
  markerClass: string;
  textClass: string;
} {
  if (!ev.dateKnown) {
    return {
      label: 'Unresolved date',
      markerClass: 'bg-amber-400 ring-amber-400/25',
      textClass: 'text-amber-300',
    };
  }
  if (ev.confidence === 'low' || ev.confidence === 'uncertain') {
    return {
      label: 'Inferred / low certainty',
      markerClass: 'bg-cyan-400 ring-cyan-400/25',
      textClass: 'text-cyan-300',
    };
  }
  return {
    label: ev.confidence === 'high' ? 'Confirmed event' : 'Medium confidence',
    markerClass: 'bg-violet-400 ring-violet-400/25',
    textClass: ev.confidence === 'high' ? 'text-emerald-300' : 'text-violet-300',
  };
}

export function TimelineView({
  analysis,
  onOpenDocument,
  onGoToVault,
}: TimelineViewProps) {
  const [dateFilter, setDateFilter] = useState<'all' | 'dated' | 'unknown'>('all');
  const [search, setSearch] = useState('');

  const filteredEvents = useMemo(() => {
    if (!analysis) return [];
    const q = search.trim().toLowerCase();
    return analysis.timeline.filter((ev) => {
      if (dateFilter === 'dated' && !ev.dateKnown) return false;
      if (dateFilter === 'unknown' && ev.dateKnown) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q) ||
        ev.sourceDocument.toLowerCase().includes(q) ||
        ev.participants.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [analysis, dateFilter, search]);

  if (!analysis) {
    return (
      <div className="echoes-glass rounded-2xl px-6 py-16 text-center">
        <Clock className="mx-auto h-7 w-7 text-[#676780]" />
        <h2 className="mt-4 font-display text-xl font-semibold text-white">
          Timeline Reconstruction
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#9898b0]">
          Upload documents in the Evidence tab and run Fireworks Nexus analysis to extract dated
          events and explicitly flag unresolved timing.
        </p>
        <button
          type="button"
          onClick={onGoToVault}
          className="mt-6 rounded-lg bg-violet-600 px-4 py-2 text-xs font-medium text-white hover:bg-violet-500"
        >
          Add Evidence Documents
        </button>
      </div>
    );
  }

  const knownCount = analysis.timeline.filter((e) => e.dateKnown).length;
  const unknownCount = analysis.timeline.length - knownCount;

  return (
    <div className="echoes-page-enter space-y-6 pb-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-xl font-semibold text-white">
            Timeline Reconstruction
          </h2>
          <p className="mt-1 text-xs text-[#9c9cb4] tabular-nums">
            {knownCount} dated · {unknownCount} unresolved date
            <span className="mx-2 text-[#525268]" aria-hidden="true">|</span>
            <span className="text-violet-300">Violet: confirmed</span>
            <span aria-hidden="true"> · </span>
            <span className="text-cyan-300">Cyan: inferred</span>
            <span aria-hidden="true"> · </span>
            <span className="text-amber-300">Amber: unresolved date</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events or people…"
            className="w-52 rounded-lg border border-white/10 bg-[#111119] px-3 py-1.5 text-xs text-white placeholder-[#71718a] focus:border-violet-400 focus:outline-none"
          />
          <div className="flex items-center gap-1 rounded-lg bg-white/[0.04] p-1">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'dated', label: 'Dated' },
                { id: 'unknown', label: 'Unknown' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDateFilter(opt.id)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  dateFilter === opt.id
                    ? 'bg-violet-600/30 text-violet-100'
                    : 'text-[#8e8ea6] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredEvents.length === 0 ? (
        <div className="echoes-glass rounded-xl p-10 text-center text-sm text-[#9393ab]">
          No timeline events match the current filter.
        </div>
      ) : (
        <div className="relative space-y-5 pl-6 sm:pl-44">
          <div
            className="pointer-events-none absolute bottom-3 left-2 top-3 w-px bg-gradient-to-b from-violet-400/50 via-cyan-400/20 to-amber-400/35 sm:left-[9.5rem]"
            aria-hidden="true"
          />

          {filteredEvents.map((ev) => {
            const marker = getEventMarker(ev);
            return (
              <article key={ev.id} className="relative">
                <div className="mb-1.5 sm:absolute sm:-left-44 sm:mb-0 sm:w-32 sm:pr-2 sm:text-right">
                  <p
                    className={`font-mono text-xs tabular-nums ${
                      ev.dateKnown ? 'text-[#e5e5f2]' : 'text-amber-300'
                    }`}
                  >
                    {ev.dateDisplay}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#7c7c96]">
                    {CATEGORY_LABELS[ev.category] || 'Event'}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className={`absolute -left-[1.24rem] top-2 h-2.5 w-2.5 rounded-full ring-4 ${marker.markerClass} sm:-left-[1.78rem]`}
                />

                <div className="echoes-glass rounded-2xl p-5 transition-colors hover:border-white/15">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-white">
                      {ev.title}
                    </h3>
                    <span className={`text-xs ${marker.textClass}`}>{marker.label}</span>
                  </div>

                  <p className="mt-2 text-[14px] leading-relaxed text-[#bcbcd0]">
                    {ev.description}
                  </p>

                  <div className="mt-4 rounded-xl border border-white/[0.06] bg-[#0a0a11] px-4 py-3">
                    <p className="text-[11px] font-medium text-[#7e7e98]">Evidence excerpt</p>
                    <p className="mt-1 text-[12.5px] italic leading-relaxed text-[#dcdcea]">
                      “{ev.evidence}”
                    </p>
                  </div>

                  {ev.uncertaintyNote && (
                    <p className="mt-2.5 text-xs text-amber-200/90">
                      Uncertainty note: {ev.uncertaintyNote}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-xs text-[#8888a0]">
                    <button
                      type="button"
                      onClick={() => onOpenDocument(ev.sourceDocument)}
                      className="inline-flex items-center gap-1.5 text-cyan-300 transition-colors hover:text-cyan-200"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      {ev.sourceDocument}
                    </button>
                    {ev.participants.length > 0 && (
                      <span>{ev.participants.join(' · ')}</span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
