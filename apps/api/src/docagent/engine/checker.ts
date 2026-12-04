import type { DocIssue, DocLang, DocSimilarExhibit, ExhibitDraft } from '@museum/shared';
import * as z from 'zod/v4';
import { eraOf, LAST_PAST_YEAR, MAX_YEAR, MIN_YEAR } from './archivist';
import { documentBlock, languageName, SHARED_RULES, type DocContext } from './context';
import { keywords, makeId, parseFields, sentences, similarity, words, yearsIn } from './text';

type Issue = Omit<DocIssue, 'id' | 'agent'>;

const T = {
  fr: {
    noYear: 'Aucune année : une œuvre du musée doit être datée entre 2006 et 2046.',
    outOfSpan: (year: number) =>
      `${year} est hors de la période du musée (2006–2046). Contexte voulu ?`,
    yearClash: (declared: number, other: number) =>
      `L’année annoncée est ${declared}, mais le texte situe l’événement en ${other}.`,
    eraClash: (era: string, year: number) =>
      `Époque « ${era} » incompatible avec ${year} : jusqu’en 2026 c’est le passé, ensuite le futur.`,
    futureAsFact: (year: number) =>
      `${year} est dans le futur, mais aucune formulation ne le signale (« imaginé », « prévu »…). Le visiteur pourrait le prendre pour un fait.`,
    numberClash: (unit: string, a: string, b: string) =>
      `Deux chiffres différents pour « ${unit} » : ${a} et ${b}.`,
    missing: (field: string) => `Information manquante : ${field}.`,
    tooShort: (count: number) =>
      `Texte court (${count} mots) : une fiche en compte en général 80 à 180.`,
    tooLong: (count: number) =>
      `Texte long (${count} mots) : au-delà de 250 mots, les visiteurs décrochent.`,
    longSentence: 'Phrase de plus de 35 mots : difficile à lire sur un cartel.',
    duplicate: (title: string, year: number) =>
      `Proche d’une œuvre déjà exposée : « ${title} » (${year}).`,
    noSource: 'Aucune source citée (« selon… », « source : … »).',
    fields: {
      title: 'titre',
      year: 'année',
      summary: 'résumé',
      story: 'récit',
      impact: 'impact sur les gens',
      imageAlt: 'description de l’image',
      roomSlug: 'salle',
      tags: 'mots-clés',
    } as Record<string, string>,
  },
  en: {
    noYear: 'No year: a museum work must be dated between 2006 and 2046.',
    outOfSpan: (year: number) =>
      `${year} is outside the museum’s span (2006–2046). Intended context?`,
    yearClash: (declared: number, other: number) =>
      `The declared year is ${declared}, but the text places the event in ${other}.`,
    eraClash: (era: string, year: number) =>
      `Era “${era}” does not match ${year}: up to 2026 is the past, after that the future.`,
    futureAsFact: (year: number) =>
      `${year} is in the future, but nothing marks it as imagined or planned. Visitors could take it as fact.`,
    numberClash: (unit: string, a: string, b: string) =>
      `Two different figures for “${unit}”: ${a} and ${b}.`,
    missing: (field: string) => `Missing information: ${field}.`,
    tooShort: (count: number) => `Short text (${count} words): a sheet usually runs 80 to 180.`,
    tooLong: (count: number) => `Long text (${count} words): past 250 words visitors stop reading.`,
    longSentence: 'Sentence over 35 words: hard to read on a label.',
    duplicate: (title: string, year: number) =>
      `Close to a work already on display: “${title}” (${year}).`,
    noSource: 'No source cited (“according to…”, “source: …”).',
    fields: {
      title: 'title',
      year: 'year',
      summary: 'summary',
      story: 'story',
      impact: 'impact on people',
      imageAlt: 'image description',
      roomSlug: 'room',
      tags: 'tags',
    } as Record<string, string>,
  },
} satisfies Record<DocLang, unknown>;

const FUTURE_MARKERS =
  /\b(imagin|prévu|prévoit|projet|pourrait|devrait|envisag|would|could|planned|expected|imagined|projected|scenario|scénario|fiction|futur|future)/i;
const PAST_WORDS = /^(pass[ée]e?|past)$/i;
const FUTURE_WORDS = /^(futur[e]?|future)$/i;

/** "3 millions de foyers", "40 % des", "12 countries": the number and the two words after it. */
function quantities(text: string, lang: DocLang): Map<string, Set<string>> {
  const found = new Map<string, Set<string>>();
  // 1 200 / 1,200 / 2.5 are one number each; "2035, 5" is two.
  const pattern =
    /(?<![\d.,])(\d{1,3}(?:[   ]\d{3})+|\d+(?:[.,]\d+)?)\s*(%|millions?|milliards?|billions?|thousand|mille)?\s+(?:de\s+|d['’]|of\s+)?([\p{L}]{4,})/giu;
  for (const match of text.matchAll(pattern)) {
    const unit = `${match[2] ? `${match[2].toLowerCase()} ` : ''}${match[3]!.toLowerCase()}`;
    if (/^(19|20)\d{2}$/.test(match[1]!.replace(/\s/g, ''))) continue; // years
    if (lang === 'en' && /^(years?|days?)$/.test(match[3]!)) continue;
    const value = match[1]!.replace(/\s/g, '');
    found.set(unit, (found.get(unit) ?? new Set()).add(value));
  }
  return found;
}

export function similarExhibits(
  { catalogue, lang }: DocContext,
  draft: ExhibitDraft,
  text: string,
): DocSimilarExhibit[] {
  const mine = [...new Set([...keywords(`${draft.title} ${text}`, lang, 12), ...draft.tags])];
  return catalogue
    .map((entry) => ({
      slug: entry.slug,
      title: entry.title,
      year: entry.year,
      score:
        Math.round(
          (similarity(mine, [
            ...keywords(`${entry.title} ${entry.summary}`, 'en', 12),
            ...entry.tags,
          ]) +
            (draft.year === entry.year ? 0.08 : 0)) *
            100,
        ) / 100,
    }))
    .filter((entry) => entry.score >= 0.12)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

/** Deterministic consistency checks against the museum's own rules and catalogue. */
export function checkerRules(
  ctx: DocContext,
  draft: ExhibitDraft,
  similar: DocSimilarExhibit[],
): Issue[] {
  const { text, lang } = ctx;
  const t = T[lang];
  const issues: Issue[] = [];
  const { fields, body } = parseFields(text);
  const bodyYears = yearsIn(body);

  if (draft.year === null) issues.push({ severity: 'error', kind: 'missing', message: t.noYear });

  for (const year of yearsIn(text)) {
    if (year < MIN_YEAR || year > MAX_YEAR) {
      issues.push({
        severity: 'info',
        kind: 'date',
        message: t.outOfSpan(year),
        excerpt: String(year),
      });
    }
  }

  // The declared year must be the year the body talks about first.
  if (fields.year && draft.year !== null) {
    const firstInSpan = bodyYears.find((year) => year >= MIN_YEAR && year <= MAX_YEAR);
    if (firstInSpan !== undefined && firstInSpan !== draft.year) {
      issues.push({
        severity: 'warning',
        kind: 'contradiction',
        message: t.yearClash(draft.year, firstInSpan),
        excerpt: String(firstInSpan),
      });
    }
  }

  if (fields.era && draft.year !== null) {
    const era = fields.era.trim();
    const expected = eraOf(draft.year);
    if (
      (PAST_WORDS.test(era) && expected === 'FUTURE') ||
      (FUTURE_WORDS.test(era) && expected === 'PAST')
    ) {
      issues.push({
        severity: 'error',
        kind: 'era',
        message: t.eraClash(era, draft.year),
        excerpt: fields.era,
      });
    }
  }

  if (draft.year !== null && draft.year > LAST_PAST_YEAR && !FUTURE_MARKERS.test(body)) {
    issues.push({ severity: 'warning', kind: 'era', message: t.futureAsFact(draft.year) });
  }

  for (const [unit, values] of quantities(body, lang)) {
    if (values.size > 1) {
      const [a, b] = [...values];
      issues.push({
        severity: 'warning',
        kind: 'contradiction',
        message: t.numberClash(unit, a!, b!),
        excerpt: unit.split(' ').pop(),
      });
    }
  }

  for (const field of draft.missing) {
    if (field === 'year') continue; // already reported
    issues.push({
      severity:
        field === 'title' || field === 'story' ? 'error' : field === 'impact' ? 'warning' : 'info',
      kind: 'missing',
      message: t.missing(t.fields[field] ?? field),
    });
  }

  const count = words(body).length;
  if (count > 0 && count < 60)
    issues.push({ severity: 'warning', kind: 'length', message: t.tooShort(count) });
  if (count > 250) issues.push({ severity: 'info', kind: 'length', message: t.tooLong(count) });

  for (const sentence of sentences(body)) {
    if (words(sentence).length > 35) {
      issues.push({
        severity: 'info',
        kind: 'readability',
        message: t.longSentence,
        excerpt: sentence.slice(0, 60),
      });
    }
  }

  if (!/\b(selon|source|d['’]après|according to|reported by|study|étude)\b/i.test(body)) {
    issues.push({ severity: 'info', kind: 'missing', message: t.noSource });
  }

  const twin = similar[0];
  if (twin && twin.score >= 0.25) {
    issues.push({
      severity: 'warning',
      kind: 'duplicate',
      message: t.duplicate(twin.title, twin.year),
    });
  }

  return issues;
}

export const checkerSchema = z.object({
  issues: z.array(
    z.object({
      severity: z.enum(['error', 'warning', 'info']),
      kind: z.enum(['contradiction', 'missing', 'date', 'era', 'other']),
      message: z.string().describe('One sentence for the visitor.'),
      excerpt: z
        .string()
        .describe('Exact text copied from the document that the issue is about, or empty.'),
    }),
  ),
});

export function checkerPrompt({ text, lang }: DocContext, found: Issue[]) {
  return {
    system: `${SHARED_RULES}
You are the Consistency agent. Find what a careful curator would flag: statements that contradict each other (dates, figures, names, cause and effect), claims about the future told as established fact, and information a visitor needs but the document leaves out (who, when, where, what changed for people).
Report only real problems; an empty list is a good answer. Do not repeat the checks already done, listed below. Write messages in ${languageName(lang)}.`,
    user: `${documentBlock(text)}\n\nChecks already done by rules:\n${found.map((issue) => `- ${issue.message}`).join('\n') || '- none'}\n\nList the remaining consistency issues.`,
  };
}

export function toIssues(list: Issue[]): DocIssue[] {
  const seen = new Set<string>();
  return list
    .filter((issue) => {
      const key = issue.message.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((issue) => ({
      id: makeId('issue'),
      agent: 'checker',
      ...issue,
      excerpt: issue.excerpt || undefined,
    }));
}
