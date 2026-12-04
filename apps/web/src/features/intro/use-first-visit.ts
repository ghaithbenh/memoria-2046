// Usage: const intro = useFirstVisit(SITE_INTRO_KEY); intro.show && <SiteIntro onDone={intro.done} />
import { useCallback, useState } from 'react';

export const SITE_INTRO_KEY = 'museum:intro-seen';
export const BEYONDER_INTRO_KEY = 'museum:beyonder-intro-seen';

export function hasSeen(key: string) {
  try {
    return window.localStorage.getItem(key) === '1';
  } catch {
    return true; // storage blocked: never force an intro on every visit
  }
}

export function markSeen(key: string) {
  try {
    window.localStorage.setItem(key, '1');
  } catch {
    /* ignore */
  }
}

/** Shows once per browser; `replay()` shows it again on demand. */
export function useFirstVisit(key: string) {
  const [show, setShow] = useState(() => !hasSeen(key));

  const done = useCallback(() => {
    markSeen(key);
    setShow(false);
  }, [key]);

  const replay = useCallback(() => setShow(true), []);

  return { show, done, replay };
}
