import type { DocEdit } from '@museum/shared';
import { mergeEdits, validEdits } from '../../src/docagent/docagent.service';
import { analystRules } from '../../src/docagent/engine/analyst';
import { archivistRules } from '../../src/docagent/engine/archivist';
import { checkerRules, similarExhibits } from '../../src/docagent/engine/checker';
import type { DocContext } from '../../src/docagent/engine/context';
import { correctorRules } from '../../src/docagent/engine/corrector';
import { editorRules } from '../../src/docagent/engine/editor';
import { synthesizerRules } from '../../src/docagent/engine/synthesizer';
import { detectLanguage, isStopword, yearsIn } from '../../src/docagent/engine/text';

const ROOMS = [
  { slug: 'health', name: 'Health and Care' },
  { slug: 'space', name: 'Space and Exploration' },
];

const SHEET_FR = `La première greffe de cornée imprimée
Année : 2031
Époque : passé
Salle : santé

En 2033, des chercheurs ont réussi a imprimer une cornée humaine.  La greffe a rendu la vue a 3 millions de patients. Les les médecins ont utilisé des cellules du patient... en 2035, 5 millions de patients avaient retrouvé la vue.`;

function ctx(text: string, lang: 'fr' | 'en' = 'fr'): DocContext {
  return {
    text,
    lang,
    rooms: ROOMS,
    catalogue: [
      {
        slug: 'malaria-vaccine-2021',
        title: 'Another Layer Under the Bed Net',
        year: 2021,
        summary: 'The WHO recommended the RTS,S malaria vaccine for children.',
        tags: ['malaria', 'vaccines', 'children'],
        roomSlug: 'health',
      },
    ],
  };
}

const edit = (original: string, replacement: string): DocEdit => ({
  id: original,
  agent: 'corrector',
  kind: 'spelling',
  original,
  replacement,
  reason: '',
});

describe('DocAgent text tools', () => {
  it('detects the language', () => {
    expect(detectLanguage('Les chercheurs ont imprimé une cornée pour les patients.')).toBe('fr');
    expect(detectLanguage('The researchers printed a cornea for the patients.')).toBe('en');
  });

  it('keeps French and English stopword lists separate', () => {
    expect(isStopword('avaient', 'fr')).toBe(true);
    expect(isStopword('the', 'en')).toBe(true);
    expect(isStopword('the', 'fr')).toBe(false);
  });

  it('finds years without reading numbers as years', () => {
    expect(yearsIn('En 2033 puis en 2035, 1 200,5 euros')).toEqual([2033, 2035]);
  });
});

describe('Corrector rules', () => {
  const originals = correctorRules(ctx(SHEET_FR)).map(
    (item) => `${item.original}→${item.replacement}`,
  );

  it('fixes repeated words, spacing, "a" for "à" and typography', () => {
    expect(originals).toEqual(
      expect.arrayContaining([
        'Les les→Les',
        'réussi a→réussi à',
        'vue a→vue à',
        '...→…',
        '. en→. En',
      ]),
    );
    expect(originals.some((item) => item.startsWith('.  L'))).toBe(true);
  });

  it('only proposes edits whose original is in the text', () => {
    for (const item of correctorRules(ctx(SHEET_FR))) expect(SHEET_FR).toContain(item.original);
  });

  it('fixes English misspellings with the case kept', () => {
    const edits = correctorRules(ctx('Reasearch teams were succesful.', 'en'));
    expect(edits.map((item) => item.replacement)).toEqual(
      expect.arrayContaining(['Research', 'successful']),
    );
  });
});

describe('Archivist rules', () => {
  it('reads the header lines and the title', () => {
    const draft = archivistRules(ctx(SHEET_FR));
    expect(draft).toMatchObject({
      title: 'La première greffe de cornée imprimée',
      year: 2031,
      era: 'FUTURE',
      roomSlug: 'health',
    });
    expect(draft.missing).toContain('imageAlt');
  });
});

describe('Checker rules', () => {
  const context = ctx(SHEET_FR);
  const draft = archivistRules(context);
  const issues = checkerRules(context, draft, similarExhibits(context, draft, SHEET_FR));

  it('flags the declared year against the text', () => {
    expect(issues).toContainEqual(
      expect.objectContaining({ kind: 'contradiction', excerpt: '2033' }),
    );
  });

  it('flags an era that does not match the year', () => {
    expect(issues).toContainEqual(expect.objectContaining({ kind: 'era', severity: 'error' }));
  });

  it('flags two figures for the same quantity, not a year next to a number', () => {
    const clash = issues.find((issue) => issue.message.includes('millions patients'));
    expect(clash?.message).toContain('3 et 5');
  });

  it('reports a sheet with no year as blocking', () => {
    const noYear = ctx('Une invention sans date.');
    const found = checkerRules(noYear, archivistRules(noYear), []);
    expect(found).toContainEqual(expect.objectContaining({ kind: 'missing', severity: 'error' }));
  });
});

describe('Synthesis and orchestration', () => {
  it('scores lower when there are more problems', () => {
    const context = ctx(SHEET_FR);
    const draft = archivistRules(context);
    const base = { lang: 'fr' as const, analysis: analystRules(context), edits: [], draft };
    const clean = synthesizerRules({ ...base, issues: [] });
    const broken = synthesizerRules({
      ...base,
      issues: [{ id: '1', agent: 'checker', severity: 'error', kind: 'era', message: 'x' }],
    });
    expect(broken.score).toBeLessThan(clean.score);
  });

  it('drops edits that cannot be applied and keeps primary edits on overlap', () => {
    const text = 'Le dévelopement rapide';
    expect(validEdits(text, [edit('absent', 'x'), edit('rapide', 'rapide')])).toEqual([]);
    const merged = mergeEdits(
      text,
      [edit('dévelopement rapide', 'développement rapide')],
      [edit('dévelopement', 'développement'), edit('Le', 'La')],
    );
    expect(merged.map((item) => item.original)).toEqual(['dévelopement rapide', 'Le']);
  });

  it('answers chat intents offline with applicable edits', () => {
    const answer = editorRules(ctx(SHEET_FR), 'Corrige les fautes');
    expect(answer.edits.length).toBeGreaterThan(3);
    const sheet = editorRules(ctx(SHEET_FR), 'Mets le texte en fiche');
    expect(sheet.edits[0]?.replacement).toContain('Titre : La première greffe');
  });
});
