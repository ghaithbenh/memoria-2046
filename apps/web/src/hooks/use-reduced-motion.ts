// Usage: const reduceMotion = useReducedMotion(); if (reduceMotion) skip animation.
import { useReducedMotion as useFramerReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';

function readManualPreference() {
  if (typeof document === 'undefined') return false;
  return document.documentElement.dataset.reduceMotion === 'true';
}

/**
 * True when the OS prefers reduced motion OR the visitor disabled animations
 * from the accessibility menu. Re-renders when either changes.
 */
export function useReducedMotion(): boolean {
  const systemPreference = useFramerReducedMotion();
  const [manualPreference, setManualPreference] = useState(readManualPreference);

  useEffect(() => {
    const sync = () => setManualPreference(readManualPreference());
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-reduce-motion'],
    });
    return () => observer.disconnect();
  }, []);

  return Boolean(systemPreference || manualPreference);
}
