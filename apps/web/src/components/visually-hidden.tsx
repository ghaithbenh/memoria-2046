// Usage: <VisuallyHidden>Texte réservé aux lecteurs d'écran</VisuallyHidden>
import * as React from 'react';

import { cn } from '@/lib/utils';

/** Hides content visually while keeping it available to assistive technology. */
export function VisuallyHidden({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn('sr-only', className)} {...props} />;
}
