// Usage: <RoomCard room={room} exhibitCount={12} />
import type { Room } from '@museum/shared';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { CoverImage } from '@/components/cover-image';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { cn } from '@/lib/utils';

interface RoomCardProps {
  room: Room;
  exhibitCount?: number;
  eager?: boolean;
  className?: string;
}

/** Room card: cover, name, description and a room-coloured count line. */
export function RoomCard({ room, exhibitCount, eager = false, className }: RoomCardProps) {
  const reduceMotion = useReducedMotion();
  const { t } = useTranslation();

  return (
    <Link
      to={`/rooms/${room.slug}`}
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
        <span aria-hidden="true" className="h-1 w-full" style={{ backgroundColor: room.color }} />
        <CoverImage
          src={room.coverUrl}
          alt={t('card.roomImageAlt', { name: room.name })}
          tint={room.color}
          eager={eager}
          className="aspect-[16/10]"
        />
        <div className="flex flex-1 flex-col gap-3 p-5">
          <h3 className="font-display text-2xl leading-tight transition-colors group-hover:text-primary">
            {room.name}
          </h3>
          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {room.description}
          </p>
          {typeof exhibitCount === 'number' ? (
            <span className="mt-auto inline-flex items-center gap-2 pt-2 text-xs text-muted-foreground">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: room.color }}
              />
              {t('common.works', { count: exhibitCount })}
            </span>
          ) : null}
        </div>
      </motion.article>
    </Link>
  );
}
