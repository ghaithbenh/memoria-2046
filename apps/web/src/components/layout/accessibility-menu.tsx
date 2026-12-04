// Usage: <AccessibilityMenu /> in the header. Opens the persistent preference dialog.
import { Accessibility as AccessibilityIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { TEXT_SIZES, useAccessibility } from '@/app/accessibility-provider';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface ToggleRowProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function ToggleRow({ id, label, description, checked, onChange }: ToggleRowProps) {
  return (
    <label
      htmlFor={id}
      className="flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-md border border-border/70 bg-background/40 p-3 transition-colors hover:border-primary/40"
    >
      <span className="space-y-0.5">
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs leading-relaxed text-muted-foreground">{description}</span>
      </span>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative h-6 w-11 shrink-0 rounded-full bg-muted ring-offset-2 ring-offset-background transition-colors after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-background after:shadow after:transition-transform peer-checked:bg-primary peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-ring"
      />
    </label>
  );
}

export function AccessibilityMenu() {
  const { t } = useTranslation();
  const {
    preferences,
    setTextSize,
    setHighContrast,
    setDyslexicFont,
    setReduceMotion,
    setUnderlineLinks,
    reset,
  } = useAccessibility();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          data-slot="accessibility-menu"
          aria-label={t('accessibility.menuButton')}
          title={t('accessibility.menuTitle')}
        >
          <AccessibilityIcon aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent
        closeLabel={t('buttons.close')}
        className="max-h-[85dvh] overflow-y-auto sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle>{t('accessibility.menuTitle')}</DialogTitle>
          <DialogDescription>{t('accessibility.menuDescription')}</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <fieldset>
            <legend className="text-sm font-medium">{t('accessibility.textSize')}</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {TEXT_SIZES.map((size) => (
                <label key={size}>
                  <input
                    type="radio"
                    name="accessibility-text-size"
                    value={size}
                    checked={preferences.textSize === size}
                    onChange={() => setTextSize(size)}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-11 items-center justify-center rounded-md border border-border/70 bg-background/40 px-2 text-sm font-medium transition-colors peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background">
                    {t(`accessibility.textSize${size}`)}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="space-y-2">
            <ToggleRow
              id="accessibility-high-contrast"
              label={t('accessibility.highContrast')}
              description={t('accessibility.highContrastDescription')}
              checked={preferences.highContrast}
              onChange={setHighContrast}
            />
            <ToggleRow
              id="accessibility-dyslexic-font"
              label={t('accessibility.dyslexicFont')}
              description={t('accessibility.dyslexicFontDescription')}
              checked={preferences.dyslexicFont}
              onChange={setDyslexicFont}
            />
            <ToggleRow
              id="accessibility-reduce-motion"
              label={t('accessibility.reduceMotion')}
              description={t('accessibility.reduceMotionDescription')}
              checked={preferences.reduceMotion}
              onChange={setReduceMotion}
            />
            <ToggleRow
              id="accessibility-underline-links"
              label={t('accessibility.underlineLinks')}
              description={t('accessibility.underlineLinksDescription')}
              checked={preferences.underlineLinks}
              onChange={setUnderlineLinks}
            />
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={reset}>
            {t('accessibility.reset')}
          </Button>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              {t('buttons.close')}
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
