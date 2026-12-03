// Usage: <Container size="narrow">…</Container>
import * as React from 'react';

import { cn } from '@/lib/utils';

const sizes = {
  default: 'max-w-6xl',
  narrow: 'max-w-3xl',
  wide: 'max-w-7xl',
  full: 'max-w-none',
} as const;

type ContainerSize = keyof typeof sizes;

interface ContainerProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'header' | 'footer' | 'main' | 'nav';
  size?: ContainerSize;
}

/** Horizontally centred page gutter used by every layout block. */
export function Container({
  as: Tag = 'div',
  size = 'default',
  className,
  ...props
}: ContainerProps) {
  return (
    <Tag className={cn('mx-auto w-full px-4 sm:px-6 lg:px-8', sizes[size], className)} {...props} />
  );
}
