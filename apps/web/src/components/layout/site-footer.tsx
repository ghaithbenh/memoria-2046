import { Link } from 'react-router-dom';

import { Container } from '@/components/container';
import { SiteLogo } from '@/components/layout/site-logo';

export function SiteFooter() {
  return (
    <footer className="border-t border-border/70 bg-background/60">
      <Container className="flex flex-col gap-8 py-10 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm space-y-4">
          <SiteLogo />
          <p className="text-sm leading-relaxed text-muted-foreground">
            Un musée fictif des accomplissements de l&apos;humanité, de 2006 à 2046. Projet réalisé
            pour La Nuit de l&apos;Info 2026.
          </p>
        </div>

        <nav aria-label="Liens de pied de page" className="grid gap-3 text-sm">
          <Link
            className="text-muted-foreground transition-colors hover:text-foreground"
            to="/about#credits"
          >
            Crédits
          </Link>
          <Link
            className="text-muted-foreground transition-colors hover:text-foreground"
            to="/about#accessibility"
          >
            Déclaration d&apos;accessibilité
          </Link>
          <Link
            className="text-muted-foreground transition-colors hover:text-foreground"
            to="/about"
          >
            À propos du musée
          </Link>
        </nav>
      </Container>

      <div className="border-t border-border/60">
        <Container className="flex flex-col gap-2 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2046 Museum 2046 — œuvre de fiction.</p>
          <p className="font-mono uppercase tracking-[0.2em]">La Nuit de l&apos;Info 2026</p>
        </Container>
      </div>
    </footer>
  );
}
