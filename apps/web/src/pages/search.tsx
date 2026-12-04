import { Search } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { PageShell } from '@/components/page-shell';
import { PlaceholderPanel } from '@/components/placeholder-panel';
import { Seo } from '@/components/seo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const { t } = useTranslation();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    toast(t('search.toastTitle'), {
      description: trimmed
        ? t('search.toastQuery', { query: trimmed })
        : t('search.toastEmpty'),
    });
  }

  return (
    <>
      <Seo title={t('search.seoTitle')} description={t('search.seoDescription')} />
      <PageShell eyebrow={t('search.eyebrow')} title={t('search.title')} lead={t('search.lead')}>
        <form onSubmit={handleSubmit} className="max-w-2xl" role="search">
          <label htmlFor="museum-search" className="sr-only">
            {t('search.label')}
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              id="museum-search"
              name="q"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('search.placeholder')}
              autoComplete="off"
              className="h-11"
            />
            <Button type="submit" size="lg" className="shrink-0">
              <Search aria-hidden="true" />
              {t('search.submit')}
            </Button>
          </div>
        </form>

        <div className="mt-8 max-w-2xl">
          <PlaceholderPanel step={t('search.placeholderStep')}>
            {t('search.placeholderBefore')}
            <code className="font-mono text-foreground">/api/exhibits?q=</code>
            {t('search.placeholderMiddle')}
            <code className="font-mono text-foreground">useExhibits(query)</code>
            {t('search.placeholderAfter')}
          </PlaceholderPanel>
        </div>
      </PageShell>
    </>
  );
}
