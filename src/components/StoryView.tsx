import { BookOpen, Download, FileText } from 'lucide-react';
import type { AnalysisResult } from '../types';

interface StoryViewProps {
  analysis: AnalysisResult | null;
  onOpenDocument: (docName: string) => void;
  onGoToVault: () => void;
  onExportReport?: () => void;
}

function buildMarkdownReport(analysis: AnalysisResult): string {
  const { story } = analysis;
  const lines: string[] = [
    `# ${story.headline}`,
    '',
    `Investigation: ${analysis.projectTitle}`,
    `Source: ${
      analysis.source === 'fireworks_nexus'
        ? 'Fireworks Nexus AI Analysis'
        : 'Fictional Demo Investigation'
    }`,
    '',
    '## Overview',
    story.overview,
    '',
    '## 1. The Beginning',
    story.originalIdea,
    '',
    '## 2. Key Turning Points',
    story.keyDevelopments,
    '',
    '## 3. Warning Signs',
    story.importantWarnings,
    '',
    '## 4. What Changed',
    story.changesInDirection,
    '',
    '## 5. The Final Documented Outcome',
    story.finalOutcome,
    '',
    '## 6. What Remains Unknown',
    ...story.unansweredQuestions.map((q) => `- ${q}`),
    '',
    '## Evidence References',
    ...story.evidenceNotes.map((e) => `- **${e.documentName}**: "${e.excerpt}"`),
  ];
  return lines.join('\n');
}

export function StoryView({
  analysis,
  onOpenDocument,
  onGoToVault,
  onExportReport,
}: StoryViewProps) {
  function handleExportMarkdown() {
    if (!analysis) return;
    const blob = new Blob([buildMarkdownReport(analysis)], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${analysis.projectTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')}_reconstructed_story.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onExportReport?.();
  }

  if (!analysis) {
    return (
      <div className="echoes-glass rounded-2xl px-6 py-16 text-center">
        <BookOpen className="mx-auto h-7 w-7 text-[#676780]" />
        <h2 className="mt-4 font-display text-xl font-semibold text-white">Reconstructed Story</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#9898b0]">
          Generate an editorial, evidence-grounded narrative tracing how the investigation unfolded
          and where the record goes silent.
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

  const { story } = analysis;
  const chapters = [
    { num: '01', title: 'The Beginning', body: story.originalIdea },
    { num: '02', title: 'Key Turning Points', body: story.keyDevelopments },
    { num: '03', title: 'Warning Signs', body: story.importantWarnings },
    { num: '04', title: 'What Changed', body: story.changesInDirection },
    { num: '05', title: 'The Final Documented Outcome', body: story.finalOutcome },
  ];

  return (
    <article className="echoes-page-enter mx-auto max-w-4xl space-y-10 pb-12">
      <header className="flex flex-col justify-between gap-5 border-b border-white/[0.08] pb-8 sm:flex-row sm:items-end">
        <div className="space-y-3">
          <p className="text-xs text-[#9191aa]">
            {analysis.projectTitle}
            <span aria-hidden="true"> · </span>
            <span className={analysis.source === 'fictional_demo' ? 'text-amber-300' : 'text-cyan-300'}>
              {analysis.source === 'fictional_demo'
                ? 'Demo investigation report'
                : 'Generated via Fireworks Nexus'}
            </span>
          </p>
          <h2
            className="font-display max-w-2xl text-2xl font-semibold leading-tight text-white sm:text-3xl"
            style={{ textWrap: 'balance' }}
          >
            {story.headline}
          </h2>
          <p className="max-w-[65ch] text-[15px] leading-relaxed text-[#b2b2c8]">
            {story.overview}
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportMarkdown}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#ececf5] transition-colors hover:bg-white/[0.08] whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          Export Report
        </button>
      </header>

      <div className="space-y-9">
        {chapters.map((chapter) => (
          <section
            key={chapter.num}
            className="grid gap-3 border-b border-white/[0.06] pb-9 md:grid-cols-12"
          >
            <div className="md:col-span-4">
              <span className="font-mono text-xs tabular-nums text-violet-300">
                {chapter.num}
              </span>
              <h3 className="mt-1 font-display text-base font-semibold text-white">
                {chapter.title}
              </h3>
            </div>
            <div className="md:col-span-8">
              <p className="max-w-[68ch] text-[15px] leading-[1.78] text-[#cecedc]">
                {chapter.body}
              </p>
            </div>
          </section>
        ))}

        {/* What Remains Unknown */}
        <section className="grid gap-3 border-b border-white/[0.06] pb-9 md:grid-cols-12">
          <div className="md:col-span-4">
            <span className="font-mono text-xs tabular-nums text-amber-300">06</span>
            <h3 className="mt-1 font-display text-base font-semibold text-white">
              What Remains Unknown
            </h3>
          </div>
          <div className="md:col-span-8">
            <ul className="space-y-3 text-[14.5px] leading-relaxed text-[#d6d6e6]">
              {story.unansweredQuestions.map((question, idx) => (
                <li key={idx} className="flex gap-3">
                  <span className="pt-0.5 font-mono text-xs tabular-nums text-[#7b7b94]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{question}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Evidence Notes */}
        {story.evidenceNotes.length > 0 && (
          <section className="space-y-4">
            <h3 className="font-display text-base font-semibold text-white">
              Cited Evidence Excerpts
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {story.evidenceNotes.map((note, idx) => (
                <div
                  key={idx}
                  className="echoes-glass rounded-xl p-4"
                >
                  <button
                    type="button"
                    onClick={() => onOpenDocument(note.documentName)}
                    className="inline-flex items-center gap-1.5 text-xs text-cyan-300 hover:text-cyan-200"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    {note.documentName}
                  </button>
                  <p className="mt-2 text-[13px] italic leading-relaxed text-[#dcdcea]">
                    “{note.excerpt}”
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
