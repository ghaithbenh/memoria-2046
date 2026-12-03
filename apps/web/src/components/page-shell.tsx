import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface PageShellProps {
  eyebrow?: string;
  title: string;
  lead?: string;
  children?: ReactNode;
  className?: string;
}

/** Standard page frame: eyebrow, single h1, lead paragraph and content. */
export function PageShell({ eyebrow, title, lead, children, className }: PageShellProps) {
  return (
    <section className={cn('container py-16 md:py-24', className)}>
      <div className="max-w-3xl animate-fade-up">
        {eyebrow ? (
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">{eyebrow}</p>
        ) : null}
        <h1 className="mt-4 text-4xl leading-[1.05] md:text-6xl">{title}</h1>
        {lead ? <p className="mt-5 text-lg text-muted-foreground">{lead}</p> : null}
      </div>
      {children ? <div className="mt-12">{children}</div> : null}
    </section>
  );
}
