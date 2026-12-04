// Usage: <BeyonderIntro getScene={() => sceneRef.current} onStep={step} onSwitchEra={switchEra} onDone={finish} />
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useScramble } from '@/features/vision/use-scramble';
import { setVoicePreference, speak, stopSpeaking, voicePreference } from '@/features/voice/narrator';
import { VoiceToggle } from '@/features/voice/voice-toggle';
import '@/features/intro/intro.css';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

import { demoHand, type BeyonderScene, type DemoPose } from './beyonder-scene';

/** The script, in order. `min` is the shortest time a line stays (ms); with
 *  the voice on, a line also waits for the sentence to finish. */
const STEPS = [
  { line: 'hello', min: 2600 },
  { line: 'carry', min: 3400 },
  { line: 'how', min: 3800 },
  { line: 'one', min: 3800 },
  { line: 'two', min: 3800 },
  { line: 'thumb', min: 3600 },
  { line: 'open', min: 3400 },
  { line: 'fist', min: 3400 },
  { line: 'keyboard', min: 3000 },
  { line: 'ready', min: 2400 },
] as const;

type Line = (typeof STEPS)[number]['line'];

interface Props {
  getScene: () => BeyonderScene | null;
  /** Moves the timeline by one year, so the demo flicks really travel. */
  onStep: (delta: number) => void;
  /** Jumps to the other era, for the thumb demo. */
  onSwitchEra: () => void;
  onDone: () => void;
}

function Caption({ text, reduced }: { text: string; reduced: boolean }) {
  const shown = useScramble(text, true, reduced, 22);
  return (
    <p className="font-display text-2xl leading-snug sm:text-3xl" aria-hidden="true">
      {shown}
    </p>
  );
}

/**
 * The Beyonder introduces itself, out loud and in captions, and performs each
 * gesture with its own light-hand before the camera starts.
 */
export function BeyonderIntro({ getScene, onStep, onSwitchEra, onDone }: Props) {
  const { t, i18n } = useTranslation();
  const reduced = useReducedMotion();
  const [line, setLine] = useState<Line>('hello');
  const [voiceOn, setVoiceOn] = useState(voicePreference);
  const [voiceBlocked, setVoiceBlocked] = useState(false);
  const skipRef = useRef<HTMLButtonElement>(null);
  const live = useRef({ getScene, onStep, onSwitchEra, onDone, t, lang: i18n.language, voiceOn, line });
  live.current = { getScene, onStep, onSwitchEra, onDone, t, lang: i18n.language, voiceOn, line };
  const lineSignal = useRef<AbortController | null>(null);

  const finish = useCallback(() => {
    lineSignal.current?.abort();
    stopSpeaking();
    const scene = live.current.getScene();
    scene?.setHand(null);
    scene?.setHold(0);
    live.current.onDone();
  }, []);

  const say = useCallback(async (key: Line) => {
    lineSignal.current?.abort();
    const controller = new AbortController();
    lineSignal.current = controller;
    const { t: translate, lang } = live.current;
    const result = await speak(translate(`timeline.intro.${key}`), lang, controller.signal);
    if (result === 'blocked') setVoiceBlocked(true);
  }, []);

  const toggleVoice = () => {
    const next = voiceBlocked ? true : !voiceOn;
    setVoiceBlocked(false);
    setVoiceOn(next);
    setVoicePreference(next);
    if (next) void say(live.current.line);
    else {
      lineSignal.current?.abort();
      stopSpeaking();
    }
  };

  useEffect(() => {
    skipRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finish]);

  // The performance. Reduced motion: no performance, all captions at once.
  useEffect(() => {
    if (reduced) return;
    const controller = new AbortController();
    const { signal } = controller;
    const timers: number[] = [];
    const frames: number[] = [];
    const scene = () => live.current.getScene();
    const at = (ms: number, run: () => void) => {
      if (!signal.aborted) timers.push(window.setTimeout(run, ms));
    };
    const wait = (ms: number) => new Promise<void>((resolve) => at(ms, resolve));

    /** Animate `draw(p)` with p going 0 → 1 over `ms`. */
    const animate = (ms: number, draw: (p: number) => void, then?: () => void) => {
      const t0 = performance.now();
      const tick = (now: number) => {
        if (signal.aborted) return;
        const p = Math.min(1, (now - t0) / ms);
        draw(p);
        if (p < 1) frames.push(requestAnimationFrame(tick));
        else then?.();
      };
      frames.push(requestAnimationFrame(tick));
    };

    const flick = (kind: 'one' | 'two', delta: number) => {
      at(0, () => scene()?.setHand(demoHand(kind)));
      at(1300, () =>
        animate(
          380,
          (p) => scene()?.setHand(demoHand(kind, p * p * 0.16)),
          () => live.current.onStep(delta),
        ),
      );
      at(2200, () => scene()?.setHand(demoHand(kind)));
    };

    const holdDemo = (pose: DemoPose, then?: () => void) => {
      at(0, () => scene()?.setHand(demoHand(pose)));
      at(700, () =>
        animate(
          1000,
          (p) => scene()?.setHold(p),
          () => {
            scene()?.awaken();
            then?.();
            at(400, () => scene()?.setHold(0));
          },
        ),
      );
    };

    const perform: Partial<Record<Line, () => void>> = {
      hello: () => at(150, () => scene()?.awaken()),
      carry: () => at(200, () => scene()?.awaken()),
      how: () => at(0, () => scene()?.setHand(demoHand('open'))),
      one: () => flick('one', 1),
      two: () => flick('two', -1),
      // Thumb jumps to the other era; the fist demo jumps back, so the
      // visitor ends where they started.
      thumb: () => holdDemo('thumb', () => live.current.onSwitchEra()),
      open: () => holdDemo('open'),
      fist: () => holdDemo('fist', () => live.current.onSwitchEra()),
      keyboard: () => at(0, () => scene()?.setHand(null)),
    };

    void (async () => {
      for (const step of STEPS) {
        if (signal.aborted) return;
        setLine(step.line);
        perform[step.line]?.();
        await Promise.all([wait(step.min), live.current.voiceOn ? say(step.line) : null]);
        await wait(300);
      }
      if (!signal.aborted) finish();
    })();

    return () => {
      controller.abort();
      lineSignal.current?.abort();
      stopSpeaking();
      timers.forEach((timer) => window.clearTimeout(timer));
      frames.forEach((frame) => cancelAnimationFrame(frame));
    };
  }, [reduced, finish, say]);

  const index = STEPS.findIndex((entry) => entry.line === line);

  return (
    <div
      role="region"
      aria-label={t('timeline.intro.label')}
      className="vh-panel pointer-events-auto absolute inset-x-4 top-52 z-20 mx-auto max-w-xl p-5 sm:p-6 lg:left-8 lg:right-auto lg:top-44 lg:mx-0 lg:w-[26rem]"
    >
      <p className="vh-mono vh-cyan text-[10px]">{t('timeline.intro.tag')}</p>

      {reduced ? (
        <ul className="mt-3 flex max-h-[50vh] flex-col gap-2 overflow-y-auto text-base leading-relaxed">
          {STEPS.map(({ line: key }) => (
            <li key={key}>{t(`timeline.intro.${key}`)}</li>
          ))}
        </ul>
      ) : (
        <div className="mt-3 min-h-[6.5rem]">
          <Caption key={line} text={t(`timeline.intro.${line}`)} reduced={reduced} />
          {/* Screen readers hear each caption once, in full (the voice may be off). */}
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {t(`timeline.intro.${line}`)}
          </p>
        </div>
      )}

      {!reduced ? (
        <span className="intro-dots mt-4" aria-hidden="true">
          {STEPS.map((entry, i) => (
            <span key={entry.line} data-on={i <= index} />
          ))}
        </span>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
        {!reduced ? <VoiceToggle on={voiceOn} blocked={voiceBlocked} onToggle={toggleVoice} /> : null}
        <button ref={skipRef} type="button" className="vh-btn" onClick={finish}>
          {reduced ? t('timeline.intro.start') : t('timeline.intro.skip')}
        </button>
      </div>
    </div>
  );
}
