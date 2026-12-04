import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type * as z from 'zod/v4';

export const DOCAGENT_MODEL = 'claude-opus-5-5';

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

/**
 * One Claude call per agent, with a typed JSON answer (structured outputs).
 * `available` is false without ANTHROPIC_API_KEY: agents then use their rules.
 */
@Injectable()
export class LlmService {
  private readonly logger = new Logger(LlmService.name);
  private readonly client: Anthropic | null;

  constructor(config: ConfigService) {
    const apiKey = config.get<string>('ANTHROPIC_API_KEY')?.trim();
    this.client = apiKey ? new Anthropic({ apiKey, timeout: 60_000, maxRetries: 1 }) : null;
  }

  get available(): boolean {
    return this.client !== null;
  }

  async ask<Schema extends z.ZodType>(
    schema: Schema,
    prompt: Prompt,
    options: AskOptions,
  ): Promise<z.infer<Schema>> {
    if (!this.client) throw new Error('No ANTHROPIC_API_KEY');

    const response = await this.client.beta.messages.parse(
      {
        model: DOCAGENT_MODEL,
        max_tokens: options.maxTokens ?? 16_000,
        // A declined request is retried on the model Anthropic recommends.
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        system: prompt.system,
        messages: [{ role: 'user', content: prompt.user }],
        output_config: { effort: options.effort, format: betaZodOutputFormat(schema) },
      },
      { signal: options.signal },
    );

    if (response.stop_reason === 'refusal') throw new Error('Claude declined the request');
    if (response.stop_reason === 'max_tokens') throw new Error('Answer cut off (max_tokens)');
    if (!response.parsed_output) throw new Error('Answer did not match the schema');

    this.logger.debug(
      `${response.model}: ${response.usage.input_tokens} in / ${response.usage.output_tokens} out`,
    );
    return response.parsed_output as z.infer<Schema>;
  }
}
