// Usage: <CoverImage src={room.coverUrl} alt="…" tint={room.color} className="aspect-[4/3]" />
import * as React from 'react';

import { cn } from '@/lib/utils';

interface CoverImageProps {
  src: string;
  alt: string;
  tint?: string;
  eager?: boolean;
  className?: string;
}

/**
 * Image with a tinted vault placeholder underneath. If the file is missing,
 * the alt text stays available to assistive technology.
 */
export function CoverImage({ src, alt, tint, eager = false, className }: CoverImageProps) {
  const [failed, setFailed] = React.useState(false);
  const color = tint ?? '#C8A45D';

  return (
    <div className={cn('relative overflow-hidden bg-muted', className)}>
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage: `linear-gradient(135deg, ${color}33, transparent 60%), linear-gradient(315deg, hsl(var(--accent) / 0.16), transparent 55%)`,
        }}
      />
      {failed ? (
        <span className="sr-only">{alt}</span>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
          className="relative h-full w-full object-cover transition-transform duration-500 ease-vault group-hover:scale-[1.03] motion-reduce:transform-none"
        />
      )}
    </div>
  );
}
