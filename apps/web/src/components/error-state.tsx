// Usage: <ErrorState onRetry={() => refetch()} /> or <ErrorState title="…" description="…" />
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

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
  title,
  description,
  onRetry,
  retryLabel,
  className,
}: ErrorStateProps) {
  const { t } = useTranslation();
  const resolvedTitle = title ?? t('errors.catalogTitle');
  const resolvedDescription = description ?? t('errors.catalogDescription');
  const resolvedRetryLabel = retryLabel ?? t('buttons.retry');

  return (
    <Card className={cn('border-destructive/30 bg-destructive/5', className)}>
      <CardContent className="flex flex-col items-start gap-4 p-6 md:p-8" role="alert">
        <span className="grid h-11 w-11 place-items-center rounded-full border border-destructive/30 bg-destructive/10 text-destructive">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="space-y-2">
          <h2 className="font-display text-2xl">{resolvedTitle}</h2>
          <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
            {resolvedDescription}
          </p>
        </div>
        {onRetry ? (
          <Button type="button" variant="outline" onClick={onRetry}>
            <RefreshCw aria-hidden="true" />
            {resolvedRetryLabel}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
