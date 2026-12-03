// Usage: <ExhibitCard exhibit={exhibit} roomColor={room.color} roomName={room.name} />
import type { Exhibit } from '@museum/shared';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

import { CoverImage } from '@/components/cover-image';
import { EraBadge } from '@/components/era-badge';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { cn } from '@/lib/utils';

interface ExhibitCardProps {
  exhibit: Exhibit;
  /** Room colour used as a decorative accent; always paired with roomName text. */
  roomColor?: string;
  roomName?: string;
  eager?: boolean;
  className?: string;
}

/** Catalogue card: image + alt, title, year, era badge and room colour. */
export function ExhibitCard({
  exhibit,
  roomColor,
  roomName,
  eager = false,
  className,
}: ExhibitCardProps) {
  const reduceMotion = useReducedMotion();
  const accent = roomColor ?? 'hsl(var(--primary))';

  return (
    <Link
      to={`/exhibits/${exhibit.slug}`}
      className={cn(
        'group block h-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        className,
      )}
    >
      <motion.article
        whileHover={reduceMotion ? undefined : { y: -4 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="flex h-full flex-col overflow-hidden rounded-lg border border-border/70 bg-card text-card-foreground shadow-card transition-colors group-hover:border-primary/40 group-focus-visible:border-primary/50"
      >
        <span aria-hidden="true" className="h-1 w-full" style={{ backgroundColor: accent }} />
        <CoverImage
          src={exhibit.imageUrl}
          alt={exhibit.imageAlt}
          tint={roomColor}
          eager={eager}
          className="aspect-[4/3]"
        />
        <div className="flex flex-1 flex-col gap-3 p-5">
          <div className="flex items-center justify-between gap-3">
            <EraBadge era={exhibit.era} />
            <span className="font-mono text-xs text-muted-foreground">{exhibit.year}</span>
          </div>
          <h3 className="font-display text-xl leading-snug transition-colors group-hover:text-primary">
            {exhibit.title}
          </h3>
          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {exhibit.summary}
          </p>
          {roomName ? (
            <span className="mt-auto inline-flex items-center gap-2 pt-2 text-xs text-muted-foreground">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: accent }}
              />
              {roomName}
            </span>
          ) : null}
        </div>
      </motion.article>
    </Link>
  );
}
