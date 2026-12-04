import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';

import { Container } from '@/components/container';
import { Button } from '@/components/ui/button';

export function RouteErrorPage() {
  const error = useRouteError();
  const { t } = useTranslation();

  const title = isRouteErrorResponse(error)
    ? `${error.status} — ${error.statusText || t('errors.genericTitle')}`
    : t('errors.genericTitle');

  const message =
    isRouteErrorResponse(error) && error.data
      ? String(error.data)
      : error instanceof Error
        ? error.message
        : t('errors.pageLoadFailed');

  return (
    <Container size="narrow" className="flex min-h-dvh flex-col justify-center py-24">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">Museum 2046</p>
      <h1 className="mt-4 text-4xl md:text-5xl">{title}</h1>
      <p className="mt-4 text-muted-foreground">{message}</p>
      <Button asChild className="mt-8 w-fit" variant="outline">
        <Link to="/">
          <ArrowLeft aria-hidden="true" />
          {t('buttons.backHome')}
        </Link>
      </Button>
    </Container>
  );
}
