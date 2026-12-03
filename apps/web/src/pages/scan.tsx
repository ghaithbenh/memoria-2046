import { Camera, ScanLine } from 'lucide-react';

import { PageShell } from '@/components/page-shell';
import { PlaceholderPanel } from '@/components/placeholder-panel';
import { Seo } from '@/components/seo';
import { Card, CardContent } from '@/components/ui/card';

export default function ScanPage() {
  return (
    <>
      <Seo
        title="Scanner une œuvre"
        description="Cadrez une œuvre avec la caméra : le Museum 2046 reconnaît la pièce et ouvre son récit."
      />
      <PageShell
        eyebrow="Vision"
        title="Scanner une œuvre"
        lead="Cadrez une œuvre avec la caméra : le musée reconnaît la pièce et ouvre son récit."
      >
        <Card className="relative overflow-hidden border-dashed">
          <div className="vault-grid absolute inset-0 opacity-30" aria-hidden="true" />
          <CardContent className="relative flex min-h-[20rem] flex-col items-center justify-center gap-4 p-8 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full border border-primary/30 bg-primary/10 text-primary shadow-spotlight">
              <Camera className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="font-display text-2xl">Caméra en attente</h2>
            <p className="max-w-md text-sm text-muted-foreground">
              L&apos;accès caméra, la capture et la correspondance visuelle arriveront avec
              l&apos;étape P7. Le bouton caméra de l&apos;en-tête est déjà un point d&apos;entrée.
            </p>
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
              Module vision — à venir
            </span>
          </CardContent>
        </Card>

        <div className="mt-8">
          <PlaceholderPanel step="P7 — à venir">
            Cette page consommera <code className="font-mono text-foreground">/api/vision</code> et
            affichera les correspondances avec un score de confiance.
          </PlaceholderPanel>
        </div>
      </PageShell>
    </>
  );
}
