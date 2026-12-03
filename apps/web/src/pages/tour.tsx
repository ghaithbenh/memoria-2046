import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { PageShell } from '@/components/page-shell';
import { PlaceholderPanel } from '@/components/placeholder-panel';
import { Seo } from '@/components/seo';
import { Button } from '@/components/ui/button';

export default function TourPage() {
  const { slug } = useParams<{ slug: string }>();
  const label = slug ? slug.replace(/-/g, ' ') : 'Visite';

  return (
    <>
      <Seo
        title={`${label} — Visite guidée`}
        description={`Suivez la visite guidée ${label} du Museum 2046, arrêt après arrêt.`}
      />
      <PageShell
        eyebrow="Visite guidée"
        title={label}
        lead="Un parcours ordonné, avec narration et arrêts devant les œuvres."
      >
        <PlaceholderPanel step="P5 — à venir">
          Les arrêts, la narration audio et la progression arriveront avec l&apos;étape visite. La
          route <code className="font-mono text-foreground">/tours/{slug ?? ':slug'}</code> charge
          déjà ses données via <code className="font-mono text-foreground">useTour()</code>.
        </PlaceholderPanel>

        <div className="mt-8">
          <Button asChild variant="outline">
            <Link to="/tours">
              <ArrowLeft aria-hidden="true" />
              Toutes les visites
            </Link>
          </Button>
        </div>
      </PageShell>
    </>
  );
}
