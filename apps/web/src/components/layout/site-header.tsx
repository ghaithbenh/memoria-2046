import { Menu } from 'lucide-react';
import * as React from 'react';
import { NavLink } from 'react-router-dom';

import { Button } from '@/components/ui/button';
import { Container } from '@/components/container';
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
  { href: '/', label: 'Accueil' },
  { href: '/timeline', label: 'Chronologie' },
  { href: '/tours', label: 'Visites' },
  { href: '/search', label: 'Recherche' },
  { href: '/scan', label: 'Scan' },
  { href: '/collection', label: 'Collection' },
  { href: '/about', label: 'À propos' },
] as const;

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'whitespace-nowrap rounded-md px-3 py-2 text-sm transition-colors hover:bg-white/5 hover:text-foreground',
    isActive ? 'bg-white/5 text-foreground' : 'text-muted-foreground',
  );

function MobileNavigation() {
  const [open, setOpen] = React.useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="xl:hidden" aria-label="Ouvrir le menu">
          <Menu aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-80">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
          <SheetDescription>Parcourir le musée de nuit.</SheetDescription>
        </SheetHeader>
        <nav aria-label="Navigation mobile" className="mt-8 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.href === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                cn(
                  'rounded-md px-3 py-2.5 text-base transition-colors',
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-white/5 hover:text-foreground',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <Container className="flex h-16 items-center gap-3 sm:gap-6">
        <SiteLogo />

        <nav aria-label="Navigation principale" className="hidden items-center gap-1 xl:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.href === '/'}
              className={navLinkClass}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-0.5 sm:gap-1.5">
          <MemoryMeterSlot />
          <GuideButtonSlot />
          <CameraToggleSlot />
          <ThemeToggle />
          <AccessibilityMenuSlot />
          <MobileNavigation />
        </div>
      </Container>
    </header>
  );
}
