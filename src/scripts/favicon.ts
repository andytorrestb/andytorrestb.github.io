import { advance, lapRate, ORBIT } from '../lib/orbit';
import { drawFavicon, FAVICON_LAP_SECONDS, FAVICON_RING } from '../lib/favicon';

/** Favicon updates are small local PNGs, capped at 8 fps and suspended in hidden tabs. */
export function initFavicon({ paused: initiallyPaused = false }: { paused?: boolean } = {}): { setPaused(paused: boolean): void } {
  const still = { setPaused(_paused: boolean) {} };
  const icon = document.querySelector<HTMLLinkElement>('#orbit-favicon');
  if (!icon) return still;
  const fallback = icon.getAttribute('href')!;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  let context: CanvasRenderingContext2D | null;
  try { context = canvas.getContext('2d'); } catch { return still; }
  if (!context) return still;
  const ctx = context;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const rate = lapRate(FAVICON_RING) * ORBIT.lapSeconds / FAVICON_LAP_SECONDS;
  let paused = initiallyPaused, active = true, disabled = false;
  let angle: number = ORBIT.restAngle, last = 0;
  let timer: number | undefined;

  function restore(): void {
    icon!.type = 'image/svg+xml';
    icon!.sizes.value = 'any';
    icon!.setAttribute('href', fallback);
  }
  function stop(): void {
    window.clearTimeout(timer);
    timer = undefined;
  }
  function paint(): boolean {
    try {
      drawFavicon(ctx, angle);
      const frame = canvas.toDataURL('image/png');
      if (icon!.type !== 'image/png') {
        icon!.type = 'image/png';
        icon!.sizes.value = '64x64';
      }
      icon!.href = frame;
      return true;
    } catch {
      // Privacy settings may disable canvas readback; retain the original vector icon.
      disabled = true;
      restore();
      return false;
    }
  }
  const canAnimate = () => !disabled && !paused && active && !document.hidden && !motion.matches;
  function tick(): void {
    timer = undefined;
    if (!canAnimate()) { sync(); return; }
    const now = performance.now();
    angle = advance(FAVICON_RING, angle, Math.min((now - last) / 1000, 0.25), rate);
    last = now;
    if (paint()) timer = window.setTimeout(tick, 125);
  }
  function sync(): void {
    stop();
    if (motion.matches) {
      angle = ORBIT.restAngle;
      restore();
    }
    if (!canAnimate()) return;
    last = performance.now();
    if (paint()) timer = window.setTimeout(tick, 125);
  }

  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { active = false; stop(); });
  window.addEventListener('pageshow', () => { active = true; sync(); });
  sync();
  return { setPaused(next) { paused = next; sync(); } };
}
