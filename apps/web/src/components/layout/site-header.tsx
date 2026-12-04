import { Menu, Moon, Sun } from 'lucide-react';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';

import { useTheme } from '@/app/theme-provider';
import { LanguageSwitcher } from '@/components/language-switcher';
import { Container } from '@/components/container';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  AccessibilityMenuSlot,
  CameraToggleSlot,
  GuideButtonSlot,
  MemoryMeterSlot,
} from '@/components/layout/header-slots';
import { SiteLogo } from '@/components/layout/site-logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/', key: 'home' },
  { href: '/timeline', key: 'timeline' },
  { href: '/tours', key: 'tours' },
  { href: '/search', key: 'search' },
  { href: '/scan', key: 'scan' },
  { href: '/collection', key: 'collection' },
  { href: '/atelier', key: 'atelier' },
  { href: '/about', key: 'about' },
] as const;

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-2.5 py-2 text-sm transition-colors hover:bg-white/5 hover:text-foreground',
    isActive ? 'bg-white/5 text-foreground' : 'text-muted-foreground',
  );

function MobileNavigation() {
  const [open, setOpen] = React.useState(false);
  const { t } = useTranslation();
  const { resolvedTheme, toggleTheme } = useTheme();
  const nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark';

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="xl:hidden"
          aria-label={t('navigation.menuOpen')}
        >
          <Menu aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-80" closeLabel={t('buttons.close')}>
        <SheetHeader>
          <SheetTitle>{t('navigation.menuTitle')}</SheetTitle>
          <SheetDescription>{t('navigation.menuDescription')}</SheetDescription>
        </SheetHeader>
        <nav aria-label={t('navigation.mobileLabel')} className="mt-8 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.href === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex min-h-11 items-center rounded-md px-3 py-2.5 text-base transition-colors',
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-white/5 hover:text-foreground',
                )
              }
            >
              {t(`navigation.${item.key}`)}
            </NavLink>
          ))}
        </nav>
        <div className="mt-6 space-y-4 border-t border-border/70 pt-6">
          <LanguageSwitcher variant="full" />
          <Button
            type="button"
            variant="outline"
            className="w-full justify-start"
            onClick={toggleTheme}
            aria-label={nextTheme === 'dark' ? t('theme.activateDark') : t('theme.activateLight')}
          >
            {nextTheme === 'dark' ? (
              <Moon aria-hidden="true" />
            ) : (
              <Sun aria-hidden="true" />
            )}
            {nextTheme === 'dark' ? t('theme.dark') : t('theme.light')}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function SiteHeader() {
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <Container size="wide" className="flex h-16 items-center gap-2 sm:gap-6">
        <SiteLogo />

        <nav
          aria-label={t('navigation.mainLabel')}
          className="hidden items-center gap-0.5 xl:flex"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.href === '/'}
              className={navLinkClass}
            >
              {t(`navigation.${item.key}`)}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <span className="header-secondary contents">
            <MemoryMeterSlot />
            <GuideButtonSlot />
            <CameraToggleSlot />
          </span>
          <LanguageSwitcher />
          <span className="hidden sm:inline-flex">
            <ThemeToggle />
          </span>
          <AccessibilityMenuSlot />
          <MobileNavigation />
        </div>
      </Container>
    </header>
  );
}
