import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { Container } from '@/components/container';
import { SiteLogo } from '@/components/layout/site-logo';

const footerLinkClass =
  'inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground';

export function SiteFooter() {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-border/70 bg-background/60">
      <Container className="flex flex-col gap-8 py-10 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm space-y-4">
          <SiteLogo />
          <p className="text-sm leading-relaxed text-muted-foreground">{t('footer.tagline')}</p>
        </div>

        <nav aria-label={t('navigation.footerLabel')} className="grid gap-1 text-sm">
          <Link className={footerLinkClass} to="/about#credits">
            {t('footer.credits')}
          </Link>
          <Link className={footerLinkClass} to="/about#accessibility">
            {t('footer.accessibilityStatement')}
          </Link>
          <Link className={footerLinkClass} to="/about">
            {t('footer.aboutMuseum')}
          </Link>
        </nav>
      </Container>

      <div className="border-t border-border/60">
        <Container className="flex flex-col gap-2 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>{t('footer.copyright')}</p>
          <p className="font-mono uppercase tracking-[0.2em]">{t('footer.event')}</p>
        </Container>
      </div>
    </footer>
  );
}
