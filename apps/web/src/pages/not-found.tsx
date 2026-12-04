import { ArrowLeft, Compass } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { Container } from '@/components/container';
import { Section } from '@/components/section';
import { Seo } from '@/components/seo';
import { Button } from '@/components/ui/button';

export default function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <>
      <Seo
        title={t('notFound.seoTitle')}
        description={t('notFound.seoDescription')}
        noindex
      />

      <Section spacing="lg">
        <Container size="narrow" className="flex min-h-[65vh] flex-col justify-center">
          <div className="relative overflow-hidden rounded-xl border border-dashed border-border/70 bg-card/40 p-8 md:p-12">
            <div className="vault-grid absolute inset-0 opacity-25" aria-hidden="true" />
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/10 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative">
              <p className="font-mono text-xs uppercase tracking-[0.3em] text-primary">
                {t('notFound.code')}
              </p>
              <p className="mt-6 font-display text-7xl leading-none text-primary/30 md:text-8xl">
                404
              </p>
              <h1 className="mt-3 text-4xl leading-[1.05] md:text-5xl">{t('notFound.title')}</h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
                {t('notFound.lead')}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild>
                  <Link to="/">
                    <ArrowLeft aria-hidden="true" />
                    {t('notFound.backHome')}
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/collection">
                    <Compass aria-hidden="true" />
                    {t('notFound.viewCollection')}
                  </Link>
                </Button>
                <Button asChild variant="ghost">
                  <Link to="/timeline">{t('notFound.openTimeline')}</Link>
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
