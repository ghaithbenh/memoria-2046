// Usage: wrap the app in <AccessibilityProvider> and read it with useAccessibility().
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export const TEXT_SIZES = ['100', '115', '130'] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

export interface AccessibilityPreferences {
  textSize: TextSize;
  highContrast: boolean;
  dyslexicFont: boolean;
  reduceMotion: boolean;
  underlineLinks: boolean;
}

const STORAGE_KEYS: Record<keyof AccessibilityPreferences, string> = {
  textSize: 'museum:text-size',
  highContrast: 'museum:high-contrast',
  dyslexicFont: 'museum:dyslexic-font',
  reduceMotion: 'museum:reduce-motion',
  underlineLinks: 'museum:underline-links',
};

function systemReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function readBoolean(key: string, fallback: boolean): boolean {
  try {
    const stored = window.localStorage.getItem(key);
    if (stored === 'true') return true;
    if (stored === 'false') return false;
  } catch {
    // Storage can be unavailable (private mode); fall back to the default.
  }
  return fallback;
}

function readTextSize(): TextSize {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEYS.textSize);
    if (stored === '100' || stored === '115' || stored === '130') return stored;
  } catch {
    // Ignore unavailable storage.
  }
  return '100';
}

export function readPreferences(): AccessibilityPreferences {
  return {
    textSize: readTextSize(),
    highContrast: readBoolean(STORAGE_KEYS.highContrast, false),
    dyslexicFont: readBoolean(STORAGE_KEYS.dyslexicFont, false),
    reduceMotion: readBoolean(STORAGE_KEYS.reduceMotion, systemReducedMotion()),
    underlineLinks: readBoolean(STORAGE_KEYS.underlineLinks, false),
  };
}

export function applyPreferences(preferences: AccessibilityPreferences) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.remove('text-size-100', 'text-size-115', 'text-size-130');
  root.classList.add(`text-size-${preferences.textSize}`);
  root.classList.toggle('high-contrast', preferences.highContrast);
  root.classList.toggle('font-dyslexic', preferences.dyslexicFont);
  root.classList.toggle('reduce-motion', preferences.reduceMotion);
  root.classList.toggle('underline-links', preferences.underlineLinks);
  root.dataset.reduceMotion = String(preferences.reduceMotion);
}

const initialPreferences = readPreferences();
applyPreferences(initialPreferences);

interface AccessibilityContextValue {
  preferences: AccessibilityPreferences;
  setTextSize: (textSize: TextSize) => void;
  setHighContrast: (enabled: boolean) => void;
  setDyslexicFont: (enabled: boolean) => void;
  setReduceMotion: (enabled: boolean) => void;
  setUnderlineLinks: (enabled: boolean) => void;
  reset: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<AccessibilityPreferences>(initialPreferences);

  useEffect(() => {
    applyPreferences(preferences);
  }, [preferences]);

  const update = useCallback(
    <K extends keyof AccessibilityPreferences>(key: K, value: AccessibilityPreferences[K]) => {
      setPreferences((current) => ({ ...current, [key]: value }));
      try {
        window.localStorage.setItem(STORAGE_KEYS[key], String(value));
      } catch {
        // Non-fatal: the choice simply will not persist.
      }
    },
    [],
  );

  const setTextSize = useCallback((textSize: TextSize) => update('textSize', textSize), [update]);
  const setHighContrast = useCallback(
    (enabled: boolean) => update('highContrast', enabled),
    [update],
  );
  const setDyslexicFont = useCallback(
    (enabled: boolean) => update('dyslexicFont', enabled),
    [update],
  );
  const setReduceMotion = useCallback(
    (enabled: boolean) => update('reduceMotion', enabled),
    [update],
  );
  const setUnderlineLinks = useCallback(
    (enabled: boolean) => update('underlineLinks', enabled),
    [update],
  );

  const reset = useCallback(() => {
    const defaults: AccessibilityPreferences = {
      textSize: '100',
      highContrast: false,
      dyslexicFont: false,
      reduceMotion: systemReducedMotion(),
      underlineLinks: false,
    };
    setPreferences(defaults);
    try {
      (Object.keys(STORAGE_KEYS) as Array<keyof AccessibilityPreferences>).forEach((key) => {
        window.localStorage.setItem(STORAGE_KEYS[key], String(defaults[key]));
      });
    } catch {
      // Non-fatal: the reset still applies for this session.
    }
  }, []);

  const value = useMemo(
    () => ({
      preferences,
      setTextSize,
      setHighContrast,
      setDyslexicFont,
      setReduceMotion,
      setUnderlineLinks,
      reset,
    }),
    [
      preferences,
      setTextSize,
      setHighContrast,
      setDyslexicFont,
      setReduceMotion,
      setUnderlineLinks,
      reset,
    ],
  );

  return (
    <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>
  );
}

export function useAccessibility(): AccessibilityContextValue {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
}
