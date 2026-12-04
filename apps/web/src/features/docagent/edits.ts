import type { DocEdit } from '@museum/shared';

/** Replaces the first occurrence of the edit's original text. */
export function applyEdit(text: string, edit: DocEdit): string {
  const at = text.indexOf(edit.original);
  if (at < 0) return text;
  return text.slice(0, at) + edit.replacement + text.slice(at + edit.original.length);
}

/** An edit is stale once its original text is no longer in the document. */
export function isApplicable(text: string, edit: DocEdit): boolean {
  return edit.original.length > 0 && text.includes(edit.original);
}

/** Applies every applicable edit, in order; later edits see earlier results. */
export function applyAll(text: string, edits: DocEdit[]): { text: string; applied: string[] } {
  const applied: string[] = [];
  let next = text;
  for (const edit of edits) {
    if (!isApplicable(next, edit)) continue;
    next = applyEdit(next, edit);
    applied.push(edit.id);
  }
  return { text: next, applied };
}

export type Segment = { type: 'text'; text: string } | { type: 'edit'; edit: DocEdit };

/**
 * The document cut into plain text and pending edits, for the inline
 * preview. Overlapping edits keep the first one; the rest wait their turn.
 */
export function segments(text: string, edits: DocEdit[]): Segment[] {
  const placed = edits
    .map((edit) => ({ edit, start: text.indexOf(edit.original) }))
    .filter(({ start, edit }) => start >= 0 && edit.original.length > 0)
    .sort((a, b) => a.start - b.start);

  const result: Segment[] = [];
  let cursor = 0;
  for (const { edit, start } of placed) {
    if (start < cursor) continue;
    if (start > cursor) result.push({ type: 'text', text: text.slice(cursor, start) });
    result.push({ type: 'edit', edit });
    cursor = start + edit.original.length;
  }
  if (cursor < text.length) result.push({ type: 'text', text: text.slice(cursor) });
  return result;
}
