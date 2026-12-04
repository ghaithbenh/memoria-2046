import type { DocAgentStatus, DocChatTurn, DocEdit, DocLang, DocReport } from '@museum/shared';
import { FileDown, FileText, FileUp, Play, RotateCcw, Trash2, Undo2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type DragEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { Container } from '@/components/container';
import { Seo } from '@/components/seo';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AgentRail, type AgentState } from '@/features/docagent/agent-rail';
import { PIPELINE } from '@/features/docagent/agents';
import { ChatPanel, type ChatMessage } from '@/features/docagent/chat-panel';
import { analyze, chat, fetchStatus } from '@/features/docagent/docagent-api';
import { applyAll, applyEdit, isApplicable } from '@/features/docagent/edits';
import {
  download,
  slugify,
  toExhibitJson,
  toMarkdown,
  type ReportLabels,
} from '@/features/docagent/export';
import { ACCEPTED_FILES, ImportError, readDocument } from '@/features/docagent/import-file';
import {
  EditsPanel,
  IssuesPanel,
  SheetPanel,
  SynthesisPanel,
} from '@/features/docagent/report-panels';
import { ReviewPane } from '@/features/docagent/review-pane';
import { SAMPLES } from '@/features/docagent/samples';
import '@/features/docagent/docagent.css';
import '@/features/vision/vision-hud.css';

const MAX_CHARS = 20_000;
type Tab = 'synthesis' | 'edits' | 'issues' | 'sheet' | 'chat';

/** Keeps one copy of each original text: the newest proposal wins. */
function mergePending(current: DocEdit[], incoming: DocEdit[]): DocEdit[] {
  const originals = new Set(incoming.map((edit) => edit.original));
  return [...current.filter((edit) => !originals.has(edit.original)), ...incoming];
}

/**
 * DocAgent: the curator's workshop. A draft exhibit sheet goes through five
 * agents; every change they suggest is previewed and accepted one by one.
 */
export default function DocAgentPage() {
  const { t, i18n } = useTranslation();
  const lang: DocLang = i18n.language.startsWith('en') ? 'en' : 'fr';

  const [text, setText] = useState('');
  const [past, setPast] = useState<string[]>([]);
  const [report, setReport] = useState<DocReport | null>(null);
  const [analyzedText, setAnalyzedText] = useState<string | null>(null);
  const [pending, setPending] = useState<DocEdit[]>([]);
  const [agents, setAgents] = useState<Partial<Record<string, AgentState>>>({});
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<'write' | 'review'>('write');
  const [tab, setTab] = useState<Tab>('synthesis');
  const [announce, setAnnounce] = useState('');
  const [status, setStatus] = useState<DocAgentStatus | 'offline' | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatBusy, setChatBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);

  useEffect(() => {
    const controller = new AbortController();
    fetchStatus(controller.signal)
      .then(setStatus)
      .catch(() => {
        if (!controller.signal.aborted) setStatus('offline');
      });
    return () => controller.abort();
  }, []);

  useEffect(() => () => abortRef.current?.abort(), []);

  const commit = useCallback(
    (next: string) => {
      setPast((list) => [...list.slice(-40), text]);
      setText(next);
    },
    [text],
  );

  const live = pending.filter((edit) => isApplicable(text, edit));
  const stale = report !== null && analyzedText !== text;

  const accept = (edit: DocEdit) => {
    commit(applyEdit(text, edit));
    setPending((list) => list.filter((item) => item.id !== edit.id));
    setAnnounce(t('docagent.announce.accepted'));
  };
  const reject = (edit: DocEdit) => {
    setPending((list) => list.filter((item) => item.id !== edit.id));
    setAnnounce(t('docagent.announce.rejected'));
  };
  const acceptAll = () => {
    const result = applyAll(text, live);
    commit(result.text);
    setPending((list) => list.filter((item) => !result.applied.includes(item.id)));
    setAnnounce(t('docagent.announce.acceptedAll', { count: result.applied.length }));
  };
  const undo = () => {
    const previous = past[past.length - 1];
    if (previous === undefined) return;
    setPast((list) => list.slice(0, -1));
    setText(previous);
    setAnnounce(t('docagent.announce.undone'));
  };

  const load = (next: string) => {
    commit(next.slice(0, MAX_CHARS));
    setReport(null);
    setPending([]);
    setAgents({});
    setView('write');
    setError(null);
  };

  const run = async () => {
    if (!text.trim() || running) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setRunning(true);
    setError(null);
    setAgents(Object.fromEntries(PIPELINE.map((name) => [name, { state: 'idle' }])));
    setAnnounce(t('docagent.announce.running'));
    const snapshot = text;
    try {
      const result = await analyze(
        { text: snapshot, lang },
        (event) => {
          if (event.type !== 'agent') return;
          setAgents((current) => ({
            ...current,
            [event.agent]:
              event.state === 'running'
                ? { state: 'running' }
                : { state: 'done', trace: event.trace },
          }));
        },
        controller.signal,
      );
      setReport(result);
      setAnalyzedText(snapshot);
      setPending((list) =>
        mergePending(
          list.filter((edit) => edit.agent === 'editor'),
          result.edits,
        ),
      );
      if (result.edits.length) setView('review');
      setTab('synthesis');
      setAnnounce(
        t('docagent.announce.done', {
          score: result.synthesis.score,
          edits: result.edits.length,
          issues: result.issues.length,
        }),
      );
    } catch (caught) {
      if (controller.signal.aborted) return;
      setError(t('docagent.errors.analyze'));
      setAnnounce(t('docagent.errors.analyze'));
      setAgents({});
      console.error(caught);
    } finally {
      if (abortRef.current === controller) setRunning(false);
    }
  };

  const send = async (message: string) => {
    const user: ChatMessage = { id: nextId.current++, role: 'user', content: message };
    const history: DocChatTurn[] = messages
      .slice(-8)
      .map(({ role, content }) => ({ role, content }));
    setMessages((list) => [...list, user]);
    setChatBusy(true);
    try {
      const answer = await chat({ text, message, lang, history });
      setMessages((list) => [
        ...list,
        {
          id: nextId.current++,
          role: 'assistant',
          content: answer.reply,
          edits: answer.edits.length,
          mode: answer.mode,
        },
      ]);
      if (answer.edits.length) setPending((list) => mergePending(list, answer.edits));
      setAnnounce(
        answer.edits.length
          ? t('docagent.chat.review', { count: answer.edits.length })
          : answer.reply,
      );
    } catch {
      setMessages((list) => [
        ...list,
        { id: nextId.current++, role: 'assistant', content: t('docagent.errors.chat') },
      ]);
    } finally {
      setChatBusy(false);
    }
  };

  const importFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      load(await readDocument(file));
      setAnnounce(t('docagent.announce.imported', { name: file.name }));
    } catch (caught) {
      const reason = caught instanceof ImportError ? caught.reason : 'broken';
      setError(t(`docagent.errors.import.${reason}`));
    }
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(false);
    void importFile(event.dataTransfer.files[0]);
  };

  const labels: ReportLabels = {
    report: t('docagent.export.report'),
    generated: t('docagent.export.generated'),
    score: t('docagent.synthesis.readiness'),
    verdict: t('docagent.export.verdict'),
    strengths: t('docagent.synthesis.strengths'),
    priorities: t('docagent.synthesis.priorities'),
    sheet: t('docagent.tabs.sheet'),
    issues: t('docagent.tabs.issues'),
    analysis: t('docagent.synthesis.summary'),
    text: t('docagent.export.text'),
    stats: t('docagent.export.stats'),
    fields: {
      title: t('docagent.fields.title'),
      year: t('docagent.fields.year'),
      era: t('docagent.fields.era'),
      room: t('docagent.fields.room'),
      tags: t('docagent.fields.tags'),
      summary: t('docagent.fields.summary'),
      impact: t('docagent.fields.impact'),
      imageAlt: t('docagent.fields.imageAlt'),
    },
  };
  const baseName = report ? slugify(report.draft.title, report.draft.year) : 'docagent';

  const aiOnline = status !== null && status !== 'offline' && status.ai;

  return (
    <>
      <Seo title={t('docagent.seoTitle')} description={t('docagent.seoDescription')} />
      <div className="vision-hud rounded-none border-x-0 border-t-0">
        <div className="vh-grid" aria-hidden="true" />
        <Container size="wide" className="relative py-10 sm:py-14">
          <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="vh-mono vh-cyan text-[11px]">{t('docagent.eyebrow')}</p>
              <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
                {t('docagent.title')}
              </h1>
              <p className="vh-ash mt-4 max-w-2xl text-base leading-relaxed sm:text-lg">
                {t('docagent.lead')}
              </p>
            </div>
            <p
              className="vh-panel vh-mono flex items-center gap-2 self-start px-3 py-2 text-[10px] lg:self-end"
              role="status"
            >
              <span
                className="vh-led"
                data-tone={status === 'offline' ? 'ember' : aiOnline ? 'cyan' : 'gold'}
                aria-hidden="true"
              />
              {status === null
                ? t('docagent.mode.checking')
                : status === 'offline'
                  ? t('docagent.mode.offline')
                  : aiOnline
                    ? t('docagent.mode.ai', { model: status.model })
                    : t('docagent.mode.rules')}
            </p>
          </header>

          <div className="mt-8">
            <AgentRail agents={agents} />
          </div>

          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {announce}
          </p>
          {error ? (
            <p className="vh-panel vh-danger mt-4 p-3 text-sm" role="alert">
              {error}
            </p>
          ) : null}

          <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            {/* Document ------------------------------------------------------ */}
            <section aria-labelledby="docagent-doc" className="flex min-w-0 flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="docagent-doc" className="mr-auto font-display text-2xl">
                  {t('docagent.document')}
                </h2>
                <div
                  className="flex rounded-md border border-[var(--vh-line)] p-0.5"
                  role="group"
                  aria-label={t('docagent.view.label')}
                >
                  {(['write', 'review'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={view === mode}
                      onClick={() => setView(mode)}
                      className={`vh-mono min-h-11 rounded px-3 text-[10px] ${view === mode ? 'bg-[rgba(92,225,230,0.12)] text-[var(--vh-cyan)]' : 'vh-ash'}`}
                    >
                      {t(`docagent.view.${mode}`)}
                      {mode === 'review' && live.length ? ` (${live.length})` : ''}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept={ACCEPTED_FILES}
                  className="sr-only"
                  tabIndex={-1}
                  aria-hidden="true"
                  onChange={(event) => {
                    void importFile(event.target.files?.[0]);
                    event.target.value = '';
                  }}
                />
                <button
                  type="button"
                  className="vh-btn vh-btn--ghost"
                  onClick={() => fileRef.current?.click()}
                >
                  <FileUp className="h-4 w-4" aria-hidden="true" />
                  {t('docagent.actions.import')}
                </button>
                <button
                  type="button"
                  className="vh-btn vh-btn--ghost"
                  onClick={() => load(SAMPLES[lang])}
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  {t('docagent.actions.sample')}
                </button>
                <button
                  type="button"
                  className="vh-btn vh-btn--ghost"
                  onClick={undo}
                  disabled={past.length === 0}
                >
                  <Undo2 className="h-4 w-4" aria-hidden="true" />
                  {t('docagent.actions.undo')}
                </button>
                <button
                  type="button"
                  className="vh-btn vh-btn--ghost"
                  onClick={() => load('')}
                  disabled={!text}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  {t('docagent.actions.clear')}
                </button>
              </div>

              {view === 'write' ? (
                <div
                  className="da-drop"
                  data-over={dragOver}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={onDrop}
                >
                  <label htmlFor="docagent-text" className="sr-only">
                    {t('docagent.editorLabel')}
                  </label>
                  <textarea
                    id="docagent-text"
                    className="da-editor"
                    value={text}
                    maxLength={MAX_CHARS}
                    spellCheck
                    lang={lang}
                    placeholder={t('docagent.placeholder')}
                    onChange={(event) => setText(event.target.value)}
                    onBlur={() =>
                      setPast((list) =>
                        list[list.length - 1] === text ? list : [...list.slice(-40), text],
                      )
                    }
                    aria-describedby="docagent-count"
                  />
                </div>
              ) : live.length === 0 ? (
                <div className="da-review">
                  <p className="vh-ash">{t('docagent.review.empty')}</p>
                  <hr className="my-3 border-[var(--vh-line)]" />
                  {text}
                </div>
              ) : (
                <ReviewPane text={text} edits={live} onAccept={accept} onReject={reject} />
              )}

              <div className="flex flex-wrap items-center gap-3">
                <span id="docagent-count" className="vh-mono vh-ash text-[10px]">
                  {t('docagent.count', { count: text.length, max: MAX_CHARS })}
                </span>
                {stale ? (
                  <span className="vh-mono vh-gold text-[10px]">{t('docagent.stale')}</span>
                ) : null}
                <button
                  type="button"
                  className="vh-btn vh-btn--cyan ml-auto"
                  onClick={() => void run()}
                  disabled={running || !text.trim()}
                >
                  {stale ? (
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Play className="h-4 w-4" aria-hidden="true" />
                  )}
                  {running
                    ? t('docagent.actions.running')
                    : stale
                      ? t('docagent.actions.rerun')
                      : t('docagent.actions.run')}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-[var(--vh-line)] pt-3">
                <span className="vh-mono vh-ash mr-1 text-[10px]">
                  {t('docagent.export.label')}
                </span>
                <button
                  type="button"
                  className="vh-btn vh-btn--ghost"
                  disabled={!report}
                  onClick={() =>
                    report &&
                    download(
                      `${baseName}-rapport.md`,
                      toMarkdown(report, text, labels),
                      'text/markdown',
                    )
                  }
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  {t('docagent.export.md')}
                </button>
                <button
                  type="button"
                  className="vh-btn vh-btn--ghost"
                  disabled={!report}
                  onClick={() =>
                    report &&
                    download(
                      `${baseName}.json`,
                      `${JSON.stringify(toExhibitJson(report.draft), null, 2)}\n`,
                      'application/json',
                    )
                  }
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  {t('docagent.export.json')}
                </button>
                <button
                  type="button"
                  className="vh-btn vh-btn--ghost"
                  disabled={!text}
                  onClick={() => download(`${baseName}.txt`, text, 'text/plain')}
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  {t('docagent.export.txt')}
                </button>
              </div>
            </section>

            {/* Results ------------------------------------------------------- */}
            <section aria-labelledby="docagent-results" className="min-w-0">
              <h2 id="docagent-results" className="sr-only">
                {t('docagent.results')}
              </h2>
              <Tabs value={tab} onValueChange={(value) => setTab(value as Tab)} className="da-tabs">
                <TabsList>
                  <TabsTrigger value="synthesis">{t('docagent.tabs.synthesis')}</TabsTrigger>
                  <TabsTrigger value="edits">
                    {t('docagent.tabs.edits')}
                    {live.length ? ` · ${live.length}` : ''}
                  </TabsTrigger>
                  <TabsTrigger value="issues">
                    {t('docagent.tabs.issues')}
                    {report?.issues.length ? ` · ${report.issues.length}` : ''}
                  </TabsTrigger>
                  <TabsTrigger value="sheet">{t('docagent.tabs.sheet')}</TabsTrigger>
                  <TabsTrigger value="chat">{t('docagent.tabs.chat')}</TabsTrigger>
                </TabsList>
                <div className="vh-panel mt-3 p-4 sm:p-5">
                  {(['synthesis', 'issues', 'sheet'] as const).map((value) => (
                    <TabsContent key={value} value={value} className="mt-0">
                      {!report ? (
                        <p className="vh-ash text-sm leading-relaxed">
                          {running ? t('docagent.actions.running') : t('docagent.empty')}
                        </p>
                      ) : value === 'synthesis' ? (
                        <SynthesisPanel report={report} />
                      ) : value === 'issues' ? (
                        <IssuesPanel issues={report.issues} />
                      ) : (
                        <SheetPanel report={report} />
                      )}
                    </TabsContent>
                  ))}
                  <TabsContent value="edits" className="mt-0">
                    <EditsPanel
                      text={text}
                      edits={pending}
                      onAccept={accept}
                      onReject={reject}
                      onAcceptAll={acceptAll}
                    />
                  </TabsContent>
                  <TabsContent value="chat" className="mt-0" forceMount hidden={tab !== 'chat'}>
                    <ChatPanel
                      messages={messages}
                      busy={chatBusy}
                      disabled={!text.trim()}
                      onSend={(message) => void send(message)}
                      onReview={() => setView('review')}
                    />
                  </TabsContent>
                </div>
              </Tabs>
            </section>
          </div>

          <details className="vh-panel mt-10 px-4 py-1 text-sm">
            <summary className="flex min-h-11 cursor-pointer items-center font-medium">
              {t('docagent.how.title')}
            </summary>
            <ol className="vh-ash flex list-decimal flex-col gap-2 pb-4 pl-5 leading-relaxed">
              {(['1', '2', '3', '4'] as const).map((key) => (
                <li key={key}>{t(`docagent.how.s${key}`)}</li>
              ))}
            </ol>
          </details>
        </Container>
      </div>
    </>
  );
}
