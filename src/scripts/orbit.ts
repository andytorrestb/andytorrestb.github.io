import { ORBIT, RINGS, advance, lapRate, randomStart, ringPoint, satelliteLook, trailSegments, type Ring, type TrailSample } from '../lib/orbit';

// Moves the satellites drawn by OrbitLayer.astro. One requestAnimationFrame loop serves every orbit,
// and it only runs while an orbit can actually be seen and the visitor hasn't asked for reduced motion.

export interface OrbitControls { menuOpened(): void; menuClosed(): void; setPaused(paused: boolean): void }

interface Layer { svg: SVGSVGElement; satellite: SVGCircleElement; lines: SVGLineElement[] }
interface Orbit { ring: Ring; rate: number; layers: Layer[]; split: boolean; angle: number; history: TrailSample[]; canSee(): boolean }

const SVG_NS = 'http://www.w3.org/2000/svg';

function layerFrom(svg: SVGSVGElement): Layer | null {
  const satellite = svg.querySelector<SVGCircleElement>('.orbit-satellite');
  const trail = svg.querySelector('.orbit-trail');
  if (!satellite || !trail) return null;
  const lines = Array.from({ length: ORBIT.maxTrailSegments }, () => {
    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('opacity', '0');
    trail.append(line);
    return line;
  });
  return { svg, satellite, lines };
}

function draw(orbit: Orbit, now: number): void {
  const point = ringPoint(orbit.ring, orbit.angle);
  const look = satelliteLook(point.depth);
  // On Home the back layer (index 0) holds the far side and the front layer (index 1) the near side.
  const holder = orbit.split ? orbit.layers[point.depth >= 0 ? 1 : 0] : orbit.layers[0];
  for (const layer of orbit.layers) {
    const dot = layer.satellite;
    dot.setAttribute('cx', point.x.toFixed(2));
    dot.setAttribute('cy', point.y.toFixed(2));
    dot.setAttribute('r', (orbit.ring.satelliteRadius * look.scale).toFixed(2));
    dot.setAttribute('opacity', layer === holder ? look.opacity.toFixed(3) : '0');
  }
  const used = new Map<Layer, number>(orbit.layers.map(layer => [layer, 0]));
  for (const segment of trailSegments(orbit.ring, orbit.history, now / 1000)) {
    const layer = orbit.split ? orbit.layers[segment.front ? 1 : 0] : orbit.layers[0];
    const index = used.get(layer)!;
    if (index >= layer.lines.length) continue;
    used.set(layer, index + 1);
    const line = layer.lines[index];
    line.setAttribute('x1', segment.x1.toFixed(2));
    line.setAttribute('y1', segment.y1.toFixed(2));
    line.setAttribute('x2', segment.x2.toFixed(2));
    line.setAttribute('y2', segment.y2.toFixed(2));
    line.setAttribute('stroke-width', segment.width.toFixed(2));
    line.setAttribute('opacity', segment.opacity.toFixed(3));
  }
  for (const layer of orbit.layers) {
    for (let i = used.get(layer)!; i < layer.lines.length; i++) layer.lines[i].setAttribute('opacity', '0');
    layer.svg.setAttribute('data-placed', '');
  }
}

/** Puts the satellite somewhere new and forgets its trail. */
function placeAt(orbit: Orbit, angle: number): void {
  orbit.angle = angle;
  orbit.history = [];
  draw(orbit, performance.now());
}

export function initOrbits(options: { paused?: boolean } = {}): OrbitControls {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Read the setting once and then follow its change events. Reading `motion.matches` on every frame would let
  // Chromium update the stored value before it dispatches `change`, and the event that returns the satellite to rest would never fire.
  let reduced = motion.matches;
  let paused = options.paused ?? false;
  let heroVisible = false;
  let menuOpen = false;
  const orbits: Orbit[] = [];

  const heroLayers = (['back', 'front'] as const)
    .map(name => document.querySelector<SVGSVGElement>(`svg[data-orbit="hero"][data-layer="${name}"]`))
    .map(svg => (svg ? layerFrom(svg) : null));
  const [heroBack, heroFront] = heroLayers;
  const hero: Orbit | null = heroBack && heroFront ? {
    ring: RINGS.hero, rate: lapRate(RINGS.hero), layers: [heroBack, heroFront], split: true, angle: ORBIT.restAngle, history: [],
    // The open menu covers the whole screen, so Home rests behind it.
    canSee: () => heroVisible && !menuOpen && !document.hidden,
  } : null;
  const menuSvg = document.querySelector<SVGSVGElement>('svg[data-orbit="menu"]');
  const menuLayer = menuSvg ? layerFrom(menuSvg) : null;
  const menu: Orbit | null = menuLayer ? {
    ring: RINGS.menu, rate: lapRate(RINGS.menu), layers: [menuLayer], split: false, angle: ORBIT.restAngle, history: [],
    canSee: () => menuOpen && !document.hidden,
  } : null;
  if (hero) orbits.push(hero);
  if (menu) orbits.push(menu);

  let frame = 0;
  let last: number | null = null;

  function tick(now: number): void {
    frame = 0;
    const dt = last === null ? 0 : Math.min(0.1, (now - last) / 1000);
    last = now;
    let running = false;
    for (const orbit of orbits) {
      if (!needsFrames(orbit)) continue;
      if (!paused) {
        if (dt > 0) orbit.angle = advance(orbit.ring, orbit.angle, dt, orbit.rate);
        orbit.history.push({ time: now / 1000, angle: orbit.angle });
      }
      while (orbit.history.length && now / 1000 - orbit.history[0].time > ORBIT.trailSeconds) orbit.history.shift();
      // While paused the satellite stays put and its trail fades out; once the trail is gone this orbit needs no more frames.
      draw(orbit, now);
      if (needsFrames(orbit)) running = true;
    }
    if (running) frame = requestAnimationFrame(tick);
    else last = null;
  }

  /** An orbit needs frames while it can be seen and is moving, or while a paused orbit's trail is still fading. */
  function needsFrames(orbit: Orbit): boolean {
    return orbit.canSee() && !reduced && (!paused || orbit.history.length > 0);
  }

  /** Starts the loop if an orbit needs it and it isn't already running. Each start begins with a zero time step. */
  function wake(): void {
    if (frame || !orbits.some(needsFrames)) return;
    last = null;
    frame = requestAnimationFrame(tick);
  }

  function sleep(): void {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    last = null;
  }

  for (const orbit of orbits) placeAt(orbit, orbit === hero && !reduced && !paused ? randomStart() : ORBIT.restAngle);

  motion.addEventListener('change', event => {
    reduced = event.matches;
    if (reduced) {
      sleep();
      for (const orbit of orbits) placeAt(orbit, ORBIT.restAngle);
    } else {
      wake();
    }
  });
  document.addEventListener('visibilitychange', () => (document.hidden ? sleep() : wake()));
  if (hero) {
    new IntersectionObserver(entries => {
      heroVisible = entries[entries.length - 1].isIntersecting;
      wake();
    }).observe(hero.layers[0].svg.parentElement ?? hero.layers[0].svg);
  }

  return {
    menuOpened() {
      menuOpen = true;
      if (menu) placeAt(menu, reduced || paused ? ORBIT.restAngle : randomStart());
      wake();
    },
    menuClosed() {
      menuOpen = false;
      wake();
    },
    setPaused(next) {
      if (next === paused) return;
      paused = next;
      // Resuming restarts the loop so its first frame has a zero time step and the satellite carries on from where it stopped.
      if (!paused) sleep();
      wake();
    },
  };
}
