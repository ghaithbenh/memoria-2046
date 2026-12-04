import type { DocChatTurn, DocEdit, DocLang } from '@museum/shared';
import * as z from 'zod/v4';
import { analystRules } from './analyst';
import { archivistRules } from './archivist';
import { checkerRules, similarExhibits } from './checker';
import { documentBlock, languageName, SHARED_RULES, type DocContext } from './context';
import { correctorRules } from './corrector';
import { makeId, sentences, words } from './text';

/**
 * The Editor answers the chat. Offline it recognises a handful of intents;
 * with Claude it handles any instruction.
 */

const FILLERS: Record<DocLang, RegExp> = {
  fr: /\b(vraiment|tout à fait|en fait,?|absolument|littéralement|extrêmement|très) /gi,
  en: /\b(really|very|actually,?|basically,?|literally|extremely|quite) /gi,
};

const INTENTS = {
  correct: /corrig|orthograph|faute|grammaire|typo|correct|spelling|grammar|fix/i,
  simplify:
    /simplif|raccourc|court|clair|lisible|facile|enfant|simpl|short|plain|clear|easier|kids?|child/i,
  check: /v[ée]rif|incoh[ée]ren|contradict|coh[ée]ren|check|consisten|error|erreur|manque|missing/i,
  summary: /r[ée]sum|synth|summar|gist|tl;?dr/i,
  structure: /fiche|structur|format|sheet|organi[sz]|template|champs|fields/i,
  title: /titre|title/i,
};

const T = {
  fr: {
    corrected: (n: number) =>
      n
        ? `J’ai trouvé ${n} correction(s). Prévisualisez-les et acceptez celles qui vous conviennent.`
        : 'Je ne vois pas de faute avec mes règles hors ligne.',
    simplified: (n: number) =>
      n
        ? `Voici ${n} simplification(s) : mots superflus retirés et phrases longues coupées.`
        : 'Le texte est déjà simple pour mes règles hors ligne.',
    checked: (list: string[]) =>
      list.length
        ? `Points à vérifier :\n${list.map((item) => `• ${item}`).join('\n')}`
        : 'Aucune incohérence détectée.',
    summary: (text: string) => `En bref : ${text}`,
    structured:
      'Je propose de réécrire le texte sous forme de fiche (Titre, Année, Salle, Résumé…). Prévisualisez avant de valider.',
    titled: (title: string) => `Proposition de titre : « ${title} ».`,
    noTitle: 'Je n’ai pas assez d’éléments pour proposer un titre.',
    help: 'Hors ligne, je sais : corriger les fautes, simplifier, vérifier la cohérence, résumer, mettre en fiche et proposer un titre. Avec la clé Claude, je comprends n’importe quelle consigne.',
    labels: {
      title: 'Titre',
      year: 'Année',
      room: 'Salle',
      tags: 'Mots-clés',
      summary: 'Résumé',
      impact: 'Impact',
      imageAlt: 'Image',
    },
  },
  en: {
    corrected: (n: number) =>
      n
        ? `I found ${n} correction(s). Preview them and accept the ones you want.`
        : 'My offline rules see no mistakes.',
    simplified: (n: number) =>
      n
        ? `Here are ${n} simplification(s): filler words removed and long sentences split.`
        : 'The text is already simple by my offline rules.',
    checked: (list: string[]) =>
      list.length
        ? `Points to check:\n${list.map((item) => `• ${item}`).join('\n')}`
        : 'No inconsistency found.',
    summary: (text: string) => `In short: ${text}`,
    structured:
      'I suggest rewriting the text as a sheet (Title, Year, Room, Summary…). Preview before you accept.',
    titled: (title: string) => `Suggested title: “${title}”.`,
    noTitle: 'I don’t have enough to suggest a title.',
    help: 'Offline I can: fix mistakes, simplify, check consistency, summarise, turn the text into a sheet and suggest a title. With the Claude key I understand any instruction.',
    labels: {
      title: 'Title',
      year: 'Year',
      room: 'Room',
      tags: 'Tags',
      summary: 'Summary',
      impact: 'Impact',
      imageAlt: 'Image',
    },
  },
};

function edit(
  kind: DocEdit['kind'],
  original: string,
  replacement: string,
  reason: string,
): DocEdit {
  return { id: makeId('edit'), agent: 'editor', kind, original, replacement, reason };
}

/** Splits a long sentence at its middle-most ", et / , and / ;". */
function splitSentence(sentence: string, lang: DocLang): string | null {
  const joints = [
    ...sentence.matchAll(
      lang === 'fr' ? /,? (et|mais|car|puis) |; /g : /,? (and|but|so|then|which) |; /g,
    ),
  ];
  const middle = sentence.length / 2;
  const joint = joints.sort((a, b) => Math.abs(a.index! - middle) - Math.abs(b.index! - middle))[0];
  if (!joint || joint.index! < 25 || sentence.length - joint.index! < 25) return null;
  const head = sentence.slice(0, joint.index!).replace(/,$/, '');
  const rest = sentence.slice(joint.index! + joint[0].length);
  const lead =
    joint[1] && !/^(et|and|which)$/i.test(joint[1])
      ? `${joint[1][0]!.toUpperCase()}${joint[1].slice(1)} `
      : '';
  const tail = lead ? rest : `${rest[0]!.toUpperCase()}${rest.slice(1)}`;
  return `${head}. ${lead}${tail}`;
}

export function sheetText(ctx: DocContext): string {
  const draft = archivistRules(ctx);
  const l = T[ctx.lang].labels;
  const lines = [
    `${l.title} : ${draft.title}`,
    `${l.year} : ${draft.year ?? ''}`,
    `${l.room} : ${draft.roomSlug ?? ''}`,
    `${l.tags} : ${draft.tags.join(', ')}`,
    `${l.summary} : ${draft.summary}`,
    `${l.impact} : ${draft.impact}`,
    `${l.imageAlt} : ${draft.imageAlt}`,
    '',
    draft.story,
  ];
  return lines.join('\n');
}

export function editorRules(ctx: DocContext, message: string): { reply: string; edits: DocEdit[] } {
  const t = T[ctx.lang];
  const { text, lang } = ctx;

  if (INTENTS.correct.test(message)) {
    const edits = correctorRules(ctx).map((item) => ({ ...item, agent: 'editor' as const }));
    return { reply: t.corrected(edits.length), edits };
  }
  if (INTENTS.simplify.test(message)) {
    const edits: DocEdit[] = [];
    for (const match of new Set(text.match(FILLERS[lang]) ?? [])) {
      edits.push(edit('style', match, '', lang === 'fr' ? 'Mot superflu.' : 'Filler word.'));
    }
    for (const sentence of sentences(text)) {
      if (words(sentence).length <= 25) continue;
      const split = splitSentence(sentence, lang);
      if (split)
        edits.push(
          edit(
            'clarity',
            sentence,
            split,
            lang === 'fr' ? 'Phrase coupée en deux.' : 'Sentence split in two.',
          ),
        );
    }
    return { reply: t.simplified(edits.length), edits };
  }
  if (INTENTS.structure.test(message)) {
    const sheet = sheetText(ctx);
    return {
      reply: t.structured,
      edits: sheet.trim() === text.trim() ? [] : [edit('rewrite', text, sheet, t.structured)],
    };
  }
  if (INTENTS.title.test(message)) {
    const draft = archivistRules(ctx);
    const first = text.split('\n')[0] ?? '';
    if (!draft.title || first.trim() === draft.title)
      return { reply: draft.title ? t.titled(draft.title) : t.noTitle, edits: [] };
    return {
      reply: t.titled(draft.title),
      edits: [edit('rewrite', first, `${draft.title}\n\n${first}`, t.titled(draft.title))],
    };
  }
  if (INTENTS.check.test(message)) {
    const draft = archivistRules(ctx);
    const issues = checkerRules(ctx, draft, similarExhibits(ctx, draft, text)).filter(
      (issue) => issue.severity !== 'info',
    );
    return { reply: t.checked(issues.map((issue) => issue.message).slice(0, 6)), edits: [] };
  }
  if (INTENTS.summary.test(message)) {
    return { reply: t.summary(analystRules(ctx).summary || text.slice(0, 200)), edits: [] };
  }
  return { reply: t.help, edits: [] };
}

export const editorSchema = z.object({
  reply: z.string().describe('Short answer to the visitor, 1–4 sentences.'),
  edits: z.array(
    z.object({
      original: z
        .string()
        .describe(
          'Exact text copied from the document, long enough to occur once. Use the whole document to rewrite everything.',
        ),
      replacement: z.string(),
      kind: z.enum([
        'spelling',
        'grammar',
        'typography',
        'style',
        'clarity',
        'consistency',
        'rewrite',
      ]),
      reason: z.string(),
    }),
  ),
});

export function editorPrompt(ctx: DocContext, message: string, history: DocChatTurn[]) {
  return {
    system: `${SHARED_RULES}
You are the Editor agent of DocAgent, chatting with a curator about the document. Carry out their instruction (correct, rewrite, shorten, simplify, translate, restructure into an exhibit sheet, check a fact…).
Every change to the document must be an edit: "original" is an exact span copied from the document; "replacement" is its new text. The curator previews each edit before accepting it, so never claim a change is already made. Questions get an answer and no edits. Keep facts unchanged unless asked. Reply in the curator's language (default ${languageName(ctx.lang)}).
An exhibit sheet starts with header lines such as "Titre : …", "Année : …", "Salle : …", "Résumé : …", "Impact : …" (or the English "Title:", "Year:", "Room:", "Summary:", "Impact:"), then the story.`,
    user: `${documentBlock(ctx.text)}\n\n${history
      .slice(-6)
      .map((turn) => `${turn.role === 'user' ? 'Curator' : 'You'}: ${turn.content}`)
      .join('\n')}\nCurator: ${message}`,
  };
}

export function editorFromAi(ai: z.infer<typeof editorSchema>): {
  reply: string;
  edits: DocEdit[];
} {
  return {
    reply: ai.reply,
    edits: ai.edits.map((item) => ({ id: makeId('edit'), agent: 'editor', ...item })),
  };
}
