import { Link } from 'react-router-dom';

import { PageShell } from '@/components/page-shell';
import { PlaceholderPanel } from '@/components/placeholder-panel';
import { Seo } from '@/components/seo';
import { Button } from '@/components/ui/button';

export default function TimelinePage() {
  return (
    <>
      <Seo
        title="Chronologie"
        description="Quarante ans d'accomplissements humains, de 2006 à 2046 : parcourez la chronologie du Museum 2046, année après année."
      />
      <PageShell
        eyebrow="2006 — 2046"
        title="Chronologie"
        lead="Quarante ans d'accomplissements humains, du présent connu aux promesses du futur."
      >
        <PlaceholderPanel step="P2 — à venir">
          La frise interactive, les filtres par époque et les liens vers chaque œuvre arrivent à
          l&apos;étape suivante. Cette route est déjà chargée en lazy et prête à recevoir la
          chronologie.
        </PlaceholderPanel>

        <div className="mt-8">
          <Button asChild variant="outline">
            <Link to="/exhibits/paris-agreement-2015">Voir une œuvre d&apos;exemple</Link>
          </Button>
        </div>
      </PageShell>
    </>
  );
}
