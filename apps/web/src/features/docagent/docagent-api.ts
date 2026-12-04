import type {
  DocAgentStatus,
  DocAnalyzeEvent,
  DocAnalyzeRequest,
  DocChatRequest,
  DocChatResponse,
  DocReport,
} from '@museum/shared';

import { API_URL, ApiError } from '@/lib/api';

async function failure(response: Response): Promise<ApiError> {
  const body = (await response.json().catch(() => null)) as { message?: string } | null;
  return new ApiError(response.status, body?.message ?? response.statusText);
}

export async function fetchStatus(signal?: AbortSignal): Promise<DocAgentStatus> {
  const response = await fetch(`${API_URL}/docagent/status`, { signal });
  if (!response.ok) throw await failure(response);
  return (await response.json()) as DocAgentStatus;
}

/**
 * Runs the agents. `onEvent` hears each agent start and finish as the server
 * streams them (Server-Sent Events over a POST, so read by hand).
 */
export async function analyze(
  request: DocAnalyzeRequest,
  onEvent: (event: DocAnalyzeEvent) => void,
  signal?: AbortSignal,
): Promise<DocReport> {
  const response = await fetch(`${API_URL}/docagent/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
    body: JSON.stringify(request),
    signal,
  });
  if (!response.ok || !response.body) throw await failure(response);

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  let report: DocReport | null = null;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    const frames = buffer.split('\n\n');
    buffer = frames.pop() ?? '';
    for (const frame of frames) {
      const data = frame
        .split('\n')
        .filter((line) => line.startsWith('data:'))
        .map((line) => line.slice(5).trim())
        .join('');
      if (!data) continue;
      const event = JSON.parse(data) as DocAnalyzeEvent;
      onEvent(event);
      if (event.type === 'report') report = event.report;
      if (event.type === 'error') throw new ApiError(500, event.message);
    }
  }
  if (!report) throw new ApiError(500, 'The analysis ended without a report');
  return report;
}

export async function chat(
  request: DocChatRequest,
  signal?: AbortSignal,
): Promise<DocChatResponse> {
  const response = await fetch(`${API_URL}/docagent/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  });
  if (!response.ok) throw await failure(response);
  return (await response.json()) as DocChatResponse;
}
