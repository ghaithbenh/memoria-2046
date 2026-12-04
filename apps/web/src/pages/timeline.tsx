import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { PageShell } from '@/components/page-shell';
import { PlaceholderPanel } from '@/components/placeholder-panel';
import { Seo } from '@/components/seo';
import { Button } from '@/components/ui/button';

export default function TimelinePage() {
  const { t } = useTranslation();

  return (
    <>
      <Seo title={t('timeline.seoTitle')} description={t('timeline.seoDescription')} />
      <PageShell
        eyebrow={t('timeline.eyebrow')}
        title={t('timeline.title')}
        lead={t('timeline.lead')}
      >
        <PlaceholderPanel step={t('timeline.placeholderStep')}>
          {t('timeline.placeholder')}
        </PlaceholderPanel>

        <div className="mt-8">
          <Button asChild variant="outline">
            <Link to="/exhibits/paris-agreement-2015">{t('timeline.exampleCta')}</Link>
          </Button>
        </div>
      </PageShell>
    </>
  );
}
