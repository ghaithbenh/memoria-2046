// Usage: <BeyonderDemo act="gestures" reduced={reduced} />
//
// A light 2D (SVG) Beyonder for the site intro: same core, rings and hand
// constellation as the 3D figure, without loading three.js on the home page.
import { useEffect, useId, useState } from 'react';

import type { Point2 } from '@/features/gestures/gesture-interpreter';

import { demoHand, HAND_BONES, type DemoPose } from './hand-poses';

const TONES = {
  gold: '#f2c46d',
  cyan: '#5ce1e6',
} as const;

interface GlyphProps {
  pose: DemoPose | null;
  dy?: number;
  /** Horizontal shift of the hand, in SVG units (for the swipe). */
  dx?: number;
  hold?: number;
  tone?: keyof typeof TONES;
  /** Change this value to make the core flash. */
  pulse?: number;
}

function toSvg(point: Point2) {
  // Demo hands span roughly x 0.18 → 0.5 and y 0.29 → 0.8 (plus the flick).
  return { x: 150 + (point.x - 0.18) * 230, y: 22 + (point.y - 0.29) * 225 };
}

export function BeyonderGlyph({ pose, dy = 0, dx = 0, hold = 0, tone = 'gold', pulse = 0 }: GlyphProps) {
  const color = TONES[tone];
  const hand = pose ? demoHand(pose, dy).map(toSvg) : null;
  const ring = 2 * Math.PI * 34;
  const glowId = `beyonder-glow-${useId().replace(/:/g, '')}`;

  return (
    <svg viewBox="0 0 260 200" className="h-auto w-full max-w-[22rem] overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0%" stopColor={color} stopOpacity="0.55" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>

      <g key={pulse} className="beyonder-pulse" style={{ transformOrigin: '80px 100px' }}>
        <circle cx="80" cy="100" r="70" fill={`url(#${glowId})`} />
      </g>

      <g className="beyonder-spin" style={{ transformOrigin: '80px 100px' }}>
        <ellipse cx="80" cy="100" rx="50" ry="15" fill="none" stroke="#ede6d8" strokeOpacity="0.35" />
      </g>
      <g className="beyonder-spin-reverse" style={{ transformOrigin: '80px 100px' }}>
        <ellipse cx="80" cy="100" rx="15" ry="50" fill="none" stroke="#ede6d8" strokeOpacity="0.25" />
      </g>

      {/* Wireframe core */}
      <g className="beyonder-spin-slow" style={{ transformOrigin: '80px 100px' }} stroke={color} strokeWidth="1" fill="none">
        <polygon points="80,74 102,87 102,113 80,126 58,113 58,87" />
        <polyline points="58,87 80,100 102,87" />
        <line x1="80" y1="100" x2="80" y2="126" />
        <polyline points="80,74 69,100 80,126 91,100 80,74" strokeOpacity="0.6" />
      </g>
      <circle cx="80" cy="100" r="8" fill={color} />

      {hold > 0 ? (
        <circle
          cx="80"
          cy="100"
          r="34"
          fill="none"
          stroke={TONES.cyan}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={ring}
          strokeDashoffset={ring * (1 - hold)}
          transform="rotate(-90 80 100)"
        />
      ) : null}

      {hand ? (
        <g stroke={TONES.cyan} fill={TONES.cyan} transform={`translate(${dx} 0)`}>
          {HAND_BONES.map(([a, b]) => (
            <line key={`${a}-${b}`} x1={hand[a]!.x} y1={hand[a]!.y} x2={hand[b]!.x} y2={hand[b]!.y} strokeOpacity="0.75" strokeWidth="1.6" strokeLinecap="round" />
          ))}
          {hand.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="2.6" style={{ filter: `drop-shadow(0 0 4px ${TONES.cyan})` }} />
          ))}
        </g>
      ) : null}
    </svg>
  );
}

export type DemoAct = 'awake' | 'how' | 'gestures' | 'more';

/**
 * The figure acting out one part of its introduction:
 * awake = it lights up; how = it raises its hand; gestures = one-finger flick
 * forward a year then two-finger flick back; more = open-hand hold, then fist.
 */
export function BeyonderDemo({ act, reduced }: { act: DemoAct; reduced: boolean }) {
  const [pose, setPose] = useState<DemoPose | null>(act === 'awake' ? null : 'open');
  const [dy, setDy] = useState(0);
  const [hold, setHold] = useState(0);
  const [pulse, setPulse] = useState(0);
  const [year, setYear] = useState(2026);
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    if (reduced) return;
    const timers: number[] = [];
    const frames: number[] = [];
    const at = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));
    const animate = (ms: number, draw: (p: number) => void, then?: () => void) => {
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / ms);
        draw(p);
        if (p < 1) frames.push(requestAnimationFrame(tick));
        else then?.();
      };
      frames.push(requestAnimationFrame(tick));
    };
    const flick = (kind: 'one' | 'two', start: number, delta: number) => {
      at(start, () => {
        setPose(kind);
        setDy(0);
        setLabel(kind === 'one' ? '☝' : '✌');
      });
      at(start + 900, () =>
        animate(
          380,
          (p) => setDy(p * p * 0.14),
          () => {
            setYear((y) => y + delta);
            setPulse((n) => n + 1);
            at(350, () => setDy(0));
          },
        ),
      );
    };
    const holdDemo = (kind: DemoPose, start: number, glyph: string) => {
      at(start, () => {
        setPose(kind);
        setHold(0);
        setLabel(glyph);
      });
      at(start + 500, () =>
        animate(1000, setHold, () => {
          setPulse((n) => n + 1);
          at(300, () => setHold(0));
        }),
      );
    };

    if (act === 'awake') {
      at(200, () => setPulse((n) => n + 1));
      at(1400, () => setPulse((n) => n + 1));
    } else if (act === 'gestures') {
      flick('one', 200, 1);
      flick('two', 2800, -1);
    } else if (act === 'more') {
      holdDemo('open', 200, '✋');
      holdDemo('fist', 2600, '✊');
    }

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      frames.forEach((frame) => cancelAnimationFrame(frame));
    };
  }, [act, reduced]);

  return (
    <div className="flex flex-col items-center">
      <BeyonderGlyph pose={pose} dy={dy} hold={hold} pulse={pulse} tone={year > 2026 ? 'cyan' : 'gold'} />
      {act === 'gestures' || act === 'more' ? (
        <p className="vh-mono -mt-2 flex items-center gap-3 text-xs" aria-hidden="true">
          <span className="text-lg">{label}</span>
          {act === 'gestures' ? (
            <span className={year > 2026 ? 'vh-cyan' : 'vh-gold'}>{year}</span>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}

export type LoopGesture = 'one' | 'two' | 'swipe' | 'thumb' | 'open' | 'fist';

const LOOP_MS = 3600;

/** One gesture, acted out on a loop: the guide's illustration for it. */
export function GestureLoop({ gesture, reduced }: { gesture: LoopGesture; reduced: boolean }) {
  const pose: DemoPose = gesture === 'swipe' ? 'open' : gesture;
  const [dy, setDy] = useState(0);
  const [dx, setDx] = useState(0);
  const [hold, setHold] = useState(0);
  const [pulse, setPulse] = useState(0);
  const [year, setYear] = useState(2026);

  useEffect(() => {
    if (reduced) return;
    const timers: number[] = [];
    const frames: number[] = [];
    const at = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));
    const animate = (ms: number, draw: (p: number) => void, then?: () => void) => {
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / ms);
        draw(p);
        if (p < 1) frames.push(requestAnimationFrame(tick));
        else then?.();
      };
      frames.push(requestAnimationFrame(tick));
    };

    const cycle = () => {
      if (gesture === 'one' || gesture === 'two') {
        setYear(2026);
        at(900, () =>
          animate(
            380,
            (p) => setDy(p * p * 0.14),
            () => {
              setYear(gesture === 'one' ? 2027 : 2025);
              setPulse((n) => n + 1);
              at(500, () => setDy(0));
            },
          ),
        );
      } else if (gesture === 'swipe') {
        at(700, () =>
          animate(
            420,
            (p) => setDx(-p * p * 55),
            () => {
              setPulse((n) => n + 1);
              at(500, () => setDx(0));
            },
          ),
        );
      } else {
        at(500, () =>
          animate(1000, setHold, () => {
            setPulse((n) => n + 1);
            at(500, () => setHold(0));
          }),
        );
      }
    };

    cycle();
    const loop = window.setInterval(cycle, LOOP_MS);
    return () => {
      window.clearInterval(loop);
      timers.forEach((timer) => window.clearTimeout(timer));
      frames.forEach((frame) => cancelAnimationFrame(frame));
    };
  }, [gesture, reduced]);

  const tone = (gesture === 'one' || gesture === 'two') && year > 2026 ? 'cyan' : 'gold';
  return (
    <div className="flex flex-col items-center">
      <BeyonderGlyph pose={pose} dy={dy} dx={dx} hold={hold} pulse={pulse} tone={tone} />
      {gesture === 'one' || gesture === 'two' ? (
        <p className={`vh-mono -mt-1 text-xs ${year > 2026 ? 'vh-cyan' : 'vh-gold'}`} aria-hidden="true">
          {year}
        </p>
      ) : null}
    </div>
  );
}
