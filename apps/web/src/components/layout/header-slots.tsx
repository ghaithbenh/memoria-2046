import { Brain, Camera, Sparkles } from 'lucide-react';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { AccessibilityMenu } from '@/components/layout/accessibility-menu';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

/**
 * Slot for P6. Renders a quiet placeholder until the memories meter lands.
 * P6 should replace the inner markup, keeping `data-slot="memory-meter"`.
 */
export function MemoryMeterSlot() {
  const { t } = useTranslation();

  return (
    <div
      data-slot="memory-meter"
      role="img"
      aria-label={t('memory.label')}
      className="hidden items-center gap-2 rounded-full border border-border/70 bg-background/40 px-3 py-1.5 md:flex"
    >
      <Brain className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
      <span className="hidden whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground 2xl:inline">
        {t('memory.short')}
      </span>
      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <span className="block h-full w-1/3 rounded-full bg-primary/70" />
      </span>
    </div>
  );
}

/** Slot for P4: the conversational guide entry point. */
export function GuideButtonSlot() {
  const { t } = useTranslation();

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          data-slot="guide-button"
          aria-label={t('guide.aria')}
          className="hidden sm:inline-flex"
          onClick={() =>
            toast(t('guide.toastTitle'), {
              description: t('guide.toastDescription'),
            })
          }
        >
          <Sparkles aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{t('guide.tooltip')}</TooltipContent>
    </Tooltip>
  );
}

/** Slot for P7: visual recognition toggle. */
export function CameraToggleSlot() {
  const [active, setActive] = React.useState(false);
  const { t } = useTranslation();

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant={active ? 'default' : 'ghost'}
          size="icon"
          data-slot="camera-toggle"
          aria-label={t('camera.aria')}
          aria-pressed={active}
          className="hidden sm:inline-flex"
          onClick={() => {
            setActive((value) => !value);
            if (!active) {
              toast(t('camera.toastTitle'), {
                description: t('camera.toastDescription'),
              });
            }
          }}
        >
          <Camera aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{t('camera.tooltip')}</TooltipContent>
    </Tooltip>
  );
}

/** Always-on accessibility menu; P8 can extend it with more settings. */
export function AccessibilityMenuSlot() {
  return <AccessibilityMenu />;
}
