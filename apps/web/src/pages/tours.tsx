import { ArrowRight, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

import { PageShell } from '@/components/page-shell';
import { PlaceholderPanel } from '@/components/placeholder-panel';
import { Seo } from '@/components/seo';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const SAMPLE_TOURS = [
  {
    slug: 'climate-saved',
    title: 'Climate saved',
    description: 'Une promesse climatique, du hall de conférence au toit d’une école.',
    durationMin: 12,
  },
] as const;

export default function ToursPage() {
  return (
    <>
      <Seo
        title="Visites guidées"
        description="Des itinéraires narratifs à travers le Museum 2046 : le climat, la médecine, l'espace et un tour complet en cinq minutes."
      />
      <PageShell
        eyebrow="Visites guidées"
        title="Parcours"
        lead="Des itinéraires narratifs à travers le musée, pensés pour écouter autant que regarder."
      >
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SAMPLE_TOURS.map((tour) => (
            <Link
              key={tour.slug}
              to={`/tours/${tour.slug}`}
              className="group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Card className="h-full transition-colors group-hover:border-primary/40 group-hover:bg-card/80">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-2xl">{tour.title}</CardTitle>
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {tour.durationMin} min
                    </span>
                  </div>
                  <CardDescription>{tour.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <span className="inline-flex items-center gap-1 text-sm text-primary">
                    Ouvrir la visite
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="mt-8">
          <PlaceholderPanel step="P5 — à venir">
            La liste complète des visites et le lecteur audio arriveront avec la narration. Cette
            page consomme déjà <code className="font-mono text-foreground">useTours()</code>.
          </PlaceholderPanel>
        </div>
      </PageShell>
    </>
  );
}
