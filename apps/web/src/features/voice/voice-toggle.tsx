// Usage: <VoiceToggle on={voiceOn} onToggle={toggleVoice} />
import { Volume2, VolumeX } from 'lucide-react';
import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';

import { canSpeak } from './narrator';

interface Props {
  on: boolean;
  onToggle: () => void;
  /** Browser refused to speak without a click: invite the visitor to turn it on. */
  blocked?: boolean;
}

export const VoiceToggle = forwardRef<HTMLButtonElement, Props>(function VoiceToggle(
  { on, onToggle, blocked = false },
  ref,
) {
  const { t } = useTranslation();
  if (!canSpeak()) return null;
  const active = on && !blocked;

  return (
    <button
      ref={ref}
      type="button"
      className={active ? 'vh-btn vh-btn--ghost' : 'vh-btn vh-btn--cyan'}
      aria-pressed={active}
      onClick={onToggle}
    >
      {active ? (
        <Volume2 className="h-4 w-4" aria-hidden="true" />
      ) : (
        <VolumeX className="h-4 w-4" aria-hidden="true" />
      )}
      {t('voice.label')}
    </button>
  );
});
