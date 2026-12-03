import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { PageShell } from '@/components/page-shell';
import { PlaceholderPanel } from '@/components/placeholder-panel';
import { Seo } from '@/components/seo';
import { Button } from '@/components/ui/button';

export default function ExhibitPage() {
  const { slug } = useParams<{ slug: string }>();
  const label = slug ? slug.replace(/-/g, ' ') : 'Œuvre';

  return (
    <>
      <Seo
        title={`${label} — Œuvre`}
        description={`Découvrez ${label} au Museum 2046 : son histoire, son impact et les œuvres qui lui répondent.`}
      />
      <PageShell
        eyebrow="Œuvre"
        title={label}
        lead="Un objet de mémoire, raconté par son histoire, son impact et ses liens."
      >
        <PlaceholderPanel step="P3 — à venir">
          La fiche complète — image, récit, impact, salle et œuvres liées — arrivera avec
          l&apos;étape collection. La route{' '}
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
    </>
  );
}
