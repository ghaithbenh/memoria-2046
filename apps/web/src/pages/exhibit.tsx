import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { PageShell } from '@/components/page-shell';
import { PlaceholderPanel } from '@/components/placeholder-panel';
import { Button } from '@/components/ui/button';

export default function ExhibitPage() {
  const { slug } = useParams<{ slug: string }>();

  return (
    <PageShell
      eyebrow="Œuvre"
      title={slug ? slug.replace(/-/g, ' ') : 'Œuvre'}
      lead="Un objet de mémoire, raconté par son histoire, son impact et ses liens."
    >
      <PlaceholderPanel step="P3 — à venir">
        La fiche complète — image, récit, impact, salle et œuvres liées — arrivera avec l&apos;étape
        collection. La route{' '}
        <code className="font-mono text-foreground">/exhibits/{slug ?? ':slug'}</code> est déjà en
        place.
      </PlaceholderPanel>

      <div className="mt-8">
        <Button asChild variant="outline">
          <Link to="/collection">
            <ArrowLeft aria-hidden="true" />
            Retour à la collection
          </Link>
        </Button>
      </div>
    </PageShell>
  );
}
