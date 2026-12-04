import type { Era, ExhibitDraft } from '@museum/shared';
import * as z from 'zod/v4';
import {
  documentBlock,
  languageName,
  SHARED_RULES,
  type DocContext,
  type RoomEntry,
} from './context';
import { keywords, parseFields, sentences, words, yearsIn } from './text';

export const MIN_YEAR = 2006;
export const MAX_YEAR = 2046;
export const LAST_PAST_YEAR = 2026;

export function eraOf(year: number): Era {
  return year <= LAST_PAST_YEAR ? 'PAST' : 'FUTURE';
}

/** Words that point to each room, in French and English. */
const ROOM_HINTS: Record<string, string[]> = {
  health: [
    'santé',
    'health',
    'médecine',
    'medicine',
    'vaccin',
    'vaccine',
    'maladie',
    'disease',
    'hôpital',
    'hospital',
    'soin',
    'care',
    'patient',
    'cancer',
    'gène',
    'gene',
    'thérapie',
    'therapy',
  ],
  'climate-energy': [
    'climat',
    'climate',
    'énergie',
    'energy',
    'solaire',
    'solar',
    'carbone',
    'carbon',
    'batterie',
    'battery',
    'éolien',
    'wind',
    'électrique',
    'electric',
    'fusion',
    'émissions',
    'emissions',
  ],
  space: [
    'espace',
    'space',
    'lune',
    'moon',
    'mars',
    'orbite',
    'orbit',
    'fusée',
    'rocket',
    'télescope',
    'telescope',
    'satellite',
    'astéroïde',
    'asteroid',
    'planète',
    'planet',
    'spatial',
  ],
  'ai-computing': [
    'intelligence',
    'artificielle',
    'artificial',
    'ordinateur',
    'computer',
    'algorithme',
    'algorithm',
    'données',
    'data',
    'quantique',
    'quantum',
    'logiciel',
    'software',
    'modèle',
    'model',
    'robot',
    'puce',
    'chip',
  ],
  'society-culture': [
    'société',
    'society',
    'culture',
    'réseau',
    'network',
    'social',
    'éducation',
    'education',
    'musique',
    'music',
    'art',
    'langue',
    'language',
    'démocratie',
    'democracy',
    'internet',
  ],
  'everyday-life': [
    'quotidien',
    'everyday',
    'maison',
    'home',
    'cuisine',
    'food',
    'nourriture',
    'lumière',
    'light',
    'téléphone',
    'phone',
    'smartphone',
    'transport',
    'vélo',
    'bike',
    'eau',
    'water',
  ],
};

export function guessRoom(text: string, rooms: RoomEntry[], declared?: string): string | null {
  if (declared) {
    const wanted = declared.toLowerCase();
    const match = rooms.find(
      (room) =>
        room.slug === wanted ||
        room.name.toLowerCase().includes(wanted) ||
        wanted.includes(room.name.toLowerCase()),
    );
    if (match) return match.slug;
  }
  const tokens = words(text.toLowerCase());
  let best: { slug: string; score: number } | null = null;
  for (const room of rooms) {
    const hints = ROOM_HINTS[room.slug] ?? [];
    const score = tokens.filter((token) => hints.some((hint) => token.startsWith(hint))).length;
    if (score > 0 && (!best || score > best.score)) best = { slug: room.slug, score };
  }
  return best?.slug ?? null;
}

const IMPACT_HINTS =
  /\b(impact|changed|changé|permis|allowed|enabled|helped|aidé|transformé|transformed|grâce|thanks to|désormais|now|millions?|milliards?|billions?)\b/i;

function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 20)).trim()}…`;
}

function missingFields(draft: Omit<ExhibitDraft, 'missing'>): string[] {
  const missing: string[] = [];
  if (!draft.title) missing.push('title');
  if (draft.year === null) missing.push('year');
  if (!draft.summary) missing.push('summary');
  if (!draft.story) missing.push('story');
  if (!draft.impact) missing.push('impact');
  if (!draft.imageAlt) missing.push('imageAlt');
  if (!draft.roomSlug) missing.push('roomSlug');
  if (draft.tags.length === 0) missing.push('tags');
  return missing;
}

export function finishDraft(draft: Omit<ExhibitDraft, 'missing' | 'era'>): ExhibitDraft {
  const full = { ...draft, era: draft.year === null ? null : eraOf(draft.year) };
  return { ...full, missing: missingFields(full) };
}

/** Free text → exhibit sheet, from header lines first, then heuristics. */
export function archivistRules({ text, lang, rooms }: DocContext): ExhibitDraft {
  const { fields, body } = parseFields(text);
  const lines = body
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  // A short first line without final punctuation reads as a title.
  let title = fields.title ?? '';
  let story = body;
  if (!title && lines[0] && lines[0].length <= 90 && !/[.!?…]$/.test(lines[0])) {
    title = lines[0].replace(/^#+\s*/, '');
    story = body.slice(body.indexOf(lines[0]) + lines[0].length).trim();
  }

  const declaredYear = fields.year ? yearsIn(fields.year)[0] : undefined;
  const year =
    declaredYear ?? yearsIn(story).find((value) => value >= MIN_YEAR && value <= MAX_YEAR) ?? null;
  const storySentences = sentences(story);
  const summary = fields.summary ?? clip(storySentences[0] ?? '', 220);
  const impact =
    fields.impact ?? storySentences.slice(1).find((sentence) => IMPACT_HINTS.test(sentence)) ?? '';
  const tags = fields.tags
    ? fields.tags
        .split(/[,;]/)
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean)
    : keywords(`${title} ${story}`, lang, 4);

  return finishDraft({
    title,
    year,
    summary,
    story: fields.story ?? story,
    impact,
    imageAlt: fields.imageAlt ?? '',
    tags: tags.slice(0, 6),
    roomSlug: guessRoom(`${title} ${story} ${tags.join(' ')}`, rooms, fields.room),
  });
}

export const archivistSchema = z.object({
  title: z
    .string()
    .describe('Short evocative title, at most 60 characters. Empty if none can be given honestly.'),
  year: z
    .number()
    .int()
    .nullable()
    .describe('Year of the achievement, 2006–2046; null if the document gives none.'),
  summary: z.string().describe('One factual sentence, at most 220 characters.'),
  story: z
    .string()
    .describe('The narrative for the label, 80–180 words, built only from the document.'),
  impact: z
    .string()
    .describe(
      'One sentence on what changed for people. Empty if the document says nothing about it.',
    ),
  imageAlt: z
    .string()
    .describe(
      'Description of an image that could illustrate the work. Empty if the document gives no visual.',
    ),
  tags: z.array(z.string()).describe('Three to five lowercase tags.'),
  roomSlug: z.string().nullable().describe('One of the room slugs given, or null.'),
});

export function archivistPrompt({ text, lang, rooms }: DocContext) {
  return {
    system: `${SHARED_RULES}
You are the Archivist agent. Restructure the document into a museum exhibit sheet. Use only facts from the document: leave a field empty (or null) rather than invent. Write every field in ${languageName(lang)}.
Rooms: ${rooms.map((room) => `${room.slug} (${room.name})`).join(', ')}.`,
    user: `${documentBlock(text)}\n\nFill in the exhibit sheet.`,
  };
}

export function archivistFromAi(
  ai: z.infer<typeof archivistSchema>,
  { rooms }: DocContext,
): ExhibitDraft {
  return finishDraft({
    ...ai,
    tags: ai.tags.map((tag) => tag.toLowerCase()).slice(0, 6),
    roomSlug: ai.roomSlug && rooms.some((room) => room.slug === ai.roomSlug) ? ai.roomSlug : null,
  });
}
