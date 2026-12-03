import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

import { PageShell } from '@/components/page-shell';
import { PlaceholderPanel } from '@/components/placeholder-panel';
import { Button } from '@/components/ui/button';

export default function RoomPage() {
  const { slug } = useParams<{ slug: string }>();

  return (
    <PageShell
      eyebrow="Salle"
      title={slug ? slug.replace(/-/g, ' ') : 'Salle'}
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
  );
}
