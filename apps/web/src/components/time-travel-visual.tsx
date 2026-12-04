// Usage: <TimeTravelVisual /> in the landing hero; becomes static under reduced motion.
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';

const ORBIT_YEARS = [
  { year: '2006', x: 300, y: 64 },
  { year: '2016', x: 536, y: 300 },
  { year: '2026', x: 300, y: 536 },
  { year: '2036', x: 64, y: 300 },
] as const;

/**
 * CSS/SVG time-travel dial. The rings, scan line and pulse are pure CSS
 * animations; the reduced-motion media query and the accessibility-menu
 * attribute both freeze them in place.
 */
export function TimeTravelVisual({ className }: { className?: string }) {
  const { t } = useTranslation();

  return (
    <div
      className={cn('time-visual relative mx-auto aspect-square w-full max-w-[34rem]', className)}
      role="img"
      aria-label={t('home.visual.label')}
    >
      <div className="absolute inset-6 rounded-full bg-primary/15 blur-3xl" aria-hidden="true" />

      <svg viewBox="0 0 600 600" className="relative h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="time-core" cx="50%" cy="42%" r="55%">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.32" />
            <stop offset="55%" stopColor="hsl(var(--accent))" stopOpacity="0.12" />
            <stop offset="100%" stopColor="hsl(var(--background))" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="time-scan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0" />
            <stop offset="50%" stopColor="hsl(var(--primary))" stopOpacity="0.9" />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
          </linearGradient>
          <clipPath id="time-disc">
            <circle cx="300" cy="300" r="236" />
          </clipPath>
        </defs>

        <circle cx="300" cy="300" r="286" fill="hsl(var(--card) / 0.55)" />
        <circle cx="300" cy="300" r="286" fill="url(#time-core)" />
        <circle
          cx="300"
          cy="300"
          r="270"
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth="1"
          strokeDasharray="2 12"
        />
        <circle
          cx="300"
          cy="300"
          r="236"
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth="1.5"
        />

        <g className="time-orbit-reverse" style={{ transformOrigin: '300px 300px' }}>
          <circle
            cx="300"
            cy="300"
            r="204"
            fill="none"
            stroke="hsl(var(--primary) / 0.5)"
            strokeWidth="1"
            strokeDasharray="1 9"
          />
          <circle cx="300" cy="96" r="4" fill="hsl(var(--primary))" />
          <circle cx="468" cy="432" r="2.5" fill="hsl(var(--accent))" />
        </g>

        <g className="time-orbit" style={{ transformOrigin: '300px 300px' }}>
          <circle
            cx="300"
            cy="300"
            r="170"
            fill="none"
            stroke="hsl(var(--accent) / 0.45)"
            strokeWidth="1"
            strokeDasharray="18 10"
          />
          <circle cx="300" cy="130" r="5" fill="hsl(var(--accent))" />
          <circle cx="430" cy="300" r="3" fill="hsl(var(--primary))" />
          <circle cx="300" cy="470" r="2.5" fill="hsl(var(--foreground) / 0.55)" />
        </g>

        <g clipPath="url(#time-disc)">
          <rect
            className="time-scan"
            x="70"
            y="298"
            width="460"
            height="4"
            rx="2"
            fill="url(#time-scan)"
          />
        </g>

        {ORBIT_YEARS.map(({ year, x, y }) => (
          <text
            key={year}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="hsl(var(--muted-foreground))"
            fontFamily="var(--font-mono)"
            fontSize="15"
            letterSpacing="2"
          >
            {year}
          </text>
        ))}

        <circle
          className="time-pulse"
          cx="300"
          cy="300"
          r="116"
          fill="none"
          stroke="hsl(var(--primary) / 0.55)"
          strokeWidth="1.5"
        />
        <circle
          cx="300"
          cy="300"
          r="88"
          fill="hsl(var(--background) / 0.72)"
          stroke="hsl(var(--primary) / 0.55)"
          strokeWidth="1.5"
        />
        <text
          x="300"
          y="294"
          textAnchor="middle"
          dominantBaseline="middle"
          fill="hsl(var(--foreground))"
          fontFamily="var(--font-display)"
          fontSize="54"
        >
          2046
        </text>
        <text
          x="300"
          y="334"
          textAnchor="middle"
          dominantBaseline="middle"
          fill="hsl(var(--muted-foreground))"
          fontFamily="var(--font-mono)"
          fontSize="10"
          letterSpacing="4"
        >
          {t('home.visual.vault')}
        </text>
      </svg>

      <span className="time-float absolute left-1/2 top-3 -translate-x-1/2 rounded-full border border-border/70 bg-background/80 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.24em] text-muted-foreground backdrop-blur">
        {t('home.visual.past')}
      </span>
      <span className="time-float absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-primary/30 bg-background/80 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.24em] text-primary backdrop-blur [animation-delay:-4s]">
        {t('home.visual.future')}
      </span>
    </div>
  );
}
