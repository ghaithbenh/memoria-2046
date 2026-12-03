// Usage: <Section spacing="lg" tone="muted"><Container>…</Container></Section>
import * as React from 'react';

import { cn } from '@/lib/utils';

const spacingMap = {
  sm: 'py-8 md:py-10',
  md: 'py-12 md:py-16',
  lg: 'py-16 md:py-24',
} as const;

interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  spacing?: keyof typeof spacingMap;
  tone?: 'default' | 'muted';
}

/** Vertical rhythm wrapper; pair it with Container for the horizontal gutter. */
export function Section({ spacing = 'md', tone = 'default', className, ...props }: SectionProps) {
  return (
    <section
      className={cn(spacingMap[spacing], tone === 'muted' && 'bg-muted/40', className)}
      {...props}
    />
  );
}
