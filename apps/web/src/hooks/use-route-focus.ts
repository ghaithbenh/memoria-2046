import { useEffect, useRef } from 'react';

/**
 * On every route change: scroll to the top and move focus to the page h1.
 * Hash links (e.g. /about#credits) scroll to and focus the target instead.
 *
 * Lazy routes mount asynchronously, so we wait for the element with a
 * MutationObserver instead of assuming it exists after one tick.
 */
export function useRouteFocus(pathname: string, hash = '') {
  const routeKey = `${pathname}${hash}`;

  // Seeded with the current route so the initial load keeps natural focus and
  // React StrictMode's double-invoked mount effect stays a no-op.
  const previousRouteKey = useRef(routeKey);

  useEffect(() => {
    if (previousRouteKey.current === routeKey) return;
    previousRouteKey.current = routeKey;

    const targetId = hash.replace(/^#/, '');

    if (!targetId) {
      window.scrollTo(0, 0);
    }

    let cancelled = false;
    let observer: MutationObserver | undefined;

    const focusTarget = () => {
      if (cancelled) return true;

      const target = targetId
        ? document.getElementById(targetId)
        : document.querySelector<HTMLElement>('#main-content h1');

      if (!target) return false;

      target.setAttribute('tabindex', '-1');
      if (targetId) target.scrollIntoView({ block: 'start' });
      target.focus({ preventScroll: true });
      return true;
    };

    if (!focusTarget()) {
      const main = document.getElementById('main-content') ?? document.body;
      observer = new MutationObserver(() => {
        if (focusTarget()) observer?.disconnect();
      });
      observer.observe(main, { childList: true, subtree: true });
    }

    // Safety net if a route renders without an h1 or the hash target is missing.
    const timeout = window.setTimeout(() => {
      focusTarget();
      observer?.disconnect();
    }, 1_500);

    return () => {
      cancelled = true;
      observer?.disconnect();
      window.clearTimeout(timeout);
    };
  }, [routeKey, hash]);
}
