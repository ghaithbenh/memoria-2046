import type { DocReport, Exhibit, ExhibitDraft } from '@museum/shared';

export function slugify(title: string, year: number | null): string {
  const base = title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  return [base || 'untitled', year ?? ''].filter(Boolean).join('-');
}

/** The sheet in the museum's content format (packages/content/exhibits.json). */
export function toExhibitJson(draft: ExhibitDraft): Omit<Exhibit, 'id' | 'era'> {
  const slug = slugify(draft.title, draft.year);
  return {
    slug,
    title: draft.title,
    year: draft.year ?? 0,
    summary: draft.summary,
    story: draft.story,
    impact: draft.impact,
    imageUrl: `/exhibits/${slug}.webp`,
    imageAlt: draft.imageAlt,
    tags: draft.tags,
    roomSlug: draft.roomSlug ?? '',
  };
}

export interface ReportLabels {
  report: string;
  generated: string;
  score: string;
  verdict: string;
  strengths: string;
  priorities: string;
  sheet: string;
  issues: string;
  analysis: string;
  text: string;
  fields: Record<
    'title' | 'year' | 'era' | 'room' | 'tags' | 'summary' | 'impact' | 'imageAlt',
    string
  >;
  stats: string;
}

export function toMarkdown(report: DocReport, text: string, labels: ReportLabels): string {
  const { draft, synthesis, issues, analysis } = report;
  const list = (items: string[]) => items.map((item) => `- ${item}`).join('\n') || '- —';
  return `# ${labels.report} — ${draft.title || '…'}

_${labels.generated} ${new Date().toLocaleString(report.lang)} · DocAgent (${report.mode === 'ai' ? 'Claude' : 'rules'})_

## ${labels.score} : ${synthesis.score}/100

**${labels.verdict}** ${synthesis.verdict}

### ${labels.strengths}
${list(synthesis.strengths)}

### ${labels.priorities}
${list(synthesis.priorities)}

## ${labels.sheet}

| | |
|---|---|
| ${labels.fields.title} | ${draft.title} |
| ${labels.fields.year} | ${draft.year ?? '—'} |
| ${labels.fields.era} | ${draft.era ?? '—'} |
| ${labels.fields.room} | ${draft.roomSlug ?? '—'} |
| ${labels.fields.tags} | ${draft.tags.join(', ')} |
| ${labels.fields.summary} | ${draft.summary.replace(/\|/g, '\\|')} |
| ${labels.fields.impact} | ${draft.impact.replace(/\|/g, '\\|') || '—'} |
| ${labels.fields.imageAlt} | ${draft.imageAlt.replace(/\|/g, '\\|') || '—'} |

${draft.story}

## ${labels.issues}
${issues.map((issue) => `- **${issue.severity}** — ${issue.message}`).join('\n') || '- —'}

## ${labels.analysis}
${analysis.summary}

${list(analysis.keyPoints)}

_${labels.stats}: ${analysis.stats.words} · ${analysis.stats.sentences} · ${analysis.stats.readability}/100_

## ${labels.text}

${text}
`;
}

export function download(filename: string, content: string, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: `${type};charset=utf-8` }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
