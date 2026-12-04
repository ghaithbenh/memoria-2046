import { FinishReason, GoogleGenAI, ThinkingLevel } from '@google/genai';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as z from 'zod/v4';

/** Override with GEMINI_MODEL. */
export const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash';

export interface Prompt {
  system: string;
  user: string;
}

export interface AskOptions {
  /** `low` for quick, mechanical agents; `medium` when judgement matters. */
  effort: 'low' | 'medium' | 'high';
  maxTokens?: number;
  signal?: AbortSignal;
}

const THINKING: Record<AskOptions['effort'], ThinkingLevel> = {
  low: ThinkingLevel.LOW,
  medium: ThinkingLevel.MEDIUM,
  high: ThinkingLevel.HIGH,
};

/** Zod → plain JSON Schema for Gemini's `responseJsonSchema`. */
function jsonSchema(schema: z.ZodType): Record<string, unknown> {
  const converted = z.toJSONSchema(schema) as Record<string, unknown>;
  delete converted.$schema;
  return converted;
}

/**
 * One Gemini call per agent, with a typed JSON answer (structured output,
 * validated again with Zod). `available` is false without GEMINI_API_KEY:
 * agents then use their rules.
 */
@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);
  private readonly client: GoogleGenAI | null;
  readonly model: string;

  constructor(config: ConfigService) {
    const apiKey = config.get<string>('GEMINI_API_KEY')?.trim();
    this.model = config.get<string>('GEMINI_MODEL')?.trim() || DEFAULT_GEMINI_MODEL;
    this.client = apiKey ? new GoogleGenAI({ apiKey, httpOptions: { timeout: 60_000 } }) : null;
  }

  get available(): boolean {
    return this.client !== null;
  }

  async ask<Schema extends z.ZodType>(
    schema: Schema,
    prompt: Prompt,
    options: AskOptions,
  ): Promise<z.infer<Schema>> {
    if (!this.client) throw new Error('No GEMINI_API_KEY');

    const response = await this.client.models.generateContent({
      model: this.model,
      contents: prompt.user,
      config: {
        systemInstruction: prompt.system,
        responseMimeType: 'application/json',
        responseJsonSchema: jsonSchema(schema),
        maxOutputTokens: options.maxTokens ?? 16_000,
        thinkingConfig: { thinkingLevel: THINKING[options.effort] },
        abortSignal: options.signal,
      },
    });

    const blocked = response.promptFeedback?.blockReason;
    if (blocked) throw new Error(`Gemini blocked the request (${blocked})`);
    const finish = response.candidates?.[0]?.finishReason;
    if (finish === FinishReason.MAX_TOKENS) throw new Error('Answer cut off (MAX_TOKENS)');
    if (finish && finish !== FinishReason.STOP) throw new Error(`Gemini stopped: ${finish}`);

    const text = response.text;
    if (!text) throw new Error('Empty answer');
    const parsed = schema.safeParse(JSON.parse(text));
    if (!parsed.success) throw new Error('Answer did not match the schema');

    const usage = response.usageMetadata;
    this.logger.debug(
      `${this.model}: ${usage?.promptTokenCount ?? '?'} in / ${usage?.candidatesTokenCount ?? '?'} out`,
    );
    return parsed.data as z.infer<Schema>;
  }
}
