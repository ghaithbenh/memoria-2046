// Usage: <BeyonderIntro getScene={() => sceneRef.current} onStep={step} onDone={finish} />
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useScramble } from '@/features/vision/use-scramble';
import '@/features/intro/intro.css';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

import { demoHand, type BeyonderScene } from './beyonder-scene';

type Line = 'hello' | 'carry' | 'one' | 'two' | 'open' | 'camera';

/** When each caption starts (ms). The figure performs during each one. */
const SCRIPT: { at: number; line: Line }[] = [
  { at: 0, line: 'hello' },
  { at: 3200, line: 'carry' },
  { at: 6400, line: 'one' },
  { at: 10400, line: 'two' },
  { at: 14400, line: 'open' },
  { at: 18200, line: 'camera' },
];
const END_MS = 21500;

interface Props {
  getScene: () => BeyonderScene | null;
  /** Moves the timeline by one year, so the demo flick really travels. */
  onStep: (delta: number) => void;
  onDone: () => void;
}

function Caption({ text, reduced }: { text: string; reduced: boolean }) {
  const shown = useScramble(text, true, reduced, 26);
  return (
    <p className="font-display text-2xl leading-snug sm:text-3xl" aria-hidden="true">
      {shown}
    </p>
  );
}

/**
 * The Beyonder introduces itself and performs each gesture with its own
 * light-hand before the camera starts. Skippable; Escape skips too.
 */
export function BeyonderIntro({ getScene, onStep, onDone }: Props) {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const [line, setLine] = useState<Line>('hello');
  const skipRef = useRef<HTMLButtonElement>(null);
  const callbacks = useRef({ getScene, onStep, onDone });
  callbacks.current = { getScene, onStep, onDone };

  const finish = useCallback(() => {
    const scene = callbacks.current.getScene();
    scene?.setHand(null);
    scene?.setHold(0);
    callbacks.current.onDone();
  }, []);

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
    let stopped = false;
    const timers: number[] = [];
    const frames: number[] = [];
    const at = (ms: number, run: () => void) => {
      if (!stopped) timers.push(window.setTimeout(run, ms));
    };
    const scene = () => callbacks.current.getScene();

    /** Animate `draw(p)` with p going 0 → 1 over `ms`. */
    const animate = (ms: number, draw: (p: number) => void, then?: () => void) => {
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / ms);
        draw(p);
        if (stopped) return;
        if (p < 1) frames.push(requestAnimationFrame(tick));
        else then?.();
      };
      frames.push(requestAnimationFrame(tick));
    };

    const flick = (kind: 'one' | 'two', delta: number, start: number) => {
      at(start, () => scene()?.setHand(demoHand(kind)));
      at(start + 1400, () =>
        animate(
          380,
          (p) => scene()?.setHand(demoHand(kind, p * p * 0.16)),
          () => callbacks.current.onStep(delta),
        ),
      );
      at(start + 2300, () => scene()?.setHand(demoHand(kind)));
    };

    SCRIPT.forEach(({ at: ms, line: next }) => at(ms, () => setLine(next)));
    at(150, () => scene()?.awaken());
    at(3400, () => scene()?.awaken());
    flick('one', 1, 6600);
    flick('two', -1, 10600);
    at(14600, () => scene()?.setHand(demoHand('open')));
    at(15400, () =>
      animate(1000, (p) => scene()?.setHold(p), () => {
        scene()?.awaken();
        at(400, () => scene()?.setHold(0));
      }),
    );
    at(18200, () => scene()?.setHand(null));
    at(END_MS, finish);

    return () => {
      stopped = true;
      timers.forEach((timer) => window.clearTimeout(timer));
      frames.forEach((frame) => cancelAnimationFrame(frame));
    };
  }, [reduced, finish]);

  const index = SCRIPT.findIndex((entry) => entry.line === line);

  return (
    <div
      role="region"
      aria-label={t('timeline.intro.label')}
      className="vh-panel pointer-events-auto absolute inset-x-4 top-52 z-20 mx-auto max-w-xl p-5 sm:p-6 lg:left-8 lg:right-auto lg:top-44 lg:mx-0 lg:w-[26rem]"
    >
      <p className="vh-mono vh-cyan text-[10px]">{t('timeline.intro.tag')}</p>

      {reduced ? (
        <ul className="mt-3 flex flex-col gap-2 text-base leading-relaxed">
          {SCRIPT.map(({ line: key }) => (
            <li key={key}>{t(`timeline.intro.${key}`)}</li>
          ))}
        </ul>
      ) : (
        <div className="mt-3 min-h-[5.5rem]">
          <Caption key={line} text={t(`timeline.intro.${line}`)} reduced={reduced} />
          {/* Screen readers hear each caption once, in full. */}
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {t(`timeline.intro.${line}`)}
          </p>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        {reduced ? (
          <span />
        ) : (
          <span className="intro-dots" aria-hidden="true">
            {SCRIPT.map((entry, i) => (
              <span key={entry.line} data-on={i <= index} />
            ))}
          </span>
        )}
        <button ref={skipRef} type="button" className="vh-btn" onClick={finish}>
          {reduced ? t('timeline.intro.start') : t('timeline.intro.skip')}
        </button>
      </div>
    </div>
  );
}
