import {
  Accessibility,
  ArrowUpRight,
  BookOpen,
  Brain,
  Code2,
  Compass,
  Database,
  Layers,
  ShieldCheck,
  Sparkles,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { Trans, useTranslation } from 'react-i18next';

import { Container } from '@/components/container';
import { PageHeader } from '@/components/page-header';
import { Section } from '@/components/section';
import { Seo } from '@/components/seo';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CREDITS, SEED_EXHIBITS, type Credit } from '@/lib/catalog';

const CONCEPT_KEYS = ['fiction', 'eras', 'memory'] as const;

const TEAM_KEYS = ['direction', 'narrative', 'design', 'frontend', 'api', 'ai', 'quality'] as const;

const TEAM_ICONS: LucideIcon[] = [
  Compass,
  BookOpen,
  Accessibility,
  Code2,
  Database,
  Brain,
  ShieldCheck,
];

const STACK_GROUPS: Array<{ key: 'interface' | 'data' | 'vision' | 'quality'; icon: LucideIcon }> =
  [
    { key: 'interface', icon: Code2 },
    { key: 'data', icon: Database },
    { key: 'vision', icon: Brain },
    { key: 'quality', icon: ShieldCheck },
  ];

const TITLE_BY_SLUG = new Map(SEED_EXHIBITS.map((exhibit) => [exhibit.slug, exhibit.title]));

const CREDIT_GROUPS = [
  {
    key: 'commons',
    items: CREDITS.filter((credit) => credit.source === 'commons'),
  },
  {
    key: 'generated',
    items: CREDITS.filter((credit) => credit.source !== 'commons'),
  },
];

function creditTitle(slug: string): string {
  return TITLE_BY_SLUG.get(slug) ?? slug.replace(/-/g, ' ');
}

function creditHref(credit: Credit): string {
  if (credit.source === 'commons') {
    return (
      credit.fileUrl ||
      `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(
        creditTitle(credit.slug),
      )}&title=Special:MediaSearch&type=image`
    );
  }
  return 'https://github.com/ghaithbenh/memoria-2046/blob/main/packages/content/image-prompts.json';
}

export default function AboutPage() {
  const { t } = useTranslation();

  function creditMeta(credit: Credit): string {
    if (credit.creator && credit.license) return `${credit.creator} · ${credit.license}`;
    if (credit.creator) return credit.creator;
    if (credit.license) return credit.license;
    return credit.source === 'commons'
      ? t('about.credits.commonsSource')
      : t('about.credits.generatedSource');
  }

  return (
    <>
      <Seo title={t('about.seoTitle')} description={t('about.seoDescription')} />

      <Section spacing="lg">
        <Container>
          <PageHeader
            eyebrow={t('about.eyebrow')}
            title={t('about.title')}
            lead={t('about.lead')}
          />

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {CONCEPT_KEYS.map((key, index) => {
              const icons = [Compass, Layers, Sparkles];
              const Icon = icons[index] ?? Compass;
              return (
                <Card key={key} className="h-full border-border/70 bg-card/60">
                  <CardHeader className="gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-md border border-border/70 bg-background/50 text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <CardTitle className="text-xl">
                      {t(`about.concept.${key}.title`)}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {t(`about.concept.${key}.description`)}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </Container>
      </Section>

      <Section spacing="lg" tone="muted" aria-labelledby="team-heading">
        <Container>
          <PageHeader
            id="team-heading"
            headingLevel="h2"
            eyebrow={t('about.team.eyebrow')}
            title={t('about.team.title')}
            lead={t('about.team.lead')}
            className="max-w-2xl"
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM_KEYS.map((key, index) => {
              const Icon = TEAM_ICONS[index] ?? Users;
              return (
                <Card key={key} className="h-full">
                  <CardHeader className="gap-3">
                    <div className="flex items-center justify-between">
                      <span className="grid h-10 w-10 place-items-center rounded-md border border-border/70 bg-background/50 text-primary">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <CardTitle className="text-xl">
                      {t(`about.team.roles.${key}.title`)}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {t(`about.team.roles.${key}.description`)}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </Container>
      </Section>

      <Section spacing="lg" aria-labelledby="stack-heading">
        <Container>
          <PageHeader
            id="stack-heading"
            headingLevel="h2"
            eyebrow={t('about.stack.eyebrow')}
            title={t('about.stack.title')}
            lead={t('about.stack.lead')}
            className="max-w-2xl"
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STACK_GROUPS.map((group) => {
              const Icon = group.icon;
              const items = t(`about.stack.groups.${group.key}.items`, {
                returnObjects: true,
              }) as unknown as string[];
              return (
                <Card key={group.key} className="h-full border-border/70 bg-card/60">
                  <CardHeader className="gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-md border border-border/70 bg-background/50 text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <CardTitle className="text-xl">
                      {t(`about.stack.groups.${group.key}.title`)}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="flex flex-wrap gap-2">
                      {items.map((item) => (
                        <li key={item}>
                          <Badge variant="outline" className="font-normal">
                            {item}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </Container>
      </Section>

      <Section id="credits" spacing="lg" tone="muted" className="scroll-mt-20">
        <Container>
          <PageHeader
            headingLevel="h2"
            eyebrow={t('about.credits.eyebrow')}
            title={t('about.credits.title')}
            lead={t('about.credits.lead')}
            className="max-w-2xl"
          />

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {CREDIT_GROUPS.map((group) => (
              <Card key={group.key} className="border-border/70 bg-card/60">
                <CardHeader>
                  <CardTitle className="text-xl">
                    {t(`about.credits.${group.key}Title`)}
                  </CardTitle>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {t(`about.credits.${group.key}Description`)}
                  </p>
                </CardHeader>
                <CardContent>
                  <details className="group">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center rounded-md border border-border/70 bg-background/50 px-4 py-3 text-sm font-medium transition-colors hover:border-primary/40 hover:text-primary">
                      {t('about.credits.showEntries', { count: group.items.length })}
                      <span className="ml-auto font-mono text-xs text-muted-foreground group-open:hidden">
                        +
                      </span>
                      <span className="ml-auto hidden font-mono text-xs text-muted-foreground group-open:inline">
                        −
                      </span>
                    </summary>
                    <ul className="mt-4 space-y-2">
                      {group.items.map((credit) => (
                        <li
                          key={credit.slug}
                          className="flex flex-col gap-1 border-b border-border/50 pb-2 text-sm last:border-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                        >
                          <span className="text-foreground">{creditTitle(credit.slug)}</span>
                          <a
                            href={creditHref(credit)}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex min-h-11 shrink-0 items-center gap-1 text-xs text-muted-foreground underline underline-offset-4 transition-colors hover:text-primary"
                          >
                            {creditMeta(credit)}
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </details>
                </CardContent>
              </Card>
            ))}
          </div>

          <p className="mt-6 max-w-3xl text-xs leading-relaxed text-muted-foreground">
            {t('about.credits.note')}
          </p>
        </Container>
      </Section>

      <Section id="accessibility" spacing="lg" className="scroll-mt-20">
        <Container size="narrow">
          <PageHeader
            headingLevel="h2"
            eyebrow={t('about.accessibility.eyebrow')}
            title={t('about.accessibility.title')}
            lead={t('about.accessibility.lead')}
          />

          <div className="mt-8 space-y-4 text-sm leading-relaxed text-muted-foreground">
            <p>{t('about.accessibility.body')}</p>
            <ul className="grid gap-2 sm:grid-cols-2">
              <li>{t('about.accessibility.points.contrast')}</li>
              <li>{t('about.accessibility.points.motion')}</li>
              <li>{t('about.accessibility.points.text')}</li>
              <li>{t('about.accessibility.points.navigation')}</li>
            </ul>
            <p>
              <Trans
                i18nKey="about.accessibility.feedback"
                components={[
                  <a
                    key="issues"
                    href="https://github.com/ghaithbenh/memoria-2046/issues"
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-primary underline underline-offset-4 hover:decoration-2"
                  />,
                ]}
              />
            </p>
          </div>
        </Container>
      </Section>
    </>
  );
}
