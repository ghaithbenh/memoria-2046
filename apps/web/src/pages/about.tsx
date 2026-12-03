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

import { Container } from '@/components/container';
import { PageHeader } from '@/components/page-header';
import { Section } from '@/components/section';
import { Seo } from '@/components/seo';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TEAM } from '@/data/team';
import { CREDITS, SEED_EXHIBITS, type Credit } from '@/lib/catalog';

const CONCEPT: Array<{ title: string; description: string; icon: LucideIcon }> = [
  {
    title: 'Un musée de fiction',
    description:
      "Museum 2046 imagine un lieu construit en 2046 pour regarder ce que l'humanité a accompli entre 2006 et cette date. Rien n'y est inventé sans une racine dans le réel.",
    icon: Compass,
  },
  {
    title: 'Deux époques, une même salle',
    description:
      "Les œuvres PAST racontent ce qui a eu lieu. Les œuvres FUTURE poussent une technologie ou une promesse jusqu'à sa conséquence plausible. Le visiteur passe de l'une à l'autre sans mur.",
    icon: Layers,
  },
  {
    title: 'Une mémoire active',
    description:
      "Le vault n'est pas un tombeau : chaque objet est relié à un récit, à un impact et à d'autres objets. Se souvenir devient une manière de choisir ce que l'on veut encore faire.",
    icon: Sparkles,
  },
];

const TEAM_ICONS: LucideIcon[] = [
  Compass,
  BookOpen,
  Accessibility,
  Code2,
  Database,
  Brain,
  ShieldCheck,
];

const STACK: Array<{ title: string; icon: LucideIcon; items: string[] }> = [
  {
    title: 'Interface',
    icon: Code2,
    items: [
      'React 18',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'shadcn/ui',
      'Framer Motion',
      'TanStack Query',
    ],
  },
  {
    title: 'Données',
    icon: Database,
    items: ['NestJS', 'Prisma', 'PostgreSQL', 'Zod', 'Contrats partagés', 'Cache HTTP'],
  },
  {
    title: 'Vision & IA',
    icon: Brain,
    items: ['FastAPI', 'CLIP', 'Guide conversationnel', 'SSE', 'Reconnaissance visuelle'],
  },
  {
    title: 'Qualité',
    icon: ShieldCheck,
    items: ['Tests API', 'Lighthouse', 'WCAG 2.2 AA', 'npm workspaces', 'Documentation'],
  },
];

const TITLE_BY_SLUG = new Map(SEED_EXHIBITS.map((exhibit) => [exhibit.slug, exhibit.title]));

const CREDIT_GROUPS = [
  {
    key: 'commons',
    title: 'Images Wikimedia Commons',
    description:
      'Photographies et documents libres, référencés un par un dans packages/content/credits.json.',
    items: CREDITS.filter((credit) => credit.source === 'commons'),
  },
  {
    key: 'generated',
    title: 'Illustrations générées',
    description:
      'Visuels spéculatifs créés pour les œuvres du futur, à partir des prompts conservés dans le dépôt.',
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

function creditMeta(credit: Credit): string {
  if (credit.creator && credit.license) return `${credit.creator} · ${credit.license}`;
  if (credit.creator) return credit.creator;
  if (credit.license) return credit.license;
  return credit.source === 'commons' ? 'Wikimedia Commons' : 'Illustration générée';
}

export default function AboutPage() {
  return (
    <>
      <Seo
        title="À propos"
        description="Le concept du Museum 2046, l'équipe de sept personnes, la stack technique, les crédits d'images et la déclaration d'accessibilité."
      />

      <Section spacing="lg">
        <Container>
          <PageHeader
            eyebrow="À propos"
            title="Le musée, la nuit, en 2046"
            lead="Museum 2046 est une œuvre de fiction interactive : un vault où la mémoire collective devient un lieu visitable, entre les accomplissements réels de 2006 et les promesses de 2046."
          />

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {CONCEPT.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="h-full border-border/70 bg-card/60">
                  <CardHeader className="gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-md border border-border/70 bg-background/50 text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <CardTitle className="text-xl">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.description}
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
            eyebrow="L'équipe"
            title="Sept rôles, une même nuit."
            lead="Un projet de La Nuit de l'Info se construit à plusieurs. Voici les sept rôles qui ont porté le musée, du récit à la mise en ligne."
            className="max-w-2xl"
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((member, index) => {
              const Icon = TEAM_ICONS[index] ?? Users;
              return (
                <Card key={member.title} className="h-full">
                  <CardHeader className="gap-3">
                    <div className="flex items-center justify-between">
                      <span className="grid h-10 w-10 place-items-center rounded-md border border-border/70 bg-background/50 text-primary">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <CardTitle className="text-xl">{member.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {member.description}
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
            eyebrow="Stack technique"
            title="Des outils simples, une histoire lisible."
            lead="Le musée privilégie les technologies qui gardent le contenu au centre : composants partagés, contrats typés et données vérifiables."
            className="max-w-2xl"
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STACK.map((group) => {
              const Icon = group.icon;
              return (
                <Card key={group.title} className="h-full border-border/70 bg-card/60">
                  <CardHeader className="gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-md border border-border/70 bg-background/50 text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <CardTitle className="text-xl">{group.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="flex flex-wrap gap-2">
                      {group.items.map((item) => (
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
            eyebrow="Crédits"
            title="Les images et leurs sources."
            lead="Chaque visuel du catalogue est tracé dans packages/content/credits.json. Les photographies viennent de Wikimedia Commons ; les œuvres du futur ont été illustrées par IA à partir de prompts documentés."
            className="max-w-2xl"
          />

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {CREDIT_GROUPS.map((group) => (
              <Card key={group.key} className="border-border/70 bg-card/60">
                <CardHeader>
                  <CardTitle className="text-xl">{group.title}</CardTitle>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {group.description}
                  </p>
                </CardHeader>
                <CardContent>
                  <details className="group">
                    <summary className="cursor-pointer list-none rounded-md border border-border/70 bg-background/50 px-4 py-3 text-sm font-medium transition-colors hover:border-primary/40 hover:text-primary">
                      Voir les {group.items.length} entrées
                      <span className="float-right font-mono text-xs text-muted-foreground group-open:hidden">
                        +
                      </span>
                      <span className="float-right hidden font-mono text-xs text-muted-foreground group-open:inline">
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
                            className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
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
            Les marques et institutions citées appartiennent à leurs propriétaires respectifs. Les
            œuvres du futur sont des fictions ; toute ressemblance avec un musée réel serait
            purement fortuite.
          </p>
        </Container>
      </Section>

      <Section id="accessibility" spacing="lg" className="scroll-mt-20">
        <Container size="narrow">
          <PageHeader
            headingLevel="h2"
            eyebrow="Accessibilité"
            title="Un musée pour tout le monde."
            lead="Nous visons le niveau WCAG 2.2 AA et nous corrigeons les barrières dès qu'elles apparaissent."
          />

          <div className="mt-8 space-y-4 text-sm leading-relaxed text-muted-foreground">
            <p>
              Le musée se parcourt entièrement au clavier, avec un lien d&apos;évitement vers le
              contenu, un focus visible et une structure de titres cohérente. Les images du
              catalogue ont un texte alternatif ; les badges d&apos;époque PAST et FUTURE sont
              toujours écrits en toutes lettres, jamais signalés par la couleur seule.
            </p>
            <ul className="grid gap-2 sm:grid-cols-2">
              <li>Contraste suffisant en thème clair et sombre.</li>
              <li>Animations désactivées avec « réduire les animations ».</li>
              <li>Textes redimensionnables sans perte de contenu.</li>
              <li>Navigation mobile et menu d&apos;accessibilité au clavier.</li>
            </ul>
            <p>
              Un problème d&apos;accès ? Ouvrez une{' '}
              <a
                href="https://github.com/ghaithbenh/memoria-2046/issues"
                target="_blank"
                rel="noreferrer noopener"
                className="text-primary underline-offset-4 hover:underline"
              >
                issue sur le dépôt GitHub
              </a>
              . Les retours sont relus et traités dans une prochaine version du musée.
            </p>
          </div>
        </Container>
      </Section>
    </>
  );
}
