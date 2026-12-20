import { FileText, SearchX } from 'lucide-react';
import type { AnalysisResult, MissingChapterItem, MissingChapterKind } from '../types';

interface MissingChapterViewProps {
  analysis: AnalysisResult | null;
  onOpenDocument: (docName: string) => void;
  onGoToVault: () => void;
}

const SECTION_CONFIG: Array<{
  kind: MissingChapterKind;
  title: string;
  subtitle: string;
  accent: string;
}> = [
  {
    kind: 'contradiction',
    title: 'Contradictions Found',
    subtitle: 'Statements across documents that directly conflict or sit in tension.',
    accent: 'text-rose-300',
  },
  {
    kind: 'missing_explanation',
    title: 'Missing Context',
    subtitle: 'Decisions or shifts whose rationale is absent from the record.',
    accent: 'text-cyan-300',
  },
  {
    kind: 'unresolved_decision',
    title: 'Unresolved Decisions',
    subtitle: 'Open items, missing approvals, or unattributed direction changes.',
    accent: 'text-amber-300',
  },
  {
    kind: 'timeline_gap',
    title: 'Timeline Gaps',
    subtitle: 'Unrecorded periods or undated transitions between documented events.',
    accent: 'text-violet-300',
  },
];

const SEVERITY_LABELS: Record<MissingChapterItem['severity'], { label: string; className: string }> = {
  high: { label: 'High priority', className: 'text-rose-300' },
  medium: { label: 'Medium priority', className: 'text-amber-300' },
  low: { label: 'Low priority', className: 'text-[#a0a0b5]' },
};

export function MissingChapterView({
  analysis,
  onOpenDocument,
  onGoToVault,
}: MissingChapterViewProps) {
  if (!analysis) {
    return (
      <div className="echoes-glass rounded-2xl px-6 py-16 text-center">
        <SearchX className="mx-auto h-7 w-7 text-[#676780]" />
        <h2 className="mt-4 font-display text-xl font-semibold text-white">The Missing Chapter</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#9898b0]">
          Discover contradictions, missing context, unresolved decisions, and timeline gaps across
          your uploaded documents.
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

  return (
    <div className="echoes-page-enter space-y-10 pb-10">
      <div className="space-y-1.5">
        <h2 className="font-display text-2xl font-semibold text-white">The Missing Chapter</h2>
        <p className="max-w-2xl text-sm text-[#9c9cb4]">
          Every finding cites verbatim source evidence and separates confirmed facts from possible
          interpretations. Unsupported assumptions are never presented as confirmed discoveries.
        </p>
      </div>

      <div className="space-y-10">
        {SECTION_CONFIG.map((section) => {
          const items = analysis.missingChapter.filter((item) => item.kind === section.kind);
          return (
            <section key={section.kind} className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/[0.08] pb-3">
                <div>
                  <h3 className={`font-display text-lg font-semibold ${section.accent}`}>
                    {section.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#8f8fa8]">{section.subtitle}</p>
                </div>
                <span className="font-mono text-xs tabular-nums text-[#7e7e98]">
                  {items.length} finding{items.length === 1 ? '' : 's'}
                </span>
              </div>

              {items.length === 0 ? (
                <p className="rounded-xl border border-white/[0.06] bg-[#101018] px-4 py-5 text-xs text-[#8888a0]">
                  No findings recorded in this category for the current analysis.
                </p>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => {
                    const sev = SEVERITY_LABELS[item.severity] || SEVERITY_LABELS.medium;
                    const isConfirmed = item.classification === 'confirmed_fact';
                    return (
                      <article
                        key={item.id}
                        className="echoes-glass rounded-2xl p-5 sm:p-6"
                      >
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#9c9cb4]">
                          <span className={sev.className}>{sev.label}</span>
                          <span aria-hidden="true">·</span>
                          <span className={isConfirmed ? 'text-emerald-300' : 'text-cyan-300'}>
                            {isConfirmed ? 'Confirmed fact' : 'Possible interpretation'}
                          </span>
                        </div>

                        <h4 className="mt-2 font-display text-lg font-semibold text-white">
                          {item.title}
                        </h4>
                        <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-[#bebed2]">
                          {item.description}
                        </p>

                        {item.evidence.length > 0 && (
                          <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            {item.evidence.map((ev, idx) => (
                              <div
                                key={idx}
                                className="rounded-xl border border-white/[0.07] bg-[#0a0a11] p-3.5"
                              >
                                <button
                                  type="button"
                                  onClick={() => onOpenDocument(ev.documentName)}
                                  className="inline-flex items-center gap-1.5 text-xs text-cyan-300 hover:text-cyan-200"
                                >
                                  <FileText className="h-3.5 w-3.5" />
                                  {ev.documentName}
                                </button>
                                <p className="mt-2 text-[12.5px] italic leading-relaxed text-[#dcdcea]">
                                  “{ev.excerpt}”
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="mt-4 border-t border-white/[0.06] pt-3.5 text-xs text-[#8d8da6]">
                          Follow-up question:{' '}
                          <span className="text-[#ececf5]">{item.suggestedQuestion}</span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
