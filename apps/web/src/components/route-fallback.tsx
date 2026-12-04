import { useTranslation } from 'react-i18next';

import { Container } from '@/components/container';
import { Skeleton } from '@/components/ui/skeleton';

/** Suspense fallback for lazy routes. Intentionally has no h1. */
export function RouteFallback() {
  const { t } = useTranslation();

  return (
    <Container className="py-20 md:py-28" role="status" aria-live="polite">
      <span className="sr-only">{t('common.loadingPage')}</span>
      <Skeleton className="h-3 w-28" />
      <Skeleton className="mt-6 h-12 w-3/4 max-w-xl" />
      <Skeleton className="mt-4 h-5 w-2/3 max-w-lg" />
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-40 rounded-lg" />
        <Skeleton className="h-40 rounded-lg" />
        <Skeleton className="h-40 rounded-lg" />
      </div>
    </Container>
  );
}
