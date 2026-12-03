import { Link } from 'react-router-dom';

import { PageShell } from '@/components/page-shell';
import { PlaceholderPanel } from '@/components/placeholder-panel';
import { Seo } from '@/components/seo';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function CollectionPage() {
  return (
    <>
      <Seo
        title="La collection"
        description="La collection permanente du Museum 2046 : les accomplissements du passé (2006–2026) et les promesses du futur (2027–2046)."
      />
      <PageShell
        eyebrow="Collection permanente"
        title="La collection"
        lead="Deux époques, une même question : que choisit-on de garder ?"
      >
        <Tabs defaultValue="past" className="max-w-4xl">
          <TabsList>
            <TabsTrigger value="past">Passé — 2006 à 2026</TabsTrigger>
            <TabsTrigger value="future">Futur — 2027 à 2046</TabsTrigger>
          </TabsList>

          <TabsContent value="past" className="mt-6">
            <div className="mb-4 flex items-center gap-2">
              <Badge variant="past">PAST</Badge>
              <span className="text-sm text-muted-foreground">Ce qui a déjà eu lieu.</span>
            </div>
            <PlaceholderPanel step="P3 — à venir">
              Les œuvres du passé, triées et filtrables par salle, arriveront avec la page
              collection. Exemple de route :{' '}
              <Link
                className="text-primary underline-offset-4 hover:underline"
                to="/exhibits/paris-agreement-2015"
              >
                Accord de Paris (2015)
              </Link>
              .
            </PlaceholderPanel>
          </TabsContent>

          <TabsContent value="future" className="mt-6">
            <div className="mb-4 flex items-center gap-2">
              <Badge variant="future">FUTURE</Badge>
              <span className="text-sm text-muted-foreground">Ce que 2046 raconte de nous.</span>
            </div>
            <PlaceholderPanel step="P3 — à venir">
              Les œuvres spéculatives du futur seront présentées avec la même rigueur que le passé.
              Exemple de route :{' '}
              <Link
                className="text-primary underline-offset-4 hover:underline"
                to="/exhibits/cool-roof-2028"
              >
                Cool roof (2028)
              </Link>
              .
            </PlaceholderPanel>
          </TabsContent>
        </Tabs>
      </PageShell>
    </>
  );
}
