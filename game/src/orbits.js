// Letter Orbit — orbit geometry: where each tile sits and how it moves.
// The field is an ellipse field around a central planet. Each tile rides
// one of three rings at its own angle and angular speed.
const RINGS = [
  { rx: 130, ry: 130 },
  { rx: 210, ry: 150 },
  { rx: 310, ry: 190 },
];

/** A tile's orbit slot: ring index, angle, and angular speed (radians/sec). */
export function makeOrbit(ring, rand, speed) {
  return {
    ring,
    angle: rand() * Math.PI * 2,
    speed: speed * (0.7 + rand() * 0.6) * (rand() < 0.5 ? 1 : -1),
  };
}

/** Pixel position of an orbit slot relative to the field centre. */
export function orbitPosition(orbit) {
  const ring = RINGS[orbit.ring % RINGS.length];
  return {
    x: Math.cos(orbit.angle) * ring.rx,
    y: Math.sin(orbit.angle) * ring.ry,
  };
}

/** Advance an orbit by dt seconds. */
export function advanceOrbit(orbit, dt) {
  orbit.angle += orbit.speed * dt;
}

/** Pick a ring that keeps tiles spread out: least-used ring first. */
export function leastUsedRing(orbits) {
  const counts = [0, 0, 0];
  for (const o of orbits) counts[o.ring % 3]++;
  let best = 0;
  for (let i = 1; i < 3; i++) if (counts[i] < counts[best]) best = i;
  return best;
}
