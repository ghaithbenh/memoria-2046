import type {
  DocAnalysis,
  DocEdit,
  DocIssue,
  DocLang,
  DocSynthesis,
  ExhibitDraft,
} from '@museum/shared';
import * as z from 'zod/v4';
import { languageName, SHARED_RULES } from './context';

export interface SynthesisInput {
  lang: DocLang;
  analysis: DocAnalysis;
  edits: DocEdit[];
  issues: DocIssue[];
  draft: ExhibitDraft;
}

/** The score is always computed by code, so it is stable and explainable. */
export function score({ analysis, edits, issues, draft }: SynthesisInput): number {
  const weights = { error: 14, warning: 7, info: 2 } as const;
  let value = 100;
  for (const issue of issues) value -= weights[issue.severity];
  value -= Math.min(15, edits.length * 1.5);
  value -= draft.missing.length * 2;
  if (analysis.stats.readability < 40) value -= 6;
  return Math.round(Math.min(100, Math.max(0, value)));
}

const T = {
  fr: {
    verdict: (s: number) =>
      s >= 85
        ? 'Prête pour le musée, à quelques détails près.'
        : s >= 65
          ? 'Bonne base : quelques corrections et elle peut être exposée.'
          : s >= 40
            ? 'À retravailler : des incohérences ou des manques gênent la lecture.'
            : 'Brouillon : la fiche doit être reprise avant toute exposition.',
    readable: (r: number) => `Lisible (score ${r}/100).`,
    dated: (y: number) => `Datée (${y}) et rattachée à une époque.`,
    room: (r: string) => `Salle trouvée : ${r}.`,
    clean: 'Aucune incohérence détectée.',
    impact: 'L’impact sur les gens est expliqué.',
    fixErrors: (n: number) => `Corriger ${n} problème(s) bloquant(s).`,
    fixWarnings: (n: number) => `Vérifier ${n} point(s) d’attention.`,
    applyEdits: (n: number) => `Relire ${n} correction(s) proposée(s).`,
    fill: (fields: string) => `Compléter : ${fields}.`,
    simplify: 'Raccourcir les phrases pour le cartel.',
  },
  en: {
    verdict: (s: number) =>
      s >= 85
        ? 'Ready for the museum, give or take a detail.'
        : s >= 65
          ? 'A good base: a few corrections and it can go on display.'
          : s >= 40
            ? 'Needs work: inconsistencies or gaps get in the way.'
            : 'Draft: the sheet needs reworking before display.',
    readable: (r: number) => `Readable (score ${r}/100).`,
    dated: (y: number) => `Dated (${y}) and placed in an era.`,
    room: (r: string) => `Room found: ${r}.`,
    clean: 'No inconsistency found.',
    impact: 'Explains what changed for people.',
    fixErrors: (n: number) => `Fix ${n} blocking problem(s).`,
    fixWarnings: (n: number) => `Check ${n} point(s) of attention.`,
    applyEdits: (n: number) => `Review ${n} proposed correction(s).`,
    fill: (fields: string) => `Fill in: ${fields}.`,
    simplify: 'Shorten sentences for the label.',
  },
};

export function synthesizerRules(input: SynthesisInput): DocSynthesis {
  const t = T[input.lang];
  const value = score(input);
  const errors = input.issues.filter((issue) => issue.severity === 'error').length;
  const warnings = input.issues.filter((issue) => issue.severity === 'warning').length;
  const { draft, analysis, edits } = input;

  const strengths: string[] = [];
  if (analysis.stats.readability >= 50) strengths.push(t.readable(analysis.stats.readability));
  if (draft.year !== null) strengths.push(t.dated(draft.year));
  if (draft.roomSlug) strengths.push(t.room(draft.roomSlug));
  if (draft.impact) strengths.push(t.impact);
  if (errors + warnings === 0) strengths.push(t.clean);

  const priorities: string[] = [];
  if (errors) priorities.push(t.fixErrors(errors));
  if (warnings) priorities.push(t.fixWarnings(warnings));
  if (edits.length) priorities.push(t.applyEdits(edits.length));
  if (draft.missing.length) priorities.push(t.fill(draft.missing.join(', ')));
  if (analysis.stats.longSentences > 0) priorities.push(t.simplify);

  return {
    score: value,
    verdict: t.verdict(value),
    strengths: strengths.slice(0, 4),
    priorities: priorities.slice(0, 4),
  };
}

export const synthesizerSchema = z.object({
  verdict: z.string().describe('One or two sentences: is the sheet ready, and what matters most.'),
  strengths: z.array(z.string()).describe('Up to four strengths.'),
  priorities: z.array(z.string()).describe('Up to four next actions, most important first.'),
});

export function synthesizerPrompt(input: SynthesisInput) {
  const { lang, analysis, edits, issues, draft } = input;
  return {
    system: `${SHARED_RULES}
You are the Synthesis agent. The other agents have reviewed a draft exhibit sheet; you write the report a curator reads first. Be concrete and brief. Write in ${languageName(lang)}.`,
    user: `Readiness score (computed): ${score(input)}/100
Summary: ${analysis.summary}
Readability: ${analysis.stats.readability}/100, ${analysis.stats.words} words, ${analysis.stats.longSentences} long sentences
Proposed corrections: ${edits.length}
Issues:
${issues.map((issue) => `- [${issue.severity}] ${issue.message}`).join('\n') || '- none'}
Missing fields: ${draft.missing.join(', ') || 'none'}

Write the verdict, strengths and priorities.`,
  };
}

export function synthesizerFromAi(
  ai: z.infer<typeof synthesizerSchema>,
  input: SynthesisInput,
): DocSynthesis {
  return {
    score: score(input),
    verdict: ai.verdict,
    strengths: ai.strengths.slice(0, 4),
    priorities: ai.priorities.slice(0, 4),
  };
}
