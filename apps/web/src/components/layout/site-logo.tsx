import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

interface SiteLogoProps {
  onNavigate?: () => void;
}

export function SiteLogo({ onNavigate }: SiteLogoProps) {
  const { t } = useTranslation();

  return (
    <Link
      to="/"
      onClick={onNavigate}
      aria-label={t('brand.name')}
      className="group flex min-h-11 shrink-0 items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <span
        aria-hidden="true"
        className="grid h-9 w-9 place-items-center rounded-md border border-primary/40 bg-primary/10 font-display text-lg text-primary shadow-glow transition-colors group-hover:bg-primary/20"
      >
        M
      </span>
      <span className="brand-copy flex flex-col leading-none">
        <span className="whitespace-nowrap font-display text-lg tracking-tight">
          {t('brand.name')}
        </span>
        <span className="mt-1 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          {t('brand.tagline')}
        </span>
      </span>
    </Link>
  );
}
