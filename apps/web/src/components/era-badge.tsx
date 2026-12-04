// Usage: <EraBadge era={exhibit.era} /> — the label is always spelled out.
import type { Era } from '@museum/shared';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface EraBadgeProps {
  era: Era;
  className?: string;
}

/** PAST/FUTURE is written as text, so colour is never the only signal. */
export function EraBadge({ era, className }: EraBadgeProps) {
  const { t } = useTranslation();

  return (
    <Badge
      variant={era === 'PAST' ? 'past' : 'future'}
      className={cn('gap-1.5 font-mono tracking-[0.14em]', className)}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {era === 'PAST' ? t('era.past') : t('era.future')}
    </Badge>
  );
}
