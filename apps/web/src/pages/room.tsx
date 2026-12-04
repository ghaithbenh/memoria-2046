import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';

import { PageShell } from '@/components/page-shell';
import { PlaceholderPanel } from '@/components/placeholder-panel';
import { Seo } from '@/components/seo';
import { Button } from '@/components/ui/button';

export default function RoomPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useTranslation();
  const label = slug ? slug.replace(/-/g, ' ') : t('room.titleFallback');

  return (
    <>
      <Seo
        title={t('room.seoTitle', { name: label })}
        description={t('room.seoDescription', { name: label })}
      />
      <PageShell eyebrow={t('room.eyebrow')} title={label} lead={t('room.lead')}>
        <PlaceholderPanel step={t('room.placeholderStep')}>
          {t('room.placeholderBefore')}
          <code className="font-mono text-foreground">/rooms/{slug ?? ':slug'}</code>
          {t('room.placeholderAfter')}
        </PlaceholderPanel>

        <div className="mt-8">
          <Button asChild variant="outline">
            <Link to="/collection">
              <ArrowLeft aria-hidden="true" />
              {t('room.back')}
            </Link>
          </Button>
        </div>
      </PageShell>
    </>
  );
}
