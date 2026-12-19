import { flushSync } from 'react-dom';

/** CSS covers this with its duration tokens. Motion made by scripts has to ask. */
export const prefersReducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Applies an update. Parts of the page with the same `view-transition-name` before and after move to their new place.
 * The update itself never waits for that movement, and without support for it the update simply happens.
 */
export function transitionPage(update: () => void): void {
  if (!('startViewTransition' in document) || prefersReducedMotion()) {
    update();
    return;
  }
  const { ready } = document.startViewTransition(() => flushSync(update));
  // Rejected when a later change replaces this movement. The update has still been made.
  ready.catch(() => undefined);
}
