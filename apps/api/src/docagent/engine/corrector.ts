import type { DocEdit, DocLang } from '@museum/shared';
import * as z from 'zod/v4';
import { documentBlock, languageName, SHARED_RULES, type DocContext } from './context';
import { makeId } from './text';

const NNBSP = ' '; // French narrow no-break space before ; : ! ?

/** Frequent misspellings. Whole words only, case kept for the first letter. */
const MISSPELLINGS: Record<DocLang, Record<string, string>> = {
  en: {
    teh: 'the',
    recieve: 'receive',
    recieved: 'received',
    occured: 'occurred',
    seperate: 'separate',
    definately: 'definitely',
    untill: 'until',
    wich: 'which',
    acheive: 'achieve',
    acheived: 'achieved',
    beleive: 'believe',
    enviroment: 'environment',
    goverment: 'government',
    technolgy: 'technology',
    accomodate: 'accommodate',
    begining: 'beginning',
    existance: 'existence',
    independant: 'independent',
    millenium: 'millennium',
    publically: 'publicly',
    tommorow: 'tomorrow',
    wierd: 'weird',
    succesful: 'successful',
    sucessful: 'successful',
    reasearch: 'research',
    scientifical: 'scientific',
  },
  fr: {
    developpement: 'développement',
    dévelopement: 'développement',
    parmis: 'parmi',
    connection: 'connexion',
    apeller: 'appeler',
    biensûr: 'bien sûr',
    deja: 'déjà',
    probleme: 'problème',
    systeme: 'système',
    language: 'langage',
    vaccine: 'vaccin',
    éléctrique: 'électrique',
    rechercheurs: 'chercheurs',
    sattelite: 'satellite',
    satelite: 'satellite',
    medecine: 'médecine',
    malgrés: 'malgré',
    "au jour d'aujourd'hui": "aujourd'hui",
    'pallier à': 'pallier',
    'grace à': 'grâce à',
    'a partir de': 'à partir de',
  },
};

function keepCase(source: string, target: string): string {
  return source[0] && source[0] === source[0].toUpperCase() && source[0] !== source[0].toLowerCase()
    ? target[0]!.toUpperCase() + target.slice(1)
    : target;
}

function escape(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Deterministic corrections: spelling list, repeated words, spacing, typography. */
export function correctorRules({ text, lang }: DocContext): DocEdit[] {
  const edits: DocEdit[] = [];
  const add = (kind: DocEdit['kind'], original: string, replacement: string, reason: string) => {
    if (original !== replacement && text.includes(original)) {
      edits.push({ id: makeId('edit'), agent: 'corrector', kind, original, replacement, reason });
    }
  };
  const fr = lang === 'fr';

  for (const [wrong, right] of Object.entries(MISSPELLINGS[lang])) {
    if (wrong === right) continue;
    const pattern = new RegExp(`(?<![\\p{L}])${escape(wrong)}(?![\\p{L}])`, 'giu');
    for (const match of text.matchAll(pattern)) {
      add(
        'spelling',
        match[0],
        keepCase(match[0], right),
        fr ? `Orthographe : « ${right} ».` : `Spelling: “${right}”.`,
      );
    }
  }

  for (const match of text.matchAll(/(?<![\p{L}])([\p{L}]+)\s+\1(?![\p{L}])/giu)) {
    // "nous nous", "vous vous" and "that that" can be correct.
    if (/^(nous|vous|that|had)$/i.test(match[1]!)) continue;
    add('grammar', match[0], match[1]!, fr ? 'Mot répété.' : 'Repeated word.');
  }

  for (const match of text.matchAll(/[^\s\n] {2,}[^\s\n]/g)) {
    add(
      'typography',
      match[0],
      match[0].replace(/ {2,}/, ' '),
      fr ? 'Espace en trop.' : 'Extra space.',
    );
  }

  for (const match of text.matchAll(/([\p{L}\d]) +([,.])/gu)) {
    add(
      'typography',
      match[0],
      `${match[1]}${match[2]}`,
      fr ? 'Pas d’espace avant la ponctuation.' : 'No space before punctuation.',
    );
  }

  if (fr) {
    for (const match of text.matchAll(/([\p{L}\d»)])([;:!?])(?=\s|$)/gu)) {
      add(
        'typography',
        match[0],
        `${match[1]}${NNBSP}${match[2]}`,
        'Espace insécable avant « ; : ! ? ».',
      );
    }
    for (const match of text.matchAll(/([\p{L}\d]) ([;:!?])/gu)) {
      add(
        'typography',
        match[0],
        `${match[1]}${NNBSP}${match[2]}`,
        'Espace insécable (et non simple) avant « ; : ! ? ».',
      );
    }
  } else {
    for (const match of text.matchAll(/([\p{L}\d]) +([;:!?])/gu)) {
      add('typography', match[0], `${match[1]}${match[2]}`, 'No space before ; : ! ? in English.');
    }
  }

  if (fr) {
    // "a" (has) written for "à" (to) after words that always take "à".
    const AFTER =
      'grâce|réussi|commencé|aidé|servi|appris|continué|parvenu|destiné|accès|face|jusqu|vue|consiste|sert|aide|permis|attaché|habitué';
    for (const match of text.matchAll(new RegExp(`(?<![\p{L}])(${AFTER})(['’]| )a(?= )`, 'giu'))) {
      add(
        'grammar',
        match[0],
        `${match[1]}${match[2]}à`,
        '« à » (préposition), pas « a » (verbe avoir).',
      );
    }
    for (const match of text.matchAll(/(?<![\p{L}])([oO])e(uvre|il|ur|uf)/gu)) {
      add('spelling', match[0], `${match[1] === 'O' ? 'Œ' : 'œ'}${match[2]}`, 'Ligature « œ ».');
    }
  }

  // ".Les" → ". Les": a sentence needs a space after its full stop.
  for (const match of text.matchAll(/(\p{Ll}{2,})([.,;!?])(\p{Lu}\p{Ll}*)/gu)) {
    add(
      'typography',
      match[0],
      `${match[1]}${match[2]} ${match[3]}`,
      fr ? 'Espace après la ponctuation.' : 'Space after punctuation.',
    );
  }

  for (const match of text.matchAll(/(?<!\.)\.\.\.(?!\.)/g)) {
    add(
      'typography',
      match[0],
      '…',
      fr ? 'Points de suspension typographiques.' : 'Typographic ellipsis.',
    );
  }

  for (const match of text.matchAll(/([.!?…]\s+)(\p{Ll})(\p{L}*)/gu)) {
    add(
      'grammar',
      match[0],
      `${match[1]}${match[2]!.toUpperCase()}${match[3]}`,
      fr ? 'Majuscule en début de phrase.' : 'Capital letter at the start of a sentence.',
    );
  }

  // One edit per distinct original: applying it replaces the first occurrence,
  // the next run of the agent catches the following one.
  const seen = new Set<string>();
  return edits.filter((edit) => {
    if (seen.has(edit.original)) return false;
    seen.add(edit.original);
    return true;
  });
}

export const correctorSchema = z.object({
  edits: z.array(
    z.object({
      original: z
        .string()
        .describe('Exact text copied from the document, long enough to occur once.'),
      replacement: z.string(),
      kind: z.enum(['spelling', 'grammar', 'typography', 'style', 'clarity']),
      reason: z.string().describe('Short explanation for the visitor.'),
    }),
  ),
});

export function correctorPrompt({ text, lang }: DocContext) {
  return {
    system: `${SHARED_RULES}
You are the Corrector agent. Propose precise corrections: spelling, grammar, ${lang === 'fr' ? 'French typography (narrow no-break space before ; : ! ?, « » quotes), ' : ''}awkward or unclear phrasing, and sentences too long for a museum label (more than 30 words).
Each edit replaces one exact span of the document. Copy "original" character for character from the document, with just enough context to be unique. Keep the author's voice and meaning; do not rewrite text that is already correct. At most 15 edits. Write reasons in ${languageName(lang)}.`,
    user: `${documentBlock(text)}\n\nList your corrections.`,
  };
}

export function correctorFromAi(ai: z.infer<typeof correctorSchema>): DocEdit[] {
  return ai.edits.map((edit) => ({ id: makeId('edit'), agent: 'corrector', ...edit }));
}
