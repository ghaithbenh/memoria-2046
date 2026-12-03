// Usage: <ErrorState onRetry={() => refetch()} /> or <ErrorState title="…" description="…" />
import { AlertTriangle, RefreshCw } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

/** Alert-style failure panel with an explicit retry action. */
export function ErrorState({
  title = 'Le catalogue est momentanément indisponible',
  description = 'La connexion au musée a échoué. Vérifiez votre réseau, puis réessayez.',
  onRetry,
  retryLabel = 'Réessayer',
  className,
}: ErrorStateProps) {
  return (
    <Card className={cn('border-destructive/30 bg-destructive/5', className)}>
      <CardContent className="flex flex-col items-start gap-4 p-6 md:p-8" role="alert">
        <span className="grid h-11 w-11 place-items-center rounded-full border border-destructive/30 bg-destructive/10 text-destructive">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="space-y-2">
          <h2 className="font-display text-2xl">{title}</h2>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">{description}</p>
        </div>
        {onRetry ? (
          <Button type="button" variant="outline" onClick={onRetry}>
            <RefreshCw aria-hidden="true" />
            {retryLabel}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
