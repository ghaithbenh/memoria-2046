import { useTranslation } from 'react-i18next';
import { Outlet, useLocation } from 'react-router-dom';

import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { PageTransition } from '@/components/page-transition';
import { useRouteFocus } from '@/hooks/use-route-focus';

export function RootLayout() {
  const { pathname, hash } = useLocation();
  const { t } = useTranslation();
  useRouteFocus(pathname, hash);

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main-content" className="skip-link">
        {t('navigation.skipToContent')}
      </a>

      <SiteHeader />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <PageTransition key={pathname}>
          <Outlet />
        </PageTransition>
      </main>

      <SiteFooter />
    </div>
  );
}
