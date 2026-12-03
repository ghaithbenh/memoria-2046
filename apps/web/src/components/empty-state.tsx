// Usage: <EmptyState icon={Search} title="Aucun résultat" description="…" action={<Button />} />
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
}

/** Calm empty state for filtered grids, searches and tours without stops. */
export function EmptyState({ title, description, icon: Icon, action, className }: EmptyStateProps) {
  return (
    <Card className={cn('border-dashed bg-card/40', className)}>
      <CardContent className="flex flex-col items-center justify-center gap-4 px-6 py-14 text-center">
        {Icon ? (
          <span className="grid h-12 w-12 place-items-center rounded-full border border-border/70 bg-background/60 text-primary">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
        ) : null}
        <div className="space-y-2">
          <h2 className="font-display text-2xl">{title}</h2>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
        {action}
      </CardContent>
    </Card>
  );
}
