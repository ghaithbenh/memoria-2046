import { ArrowRight, CalendarClock, Compass, Search, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Container } from '@/components/container';
import { Section } from '@/components/section';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const ENTRIES = [
  {
    href: '/timeline',
    title: 'Chronologie',
    description: "Quarante ans d'inventions, de 2006 à 2046.",
    icon: CalendarClock,
  },
  {
    href: '/collection',
    title: 'Collection',
    description: 'Parcourir les pièces par époque, du passé au futur.',
    icon: Compass,
  },
  {
    href: '/search',
    title: 'Recherche',
    description: 'Trouver une salle, une œuvre ou un mot-clé.',
    icon: Search,
  },
  {
    href: '/scan',
    title: 'Scan',
    description: 'Reconnaître une œuvre avec la caméra.',
    icon: Sparkles,
  },
] as const;

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60">
        <Container className="relative grid gap-12 py-20 md:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="animate-fade-up">
            <Badge
              variant="outline"
              className="border-primary/30 font-mono text-[10px] uppercase tracking-[0.3em] text-primary"
            >
              La Nuit de l&apos;Info 2026
            </Badge>
            <h1 className="mt-6 text-4xl leading-[1.03] md:text-6xl lg:text-7xl">
              Le musée de ce que <span className="text-primary">nous avons accompli</span>.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Une visite nocturne dans un coffre-fort de mémoire : les inventions, les promesses et
              les gestes ordinaires qui ont façonné 2006–2046.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/timeline">
                  Explorer la chronologie
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/tours">Visites guidées</Link>
              </Button>
            </div>
          </div>

          <div className="relative hidden lg:block" aria-hidden="true">
            <div className="pointer-events-none absolute -inset-12 rounded-full bg-primary/10 blur-3xl" />
            <Card className="relative overflow-hidden">
              <div className="vault-grid absolute inset-0 opacity-40" />
              <CardContent className="relative flex min-h-[22rem] flex-col justify-between gap-10 p-8">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                  <span>Vault / 2046</span>
                  <span>N 48°51′</span>
                </div>
                <blockquote className="font-display text-3xl leading-tight">
                  « Ce que nous gardons dit ce que nous voulons devenir. »
                </blockquote>
                <p className="text-sm text-muted-foreground">
                  Ouverture nocturne — collection permanente
                </p>
              </CardContent>
            </Card>
          </div>
        </Container>
      </section>

      <Section spacing="lg">
        <Container>
          <div className="flex flex-col gap-2">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">Collection</p>
            <h2 className="text-3xl md:text-4xl">Entrer dans le vault</h2>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ENTRIES.map(({ href, title, description, icon: Icon }) => (
              <Link
                key={href}
                to={href}
                className="group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Card className="h-full transition-colors group-hover:border-primary/40 group-hover:bg-card/80">
                  <CardHeader className="gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-md border border-border/70 bg-background/50 text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <CardTitle className="text-xl">{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>

          <div className="mt-12 rounded-lg border border-border/70 bg-card/30 p-6">
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Exemples de routes
            </h3>
            <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
              <li>
                <Link
                  className="text-foreground underline-offset-4 hover:text-primary hover:underline"
                  to="/rooms/health"
                >
                  Salle — Health and Care
                </Link>
              </li>
              <li>
                <Link
                  className="text-foreground underline-offset-4 hover:text-primary hover:underline"
                  to="/exhibits/paris-agreement-2015"
                >
                  Œuvre — Accord de Paris (2015)
                </Link>
              </li>
              <li>
                <Link
                  className="text-foreground underline-offset-4 hover:text-primary hover:underline"
                  to="/tours/climate-saved"
                >
                  Visite — Climate saved
                </Link>
              </li>
            </ul>
          </div>
        </Container>
      </Section>
    </>
  );
}
