// Usage: <PageHeader eyebrow="Salle" title="Health and Care" lead="…" actions={<Button />} />
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  lead?: string;
  actions?: ReactNode;
  /** Use "h2" when showcasing the header inside a page that already has an h1. */
  headingLevel?: 'h1' | 'h2';
  /** Optional id for the heading, useful with aria-labelledby on a section. */
  id?: string;
  className?: string;
}

/** Eyebrow + the page's single h1 + optional lead and actions. */
export function PageHeader({
  eyebrow,
  title,
  lead,
  actions,
  headingLevel: Heading = 'h1',
  id,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn('max-w-3xl animate-fade-up', className)}>
      {eyebrow ? (
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">{eyebrow}</p>
      ) : null}
      <Heading id={id} className="mt-4 text-4xl leading-[1.05] md:text-6xl">
        {title}
      </Heading>
      {lead ? <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{lead}</p> : null}
      {actions ? <div className="mt-8 flex flex-wrap gap-3">{actions}</div> : null}
    </header>
  );
}
