import type { Exhibit, Room } from '@museum/shared';
import { SearchX } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { Container } from '@/components/container';
import { EmptyState } from '@/components/empty-state';
import { EraBadge } from '@/components/era-badge';
import { ErrorState } from '@/components/error-state';
import { ExhibitCard } from '@/components/exhibit-card';
import { PageHeader } from '@/components/page-header';
import { RoomCard } from '@/components/room-card';
import { Section } from '@/components/section';
import { Seo } from '@/components/seo';
import {
  ExhibitCardSkeleton,
  ExhibitDetailSkeleton,
  RoomCardSkeleton,
  RoomDetailSkeleton,
} from '@/components/skeletons';
import { VisuallyHidden } from '@/components/visually-hidden';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const SAMPLE_ROOMS: Room[] = [
  {
    id: 'room-health',
    slug: 'health',
    name: 'Health and Care',
    description:
      'Medicine is not only about curing disease; it is also about dignity, recovery and the people who care for us.',
    color: '#7ee2b8',
    coverUrl: '/exhibits/room-health.webp',
  },
  {
    id: 'room-space',
    slug: 'space',
    name: 'Space and Exploration',
    description:
      'Looking up has always been a way of asking who we are. This room gathers the machines that carried our curiosity beyond Earth.',
    color: '#9ec5ff',
    coverUrl: '/exhibits/room-space.webp',
  },
  {
    id: 'room-climate',
    slug: 'climate-energy',
    name: 'Climate and Energy',
    description:
      'The way we power the world shapes the air we breathe and the future we share. Promises, machines and ordinary choices meet here.',
    color: '#ffd166',
    coverUrl: '/exhibits/room-climate-energy.webp',
  },
];

const SAMPLE_EXHIBITS: Exhibit[] = [
  {
    id: 'exhibit-paris',
    slug: 'paris-agreement-2015',
    title: 'The Paris Agreement',
    year: 2015,
    era: 'PAST',
    summary:
      'A promise made by almost every country to hold the rise in global temperature and to keep talking about it.',
    story: 'Placeholder story for the component gallery.',
    impact: 'Placeholder impact for the component gallery.',
    imageUrl: '/exhibits/paris-agreement-2015.webp',
    imageAlt: 'Visuel abstrait du Museum 2046 pour l’accord de Paris',
    tags: ['climate', 'diplomacy'],
    roomSlug: 'climate-energy',
  },
  {
    id: 'exhibit-fusion',
    slug: 'fusion-on-the-grid-2039',
    title: 'Fusion on the Grid',
    year: 2039,
    era: 'FUTURE',
    summary:
      'A trial power station finally sends fusion electricity down an ordinary line, into an ordinary neighbourhood.',
    story: 'Placeholder story for the component gallery.',
    impact: 'Placeholder impact for the component gallery.',
    imageUrl: '/exhibits/fusion-on-the-grid-2039.webp',
    imageAlt: 'Visuel abstrait du Museum 2046 pour la fusion sur le réseau',
    tags: ['energy', 'future'],
    roomSlug: 'climate-energy',
  },
];

const ROOMS_BY_SLUG = new Map(SAMPLE_ROOMS.map((room) => [room.slug, room]));

function Row({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-3">
      <h3 className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        {title}
      </h3>
      {children}
    </div>
  );
}

function ComponentShowcase() {
  const { t } = useTranslation();

  return (
    <>
      <Row title="PageHeader">
        <PageHeader
          headingLevel="h2"
          eyebrow={t('dev.component')}
          title={t('dev.pageTitle')}
          lead={t('dev.pageLead')}
          actions={
            <Button type="button" size="sm" variant="outline">
              {t('dev.action')}
            </Button>
          }
        />
      </Row>

      <Row title="Container · Section">
        <div className="rounded-lg border border-dashed border-border/70 p-1">
          <Container
            size="narrow"
            className="rounded-md bg-muted/50 py-4 text-center text-xs text-muted-foreground"
          >
            Container size=&quot;narrow&quot;
          </Container>
        </div>
        <Section
          spacing="sm"
          tone="muted"
          className="rounded-lg text-center text-xs text-muted-foreground"
        >
          Section spacing=&quot;sm&quot; tone=&quot;muted&quot;
        </Section>
      </Row>

      <Row title={t('dev.eraBadge')}>
        <div className="flex flex-wrap items-center gap-2">
          <EraBadge era="PAST" />
          <EraBadge era="FUTURE" />
        </div>
      </Row>

      <Row title={t('dev.exhibitCard')}>
        <div className="grid gap-4 sm:grid-cols-2">
          {SAMPLE_EXHIBITS.map((exhibit) => {
            const room = ROOMS_BY_SLUG.get(exhibit.roomSlug);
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
      </Row>

      <Row title={t('dev.roomCard')}>
        <div className="grid gap-4 sm:grid-cols-2">
          {SAMPLE_ROOMS.map((room, index) => (
            <RoomCard key={room.id} room={room} exhibitCount={[8, 6, 7][index]} />
          ))}
        </div>
      </Row>

      <Row title={t('dev.skeletonCards')}>
        <div className="grid gap-4 sm:grid-cols-2">
          <ExhibitCardSkeleton />
          <RoomCardSkeleton />
        </div>
      </Row>

      <Row title={t('dev.skeletonDetail')}>
        <ExhibitDetailSkeleton />
        <RoomDetailSkeleton />
      </Row>

      <Row title={t('dev.emptyState')}>
        <EmptyState
          icon={SearchX}
          title={t('dev.emptyTitle')}
          description={t('dev.emptyDescription')}
          action={
            <Button type="button" variant="outline" size="sm">
              {t('dev.resetFilters')}
            </Button>
          }
        />
      </Row>

      <Row title={t('dev.errorState')}>
        <ErrorState
          onRetry={() =>
            toast(t('dev.toastTitle'), { description: t('dev.toastDescription') })
          }
        />
      </Row>

      <Row title={t('dev.visuallyHidden')}>
        <p className="text-sm text-muted-foreground">
          {t('dev.visibleText')}{' '}
          <VisuallyHidden>{t('dev.hiddenText')}</VisuallyHidden>
        </p>
      </Row>
    </>
  );
}

function ThemePanel({ theme, children }: { theme: 'light' | 'dark'; children: ReactNode }) {
  const { t } = useTranslation();

  return (
    <section
      data-theme={theme}
      className={cn(
        'rounded-xl border border-border bg-background p-4 text-foreground sm:p-6',
        theme === 'dark' && 'dark',
      )}
    >
      <div className="mb-6 flex items-center justify-between gap-3 border-b border-border/70 pb-4">
        <h2 className="font-display text-2xl">
          {theme === 'dark' ? t('theme.dark') : t('theme.light')}
        </h2>
        <Badge variant="outline" className="font-mono text-[10px] uppercase tracking-[0.2em]">
          {theme}
        </Badge>
      </div>
      <div className="space-y-10">{children}</div>
    </section>
  );
}

/** Dev-only gallery: every shared component, side by side in both themes. */
export default function DevComponentsPage() {
  const { t } = useTranslation();

  return (
    <>
      <Seo title={t('dev.seoTitle')} description={t('dev.seoDescription')} noindex />
      <Section spacing="lg">
        <Container size="wide">
          <PageHeader
            eyebrow={t('dev.eyebrow')}
            title={t('dev.title')}
            lead={t('dev.lead')}
          />

          <div className="mt-10 grid items-start gap-6 xl:grid-cols-2">
            <ThemePanel theme="light">
              <ComponentShowcase />
            </ThemePanel>
            <ThemePanel theme="dark">
              <ComponentShowcase />
            </ThemePanel>
          </div>
        </Container>
      </Section>
    </>
  );
}
