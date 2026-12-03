import { Search } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';

import { PageShell } from '@/components/page-shell';
import { PlaceholderPanel } from '@/components/placeholder-panel';
import { Seo } from '@/components/seo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function SearchPage() {
  const [query, setQuery] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    toast('Recherche', {
      description: query.trim()
        ? `« ${query.trim()} » — la recherche plein texte arrive avec la prochaine étape.`
        : 'Saisissez un mot-clé pour commencer.',
    });
  }

  return (
    <>
      <Seo
        title="Recherche"
        description="Cherchez une salle, une œuvre ou un mot du récit dans le catalogue du Museum 2046."
      />
      <PageShell
        eyebrow="Recherche"
        title="Chercher dans le musée"
        lead="Une salle, une œuvre, un mot du récit : retrouvez n'importe quel fragment de la collection."
      >
        <form onSubmit={handleSubmit} className="max-w-2xl" role="search">
          <label htmlFor="museum-search" className="sr-only">
            Rechercher dans le catalogue
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              id="museum-search"
              name="q"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ex. accord de Paris, fusion, soins…"
              autoComplete="off"
              className="h-11"
            />
            <Button type="submit" size="lg" className="shrink-0">
              <Search aria-hidden="true" />
              Rechercher
            </Button>
          </div>
        </form>

        <div className="mt-8 max-w-2xl">
          <PlaceholderPanel step="P5 — à venir">
            La recherche interrogera{' '}
            <code className="font-mono text-foreground">/api/exhibits?q=</code> via le hook{' '}
            <code className="font-mono text-foreground">useExhibits(query)</code>, avec résultats,
            filtres et état vide.
          </PlaceholderPanel>
        </div>
      </PageShell>
    </>
  );
}
