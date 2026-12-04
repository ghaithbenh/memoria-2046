import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { PageShell } from '@/components/page-shell';
import { PlaceholderPanel } from '@/components/placeholder-panel';
import { Seo } from '@/components/seo';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function CollectionPage() {
  const { t } = useTranslation();

  return (
    <>
      <Seo title={t('collection.seoTitle')} description={t('collection.seoDescription')} />
      <PageShell
        eyebrow={t('collection.eyebrow')}
        title={t('collection.title')}
        lead={t('collection.lead')}
      >
        <Tabs defaultValue="past" className="max-w-4xl">
          <TabsList className="h-auto w-full flex-wrap">
            <TabsTrigger value="past" className="whitespace-normal text-center">
              {t('collection.pastTab')}
            </TabsTrigger>
            <TabsTrigger value="future" className="whitespace-normal text-center">
              {t('collection.futureTab')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="past" className="mt-6">
            <div className="mb-4 flex items-center gap-2">
              <Badge variant="past">{t('era.past')}</Badge>
              <span className="text-sm text-muted-foreground">{t('collection.pastLead')}</span>
            </div>
            <PlaceholderPanel step={t('collection.placeholderStep')}>
              <Trans
                i18nKey="collection.pastPlaceholder"
                values={{ example: t('collection.exampleParis') }}
                components={[
                  <Link
                    key="example"
                    className="text-primary underline underline-offset-4 hover:decoration-2"
                    to="/exhibits/paris-agreement-2015"
                  />,
                ]}
              />
            </PlaceholderPanel>
          </TabsContent>

          <TabsContent value="future" className="mt-6">
            <div className="mb-4 flex items-center gap-2">
              <Badge variant="future">{t('era.future')}</Badge>
              <span className="text-sm text-muted-foreground">{t('collection.futureLead')}</span>
            </div>
            <PlaceholderPanel step={t('collection.placeholderStep')}>
              <Trans
                i18nKey="collection.futurePlaceholder"
                values={{ example: t('collection.exampleRoof') }}
                components={[
                  <Link
                    key="example"
                    className="text-primary underline underline-offset-4 hover:decoration-2"
                    to="/exhibits/cool-roof-2028"
                  />,
                ]}
              />
            </PlaceholderPanel>
          </TabsContent>
        </Tabs>
      </PageShell>
    </>
  );
}
