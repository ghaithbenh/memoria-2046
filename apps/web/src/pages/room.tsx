import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { PageShell } from '@/components/page-shell';
import { PlaceholderPanel } from '@/components/placeholder-panel';
import { Seo } from '@/components/seo';
import { Button } from '@/components/ui/button';

export default function RoomPage() {
  const { slug } = useParams<{ slug: string }>();
  const label = slug ? slug.replace(/-/g, ' ') : 'Salle';

  return (
    <>
      <Seo
        title={`${label} — Salle`}
        description={`La salle ${label} du Museum 2046 : ses œuvres, son récit et les accomplissements humains qu'elle rassemble.`}
      />
      <PageShell
        eyebrow="Salle"
        title={label}
        lead="Une chambre du vault, consacrée à un domaine des accomplissements humains."
      >
        <PlaceholderPanel step="P3 — à venir">
          Cette salle affichera sa description, ses œuvres triées par année et ses couleurs propres.
          La route <code className="font-mono text-foreground">/rooms/{slug ?? ':slug'}</code> est
          déjà résolue et chargée à la demande.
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
