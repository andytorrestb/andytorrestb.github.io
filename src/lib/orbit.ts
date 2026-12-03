// Orbit math for the gold rings on Home and in the menu. Pure functions with no DOM access,
// so Astro can draw the still rings at build time and the browser script can move them.

/** A tilted ellipse in SVG user units. `tilt` is in degrees. */
export interface Ring { width: number; height: number; cx: number; cy: number; rx: number; ry: number; tilt: number; satelliteRadius: number }

export const RINGS: { hero: Ring; menu: Ring } = {
  hero: { width: 280, height: 96, cx: 140, cy: 48, rx: 122, ry: 16, tilt: -12, satelliteRadius: 3.5 },
  menu: { width: 600, height: 260, cx: 300, cy: 130, rx: 280, ry: 110, tilt: -8, satelliteRadius: 4 },
};

/** Perigee is 15× faster than apogee, one lap takes 45 s, and perigee is the right end of the ring (angle 0). */
export const ORBIT = { speedRatio: 15, lapSeconds: 45, perigeeAngle: 0, restAngle: 0, trailSeconds: 0.45, maxTrailSegments: 30 } as const;

const TAU = Math.PI * 2;
const K = (ORBIT.speedRatio - 1) / (ORBIT.speedRatio + 1);

export interface RingPoint { x: number; y: number; depth: number }

/** Angle 0 is the right end and π the left end. Depth runs from -1 on the far (top) side to +1 on the near (bottom) side. */
export function ringPoint(ring: Ring, angle: number): RingPoint {
  const tilt = (ring.tilt * Math.PI) / 180;
  const along = ring.rx * Math.cos(angle), across = ring.ry * Math.sin(angle);
  return {
    x: ring.cx + along * Math.cos(tilt) - across * Math.sin(tilt),
    y: ring.cy + along * Math.sin(tilt) + across * Math.cos(tilt),
    depth: Math.sin(angle),
  };
}

/** Relative orbital speed: 1 + k at perigee and 1 - k at apogee, following the shape of a real orbit's speed curve. */
export function speedAt(angle: number): number {
  return Math.sqrt(1 + K * K + 2 * K * Math.cos(angle - ORBIT.perigeeAngle));
}

/** Distance along the ring per radian of angle. */
function stretch(ring: Ring, angle: number): number {
  return Math.hypot(ring.rx * Math.sin(angle), ring.ry * Math.cos(angle));
}

/** The speed scale that makes one full lap of this ring last ORBIT.lapSeconds. */
export function lapRate(ring: Ring): number {
  const steps = 720, step = TAU / steps;
  let lapAtUnitRate = 0;
  for (let i = 0; i < steps; i++) {
    const angle = (i + 0.5) * step;
    lapAtUnitRate += (stretch(ring, angle) / speedAt(angle)) * step;
  }
  return lapAtUnitRate / ORBIT.lapSeconds;
}

/** Moves the satellite on by `seconds`. The angle decreases, so the satellite crosses the near side from left to right. */
export function advance(ring: Ring, angle: number, seconds: number, rate: number): number {
  const substeps = Math.max(1, Math.ceil(seconds * 240));
  const dt = seconds / substeps;
  let next = angle;
  for (let i = 0; i < substeps; i++) next -= ((rate * speedAt(next)) / stretch(ring, next)) * dt;
  return next;
}

/** A start angle picked evenly around the ring. */
export function randomStart(random: () => number = Math.random): number {
  return random() * TAU;
}

/** SVG path data tracing the ring from one angle to another. */
export function arcPath(ring: Ring, from: number, to: number): string {
  const points = 180;
  let d = '';
  for (let i = 0; i <= points; i++) {
    const { x, y } = ringPoint(ring, from + ((to - from) * i) / points);
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return d;
}

/** The satellite grows a little on the near side, and shrinks and dims on the far side. */
export function satelliteLook(depth: number): { scale: number; opacity: number } {
  if (depth >= 0) return { scale: 1 + 0.15 * depth, opacity: 1 };
  return { scale: 1 + 0.2 * depth, opacity: 1 + 0.5 * depth };
}

export interface TrailSample { time: number; angle: number }
export interface TrailSegment { x1: number; y1: number; x2: number; y2: number; width: number; opacity: number; front: boolean }

/** The speed trail: where the satellite was over the last ORBIT.trailSeconds, newest segment first, tapering and fading with age. */
export function trailSegments(ring: Ring, history: TrailSample[], now: number): TrailSegment[] {
  let samples = history.filter(sample => now - sample.time <= ORBIT.trailSeconds);
  const keep = ORBIT.maxTrailSegments + 1;
  if (samples.length > keep) {
    const last = samples.length - 1;
    samples = Array.from({ length: keep }, (_, i) => samples[Math.round((i * last) / (keep - 1))]);
  }
  const segments: TrailSegment[] = [];
  for (let i = samples.length - 1; i > 0; i--) {
    const newer = samples[i], older = samples[i - 1];
    const a = ringPoint(ring, newer.angle), b = ringPoint(ring, older.angle);
    const age = Math.min(1, Math.max(0, (now - newer.time) / ORBIT.trailSeconds));
    segments.push({
      x1: a.x, y1: a.y, x2: b.x, y2: b.y,
      width: 1.3 * ring.satelliteRadius * (1 - age) + 0.15,
      opacity: 0.7 * Math.pow(1 - age, 1.6) * satelliteLook(a.depth).opacity,
      front: a.depth >= 0,
    });
  }
  return segments;
}
