import test from 'node:test';
import assert from 'node:assert/strict';

const load = () => import('../../src/lib/orbit.ts');
const close = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} vs ${b}`);

test('perigee is 15 times faster than apogee', async () => {
  const { speedAt } = await load();
  close(speedAt(0) / speedAt(Math.PI), 15, 1e-9);
});

test('one lap takes 45 seconds at any frame rate, mostly in the slow half', async () => {
  const { RINGS, lapRate, advance } = await load();
  for (const fps of [30, 60, 120]) {
    const rate = lapRate(RINGS.hero);
    let angle = 0, slow = 0;
    for (let i = 0; i < 45 * fps; i++) {
      angle = advance(RINGS.hero, angle, 1 / fps, rate);
      if (Math.cos(angle) < 0) slow += 1 / fps;
    }
    close(angle, -2 * Math.PI, 0.02, `${fps} fps lap`);
    close(slow, 31.6, 0.6, `${fps} fps slow half`);
  }
});

test('the satellite moves with decreasing angle', async () => {
  const { RINGS, lapRate, advance } = await load();
  assert.ok(advance(RINGS.hero, 1, 0.1, lapRate(RINGS.hero)) < 1);
});

test('angle 0 is the right end and the near side is below the center', async () => {
  const { RINGS, ringPoint } = await load();
  const right = ringPoint(RINGS.hero, 0);
  close(right.x, 259.33, 0.01); close(right.y, 22.63, 0.01); close(right.depth, 0, 1e-12);
  const menuRight = ringPoint(RINGS.menu, 0);
  close(menuRight.x, 577.28, 0.01); close(menuRight.y, 91.03, 0.01);
  const near = ringPoint(RINGS.hero, Math.PI / 2), far = ringPoint(RINGS.hero, -Math.PI / 2);
  close(near.depth, 1, 1e-12); close(far.depth, -1, 1e-12);
  assert.ok(near.y > RINGS.hero.cy && far.y < RINGS.hero.cy);
});

test('random starts cover the whole ring', async () => {
  const { randomStart } = await load();
  assert.equal(randomStart(() => 0), 0);
  close(randomStart(() => 0.5), Math.PI, 1e-12);
  const last = randomStart(() => 0.999999);
  assert.ok(last > 6.28 && last < 2 * Math.PI);
});

test('a ring half starts and ends at the two ends of the ring', async () => {
  const { RINGS, ringPoint, arcPath } = await load();
  const d = arcPath(RINGS.hero, 0, Math.PI);
  assert.match(d, /^M/);
  const n = d.match(/-?\d+(\.\d+)?/g).map(Number);
  const right = ringPoint(RINGS.hero, 0), left = ringPoint(RINGS.hero, Math.PI);
  close(n[0], right.x, 0.01); close(n[1], right.y, 0.01);
  close(n.at(-2), left.x, 0.01); close(n.at(-1), left.y, 0.01);
});

test('the satellite grows on the near side and dims on the far side', async () => {
  const { satelliteLook } = await load();
  assert.deepEqual(satelliteLook(0), { scale: 1, opacity: 1 });
  const near = satelliteLook(1), far = satelliteLook(-1);
  close(near.scale, 1.15, 1e-12); close(near.opacity, 1, 1e-12);
  close(far.scale, 0.8, 1e-12); close(far.opacity, 0.5, 1e-12);
});

test('the trail covers the last 0.45 s with at most 30 tapering segments', async () => {
  const { RINGS, ORBIT, ringPoint, trailSegments } = await load();
  const now = 10, history = [];
  // 240 Hz samples over the last second; the angle falls by 1 rad per second.
  for (let i = 0; i <= 240; i++) history.push({ time: now - 1 + i / 240, angle: 1 - i / 240 });
  const segs = trailSegments(RINGS.hero, history, now);
  assert.ok(segs.length > 0 && segs.length <= ORBIT.maxTrailSegments);
  const newest = ringPoint(RINGS.hero, history.at(-1).angle);
  close(segs[0].x1, newest.x, 1e-9); close(segs[0].y1, newest.y, 1e-9);
  const edge = ringPoint(RINGS.hero, 0.45); // where the satellite was 0.45 s ago
  assert.ok(Math.hypot(segs.at(-1).x2 - edge.x, segs.at(-1).y2 - edge.y) < 3);
  for (let i = 1; i < segs.length; i++) {
    assert.ok(segs[i].width <= segs[i - 1].width && segs[i].opacity <= segs[i - 1].opacity);
  }
  close(segs[0].width, 1.3 * 3.5 + 0.15, 0.05);
  assert.ok(segs.every(s => s.front));
  assert.ok(trailSegments(RINGS.hero, history.map(s => ({ ...s, angle: -s.angle - 0.1 })), now).every(s => !s.front));
  assert.deepEqual(trailSegments(RINGS.hero, [{ time: 9, angle: 1 }, { time: 9.1, angle: 0.9 }], now), []);
});

test('the pause choice is remembered, and blocked storage is ignored', async () => {
  const { ORBIT_PAUSE_KEY, readOrbitPaused, writeOrbitPaused } = await import('../../src/lib/orbit-pause.ts');
  assert.equal(ORBIT_PAUSE_KEY, 'orbit-paused');
  const map = new Map();
  const storage = { getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), removeItem: k => map.delete(k) };
  assert.equal(readOrbitPaused(storage), false);
  writeOrbitPaused(storage, true);
  assert.equal(map.get('orbit-paused'), '1'); assert.equal(readOrbitPaused(storage), true);
  writeOrbitPaused(storage, false);
  assert.equal(map.has('orbit-paused'), false);
  const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };
  assert.equal(readOrbitPaused(blocked), false);
  assert.doesNotThrow(() => writeOrbitPaused(blocked, true));
  assert.equal(readOrbitPaused(null), false);
  assert.doesNotThrow(() => writeOrbitPaused(null, true));
});
