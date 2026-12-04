import { ArrowRight, Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { PageShell } from '@/components/page-shell';
import { PlaceholderPanel } from '@/components/placeholder-panel';
import { Seo } from '@/components/seo';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const SAMPLE_TOURS = [{ slug: 'climate-saved', durationMin: 12 }] as const;

export default function ToursPage() {
  const { t } = useTranslation();

  return (
    <>
      <Seo title={t('tours.seoTitle')} description={t('tours.seoDescription')} />
      <PageShell eyebrow={t('tours.eyebrow')} title={t('tours.title')} lead={t('tours.lead')}>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SAMPLE_TOURS.map((tour) => (
            <Link
              key={tour.slug}
              to={`/tours/${tour.slug}`}
              className="group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Card className="h-full transition-colors group-hover:border-primary/40 group-hover:bg-card/80">
                <CardHeader>
                  <div className="flex items-center justify-between gap-3">
                    <CardTitle className="text-2xl">{t('tours.sampleTitle')}</CardTitle>
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('common.minutes', { count: tour.durationMin })}
                    </span>
                  </div>
                  <CardDescription>{t('tours.sampleDescription')}</CardDescription>
                </CardHeader>
                <CardContent>
                  <span className="inline-flex items-center gap-1 text-sm text-primary">
                    {t('tours.open')}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="mt-8">
          <PlaceholderPanel step={t('tours.placeholderStep')}>
            {t('tours.placeholderBefore')}
            <code className="font-mono text-foreground">useTours()</code>
            {t('tours.placeholderAfter')}
          </PlaceholderPanel>
        </div>
      </PageShell>
    </>
  );
}
