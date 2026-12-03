import { ringPoint, satelliteLook, type Ring } from './orbit';

// The same original AT paths serve the static SVG and the changing canvas frames.
const MONOGRAM = 'm10 44 11-26h5l11 26h-6l-2-6H18l-2 6Zm10-11h7l-3.5-9ZM31 18h24v5h-9v21h-6V23h-9Z';
const SKY = '#06071a', INK = '#eef0ff', GOLD = '#f5c76b';
const TILT = -18;
const RING_OPACITY = 0.55;
export const FAVICON_RING: Ring = { width: 64, height: 64, cx: 32, cy: 32, rx: 27, ry: 15, tilt: TILT, satelliteRadius: 4 };
export const FAVICON_LAP_SECONDS = 12;
const { cx, cy, rx, ry } = FAVICON_RING;

function satellite(angle: number) {
  const point = ringPoint(FAVICON_RING, angle);
  const look = satelliteLook(point.depth);
  const size = FAVICON_RING.satelliteRadius * 2 * look.scale;
  return { x: point.x - size / 2, y: point.y - size / 2, size, opacity: look.opacity, front: point.depth >= 0 };
}

/** Still artwork for bookmarks, reduced motion, unavailable canvas, and browsers that keep a fixed icon. */
export function faviconSvg(): string {
  const s = satellite(0);
  const arc = (from: number, to: number) => `<path d="M${from} ${cy}A${rx} ${ry} 0 0 1 ${to} ${cy}" transform="rotate(${TILT} ${cx} ${cy})" fill="none" stroke="${GOLD}" stroke-width="1.5" opacity="${RING_OPACITY}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="${SKY}"/>${arc(cx - rx, cx + rx)}<path d="${MONOGRAM}" fill="${INK}"/>${arc(cx + rx, cx - rx)}<rect x="${s.x.toFixed(2)}" y="${s.y.toFixed(2)}" width="${s.size}" height="${s.size}" fill="${GOLD}"/></svg>`;
}

let monogram: Path2D | undefined;

/** Paint the far side behind the initials and the near side in front, like the hero. */
export function drawFavicon(ctx: CanvasRenderingContext2D, angle: number): void {
  const s = satellite(angle);
  ctx.globalAlpha = 1;
  ctx.fillStyle = SKY;
  ctx.fillRect(0, 0, 64, 64);
  const arc = (start: number, end: number) => {
    ctx.globalAlpha = RING_OPACITY;
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, TILT * Math.PI / 180, start, end);
    ctx.stroke();
    ctx.globalAlpha = 1;
  };
  const square = () => {
    ctx.globalAlpha = s.opacity;
    ctx.fillStyle = GOLD;
    ctx.fillRect(s.x, s.y, s.size, s.size);
    ctx.globalAlpha = 1;
  };
  arc(Math.PI, Math.PI * 2);
  if (!s.front) square();
  ctx.fillStyle = INK;
  ctx.fill(monogram ??= new Path2D(MONOGRAM));
  arc(0, Math.PI);
  if (s.front) square();
}
