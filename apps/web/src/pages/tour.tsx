import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';

import { PageShell } from '@/components/page-shell';
import { PlaceholderPanel } from '@/components/placeholder-panel';
import { Seo } from '@/components/seo';
import { Button } from '@/components/ui/button';

export default function TourPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useTranslation();
  const label = slug ? slug.replace(/-/g, ' ') : t('tour.titleFallback');

  return (
    <>
      <Seo
        title={t('tour.seoTitle', { name: label })}
        description={t('tour.seoDescription', { name: label })}
      />
      <PageShell eyebrow={t('tour.eyebrow')} title={label} lead={t('tour.lead')}>
        <PlaceholderPanel step={t('tour.placeholderStep')}>
          {t('tour.placeholderBefore')}
          <code className="font-mono text-foreground">/tours/{slug ?? ':slug'}</code>
          {t('tour.placeholderMiddle')}
          <code className="font-mono text-foreground">useTour()</code>
          {t('tour.placeholderAfter')}
        </PlaceholderPanel>

        <div className="mt-8">
          <Button asChild variant="outline">
            <Link to="/tours">
              <ArrowLeft aria-hidden="true" />
              {t('tour.backAll')}
            </Link>
          </Button>
        </div>
      </PageShell>
    </>
  );
}
