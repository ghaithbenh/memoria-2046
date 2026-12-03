import { Accessibility, Brain, Camera, Sparkles } from 'lucide-react';
import * as React from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const REDUCE_MOTION_KEY = 'museum:reduce-motion';

function useReduceMotion() {
  const [reduceMotion, setReduceMotion] = React.useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      const stored = window.localStorage.getItem(REDUCE_MOTION_KEY);
      if (stored !== null) return stored === 'true';
    } catch {
      // Storage can be unavailable (private mode); fall through to the OS setting.
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  React.useEffect(() => {
    document.documentElement.dataset.reduceMotion = String(reduceMotion);
    try {
      window.localStorage.setItem(REDUCE_MOTION_KEY, String(reduceMotion));
    } catch {
      // Non-fatal: the preference simply will not persist.
    }
  }, [reduceMotion]);

  return [reduceMotion, setReduceMotion] as const;
}

/**
 * Slot for P6. Renders a quiet placeholder until the memories meter lands.
 * P6 should replace the inner markup, keeping `data-slot="memory-meter"`.
 */
export function MemoryMeterSlot() {
  return (
    <div
      data-slot="memory-meter"
      role="img"
      aria-label="Mémoire du musée — module à venir"
      className="hidden items-center gap-2 rounded-full border border-border/70 bg-background/40 px-3 py-1.5 md:flex"
    >
      <Brain className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
      <span className="hidden whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground 2xl:inline">
        Mémoire
      </span>
      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <span className="block h-full w-1/3 rounded-full bg-primary/70" />
      </span>
    </div>
  );
}

/** Slot for P4: the conversational guide entry point. */
export function GuideButtonSlot() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          data-slot="guide-button"
          aria-label="Ouvrir le guide (bientôt disponible)"
          className="hidden sm:inline-flex"
          onClick={() =>
            toast('Guide IA', {
              description: 'Le guide conversationnel arrive avec la prochaine étape.',
            })
          }
        >
          <Sparkles aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Guide IA</TooltipContent>
    </Tooltip>
  );
}

/** Slot for P7: visual recognition toggle. */
export function CameraToggleSlot() {
  const [active, setActive] = React.useState(false);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant={active ? 'default' : 'ghost'}
          size="icon"
          data-slot="camera-toggle"
          aria-label="Reconnaissance visuelle"
          aria-pressed={active}
          className="hidden sm:inline-flex"
          onClick={() => {
            setActive((value) => !value);
            if (!active) {
              toast('Reconnaissance visuelle', {
                description: 'La caméra arrive avec la prochaine étape.',
              });
            }
          }}
        >
          <Camera aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Reconnaissance visuelle</TooltipContent>
    </Tooltip>
  );
}

/** Always-on accessibility menu; P8 can extend it with more settings. */
export function AccessibilityMenuSlot() {
  const [reduceMotion, setReduceMotion] = useReduceMotion();

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              data-slot="accessibility-menu"
              aria-label="Menu d'accessibilité"
            >
              <Accessibility aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>Accessibilité</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>Accessibilité</DropdownMenuLabel>
        <DropdownMenuCheckboxItem
          checked={reduceMotion}
          onCheckedChange={(value) => setReduceMotion(Boolean(value))}
          onSelect={(event) => event.preventDefault()}
        >
          Réduire les animations
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <a href="#main-content">Aller au contenu principal</a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/about#accessibility">Déclaration d&apos;accessibilité</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
