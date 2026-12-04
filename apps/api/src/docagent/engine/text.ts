import type { DocLang } from '@museum/shared';

/** Text utilities shared by the rule-based agents. Pure functions only. */

const STOPWORDS: Record<DocLang, Set<string>> = {
  fr: new Set(
    `le la les un une des du de d l et ou en à au aux ce ces cet cette qui que quoi dont où pour par sur dans
    avec sans sous il elle ils elles on nous vous je tu se sa son ses leur leurs est sont été être a ont avait
    plus pas ne ni mais donc car comme aussi très tout tous toute toutes y n s c qu lui même ainsi entre depuis
    million millions milliard milliards mille fois année années avait avaient était étaient peut peuvent fait faire selon`
      .split(/\s+/)
      .filter(Boolean),
  ),
  en: new Set(
    `the a an and or of to in on at for by with from as is are was were be been being it its this that these
    those which who whom whose what when where why how not no but so if than then there their they them he she
    his her we our you your i me my has have had do does did can could will would should may might also very
    into over about after before more most such each other only just million millions billion billions
    thousand year years`
      .split(/\s+/)
      .filter(Boolean),
  ),
};

export function isStopword(word: string, lang: DocLang): boolean {
  return STOPWORDS[lang].has(word.toLowerCase());
}

/** Words (letters, digits, inner apostrophes or hyphens). */
export function words(text: string): string[] {
  return text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];
}

export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
}

/** Sentences, keeping their final punctuation. Header lines count as sentences. */
export function sentences(text: string): string[] {
  return text
    .split(/\n+/)
    .flatMap((line) => line.match(/[^.!?…]+(?:[.!?…]+|$)/g) ?? [])
    .map((sentence) => sentence.trim())
    .filter((sentence) => words(sentence).length > 0);
}

export function detectLanguage(text: string): DocLang | 'unknown' {
  const tokens = words(text.toLowerCase()).slice(0, 400);
  let fr = 0;
  let en = 0;
  for (const token of tokens) {
    if (STOPWORDS.fr.has(token)) fr++;
    if (STOPWORDS.en.has(token)) en++;
  }
  // Accented letters are a strong hint of French.
  fr += (text.match(/[éèêàçùœ]/gi) ?? []).length * 0.5;
  if (fr + en < 3) return 'unknown';
  return fr >= en ? 'fr' : 'en';
}

/** Rough syllable count: groups of vowels. Good enough for a readability score. */
function syllables(word: string): number {
  const groups = word.toLowerCase().match(/[aeiouyàâéèêëîïôûùüœæ]+/g);
  return Math.max(1, groups?.length ?? 1);
}

/**
 * Flesch reading ease, with the Kandel & Moles adaptation for French.
 * Clamped to 0–100: higher is easier.
 */
export function readability(text: string, lang: DocLang): number {
  const list = words(text);
  const count = Math.max(1, list.length);
  const sentenceCount = Math.max(1, sentences(text).length);
  const syllableCount = list.reduce((sum, word) => sum + syllables(word), 0);
  const wordsPerSentence = count / sentenceCount;
  const syllablesPerWord = syllableCount / count;
  const score =
    lang === 'fr'
      ? 207 - 1.015 * wordsPerSentence - 73.6 * syllablesPerWord
      : 206.835 - 1.015 * wordsPerSentence - 84.6 * syllablesPerWord;
  return Math.round(Math.min(100, Math.max(0, score)));
}

/** Four-digit years between 1900 and 2099, in reading order, without duplicates. */
export function yearsIn(text: string): number[] {
  const found = [...text.matchAll(/(?<![\d.,])(19\d{2}|20\d{2})(?![\d.,]\d)/g)].map((match) =>
    Number(match[1]),
  );
  return [...new Set(found)];
}

/** Most frequent meaningful words, for tags and similarity. */
export function keywords(text: string, lang: DocLang, limit = 8): string[] {
  const counts = new Map<string, number>();
  for (const word of words(text.toLowerCase())) {
    if (word.length < 4 || isStopword(word, lang) || /^\d+$/.test(word)) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([word]) => word);
}

/** Jaccard similarity of two bags of keywords. */
export function similarity(a: string[], b: string[]): number {
  const left = new Set(a);
  const right = new Set(b);
  if (left.size === 0 || right.size === 0) return 0;
  let shared = 0;
  for (const word of left) if (right.has(word)) shared++;
  return shared / (left.size + right.size - shared);
}

/**
 * "Clé : valeur" header lines at the top of a sheet (Titre, Année, Salle…).
 * Keys are normalised to the English field names.
 */
const FIELD_ALIASES: Record<string, string> = {
  titre: 'title',
  title: 'title',
  année: 'year',
  annee: 'year',
  year: 'year',
  date: 'year',
  époque: 'era',
  epoque: 'era',
  era: 'era',
  salle: 'room',
  room: 'room',
  résumé: 'summary',
  resume: 'summary',
  summary: 'summary',
  impact: 'impact',
  tags: 'tags',
  'mots-clés': 'tags',
  'mots-cles': 'tags',
  keywords: 'tags',
  image: 'imageAlt',
  'texte alternatif': 'imageAlt',
  'alt text': 'imageAlt',
  alt: 'imageAlt',
  histoire: 'story',
  récit: 'story',
  story: 'story',
};

export interface ParsedFields {
  fields: Partial<Record<string, string>>;
  /** The text with the recognised header lines removed. */
  body: string;
}

export function parseFields(text: string): ParsedFields {
  const fields: Partial<Record<string, string>> = {};
  const kept: string[] = [];
  for (const line of text.split('\n')) {
    const match = /^\s*([\p{L} -]{2,20}?)\s*:\s*(.+)$/u.exec(line);
    const key = match ? FIELD_ALIASES[match[1]!.trim().toLowerCase()] : undefined;
    if (key && match && fields[key] === undefined) {
      fields[key] = match[2]!.trim();
    } else {
      kept.push(line);
    }
  }
  return { fields, body: kept.join('\n').trim() };
}

let counter = 0;
/** Short unique ids for edits and issues. */
export function makeId(prefix: string): string {
  counter = (counter + 1) % 1_000_000;
  return `${prefix}-${Date.now().toString(36)}-${counter.toString(36)}`;
}
