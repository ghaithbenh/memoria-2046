import {
  ArrowRight,
  CalendarClock,
  Camera,
  Headphones,
  Play,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

import { Container } from '@/components/container';
import { ExhibitCard } from '@/components/exhibit-card';
import { PageHeader } from '@/components/page-header';
import { RoomCard } from '@/components/room-card';
import { Section } from '@/components/section';
import { Seo } from '@/components/seo';
import { SiteIntro } from '@/features/intro/site-intro';
import { SITE_INTRO_KEY, useFirstVisit } from '@/features/intro/use-first-visit';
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
  key: 'timeline' | 'tours' | 'guide' | 'camera';
  icon: LucideIcon;
  href: string | null;
}

const VISIT_STEPS: VisitStep[] = [
  { key: 'timeline', icon: CalendarClock, href: '/timeline' },
  { key: 'tours', icon: Headphones, href: '/tours' },
  { key: 'guide', icon: Sparkles, href: null },
  { key: 'camera', icon: Camera, href: '/scan' },
];

function VisitCard({ step }: { step: VisitStep }) {
  const { t } = useTranslation();
  const Icon = step.icon;
  const card = (
    <Card className="h-full transition-colors group-hover:border-primary/40 group-hover:bg-card/80">
      <CardHeader className="gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-md border border-border/70 bg-background/50 text-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <CardTitle className="text-xl">{t(`home.steps.${step.key}.title`)}</CardTitle>
        <CardDescription>{t(`home.steps.${step.key}.description`)}</CardDescription>
      </CardHeader>
      <CardContent>
        <span className="inline-flex items-center gap-1 text-sm text-primary">
          {step.href ? t('buttons.open') : t('buttons.soon')}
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
          toast(t(`home.steps.${step.key}.title`), {
            description: t('guide.toastDescription'),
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
  const { t } = useTranslation();
  const intro = useFirstVisit(SITE_INTRO_KEY);

  const stats = [
    { value: String(SEED_EXHIBITS.length), label: t('home.stats.works') },
    { value: String(SEED_ROOMS.length), label: t('home.stats.rooms') },
    { value: t('home.stats.years'), label: t('home.stats.period') },
  ];

  return (
    <>
      <Seo />
      {intro.show ? <SiteIntro onDone={intro.done} /> : null}

      <section className="relative overflow-hidden border-b border-border/60">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="vault-grid absolute inset-0 opacity-25 [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]" />
          <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
        </div>

        <Container className="relative grid min-h-[calc(100svh-4rem)] items-center gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:py-20">
          <div className="animate-fade-up">
            <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-primary">
              {t('home.eyebrow')}
            </p>
            <h1 className="mt-6 text-4xl leading-[1.02] md:text-6xl lg:text-7xl">
              {t('home.titleLead')}{' '}
              <span className="mt-2 block text-primary">{t('home.titleHighlight')}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              {t('home.lead')}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/timeline">
                  {t('buttons.enterMuseum')}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/tours">{t('buttons.guidedTour')}</Link>
              </Button>
              <Button type="button" variant="ghost" size="lg" onClick={intro.replay}>
                <Play aria-hidden="true" />
                {t('intro.replay')}
              </Button>
            </div>

            <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-border/60 pt-6">
              {stats.map((stat) => (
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
              eyebrow={t('home.roomsEyebrow')}
              title={t('home.roomsTitle')}
              lead={t('home.roomsLead')}
              className="max-w-2xl"
            />
            <Button asChild variant="outline" className="shrink-0">
              <Link to="/collection">
                {t('home.roomsCta')}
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
            eyebrow={t('home.featuredEyebrow')}
            title={t('home.featuredTitle')}
            lead={t('home.featuredLead')}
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
                {t('home.featuredCta', { count: SEED_EXHIBITS.length })}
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
            eyebrow={t('home.visitEyebrow')}
            title={t('home.visitTitle')}
            lead={t('home.visitLead')}
            className="max-w-2xl"
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VISIT_STEPS.map((step) => (
              <VisitCard key={step.key} step={step} />
            ))}
          </div>
        </Container>
      </Section>

      <Section spacing="md">
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 rounded-xl border border-border/70 bg-card/40 p-6 md:flex-row md:items-center md:p-8">
            <div className="max-w-xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">
                {t('home.closingEyebrow')}
              </p>
              <h2 className="mt-3 text-2xl md:text-3xl">{t('home.closingTitle')}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t('home.closingLead')}
              </p>
            </div>
            <Button asChild size="lg">
              <Link to="/timeline">
                {t('buttons.enterMuseum')}
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </Container>
      </Section>
    </>
  );
}
