import type { DocAnalysis, DocLang } from '@museum/shared';
import * as z from 'zod/v4';
import { documentBlock, languageName, SHARED_RULES, type DocContext } from './context';
import {
  detectLanguage,
  keywords,
  paragraphs,
  parseFields,
  readability,
  sentences,
  words,
  yearsIn,
} from './text';

/** Numbers only code can count; the model never invents them. */
export function computeStats(text: string, lang: DocLang): DocAnalysis['stats'] {
  const list = words(text);
  const sentenceList = sentences(text);
  const sentenceWords = sentenceList.map((sentence) => words(sentence).length);
  return {
    words: list.length,
    sentences: sentenceList.length,
    paragraphs: paragraphs(text).length,
    avgSentenceWords: sentenceList.length
      ? Math.round((list.length / sentenceList.length) * 10) / 10
      : 0,
    longSentences: sentenceWords.filter((count) => count > 30).length,
    readingMinutes: Math.max(1, Math.round(list.length / 220)),
    readability: readability(text, lang),
    language: detectLanguage(text),
  };
}

const TONE = {
  fr: {
    narrative: 'narratif',
    informative: 'informatif',
    enthusiastic: 'enthousiaste',
    technical: 'technique',
  },
  en: {
    narrative: 'narrative',
    informative: 'informative',
    enthusiastic: 'enthusiastic',
    technical: 'technical',
  },
} as const;

const AUDIENCE = {
  fr: { all: 'tout public, dès 12 ans', adults: 'grand public adulte', experts: 'public averti' },
  en: {
    all: 'everyone, from age 12',
    adults: 'general adult audience',
    experts: 'specialist audience',
  },
} as const;

/** Extractive summary: the sentences carrying the most frequent keywords. */
function topSentences(text: string, lang: DocLang, count: number): string[] {
  // Header lines ("Année : 2031") and titles carry no final punctuation.
  const list = sentences(parseFields(text).body).filter(
    (sentence) => words(sentence).length >= 6 && /[.!?…]$/.test(sentence),
  );
  const keys = new Set(keywords(text, lang, 12));
  return list
    .map((sentence, index) => ({
      sentence,
      index,
      score:
        words(sentence.toLowerCase()).filter((word) => keys.has(word)).length /
        Math.sqrt(words(sentence).length),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .sort((a, b) => a.index - b.index)
    .map((entry) => entry.sentence);
}

export function analystRules({ text, lang }: DocContext): DocAnalysis {
  const stats = computeStats(text, lang);
  const exclamations = (text.match(/!/g) ?? []).length;
  const digits = (text.match(/\d/g) ?? []).length;
  const tone =
    exclamations >= 2
      ? TONE[lang].enthusiastic
      : digits > stats.words * 0.15
        ? TONE[lang].technical
        : /\b(je|nous|I|we)\b/i.test(text)
          ? TONE[lang].narrative
          : TONE[lang].informative;
  const audience =
    stats.readability >= 60
      ? AUDIENCE[lang].all
      : stats.readability >= 40
        ? AUDIENCE[lang].adults
        : AUDIENCE[lang].experts;

  return {
    stats,
    summary: topSentences(text, lang, 2).join(' '),
    tone,
    audience,
    keyPoints: topSentences(text, lang, 4),
    years: yearsIn(text),
  };
}

export const analystSchema = z.object({
  summary: z.string().describe('Two or three sentences: what the document says.'),
  tone: z.string().describe('One or two words.'),
  audience: z.string().describe('Who the text suits as written, in a few words.'),
  keyPoints: z.array(z.string()).describe('Three to five key points, one short sentence each.'),
});

export function analystPrompt({ text, lang }: DocContext) {
  return {
    system: `${SHARED_RULES}
You are the Analyst agent. Read the document and describe its meaning and register. Write in ${languageName(lang)}.`,
    user: `${documentBlock(text)}\n\nSummarise the document, name its tone and audience, and list its key points.`,
  };
}

export function analystFromAi(ai: z.infer<typeof analystSchema>, ctx: DocContext): DocAnalysis {
  const base = analystRules(ctx);
  return {
    ...base,
    summary: ai.summary,
    tone: ai.tone,
    audience: ai.audience,
    keyPoints: ai.keyPoints.slice(0, 5),
  };
}
