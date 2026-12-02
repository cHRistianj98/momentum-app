/**
 * Ekran startowy z index.html. Znika po pierwszym renderze aplikacji, ale nie wcześniej,
 * niż skończy się animacja znaku (bloki ok. 0,8 s + chwila na odczytanie).
 * Przy ograniczonym ruchu (prefers-reduced-motion) znika od razu po renderze.
 */
const ANIMATION_MS = 1050;
const FADE_MS = 320;

export function hideSplash(): void {
  const splash = document.getElementById('splash');
  if (!splash) return;
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const startedAt = Number(splash.dataset.start) || 0;
  const wait = reduceMotion ? 0 : Math.max(0, startedAt + ANIMATION_MS - performance.now());
  window.setTimeout(() => {
    splash.classList.add('splash--out');
    window.setTimeout(() => splash.remove(), FADE_MS + 40);
  }, wait);
}
