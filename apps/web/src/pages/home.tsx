import {
  ArrowRight,
  CalendarClock,
  Camera,
  Headphones,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

import { Container } from '@/components/container';
import { ExhibitCard } from '@/components/exhibit-card';
import { PageHeader } from '@/components/page-header';
import { RoomCard } from '@/components/room-card';
import { Section } from '@/components/section';
import { Seo } from '@/components/seo';
import { TimeTravelVisual } from '@/components/time-travel-visual';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  FEATURED_EXHIBITS,
  SEED_EXHIBITS,
  SEED_ROOM_BY_SLUG,
  SEED_ROOMS,
  exhibitCountForRoom,
} from '@/lib/catalog';

interface VisitStep {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string | null;
}

const VISIT_STEPS: VisitStep[] = [
  {
    title: 'Chronologie',
    description: "Traverser quarante ans d'inventions, année après année, de 2006 à 2046.",
    icon: CalendarClock,
    href: '/timeline',
  },
  {
    title: 'Visites guidées',
    description: 'Suivre un récit audio à travers les salles, sans se presser.',
    icon: Headphones,
    href: '/tours',
  },
  {
    title: 'Guide',
    description: 'Poser une question au guide du musée et descendre dans les détails.',
    icon: Sparkles,
    href: null,
  },
  {
    title: 'Mode caméra',
    description: 'Cadrer une œuvre pour que le musée reconnaisse la pièce et ouvre son récit.',
    icon: Camera,
    href: '/scan',
  },
];

const STATS = [
  { value: String(SEED_EXHIBITS.length), label: 'œuvres' },
  { value: String(SEED_ROOMS.length), label: 'salles' },
  { value: '40 ans', label: '2006—2046' },
];

function VisitCard({ step }: { step: VisitStep }) {
  const Icon = step.icon;
  const card = (
    <Card className="h-full transition-colors group-hover:border-primary/40 group-hover:bg-card/80">
      <CardHeader className="gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-md border border-border/70 bg-background/50 text-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <CardTitle className="text-xl">{step.title}</CardTitle>
        <CardDescription>{step.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <span className="inline-flex items-center gap-1 text-sm text-primary">
          {step.href ? 'Ouvrir' : 'Bientôt disponible'}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </CardContent>
    </Card>
  );

  if (!step.href) {
    return (
      <button
        type="button"
        className="group block h-full rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        onClick={() =>
          toast('Guide conversationnel', {
            description: 'Le guide arrive avec la prochaine étape du musée.',
          })
        }
      >
        {card}
      </button>
    );
  }

  return (
    <Link
      to={step.href}
      className="group block h-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      {card}
    </Link>
  );
}

export default function HomePage() {
  return (
    <>
      <Seo />

      <section className="relative overflow-hidden border-b border-border/60">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="vault-grid absolute inset-0 opacity-25 [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]" />
          <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
        </div>

        <Container className="relative grid min-h-[calc(100svh-4rem)] items-center gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:py-20">
          <div className="animate-fade-up">
            <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-primary">
              La Nuit de l&apos;Info 2026 · Musée fictif
            </p>
            <h1 className="mt-6 text-4xl leading-[1.02] md:text-6xl lg:text-7xl">
              Vous avez vu 2046.{' '}
              <span className="mt-2 block text-primary">Aidez-nous à nous en souvenir.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Une visite nocturne dans un coffre-fort de mémoire : les inventions, les promesses et
              les gestes ordinaires qui ont façonné 2006—2046.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/timeline">
                  Entrer dans le musée
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/tours">Suivre une visite guidée</Link>
              </Button>
            </div>

            <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-border/60 pt-6">
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-2xl">{stat.value}</p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <TimeTravelVisual className="w-full max-w-[22rem] sm:max-w-[26rem] lg:max-w-none" />
        </Container>
      </section>

      <Section spacing="lg" aria-labelledby="rooms-heading">
        <Container>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <PageHeader
              id="rooms-heading"
              headingLevel="h2"
              eyebrow="Les six salles"
              title="Six façons de se souvenir."
              lead="Chaque salle rassemble des œuvres qui se répondent : un vaccin, un toit clair, un rover, une chanson."
              className="max-w-2xl"
            />
            <Button asChild variant="outline" className="shrink-0">
              <Link to="/collection">
                Voir la collection
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SEED_ROOMS.map((room) => (
              <RoomCard key={room.id} room={room} exhibitCount={exhibitCountForRoom(room.slug)} />
            ))}
          </div>
        </Container>
      </Section>

      <Section spacing="lg" tone="muted" aria-labelledby="featured-heading">
        <Container>
          <PageHeader
            id="featured-heading"
            headingLevel="h2"
            eyebrow="Trois pièces pour commencer"
            title="Entrer par une œuvre."
            lead="Un traité, une image du ciel et un geste du quotidien : trois portes différentes vers la même question."
            className="max-w-2xl"
          />

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {FEATURED_EXHIBITS.map((exhibit) => {
              const room = SEED_ROOM_BY_SLUG.get(exhibit.roomSlug);
              return (
                <ExhibitCard
                  key={exhibit.id}
                  exhibit={exhibit}
                  roomColor={room?.color}
                  roomName={room?.name}
                />
              );
            })}
          </div>

          <div className="mt-8">
            <Button asChild variant="ghost">
              <Link to="/collection">
                Explorer les {SEED_EXHIBITS.length} œuvres
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </Container>
      </Section>

      <Section spacing="lg" aria-labelledby="visit-heading">
        <Container>
          <PageHeader
            id="visit-heading"
            headingLevel="h2"
            eyebrow="Comment visiter"
            title="Quatre entrées, une même nuit."
            lead="Le musée se parcourt dans l'ordre, au hasard ou en écoutant quelqu'un d'autre raconter."
            className="max-w-2xl"
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VISIT_STEPS.map((step) => (
              <VisitCard key={step.title} step={step} />
            ))}
          </div>
        </Container>
      </Section>

      <Section spacing="md">
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 rounded-xl border border-border/70 bg-card/40 p-6 md:flex-row md:items-center md:p-8">
            <div className="max-w-xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">
                Dernière étape
              </p>
              <h2 className="mt-3 text-2xl md:text-3xl">La nuit ne dure qu&apos;un temps.</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Entrez par la chronologie, puis laissez les salles décider de la suite.
              </p>
            </div>
            <Button asChild size="lg">
              <Link to="/timeline">
                Entrer dans le musée
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </Container>
      </Section>
    </>
  );
}
