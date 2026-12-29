import * as THREE from 'three';

/**
 * Deterministic elevation field for the ~26 x 22 coastal-to-peak island diorama.
 * Guarantees exact elevation alignment at all 5 landmark target coordinates:
 * - about:    [ 0.0, 0.00,  9.0] (waterfront pier apron)
 * - timeline: [-7.5, 0.15,  4.5] (west coastal tram terrace)
 * - projects: [ 6.8, 0.00,  2.2] (east waterfront financial plateau)
 * - skills:   [-5.8, 1.00, -3.2] (mid-level west terrace pad)
 * - certs:    [ 1.2, 4.50, -6.5] (summit observatory plateau)
 */
export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Computes signed radial coverage of the organic coastal peninsula footprint (~26 x 22 units).
 * Returns <= 1.0 inside the island coastline, > 1.0 outside in the harbour.
 */
export function islandCoastFactor(x: number, z: number): number {
  const angle = Math.atan2(z, x);
  const rx = 12.6 + Math.sin(angle * 2.0 + 0.4) * 0.55 + Math.cos(angle * 3.0) * 0.35;
  const rz = 10.2 + Math.cos(angle * 2.0 - 0.3) * 0.55;

  const pierHeadland =
    z > 4.5 ? Math.exp(-Math.pow(x / 3.1, 2)) * smoothstep(4.5, 8.5, z) * 0.19 : 0;

  const eastCove =
    z > 3.5 && x > 1.5
      ? Math.exp(-Math.pow((x - 5.2) / 3.4, 2)) * smoothstep(3.5, 8.0, z) * 0.12
      : 0;

  const baseDist = Math.hypot(x / rx, z / rz);
  return baseDist - pierHeadland + eastCove;
}

/**
 * Finds exact world-space radius along angle theta where islandCoastFactor == 1.0.
 */
export function getCoastRadiusAtAngle(theta: number): number {
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  let low = 4.0;
  let high = 16.5;
  for (let iter = 0; iter < 15; iter++) {
    const mid = (low + high) * 0.5;
    if (islandCoastFactor(mid * cos, mid * sin) <= 1.0) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return low;
}

/**
 * Evaluates procedural hilltop & terraced hillside elevation above the y = 0 coastal deck.
 * Flat plateaus are smoothly blended around each landmark pad so buildings sit flush.
 */
export function getHillsideElevation(x: number, z: number): number {
  const mainPeakDist = Math.hypot((x - 1.4) / 7.8, (z + 6.9) / 5.4);
  const mainPeak = Math.exp(-mainPeakDist * mainPeakDist * 1.45) * 4.82;

  const westRidgeDist = Math.hypot((x + 6.4) / 5.6, (z + 6.8) / 4.2);
  const westRidge = Math.exp(-westRidgeDist * westRidgeDist * 1.65) * 3.15;

  const eastShoulderDist = Math.hypot((x - 7.6) / 4.6, (z + 5.6) / 3.8);
  const eastShoulder = Math.exp(-eastShoulderDist * eastShoulderDist * 1.75) * 2.45;

  const midLevelMask =
    smoothstep(1.2, -1.6, z) *
    smoothstep(-11.8, -8.5, x) *
    smoothstep(0.6, -2.6, x);
  const midLevelBase = midLevelMask * 1.05;

  const microUndulation =
    (Math.sin(x * 0.55 + z * 0.4) * 0.08 + Math.cos(x * 0.35 - z * 0.65) * 0.06) *
    smoothstep(1.5, -3.0, z);

  let h = Math.max(mainPeak, westRidge, eastShoulder, midLevelBase) + microUndulation;

  // Smooth front urban plateau transition
  const waterfrontFlatMask = smoothstep(-0.2, 2.2, z);
  h *= 1 - waterfrontFlatMask;

  // Keep east financial district pad [6.8, 0, 2.2] flat at y = 0
  const projectsPad = 1 - smoothstep(2.8, 5.0, Math.hypot(x - 6.8, z - 2.2));
  h = THREE.MathUtils.lerp(h, 0, projectsPad);

  // Keep west coastal tram promenade [-6.2, 0.15, 3.8] at crisp y = 0.15 (generous shore margin)
  const timelinePad = 1 - smoothstep(2.0, 3.5, Math.hypot(x + 6.2, z - 3.8));
  h = THREE.MathUtils.lerp(h, 0.15, timelinePad);

  // Keep waterfront pier [0, 0, 7.6] strictly at y = 0
  const aboutPad = 1 - smoothstep(2.2, 4.0, Math.hypot(x, z - 7.6));
  h = THREE.MathUtils.lerp(h, 0, aboutPad);

  // Sculpt flat mid-level terrace pad for skills at [-5.8, 1.0, -3.2]
  const skillsPad = 1 - smoothstep(2.0, 3.7, Math.hypot(x + 5.8, z + 3.2));
  h = THREE.MathUtils.lerp(h, 1.0, skillsPad);

  // Sculpt flat mountain summit observatory pad for certs at [1.2, 4.5, -6.5]
  const certsPad = 1 - smoothstep(2.0, 3.8, Math.hypot(x - 1.2, z + 6.5));
  h = THREE.MathUtils.lerp(h, 4.5, certsPad);

  const coast = islandCoastFactor(x, z);
  const coastTaper = 1 - smoothstep(0.84, 0.99, coast);
  h *= coastTaper;

  return Math.max(0, h);
}

/**
 * Generates an ordered 2D coastline contour polygon for ExtrudeGeometry seawall & foundation skirt.
 */
export function buildCoastlineShape(scale = 1.0, segments = 128): THREE.Shape {
  const shape = new THREE.Shape();

  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const r = getCoastRadiusAtAngle(theta) * scale;
    const x = r * Math.cos(theta);
    // ExtrudeGeometry rotated -PI/2 around X maps shape Y -> -Z
    const shapeY = -(r * Math.sin(theta));

    if (i === 0) {
      shape.moveTo(x, shapeY);
    } else {
      shape.lineTo(x, shapeY);
    }
  }

  shape.closePath();
  return shape;
}

export interface CoastSample {
  x: number;
  z: number;
  y: number;
  angle: number;
}

/**
 * Samples evenly-spaced points along the front waterfront seawall promenade for bollards & lamps.
 */
export function sampleWaterfrontEdge(count: number, insetScale = 0.955): CoastSample[] {
  const samples: CoastSample[] = [];
  // Front harbour arc from east-northeast (~0.08 rad) through pier (+z, PI/2) to west (~PI - 0.08)
  const startAngle = 0.06;
  const endAngle = Math.PI - 0.06;

  for (let i = 0; i < count; i++) {
    const frac = i / Math.max(1, count - 1);
    const theta = startAngle + frac * (endAngle - startAngle);
    const r = getCoastRadiusAtAngle(theta) * insetScale;
    const x = r * Math.cos(theta);
    const z = r * Math.sin(theta);

    const y = getHillsideElevation(x, z);
    if (y > 0.25) continue;

    samples.push({ x, z, y, angle: theta });
  }
  return samples;
}
