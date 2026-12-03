import { ArrowLeft } from 'lucide-react';
import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';

import { Container } from '@/components/container';
import { Button } from '@/components/ui/button';

export function RouteErrorPage() {
  const error = useRouteError();

  const title = isRouteErrorResponse(error)
    ? `${error.status} — ${error.statusText || 'Erreur'}`
    : 'Une erreur est survenue';

  const message =
    isRouteErrorResponse(error) && error.data
      ? String(error.data)
      : error instanceof Error
        ? error.message
        : "La page n'a pas pu être chargée.";

  return (
    <Container size="narrow" className="flex min-h-dvh flex-col justify-center py-24">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">Museum 2046</p>
      <h1 className="mt-4 text-4xl md:text-5xl">{title}</h1>
      <p className="mt-4 text-muted-foreground">{message}</p>
      <Button asChild className="mt-8 w-fit" variant="outline">
        <Link to="/">
          <ArrowLeft aria-hidden="true" />
          Retour au musée
        </Link>
      </Button>
    </Container>
  );
}
