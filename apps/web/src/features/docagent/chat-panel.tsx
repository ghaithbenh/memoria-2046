import type { DocAgentMode } from '@museum/shared';
import { Send } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';

export interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  edits?: number;
  mode?: DocAgentMode;
}

interface Props {
  messages: ChatMessage[];
  busy: boolean;
  disabled: boolean;
  onSend: (message: string) => void;
  onReview: () => void;
}

const SUGGESTIONS = ['correct', 'kids', 'sheet', 'dates', 'summary', 'title'] as const;

/** Natural-language instructions to the Editor agent. */
export function ChatPanel({ messages, busy, disabled, onSend, onReview }: Props) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [messages.length, busy]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const message = draft.trim();
    if (!message || busy || disabled) return;
    onSend(message);
    setDraft('');
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        className="flex max-h-[26rem] min-h-[10rem] flex-col gap-2 overflow-y-auto"
        aria-live="polite"
        aria-relevant="additions"
      >
        {messages.length === 0 ? (
          <p className="vh-ash text-sm">{t('docagent.chat.empty')}</p>
        ) : null}
        {messages.map((message) => (
          <div key={message.id} className="da-bubble text-sm" data-role={message.role}>
            <span className="sr-only">
              {message.role === 'user' ? t('docagent.chat.you') : t('docagent.agents.editor.name')}{' '}
              :{' '}
            </span>
            {message.content}
            {message.edits ? (
              <button type="button" className="vh-btn vh-btn--cyan mt-2 flex" onClick={onReview}>
                {t('docagent.chat.review', { count: message.edits })}
              </button>
            ) : null}
          </div>
        ))}
        {busy ? (
          <p className="vh-mono vh-cyan text-[10px]" role="status">
            {t('docagent.chat.thinking')}
          </p>
        ) : null}
        <div ref={endRef} />
      </div>

      <ul className="flex flex-wrap gap-2" aria-label={t('docagent.chat.suggestions')}>
        {SUGGESTIONS.map((key) => (
          <li key={key}>
            <button
              type="button"
              className="vh-btn vh-btn--ghost !px-3 !text-[10px] !normal-case !tracking-normal"
              disabled={busy || disabled}
              onClick={() => onSend(t(`docagent.chat.ask.${key}`))}
            >
              {t(`docagent.chat.ask.${key}`)}
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={submit} className="flex gap-2">
        <label htmlFor="docagent-chat" className="sr-only">
          {t('docagent.chat.label')}
        </label>
        <input
          id="docagent-chat"
          className="da-input"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={disabled ? t('docagent.chat.needText') : t('docagent.chat.placeholder')}
          maxLength={1000}
          disabled={disabled}
          autoComplete="off"
        />
        <button
          type="submit"
          className="vh-btn vh-btn--cyan"
          disabled={busy || disabled || !draft.trim()}
          aria-label={t('docagent.chat.send')}
        >
          <Send className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
