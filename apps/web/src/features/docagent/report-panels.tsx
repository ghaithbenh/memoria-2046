import type { DocEdit, DocIssue, DocReport } from '@museum/shared';
import { Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { isApplicable } from './edits';

export function SynthesisPanel({ report }: { report: DocReport }) {
  const { t } = useTranslation();
  const { synthesis, analysis, trace } = report;
  const tone =
    synthesis.score >= 65
      ? 'var(--vh-cyan)'
      : synthesis.score >= 40
        ? 'var(--vh-gold)'
        : 'var(--vh-ember)';
  const stats = analysis.stats;
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-5">
        <div
          className="da-score"
          style={{ ['--da-score' as string]: synthesis.score, ['--da-tone' as string]: tone }}
        >
          <span className="text-center">
            <span className="block font-display text-3xl">{synthesis.score}</span>
            <span className="vh-mono vh-ash text-[9px]">/ 100</span>
          </span>
        </div>
        <div>
          <p className="vh-mono vh-ash text-[10px]">{t('docagent.synthesis.readiness')}</p>
          <p className="mt-1 text-base leading-relaxed">{synthesis.verdict}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <section>
          <h3 className="vh-mono vh-cyan text-[10px]">{t('docagent.synthesis.strengths')}</h3>
          <ul className="mt-2 flex flex-col gap-1.5 text-sm">
            {synthesis.strengths.map((item) => (
              <li key={item}>+ {item}</li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className="vh-mono vh-gold text-[10px]">{t('docagent.synthesis.priorities')}</h3>
          <ol className="mt-2 flex list-decimal flex-col gap-1.5 pl-5 text-sm">
            {synthesis.priorities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </section>
      </div>

      <section>
        <h3 className="vh-mono vh-ash text-[10px]">{t('docagent.synthesis.summary')}</h3>
        <p className="mt-2 text-sm leading-relaxed">{analysis.summary || '—'}</p>
        <p className="vh-ash mt-2 text-xs">
          {t('docagent.synthesis.tone')} : {analysis.tone} · {t('docagent.synthesis.audience')} :{' '}
          {analysis.audience}
        </p>
      </section>

      <dl className="grid grid-cols-3 gap-2 text-center">
        {(
          [
            ['words', stats.words],
            ['sentences', stats.sentences],
            ['avg', stats.avgSentenceWords],
            ['long', stats.longSentences],
            ['readability', stats.readability],
            ['minutes', stats.readingMinutes],
          ] as const
        ).map(([key, value]) => (
          <div key={key} className="vh-panel px-2 py-2">
            <dt className="vh-mono vh-ash text-[9px]">{t(`docagent.stats.${key}`)}</dt>
            <dd className="font-display text-xl">{value}</dd>
          </div>
        ))}
      </dl>

      <details className="vh-panel px-4 py-1 text-sm">
        <summary className="flex min-h-11 cursor-pointer items-center">
          {t('docagent.synthesis.trace')}
        </summary>
        <ul className="vh-mono flex flex-col gap-1 pb-3 text-[11px]">
          {trace.map((entry) => (
            <li key={entry.agent}>
              {t(`docagent.agents.${entry.agent}.name`)} —{' '}
              {entry.mode === 'ai' ? 'Gemini' : t('docagent.state.rules')} — {entry.ms} ms
              {entry.note ? ` — ${entry.note}` : ''}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

interface EditsProps {
  text: string;
  edits: DocEdit[];
  onAccept: (edit: DocEdit) => void;
  onReject: (edit: DocEdit) => void;
  onAcceptAll: () => void;
}

export function EditsPanel({ text, edits, onAccept, onReject, onAcceptAll }: EditsProps) {
  const { t } = useTranslation();
  const live = edits.filter((edit) => isApplicable(text, edit));
  if (edits.length === 0) return <p className="vh-ash text-sm">{t('docagent.edits.none')}</p>;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="vh-ash text-sm">{t('docagent.edits.count', { count: live.length })}</p>
        <button
          type="button"
          className="vh-btn vh-btn--cyan"
          onClick={onAcceptAll}
          disabled={live.length === 0}
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          {t('docagent.edits.acceptAll')}
        </button>
      </div>
      <ul className="flex flex-col gap-2">
        {edits.map((edit) => {
          const applicable = isApplicable(text, edit);
          return (
            <li key={edit.id} className="vh-panel p-3 text-sm" data-stale={!applicable}>
              <p className="vh-mono text-[10px]">
                <span className={edit.agent === 'editor' ? 'vh-gold' : 'vh-cyan'}>
                  {t(`docagent.agents.${edit.agent}.name`)}
                </span>
                <span className="vh-ash"> · {t(`docagent.kinds.${edit.kind}`)}</span>
              </p>
              <p className="mt-1.5 break-words">
                <del className="text-[#ffb199]">
                  {edit.original.length > 140 ? `${edit.original.slice(0, 140)}…` : edit.original}
                </del>
                {' → '}
                <ins className="vh-cyan no-underline">
                  {edit.replacement.length > 140
                    ? `${edit.replacement.slice(0, 140)}…`
                    : edit.replacement || '∅'}
                </ins>
              </p>
              <p className="vh-ash mt-1 text-xs">{edit.reason}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {applicable ? (
                  <button type="button" className="vh-btn" onClick={() => onAccept(edit)}>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    {t('docagent.edits.accept')}
                  </button>
                ) : (
                  <span className="vh-ash self-center text-xs">{t('docagent.edits.stale')}</span>
                )}
                <button
                  type="button"
                  className="vh-btn vh-btn--ghost"
                  onClick={() => onReject(edit)}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  {applicable ? t('docagent.edits.reject') : t('docagent.edits.dismiss')}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const SEVERITY_ORDER: Record<DocIssue['severity'], number> = { error: 0, warning: 1, info: 2 };

export function IssuesPanel({ issues }: { issues: DocIssue[] }) {
  const { t } = useTranslation();
  if (issues.length === 0) return <p className="vh-ash text-sm">{t('docagent.issues.none')}</p>;
  return (
    <ul className="flex flex-col gap-2">
      {[...issues]
        .sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity])
        .map((issue) => (
          <li key={issue.id} className="vh-panel p-3 text-sm">
            <p className="da-severity" data-severity={issue.severity}>
              {t(`docagent.severity.${issue.severity}`)} · {t(`docagent.issueKinds.${issue.kind}`)}
            </p>
            <p className="mt-1.5 leading-relaxed">{issue.message}</p>
            {issue.excerpt ? (
              <p className="vh-ash mt-1 text-xs italic">« {issue.excerpt} »</p>
            ) : null}
          </li>
        ))}
    </ul>
  );
}

export function SheetPanel({ report }: { report: DocReport }) {
  const { t } = useTranslation();
  const { draft, similar } = report;
  const rows = [
    ['title', draft.title],
    ['year', draft.year ?? ''],
    ['era', draft.era ? t(`docagent.era.${draft.era}`) : ''],
    ['room', draft.roomSlug ?? ''],
    ['tags', draft.tags.join(', ')],
    ['summary', draft.summary],
    ['impact', draft.impact],
    ['imageAlt', draft.imageAlt],
  ] as const;
  return (
    <div className="flex flex-col gap-4">
      <dl className="flex flex-col gap-2">
        {rows.map(([key, value]) => (
          <div key={key} className="vh-panel grid gap-1 p-3 sm:grid-cols-[8rem_1fr]">
            <dt className="vh-mono vh-ash text-[10px]">{t(`docagent.fields.${key}`)}</dt>
            <dd className="text-sm">
              {value === '' ? (
                <span className="vh-danger text-xs">{t('docagent.sheet.missing')}</span>
              ) : (
                value
              )}
            </dd>
          </div>
        ))}
      </dl>
      <details className="vh-panel px-4 py-1 text-sm">
        <summary className="flex min-h-11 cursor-pointer items-center">
          {t('docagent.fields.story')}
        </summary>
        <p className="whitespace-pre-wrap pb-3 leading-relaxed">{draft.story || '—'}</p>
      </details>
      <section>
        <h3 className="vh-mono vh-ash text-[10px]">{t('docagent.sheet.similar')}</h3>
        {similar.length === 0 ? (
          <p className="vh-ash mt-2 text-sm">{t('docagent.sheet.noSimilar')}</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-2">
            {similar.map((entry) => (
              <li key={entry.slug}>
                <Link
                  to={`/exhibits/${entry.slug}`}
                  className="vh-panel flex min-h-11 items-center justify-between gap-3 px-3 py-2 text-sm hover:border-[var(--vh-gold)]"
                >
                  <span>{entry.title}</span>
                  <span className="vh-mono vh-ash text-[10px]">
                    {entry.year} · {Math.round(entry.score * 100)}%
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
