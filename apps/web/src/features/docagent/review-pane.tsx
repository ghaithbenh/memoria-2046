import type { DocEdit } from '@museum/shared';
import { Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { segments } from './edits';

/** Show whitespace edits so the visitor can see what changes. */
function visible(value: string): string {
  if (value === '') return '∅';
  return value.replace(/ /g, '⍽').replace(/ {2,}/g, (spaces) => '·'.repeat(spaces.length));
}

interface Props {
  text: string;
  edits: DocEdit[];
  onAccept: (edit: DocEdit) => void;
  onReject: (edit: DocEdit) => void;
}

/** The document with every pending edit shown in place: struck old text, new text after it. */
export function ReviewPane({ text, edits, onAccept, onReject }: Props) {
  const { t } = useTranslation();
  return (
    <div className="da-review" aria-label={t('docagent.review.label')} role="region">
      {segments(text, edits).map((segment, index) =>
        segment.type === 'text' ? (
          <span key={index}>{segment.text}</span>
        ) : (
          <span
            key={segment.edit.id}
            className="da-edit"
            data-agent={segment.edit.agent}
            title={segment.edit.reason}
          >
            <del>
              <span className="sr-only">{t('docagent.review.removed')} </span>
              {segment.edit.original.length > 160
                ? `${segment.edit.original.slice(0, 160)}…`
                : visible(segment.edit.original)}
            </del>{' '}
            <ins>
              <span className="sr-only">{t('docagent.review.added')} </span>
              {visible(segment.edit.replacement)}
            </ins>
            <button
              type="button"
              className="da-mini"
              onClick={() => onAccept(segment.edit)}
              aria-label={t('docagent.review.accept', { reason: segment.edit.reason })}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="da-mini"
              data-tone="reject"
              onClick={() => onReject(segment.edit)}
              aria-label={t('docagent.review.reject', { reason: segment.edit.reason })}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </span>
        ),
      )}
    </div>
  );
}
