import { PageShell } from '@/components/page-shell';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AboutPage() {
  return (
    <PageShell
      eyebrow="À propos"
      title="Le musée, la nuit, en 2046"
      lead="Museum 2046 est une œuvre de fiction interactive : un vault où la mémoire collective devient un lieu visitable."
    >
      <div className="grid max-w-4xl gap-6">
        <Card id="credits" className="scroll-mt-24">
          <CardHeader>
            <CardTitle className="text-2xl">Crédits</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              Museum 2046 a été imaginé et développé pour La Nuit de l&apos;Info 2026. Le catalogue,
              les récits et les visites sont des contenus de démonstration.
            </p>
            <p>
              Interface : React, Vite, Tailwind CSS et composants shadcn/ui. Données : API NestJS et
              PostgreSQL. Direction artistique « Nocturne Vault ».
            </p>
            <p>
              Les marques et institutions citées appartiennent à leurs propriétaires respectifs ;
              toute ressemblance avec un musée réel serait purement fortuite.
            </p>
          </CardContent>
        </Card>

        <Card id="accessibility" className="scroll-mt-24">
          <CardHeader>
            <CardTitle className="text-2xl">Déclaration d&apos;accessibilité</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              Nous visons le niveau WCAG 2.2 AA : contraste suffisant, navigation complète au
              clavier, lien d&apos;évitement vers le contenu, focus visible et structure de titres
              cohérente.
            </p>
            <p>
              Les animations respectent automatiquement la préférence système « réduire les
              animations ». Un réglage équivalent est disponible dans le menu d&apos;accessibilité
              de l&apos;en-tête.
            </p>
            <p>
              Un problème d&apos;accès ? Les retours sont bienvenus : ils seront traités dans une
              prochaine version du musée.
            </p>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
