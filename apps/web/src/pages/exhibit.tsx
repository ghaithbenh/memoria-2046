import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';

import { PageShell } from '@/components/page-shell';
import { PlaceholderPanel } from '@/components/placeholder-panel';
import { Seo } from '@/components/seo';
import { Button } from '@/components/ui/button';

export default function ExhibitPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useTranslation();
  const label = slug ? slug.replace(/-/g, ' ') : t('exhibit.titleFallback');

  return (
    <>
      <Seo
        title={t('exhibit.seoTitle', { name: label })}
        description={t('exhibit.seoDescription', { name: label })}
      />
      <PageShell eyebrow={t('exhibit.eyebrow')} title={label} lead={t('exhibit.lead')}>
        <PlaceholderPanel step={t('exhibit.placeholderStep')}>
          {t('exhibit.placeholderBefore')}
          <code className="font-mono text-foreground">/exhibits/{slug ?? ':slug'}</code>
          {t('exhibit.placeholderAfter')}
        </PlaceholderPanel>

        <div className="mt-8">
          <Button asChild variant="outline">
            <Link to="/collection">
              <ArrowLeft aria-hidden="true" />
              {t('exhibit.back')}
            </Link>
          </Button>
        </div>
      </PageShell>
    </>
  );
}
