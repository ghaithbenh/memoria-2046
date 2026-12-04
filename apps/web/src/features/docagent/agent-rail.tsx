import type { DocAgentTrace } from '@museum/shared';
import { useTranslation } from 'react-i18next';

import { AGENT_ICONS, PIPELINE } from './agents';

export type AgentState = { state: 'idle' | 'running' | 'done'; trace?: DocAgentTrace };

/** The five agents, lighting up as the server reports them. */
export function AgentRail({ agents }: { agents: Partial<Record<string, AgentState>> }) {
  const { t } = useTranslation();
  return (
    <ol
      className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5"
      aria-label={t('docagent.rail')}
    >
      {PIPELINE.map((name, index) => {
        const Icon = AGENT_ICONS[name];
        const entry = agents[name] ?? { state: 'idle' };
        const trace = entry.trace;
        return (
          <li key={name} className="da-agent" data-state={entry.state}>
            <span className="flex items-center gap-2">
              <span
                className="vh-led"
                data-tone={
                  entry.state === 'running'
                    ? 'cyan'
                    : trace?.status === 'fallback'
                      ? 'ember'
                      : entry.state === 'done'
                        ? 'gold'
                        : undefined
                }
                aria-hidden="true"
              />
              <span className="vh-mono vh-ash text-[10px]">0{index + 1}</span>
              <Icon className="ml-auto h-4 w-4 opacity-80" aria-hidden="true" />
            </span>
            <span className="truncate font-display text-base">
              {t(`docagent.agents.${name}.name`)}
            </span>
            <span className="vh-ash truncate text-xs">{t(`docagent.agents.${name}.role`)}</span>
            <span className="vh-mono text-[10px]" aria-live="off">
              {entry.state === 'running' ? (
                <span className="vh-cyan">{t('docagent.state.running')}</span>
              ) : trace ? (
                <span className={trace.mode === 'ai' ? 'vh-cyan' : 'vh-gold'}>
                  {trace.mode === 'ai' ? 'CLAUDE' : t('docagent.state.rules')} · {trace.ms} ms
                  {trace.status === 'fallback' ? ` · ${t('docagent.state.fallback')}` : ''}
                </span>
              ) : (
                <span className="vh-ash">{t('docagent.state.idle')}</span>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
