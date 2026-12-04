import type {
  DocAgentMode,
  DocAgentName,
  DocAgentStatus,
  DocAgentTrace,
  DocAnalyzeEvent,
  DocChatResponse,
  DocChatTurn,
  DocEdit,
  DocIssue,
  DocLang,
  DocReport,
} from '@museum/shared';
import { Injectable, Logger } from '@nestjs/common';
import { ExhibitsService } from '../exhibits/exhibits.service';
import { PrismaService } from '../prisma/prisma.service';
import { analystFromAi, analystPrompt, analystRules, analystSchema } from './engine/analyst';
import {
  archivistFromAi,
  archivistPrompt,
  archivistRules,
  archivistSchema,
} from './engine/archivist';
import {
  checkerPrompt,
  checkerRules,
  checkerSchema,
  similarExhibits,
  toIssues,
} from './engine/checker';
import type { CatalogueEntry, DocContext, RoomEntry } from './engine/context';
import {
  correctorFromAi,
  correctorPrompt,
  correctorRules,
  correctorSchema,
} from './engine/corrector';
import { editorFromAi, editorPrompt, editorRules, editorSchema } from './engine/editor';
import {
  synthesizerFromAi,
  synthesizerPrompt,
  synthesizerRules,
  synthesizerSchema,
} from './engine/synthesizer';
import { detectLanguage } from './engine/text';
import { DOCAGENT_MODEL, LlmService } from './llm.service';

const AGENTS: DocAgentName[] = [
  'analyst',
  'corrector',
  'checker',
  'archivist',
  'synthesizer',
  'editor',
];

type Emit = (event: DocAnalyzeEvent) => void;

/** Keeps edits that can really be applied: `original` must be in the text. */
export function validEdits(text: string, edits: DocEdit[]): DocEdit[] {
  const seen = new Set<string>();
  return edits.filter((edit) => {
    if (!edit.original || edit.original === edit.replacement || !text.includes(edit.original))
      return false;
    if (seen.has(edit.original)) return false;
    seen.add(edit.original);
    return true;
  });
}

/** Adds `extra` edits that do not overlap any `primary` edit in the text. */
export function mergeEdits(text: string, primary: DocEdit[], extra: DocEdit[]): DocEdit[] {
  const spans = primary.map((edit) => {
    const start = text.indexOf(edit.original);
    return [start, start + edit.original.length] as const;
  });
  const free = extra.filter((edit) => {
    const start = text.indexOf(edit.original);
    const end = start + edit.original.length;
    return !spans.some(([a, b]) => start < b && a < end);
  });
  return validEdits(text, [...primary, ...free]);
}

/**
 * The orchestrator. Analyst, Corrector, Consistency and Archivist read the
 * document in parallel; the Synthesis agent then reads their results.
 * Each agent asks Claude when a key is set and falls back to its rules.
 */
@Injectable()
export class DocAgentService {
  private readonly logger = new Logger(DocAgentService.name);

  constructor(
    private readonly llm: LlmService,
    private readonly exhibits: ExhibitsService,
    private readonly prisma: PrismaService,
  ) {}

  status(): DocAgentStatus {
    return {
      ai: this.llm.available,
      model: this.llm.available ? DOCAGENT_MODEL : null,
      agents: AGENTS,
    };
  }

  private async context(text: string, lang?: DocLang): Promise<DocContext> {
    let catalogue: CatalogueEntry[] = [];
    let rooms: RoomEntry[] = [];
    try {
      const [exhibits, roomRows] = await Promise.all([
        this.exhibits.findAllForGuide(),
        this.prisma.room.findMany({ select: { slug: true, name: true }, orderBy: { slug: 'asc' } }),
      ]);
      catalogue = exhibits.map(({ slug, title, year, summary, tags, roomSlug }) => ({
        slug,
        title,
        year,
        summary,
        tags,
        roomSlug,
      }));
      rooms = roomRows;
    } catch (error) {
      // Without the database the agents still work; only the catalogue checks are skipped.
      this.logger.warn(`Catalogue unavailable: ${(error as Error).message}`);
    }
    const detected = detectLanguage(text);
    return { text, lang: lang ?? (detected === 'unknown' ? 'fr' : detected), catalogue, rooms };
  }

  /** Runs one agent: Claude first when possible, its rules otherwise. */
  private async run<T>(
    agent: DocAgentName,
    emit: Emit,
    ai: (() => Promise<T>) | null,
    rules: () => T,
  ): Promise<{ value: T; trace: DocAgentTrace }> {
    emit({ type: 'agent', agent, state: 'running' });
    const started = Date.now();
    let value: T;
    let mode: DocAgentMode = 'rules';
    let note: string | undefined;

    if (ai && this.llm.available) {
      try {
        value = await ai();
        mode = 'ai';
      } catch (error) {
        note = (error as Error).message;
        this.logger.warn(`${agent} fell back to rules: ${note}`);
        value = rules();
      }
    } else {
      value = rules();
    }

    const trace: DocAgentTrace = {
      agent,
      mode,
      status: note ? 'fallback' : 'ok',
      ms: Date.now() - started,
      ...(note ? { note } : {}),
    };
    emit({ type: 'agent', agent, state: 'done', trace });
    return { value, trace };
  }

  async analyze(
    text: string,
    lang: DocLang | undefined,
    emit: Emit,
    signal?: AbortSignal,
  ): Promise<DocReport> {
    const ctx = await this.context(text, lang);
    const ask = this.llm.available ? this.llm : null;

    // The rule-based sheet anchors the checks (declared year, era, room).
    const rulesDraft = archivistRules(ctx);
    const rulesIssues = checkerRules(ctx, rulesDraft, similarExhibits(ctx, rulesDraft, text));

    const [analyst, corrector, checker, archivist] = await Promise.all([
      this.run(
        'analyst',
        emit,
        ask &&
          (async () =>
            analystFromAi(
              await ask.ask(analystSchema, analystPrompt(ctx), { effort: 'low', signal }),
              ctx,
            )),
        () => analystRules(ctx),
      ),
      this.run(
        'corrector',
        emit,
        ask &&
          (async () =>
            mergeEdits(
              text,
              correctorFromAi(
                await ask.ask(correctorSchema, correctorPrompt(ctx), { effort: 'low', signal }),
              ),
              correctorRules(ctx),
            )),
        () => validEdits(text, correctorRules(ctx)),
      ),
      this.run(
        'checker',
        emit,
        ask &&
          (async () => {
            const found = await ask.ask(checkerSchema, checkerPrompt(ctx, rulesIssues), {
              effort: 'medium',
              signal,
            });
            return toIssues([
              ...rulesIssues,
              ...found.issues.map((issue) => ({
                ...issue,
                excerpt: text.includes(issue.excerpt) ? issue.excerpt : undefined,
              })),
            ]);
          }),
        () => toIssues(rulesIssues),
      ),
      this.run(
        'archivist',
        emit,
        ask &&
          (async () =>
            archivistFromAi(
              await ask.ask(archivistSchema, archivistPrompt(ctx), { effort: 'low', signal }),
              ctx,
            )),
        () => rulesDraft,
      ),
    ]);

    const issues: DocIssue[] = checker.value;
    const input = {
      lang: ctx.lang,
      analysis: analyst.value,
      edits: corrector.value,
      issues,
      draft: archivist.value,
    };
    const synthesizer = await this.run(
      'synthesizer',
      emit,
      ask &&
        (async () =>
          synthesizerFromAi(
            await ask.ask(synthesizerSchema, synthesizerPrompt(input), { effort: 'low', signal }),
            input,
          )),
      () => synthesizerRules(input),
    );

    const trace = [
      analyst.trace,
      corrector.trace,
      checker.trace,
      archivist.trace,
      synthesizer.trace,
    ];
    return {
      mode: trace.some((entry) => entry.mode === 'ai') ? 'ai' : 'rules',
      lang: ctx.lang,
      analysis: analyst.value,
      edits: corrector.value,
      issues,
      draft: archivist.value,
      synthesis: synthesizer.value,
      similar: similarExhibits(ctx, archivist.value, text),
      trace,
    };
  }

  async chat(
    text: string,
    message: string,
    lang: DocLang | undefined,
    history: DocChatTurn[] = [],
  ): Promise<DocChatResponse> {
    const ctx = await this.context(text, lang);
    const { value, trace } = await this.run(
      'editor',
      () => undefined,
      this.llm.available
        ? async () =>
            editorFromAi(
              await this.llm.ask(editorSchema, editorPrompt(ctx, message, history), {
                effort: 'medium',
              }),
            )
        : null,
      () => editorRules(ctx, message),
    );
    return { mode: trace.mode, reply: value.reply, edits: validEdits(text, value.edits) };
  }
}
