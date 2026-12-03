// Usage: <PageShell eyebrow="Salle" title="Health and Care" lead="…">{children}</PageShell>
import type { ReactNode } from 'react';

import { Container } from '@/components/container';
import { PageHeader } from '@/components/page-header';
import { Section } from '@/components/section';
import { cn } from '@/lib/utils';

interface PageShellProps {
  eyebrow?: string;
  title: string;
  lead?: string;
  children?: ReactNode;
  className?: string;
}

/** Standard page frame: section rhythm, container gutter and page header. */
export function PageShell({ eyebrow, title, lead, children, className }: PageShellProps) {
  return (
    <Section spacing="lg" className={cn(className)}>
      <Container>
        <PageHeader eyebrow={eyebrow} title={title} lead={lead} />
        {children ? <div className="mt-12">{children}</div> : null}
      </Container>
    </Section>
  );
}
