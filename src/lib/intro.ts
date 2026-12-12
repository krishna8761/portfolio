/**
 * First-load intro (see components/Loader).
 *
 * `introScript` runs inline in <head> before first paint. It skips the intro with
 * `html.no-intro` for reduced motion and for visitors arriving from another page of
 * this site; otherwise it marks `html.intro`. Nothing is stored in the browser.
 *
 * The loader is pure CSS and starts its exit at INTRO_MS, so page reveals that would
 * otherwise play behind it wait until then.
 */

export const INTRO_MS = 3500;

export const introScript = `try{var d=document.documentElement,r=document.referrer;if(matchMedia('(prefers-reduced-motion: reduce)').matches||(r&&new URL(r).host===location.host))d.classList.add('no-intro');else{d.classList.add('intro');window.__monarkIntro=1}}catch(e){document.documentElement.classList.add('no-intro')}`;

// React can rewrite <html>'s classes while hydrating, so the flag lives on window.
type IntroWindow = Window & { __monarkIntro?: number; __monarkNavAt?: number };

/**
 * Seconds left until the intro uncovers the page (0 once it has lifted, or when it was skipped).
 * Time-based, so it is safe to call more than once (React runs effects twice in dev).
 */
export function takeIntroDelay() {
  const w = window as IntroWindow;
  // Arriving through the page wipe: hold reveals until the panel has started to lift.
  if (w.__monarkNavAt && performance.now() - w.__monarkNavAt < 3000) return NAV_REVEAL_S;
  if (!w.__monarkIntro) return 0;
  return Math.max(0, (INTRO_MS - performance.now()) / 1000);
}

const NAV_REVEAL_S = 0.35;

/** Called by PageTransition just before it pushes the next route. */
export function markNavigation() {
  (window as IntroWindow).__monarkNavAt = performance.now();
}

/** Alias kept for components that read the delay before Motion does. */
export const peekIntroDelay = takeIntroDelay;
