import type { NormalizedLandmark } from '@mediapipe/tasks-vision';
import { ArrowLeft, ArrowRight, ChevronRight, CircleHelp, Hand, Orbit, Play, Power } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';

import { Container } from '@/components/container';
import { Seo } from '@/components/seo';
import { BeyonderIntro } from '@/features/beyonder/beyonder-intro';
import { BeyonderScene } from '@/features/beyonder/beyonder-scene';
import type { HandGesture, NavCommand } from '@/features/gestures/gesture-interpreter';
import { useHandTracking, type TrackingStatus } from '@/features/gestures/use-hand-tracking';
import { BEYONDER_INTRO_KEY, hasSeen, markSeen } from '@/features/intro/use-first-visit';
import '@/features/vision/vision-hud.css';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useExhibits } from '@/lib/hooks';

const STATUS_TONE: Record<TrackingStatus, 'gold' | 'cyan' | 'ember' | undefined> = {
  off: undefined,
  loading: 'gold',
  active: 'cyan',
  denied: 'ember',
  unavailable: 'ember',
  error: 'ember',
};

const GESTURE_GLYPH: Record<HandGesture, string> = {
  none: '·',
  open: '✋',
  fist: '✊',
  point: '☝',
  victory: '✌',
  thumbUp: '👍',
  thumbDown: '👎',
  love: '🤟',
};

function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"], [role="slider"]'));
}

function HoldRing({ progress }: { progress: number }) {
  const circumference = 2 * Math.PI * 16;
  return (
    <svg viewBox="0 0 40 40" className="h-10 w-10 -rotate-90" aria-hidden="true">
      <circle cx="20" cy="20" r="16" fill="none" stroke="rgba(237,230,216,.15)" strokeWidth="3" />
      <circle
        cx="20"
        cy="20"
        r="16"
        fill="none"
        stroke="var(--vh-cyan)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - progress)}
      />
    </svg>
  );
}

export default function TimelinePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const { data, isPending, isError } = useExhibits();
  const exhibits = useMemo(() => [...(data ?? [])].sort((a, b) => a.year - b.year), [data]);

  const [index, setIndex] = useState(0);
  const [beyonderOn, setBeyonderOn] = useState(false);
  const [introPlaying, setIntroPlaying] = useState(false);
  const wakeAfterIntro = useRef(false);
  const wakeRef = useRef<HTMLButtonElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<BeyonderScene | null>(null);
  const indexRef = useRef(index);
  indexRef.current = index;

  const current = exhibits[index];
  const firstFuture = exhibits.findIndex((exhibit) => exhibit.era === 'FUTURE');

  const go = useCallback(
    (next: number) => setIndex(Math.max(0, Math.min(exhibits.length - 1, next))),
    [exhibits.length],
  );

  const step = useCallback(
    (delta: number) =>
      setIndex((i) => Math.max(0, Math.min(exhibits.length - 1, i + delta))),
    [exhibits.length],
  );

  const switchEra = useCallback(() => {
    if (firstFuture < 0) return;
    go(indexRef.current >= firstFuture ? 0 : firstFuture);
  }, [firstFuture, go]);

  const onCommand = useCallback(
    (command: NavCommand) => {
      const i = indexRef.current;
      if (command === 'next') step(1);
      else if (command === 'prev') step(-1);
      else if (command === 'switchEra') switchEra();
      else if (command === 'open' && exhibits[i]) navigate(`/exhibits/${exhibits[i].slug}`);
      else if (command === 'sleep') {
        setBeyonderOn(false);
        setAnnouncement(t('timeline.sleepAnnounce'));
      }
    },
    [exhibits, navigate, step, switchEra, t],
  );

  const onFrame = useCallback((landmarks: NormalizedLandmark[] | null, hold: number) => {
    sceneRef.current?.setHand(landmarks);
    sceneRef.current?.setHold(hold);
  }, []);

  const hand = useHandTracking({ enabled: beyonderOn, onFrame, onCommand });

  /** Plays the Beyonder's introduction; `wake` starts the camera afterwards. */
  const playIntro = (wake: boolean) => {
    wakeAfterIntro.current = wake;
    setBeyonderOn(false); // the demo hand must not fight the real one
    setIntroPlaying(true);
  };

  const endIntro = useCallback(() => {
    markSeen(BEYONDER_INTRO_KEY);
    setIntroPlaying(false);
    // Reset the flag so a second call (Escape + timer) cannot wake twice.
    if (wakeAfterIntro.current) {
      wakeAfterIntro.current = false;
      setBeyonderOn(true);
    }
    window.requestAnimationFrame(() => wakeRef.current?.focus());
  }, []);

  // 3D stage lifecycle.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    try {
      sceneRef.current = new BeyonderScene(stage);
      // Dev only: lets you drive the figure from the console without a camera.
      if (import.meta.env.DEV) Object.assign(window, { __beyonder: sceneRef.current });
    } catch {
      setWebglFailed(true);
      return;
    }
    return () => {
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setExhibits(
      exhibits.map(({ slug, year, era, imageUrl }) => ({ slug, year, era, imageUrl })),
    );
  }, [exhibits]);

  useEffect(() => sceneRef.current?.setReduced(reduced), [reduced]);

  useEffect(() => {
    sceneRef.current?.setFocus(index);
    const exhibit = exhibits[index];
    if (exhibit) {
      setAnnouncement(
        t('timeline.announce', {
          year: exhibit.year,
          title: exhibit.title,
          era: t(exhibit.era === 'PAST' ? 'era.past' : 'era.future'),
        }),
      );
    }
    // Announce only on moves, not on language changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, exhibits]);

  // Keyboard: arrows travel through the years.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (isTyping(event.target) || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowRight') step(1);
      else if (event.key === 'ArrowLeft') step(-1);
      else return;
      event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step]);

  // Never keep the camera on behind the visitor's back.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) setBeyonderOn(false);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const statusMessage =
    hand.status === 'denied'
      ? t('timeline.denied')
      : hand.status === 'unavailable'
        ? t('timeline.unavailable')
        : hand.status === 'error'
          ? t('timeline.trackingError')
          : null;

  useEffect(() => {
    if (statusMessage) setAnnouncement(statusMessage);
    else if (hand.status === 'active') setAnnouncement(t('timeline.awakeAnnounce'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hand.status]);

  const inFuture = firstFuture >= 0 && index >= firstFuture;

  return (
    <>
      <Seo title={t('timeline.seoTitle')} description={t('timeline.seoDescription')} />

      <section
        className="vision-hud relative rounded-none border-x-0 border-t-0 lg:h-[calc(100dvh-4rem)] lg:min-h-[40rem]"
        aria-labelledby="timeline-title"
      >

        <div className="pointer-events-none relative flex flex-col gap-4 p-4 sm:p-8 lg:h-full lg:justify-between lg:gap-0">
          {/* Top HUD ---------------------------------------------------------- */}
          <header className="relative z-10 flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-md">
              <p className="vh-mono vh-gold text-[11px]">{t('timeline.unit')}</p>
              <h1 id="timeline-title" className="mt-2 font-display text-3xl sm:text-5xl">
                {t('timeline.title')}
              </h1>
              <p className="vh-ash mt-2 hidden text-sm leading-relaxed sm:block">
                {t('timeline.lead')}
              </p>
            </div>

            <div className="vh-panel pointer-events-auto flex items-center gap-3 p-3">
              {hand.status === 'active' ? <HoldRing progress={hand.hold} /> : null}
              <dl className="vh-mono grid grid-cols-[auto_auto] gap-x-4 gap-y-1 text-[10px]">
                <dt className="vh-ash">{t('timeline.beyonder')}</dt>
                <dd className="flex items-center gap-2">
                  <span className="vh-led" data-tone={STATUS_TONE[hand.status]} aria-hidden="true" />
                  {t(`timeline.status.${hand.status}`)}
                </dd>
                {hand.status === 'active' ? (
                  <>
                    <dt className="vh-ash">{t('timeline.gesture')}</dt>
                    <dd>
                      <span aria-hidden="true">{GESTURE_GLYPH[hand.gesture]} </span>
                      {t(`timeline.gestures.${hand.gesture}`)}
                    </dd>
                  </>
                ) : null}
              </dl>
            </div>
          </header>

          {/* 3D stage: its own band on small screens, the whole backdrop on large ones. */}
          <div
            ref={stageRef}
            className="relative -mx-4 h-[22rem] sm:-mx-8 sm:h-[28rem] lg:absolute lg:inset-0 lg:mx-0 lg:h-auto"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(5,6,10,0.85)_100%)] lg:block"
            aria-hidden="true"
          />

          {/* Bottom HUD ------------------------------------------------------- */}
          <div className="pointer-events-auto relative z-10 grid gap-4 lg:grid-cols-[minmax(0,28rem)_1fr] lg:items-end">
            <div className="vh-panel p-4 sm:p-5">
              {isPending ? (
                <p className="vh-mono vh-ash text-xs">{t('timeline.loading')}</p>
              ) : isError ? (
                <p className="vh-danger text-sm">{t('timeline.error')}</p>
              ) : current ? (
                <>
                  <p
                    className={`vh-era ${current.era === 'PAST' ? 'vh-era--past' : 'vh-era--future'}`}
                  >
                    {t(current.era === 'PAST' ? 'era.past' : 'era.future')} · {current.year}
                  </p>
                  <h2 className="mt-2 font-display text-xl leading-snug sm:text-2xl">
                    {current.title}
                  </h2>
                  <p className="vh-ash mt-2 line-clamp-2 text-sm leading-relaxed">
                    {current.summary}
                  </p>
                  <Link to={`/exhibits/${current.slug}`} className="vh-btn mt-4">
                    {t('timeline.open')}
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </>
              ) : null}
            </div>

            <div className="flex flex-col gap-3 lg:items-end">
              <div className="flex w-full flex-wrap items-center gap-3 lg:justify-end">
                <button
                  type="button"
                  className="vh-btn vh-btn--ghost"
                  onClick={() => step(-1)}
                  disabled={index === 0}
                  aria-label={t('timeline.prev')}
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <label className="flex min-w-0 flex-1 items-center gap-3 lg:max-w-xs">
                  <span className="sr-only">{t('timeline.slider')}</span>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(0, exhibits.length - 1)}
                    value={index}
                    onChange={(event) => go(Number(event.target.value))}
                    aria-valuetext={current ? `${current.year} · ${current.title}` : undefined}
                    className="h-11 w-full cursor-pointer accent-[#5ce1e6]"
                    disabled={!exhibits.length}
                  />
                </label>
                <button
                  type="button"
                  className="vh-btn vh-btn--ghost"
                  onClick={() => step(1)}
                  disabled={index >= exhibits.length - 1}
                  aria-label={t('timeline.next')}
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={inFuture ? 'vh-btn' : 'vh-btn vh-btn--cyan'}
                  onClick={switchEra}
                  disabled={firstFuture < 0}
                >
                  <Orbit className="h-4 w-4" aria-hidden="true" />
                  {inFuture ? t('timeline.toPast') : t('timeline.toFuture')}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                <button
                  ref={wakeRef}
                  type="button"
                  className={beyonderOn ? 'vh-btn vh-btn--ghost' : 'vh-btn vh-btn--cyan'}
                  aria-pressed={beyonderOn}
                  onClick={() => {
                    if (beyonderOn) {
                      setBeyonderOn(false);
                      setAnnouncement(t('timeline.sleepAnnounce'));
                    } else if (!hasSeen(BEYONDER_INTRO_KEY) && !webglFailed) {
                      playIntro(true);
                    } else {
                      setBeyonderOn(true);
                    }
                  }}
                  disabled={introPlaying}
                >
                  {beyonderOn ? (
                    <Power className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Hand className="h-4 w-4" aria-hidden="true" />
                  )}
                  {beyonderOn ? t('timeline.sleep') : t('timeline.wake')}
                </button>
                {!webglFailed ? (
                  <button
                    type="button"
                    className="vh-btn vh-btn--ghost"
                    onClick={() => playIntro(beyonderOn)}
                    disabled={introPlaying}
                  >
                    <Play className="h-4 w-4" aria-hidden="true" />
                    {t('timeline.intro.replay')}
                  </button>
                ) : null}
                <Link to="/beyonder" className="vh-btn vh-btn--ghost">
                  <CircleHelp className="h-4 w-4" aria-hidden="true" />
                  {t('timeline.guideLink')}
                </Link>
                <details className="vh-panel group px-3 py-2 text-sm">
                  <summary className="vh-mono flex min-h-11 cursor-pointer items-center text-[11px]">
                    {t('timeline.legendTitle')}
                  </summary>
                  <ul className="mt-2 flex flex-col gap-1.5 pb-2 text-sm leading-relaxed">
                    <li>{t('timeline.legendOne')}</li>
                    <li>{t('timeline.legendTwo')}</li>
                    <li>{t('timeline.legendSwipe')}</li>
                    <li>{t('timeline.legendThumb')}</li>
                    <li>{t('timeline.legendOpen')}</li>
                    <li>{t('timeline.legendFist')}</li>
                    <li className="vh-ash">{t('timeline.legendKeyboard')}</li>
                  </ul>
                </details>
              </div>
              <p className="vh-ash max-w-md text-xs leading-relaxed lg:text-right">
                {statusMessage ? (
                  <span className="vh-danger">{statusMessage}</span>
                ) : webglFailed ? (
                  t('timeline.noWebgl')
                ) : (
                  t('timeline.privacy')
                )}
              </p>
            </div>
          </div>
        </div>

        {introPlaying ? (
          <BeyonderIntro
            getScene={() => sceneRef.current}
            onStep={step}
            onSwitchEra={switchEra}
            onDone={endIntro}
          />
        ) : null}

        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>
      </section>

      {/* Same journey as a plain list: for screen readers, no-WebGL devices and skimming. */}
      <Container size="wide" className="py-12 sm:py-16">
        <h2 className="font-display text-2xl sm:text-3xl">{t('timeline.listTitle')}</h2>
        <ol className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {exhibits.map((exhibit, i) => (
            <li key={exhibit.slug}>
              <Link
                to={`/exhibits/${exhibit.slug}`}
                className="flex min-h-11 items-baseline gap-3 rounded-md px-3 py-2 transition-colors hover:bg-foreground/5"
                aria-current={i === index ? 'true' : undefined}
              >
                <span
                  className={`font-mono text-sm ${exhibit.era === 'PAST' ? 'text-past' : 'text-future'}`}
                >
                  {exhibit.year}
                </span>
                <span>{exhibit.title}</span>
              </Link>
            </li>
          ))}
        </ol>
      </Container>
    </>
  );
}
