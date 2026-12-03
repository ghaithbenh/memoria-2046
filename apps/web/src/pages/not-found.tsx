import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Container } from '@/components/container';
import { Section } from '@/components/section';
import { Button } from '@/components/ui/button';

export default function NotFoundPage() {
  return (
    <Section spacing="lg">
      <Container size="narrow" className="flex min-h-[55vh] flex-col justify-center">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">Erreur 404</p>
        <h1 className="mt-4 text-5xl md:text-7xl">Salle introuvable</h1>
        <p className="mt-5 text-lg text-muted-foreground">
          Cette aile du vault n&apos;existe pas — ou n&apos;a pas encore été inventée.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/">
              <ArrowLeft aria-hidden="true" />
              Retour à l&apos;accueil
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/collection">
              <Compass aria-hidden="true" />
              Voir la collection
            </Link>
          </Button>
        </div>
      </Container>
    </Section>
  );
}
