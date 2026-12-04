// Usage: <LanguageSwitcher /> in the header, or variant="full" in the mobile menu.
import { Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { isLanguage, SUPPORTED_LANGUAGES, type Language } from '@/i18n';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface LanguageSwitcherProps {
  variant?: 'compact' | 'full';
  className?: string;
}

export function LanguageSwitcher({ variant = 'compact', className }: LanguageSwitcherProps) {
  const { t, i18n } = useTranslation();
  const resolved = i18n.resolvedLanguage;
  const current: Language = isLanguage(resolved) ? resolved : 'fr';
  const next: Language = current === 'fr' ? 'en' : 'fr';

  if (variant === 'full') {
    return (
      <div className={cn('flex flex-col gap-2', className)}>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          {t('common.language')}
        </p>
        <div role="group" aria-label={t('common.language')} className="grid grid-cols-2 gap-2">
          {SUPPORTED_LANGUAGES.map((language) => (
            <Button
              key={language}
              type="button"
              variant={current === language ? 'default' : 'outline'}
              aria-pressed={current === language}
              onClick={() => void i18n.changeLanguage(language)}
            >
              {t(`languages.${language}`)}
            </Button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={cn('gap-1.5 px-2 font-mono text-xs', className)}
      aria-label={next === 'fr' ? t('common.switchToFrench') : t('common.switchToEnglish')}
      title={next === 'fr' ? t('common.switchToFrench') : t('common.switchToEnglish')}
      onClick={() => void i18n.changeLanguage(next)}
    >
      <Languages className="h-4 w-4" aria-hidden="true" />
      <span aria-hidden="true">{current.toUpperCase()}</span>
    </Button>
  );
}
