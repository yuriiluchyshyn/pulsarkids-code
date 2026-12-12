/**
 * The solar system's real orbits, for the 3D system screen: each planet's orbital elements (J2000, NASA JPL
 * «Approximate Positions of the Planets»), solved with Kepler's equation — so every orbit is the real
 * ellipse at its real tilt, a planet hurries near the Sun and slows far from it, and the screen opens with
 * the planets where they really are today. Only two things are not to scale, or nothing would be seen:
 * the distances (spread evenly enough for a phone, each ellipse keeping its own shape) and the pace (one
 * trip round the Sun takes seconds, the far planets still much slower than the near ones).
 *
 * Pure data and maths (no React, no three.js), so it can be checked under `node --test`.
 */
import type { WorldPlanetId } from '../../../core/child/world/world.ts';
import type { MoonId } from '../../../core/child/world/moons.ts';

const DEG = Math.PI / 180;

export interface PlanetOrbit {
  /** Real semi-major axis, AU; eccentricity; inclination to the ecliptic, degrees. */
  au: number;
  e: number;
  incl: number;
  /** Mean longitude, longitude of perihelion and of the ascending node at J2000, degrees. */
  meanLon: number;
  periLon: number;
  node: number;
  /** Semi-major axis on screen, scene units (the Sun's radius is `SUN_RADIUS`). */
  reach: number;
  /** Radius on screen, scene units (not to scale: Jupiter is the giant, Mercury the baby). */
  radius: number;
  /** Tilt of its axis, degrees, and how fast it turns, radians a second (negative: backwards, like Venus). */
  axialTilt: number;
  spin: number;
}

export const SUN_RADIUS = 4.5;

/** Hours of one turn round its own axis (negative: it turns backwards). */
const spinOf = (hours: number) => Math.sign(hours) * 0.35 * Math.sqrt(24 / Math.abs(hours));

export const PLANET_ORBITS: Record<WorldPlanetId, PlanetOrbit> = {
  mercury: { au: 0.3871, e: 0.2056, incl: 7.005, meanLon: 252.2503, periLon: 77.4578, node: 48.3308, reach: 9.5, radius: 0.9, axialTilt: 0.03, spin: spinOf(1408) },
  venus: { au: 0.7233, e: 0.0068, incl: 3.3947, meanLon: 181.9791, periLon: 131.6025, node: 76.6799, reach: 14.5, radius: 1.3, axialTilt: 2.6, spin: spinOf(-5832) },
  earth: { au: 1, e: 0.0167, incl: 0, meanLon: 100.4646, periLon: 102.9377, node: 0, reach: 20, radius: 1.4, axialTilt: 23.44, spin: spinOf(23.93) },
  mars: { au: 1.5237, e: 0.0934, incl: 1.8497, meanLon: -4.5534, periLon: -23.9438, node: 49.5596, reach: 27, radius: 1.1, axialTilt: 25.19, spin: spinOf(24.62) },
  jupiter: { au: 5.2026, e: 0.0484, incl: 1.3044, meanLon: 34.3964, periLon: 14.7285, node: 100.4739, reach: 40, radius: 3.2, axialTilt: 3.13, spin: spinOf(9.93) },
  saturn: { au: 9.5367, e: 0.0539, incl: 2.4858, meanLon: 49.9542, periLon: 92.5989, node: 113.6624, reach: 54, radius: 2.7, axialTilt: 26.73, spin: spinOf(10.66) },
  uranus: { au: 19.189, e: 0.0473, incl: 0.7726, meanLon: 313.2381, periLon: 170.9543, node: 74.017, reach: 67, radius: 2, axialTilt: 97.77, spin: spinOf(17.24) },
  neptune: { au: 30.07, e: 0.0086, incl: 1.77, meanLon: 304.88, periLon: 44.9647, node: 131.7841, reach: 79, radius: 1.8, axialTilt: 28.32, spin: spinOf(16.11) },
};

/** How far the whole system reaches from the Sun, scene units (Neptune's far point and a margin). */
export const SYSTEM_REACH = 82;

/** Seconds on screen for Mercury's year; the others take longer as √ of their real year, so the order stays real. */
const MERCURY_YEAR_S = 12;
/** A planet's real year, in Earth years (Kepler's third law). */
export const realYear = (o: PlanetOrbit) => o.au ** 1.5;
/** Seconds one trip round the Sun takes on screen. */
export const screenYear = (o: PlanetOrbit) => MERCURY_YEAR_S * Math.sqrt(realYear(o) / realYear(PLANET_ORBITS.mercury));

/** Solves Kepler's equation M = E − e·sin E for the eccentric anomaly E. */
export function eccentricAnomaly(m: number, e: number): number {
  let ea = e < 0.8 ? m : Math.PI;
  for (let i = 0; i < 12; i++) ea -= (ea - e * Math.sin(ea) - m) / (1 - e * Math.cos(ea));
  return ea;
}

/**
 * A point of an ellipse of semi-major axis `a` and eccentricity `e` with the focus at the origin, turned by
 * the argument of perihelion `w`, the inclination `i` and the node `node` (radians) into ecliptic x, y, z.
 */
export function ellipsePoint(a: number, e: number, ea: number, w: number, i: number, node: number) {
  const xp = a * (Math.cos(ea) - e);
  const yp = a * Math.sqrt(1 - e * e) * Math.sin(ea);
  const cw = Math.cos(w), sw = Math.sin(w), ci = Math.cos(i), si = Math.sin(i), cn = Math.cos(node), sn = Math.sin(node);
  return {
    x: (cw * cn - sw * sn * ci) * xp + (-sw * cn - cw * sn * ci) * yp,
    y: (cw * sn + sw * cn * ci) * xp + (-sw * sn + cw * cn * ci) * yp,
    z: sw * si * xp + cw * si * yp,
  };
}

const J2000 = Date.UTC(2000, 0, 1, 12);
/** Real mean anomaly of the planet at `date`, radians. */
export function meanAnomalyAt(o: PlanetOrbit, date: number): number {
  const years = (date - J2000) / (365.25 * 86400000);
  return (o.meanLon - o.periLon + (360 / realYear(o)) * years) * DEG;
}

/**
 * Where the planet is, scene units, in three.js axes (y up, the ecliptic is the x–z plane):
 * `m` is its mean anomaly, radians.
 */
export function planetAt(o: PlanetOrbit, m: number) {
  const p = ellipsePoint(o.reach, o.e, eccentricAnomaly(m, o.e), (o.periLon - o.node) * DEG, o.incl * DEG, o.node * DEG);
  return { x: p.x, y: p.z, z: -p.y };
}

/** The whole orbit as `n` points, for its line. */
export function orbitLine(o: PlanetOrbit, n = 256) {
  return Array.from({ length: n }, (_, k) => {
    const p = ellipsePoint(o.reach, o.e, (2 * Math.PI * k) / n, (o.periLon - o.node) * DEG, o.incl * DEG, o.node * DEG);
    return { x: p.x, y: p.z, z: -p.y };
  });
}

export interface MoonOrbit {
  /** Distance from the planet's centre, in the planet's radii (not to scale), and the orbit's eccentricity. */
  reach: number;
  e: number;
  /** Its real trip round the planet, days (negative: it goes the other way round, like Triton). */
  days: number;
  /** Goes round in the plane of the planet's path (Earth's Moon), not over the planet's equator. */
  ecliptic?: boolean;
  /** Where it starts on its orbit, radians. */
  phase: number;
}

/** Moons from the planet outwards; a faster moon is a nearer one, as in the real sky. */
export const MOON_ORBITS: Record<MoonId, MoonOrbit> = {
  moon: { reach: 2.4, e: 0.055, days: 27.32, ecliptic: true, phase: 1.2 },
  phobos: { reach: 1.9, e: 0.015, days: 0.319, phase: 0.4 },
  deimos: { reach: 2.7, e: 0.0003, days: 1.263, phase: 3.3 },
  io: { reach: 1.6, e: 0.004, days: 1.769, phase: 0.2 },
  europa: { reach: 2, e: 0.009, days: 3.551, phase: 2.1 },
  ganymede: { reach: 2.45, e: 0.0013, days: 7.155, phase: 4.0 },
  callisto: { reach: 2.95, e: 0.0074, days: 16.69, phase: 5.4 },
  // Saturn's moons start outside its rings.
  mimas: { reach: 2.5, e: 0.0196, days: 0.942, phase: 0.6 },
  enceladus: { reach: 2.85, e: 0.0047, days: 1.37, phase: 2.5 },
  rhea: { reach: 3.25, e: 0.001, days: 4.518, phase: 4.2 },
  titan: { reach: 3.75, e: 0.0288, days: 15.945, phase: 5.6 },
  miranda: { reach: 2.2, e: 0.0013, days: 1.413, phase: 0.9 },
  titania: { reach: 2.8, e: 0.0011, days: 8.706, phase: 3.0 },
  oberon: { reach: 3.35, e: 0.0014, days: 13.46, phase: 5.0 },
  triton: { reach: 2.2, e: 0.000016, days: -5.877, phase: 1.0 },
  // Nereid's path is really far longer and flatter (e 0.75): drawn shorter so it stays near Neptune.
  nereid: { reach: 4.2, e: 0.45, days: 360.1, phase: 3.6 },
};

/** Seconds one trip round its planet takes on screen: √ of the real one, so a near moon still flies. */
export const screenMonth = (m: MoonOrbit) => Math.sign(m.days) * 4 * Math.sqrt(Math.abs(m.days));

/** The moon's place round its planet, in planet radii, in the plane of its orbit (x–z), at `seconds`. */
export function moonAt(m: MoonOrbit, seconds: number) {
  const mean = m.phase + (2 * Math.PI * seconds) / screenMonth(m);
  const ea = eccentricAnomaly(((mean % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), m.e);
  return { x: m.reach * (Math.cos(ea) - m.e), z: -m.reach * Math.sqrt(1 - m.e * m.e) * Math.sin(ea) };
}
