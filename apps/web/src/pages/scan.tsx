import { Camera, ScanLine } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { PageShell } from '@/components/page-shell';
import { PlaceholderPanel } from '@/components/placeholder-panel';
import { Seo } from '@/components/seo';
import { Card, CardContent } from '@/components/ui/card';

export default function ScanPage() {
  const { t } = useTranslation();

  return (
    <>
      <Seo title={t('scan.seoTitle')} description={t('scan.seoDescription')} />
      <PageShell eyebrow={t('scan.eyebrow')} title={t('scan.title')} lead={t('scan.lead')}>
        <Card className="relative overflow-hidden border-dashed">
          <div className="vault-grid absolute inset-0 opacity-30" aria-hidden="true" />
          <CardContent className="relative flex min-h-[20rem] flex-col items-center justify-center gap-4 p-8 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full border border-primary/30 bg-primary/10 text-primary shadow-spotlight">
              <Camera className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="font-display text-2xl">{t('scan.cameraTitle')}</h2>
            <p className="max-w-md text-sm text-muted-foreground">{t('scan.cameraBody')}</p>
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
              {t('scan.module')}
            </span>
          </CardContent>
        </Card>

        <div className="mt-8">
          <PlaceholderPanel step={t('scan.placeholderStep')}>
            {t('scan.placeholderBefore')}
            <code className="font-mono text-foreground">/api/vision</code>
            {t('scan.placeholderMiddle')}
          </PlaceholderPanel>
        </div>
      </PageShell>
    </>
  );
}
