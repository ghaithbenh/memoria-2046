// Usage: {intro.show ? <SiteIntro onDone={intro.done} /> : null}
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

import { useScramble } from '@/features/vision/use-scramble';
import '@/features/vision/vision-hud.css';
import './intro.css';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

/** Stage start times, in ms. */
const STAGES = [0, 2600, 6800, 11600] as const;
const END_MS = 15000;
const YEARS_MS = 3800;

function ScrambleText({ text, reduced, className }: { text: string; reduced: boolean; className?: string }) {
  const shown = useScramble(text, true, reduced, 30);
  return <span className={className}>{shown}</span>;
}

function YearCounter({ reduced }: { reduced: boolean }) {
  const [year, setYear] = useState(reduced ? 2046 : 2006);
  const [progress, setProgress] = useState(reduced ? 1 : 0);

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / YEARS_MS);
      const eased = 1 - Math.pow(1 - p, 2);
      setProgress(eased);
      setYear(Math.round(2006 + eased * 40));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  return (
    <div className="flex flex-col items-center gap-6">
      <span className={`intro-year ${year <= 2026 ? 'vh-gold' : 'vh-cyan'}`}>{year}</span>
      <span className="intro-progress">
        <span style={{ width: `${progress * 100}%` }} />
      </span>
    </div>
  );
}

/**
 * Full-screen opening sequence for a first visit: archive boot, forty years
 * counting up, the premise, then the museum. Skippable at any time.
 */
export function SiteIntro({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const skipRef = useRef<HTMLButtonElement>(null);
  const enterRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<Element | null>(null);

  const finish = useCallback(() => {
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(onDone, reduced ? 0 : 600);
  }, [leaving, onDone, reduced]);

  // Modal behaviour: page behind is inert and does not scroll.
  useEffect(() => {
    returnFocus.current = document.activeElement;
    const root = document.getElementById('root');
    root?.setAttribute('inert', '');
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    skipRef.current?.focus();
    return () => {
      root?.removeAttribute('inert');
      document.body.style.overflow = overflow;
      const main = document.getElementById('main-content');
      (returnFocus.current instanceof HTMLElement && returnFocus.current !== document.body
        ? returnFocus.current
        : main
      )?.focus();
    };
  }, []);

  // The sequence. Reduced motion: one still screen, the visitor decides.
  useEffect(() => {
    if (reduced) {
      setStage(STAGES.length - 1);
      return;
    }
    const timers = STAGES.slice(1).map((at, i) => window.setTimeout(() => setStage(i + 1), at));
    timers.push(window.setTimeout(finish, END_MS));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
    // `finish` changes when leaving starts; the schedule must not restart.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  useEffect(() => {
    if (stage === STAGES.length - 1) enterRef.current?.focus();
  }, [stage]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      finish();
    } else if (event.key === 'Tab') {
      // Keep focus inside the intro.
      const buttons = [skipRef.current, enterRef.current].filter(Boolean) as HTMLElement[];
      const at = buttons.indexOf(document.activeElement as HTMLElement);
      event.preventDefault();
      buttons[(at + (event.shiftKey ? buttons.length - 1 : 1)) % buttons.length]?.focus();
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-intro-title"
      aria-describedby="site-intro-text"
      className="vision-hud intro-screen"
      data-leaving={leaving}
      onKeyDown={onKeyDown}
    >
      <div className="vh-grid" aria-hidden="true" />
      <h2 id="site-intro-title" className="sr-only">
        {t('intro.label')}
      </h2>
      {/* Screen readers get the whole story at once instead of the animation. */}
      <p id="site-intro-text" className="sr-only">
        {t('intro.boot')} {t('intro.story1')} {t('intro.story2')} {t('intro.welcome')}
      </p>

      <div className="flex min-h-[20rem] w-full max-w-3xl flex-col items-center justify-center gap-8 text-center" aria-hidden="true">
        {stage === 0 ? (
          <div className="flex flex-col items-center gap-4">
            <span className="vh-mono vh-ash text-[11px]">
              <ScrambleText text={t('intro.archive')} reduced={reduced} />
            </span>
            <span className="vh-mono vh-alert text-sm sm:text-base">
              <ScrambleText text={t('intro.boot')} reduced={reduced} />
            </span>
          </div>
        ) : null}

        {stage === 1 ? <YearCounter reduced={reduced} /> : null}

        {stage === 2 ? (
          <div className="flex flex-col items-center gap-5">
            <p className="intro-fade font-display text-3xl leading-tight sm:text-5xl">
              {t('intro.story1')}
            </p>
            <p className="intro-fade vh-ash max-w-xl text-base leading-relaxed [animation-delay:1.4s] sm:text-lg">
              {t('intro.story2')}
            </p>
          </div>
        ) : null}

        {stage === 3 && reduced ? (
          <div className="flex flex-col items-center gap-3">
            <p className="font-display text-2xl leading-tight sm:text-4xl">{t('intro.story1')}</p>
            <p className="vh-ash max-w-xl text-base leading-relaxed">{t('intro.story2')}</p>
          </div>
        ) : null}

        {stage === 3 ? (
          <div className="relative flex flex-col items-center gap-5">
            <span className="intro-orb absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
            <p className="intro-fade vh-mono vh-gold relative text-[11px]">{t('intro.welcome')}</p>
            <p className="intro-fade relative font-display text-5xl sm:text-7xl">{t('brand.name')}</p>
            <p className="intro-fade vh-mono vh-ash relative text-[11px] [animation-delay:0.6s]">
              2006 — 2046
            </p>
          </div>
        ) : null}
      </div>

      <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-center gap-3 p-6 sm:justify-between sm:p-10">
        <span className="vh-mono vh-ash hidden text-[10px] sm:inline" aria-hidden="true">
          {t('intro.escHint')}
        </span>
        <div className="flex flex-wrap gap-3">
          {stage === STAGES.length - 1 ? (
            <button ref={enterRef} type="button" className="vh-btn" onClick={finish}>
              {t('intro.enter')}
            </button>
          ) : null}
          <button ref={skipRef} type="button" className="vh-btn vh-btn--ghost" onClick={finish}>
            {t('intro.skip')}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
