import type { DocAgentStatus, DocAnalyzeEvent, DocChatResponse } from '@museum/shared';
import { Body, Controller, Get, HttpCode, Post, Req, Res } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiProduces,
  ApiTags,
  ApiTooManyRequestsResponse,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { ErrorDto } from '../common/dto/error.dto';
import { DocAgentService } from './docagent.service';
import { DocAnalyzeDto, DocChatDto } from './dto/docagent.dto';

@ApiTags('docagent')
@Controller('docagent')
export class DocAgentController {
  constructor(private readonly docagent: DocAgentService) {}

  @Get('status')
  @ApiOperation({ summary: 'Whether Claude is connected, and the agents available' })
  status(): DocAgentStatus {
    return this.docagent.status();
  }

  @Post('analyze')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Run the five agents on a document (Server-Sent Events)',
    description:
      'Streams `agent` events as each agent starts and finishes, then one `report` event with the full DocReport, or an `error` event.',
  })
  @ApiProduces('text/event-stream')
  @ApiBadRequestResponse({ type: ErrorDto })
  @ApiTooManyRequestsResponse({ type: ErrorDto })
  async analyze(
    @Body() body: DocAnalyzeDto,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    const abort = new AbortController();
    req.on('close', () => abort.abort());
    const send = (event: DocAnalyzeEvent) => {
      if (!res.writableEnded) res.write(`data: ${JSON.stringify(event)}\n\n`);
    };

    try {
      const report = await this.docagent.analyze(body.text, body.lang, send, abort.signal);
      send({ type: 'report', report });
    } catch (error) {
      send({ type: 'error', message: (error as Error).message });
    }
    res.end();
  }

  @Post('chat')
  @HttpCode(200)
  @ApiOperation({ summary: 'Ask the Editor agent for a targeted change; returns proposed edits' })
  @ApiOkResponse({ description: 'DocChatResponse: a reply and edits to preview' })
  @ApiBadRequestResponse({ type: ErrorDto })
  @ApiTooManyRequestsResponse({ type: ErrorDto })
  chat(@Body() body: DocChatDto): Promise<DocChatResponse> {
    return this.docagent.chat(body.text, body.message, body.lang, body.history);
  }
}
