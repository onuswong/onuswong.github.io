import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const NOOP_RAYCAST = () => null;

interface WalkerSpec {
  curveIndex: number;
  offset: number;
  speed: number;
  direction: 1 | -1;
  lateralOffset: number;
  scale: number;
  stridePhase: number;
  coatColor: THREE.Color;
}

/**
 * Stylized miniature architectural-maquette pedestrians strolling calmly across the island:
 * - Waterfront Promenade loop (passing along the coastal seawall in front of the Clock Tower & Pier)
 * - Urban Plaza & Skyline Walkway loop (between Pier, Tramway, and Financial Skyline)
 * - Mid-Level Terrace & Hilltop Observatory Viewing Deck strollers
 *
 * Uses 4 lightweight InstancedMeshes (heads, coats, left legs, right legs) with zero raycast cost.
 */
export const IslandPedestrians: React.FC = React.memo(() => {
  const headInstRef = useRef<THREE.InstancedMesh>(null);
  const torsoInstRef = useRef<THREE.InstancedMesh>(null);
  const leftLegInstRef = useRef<THREE.InstancedMesh>(null);
  const rightLegInstRef = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpTan = useMemo(() => new THREE.Vector3(), []);
  const tmpRight = useMemo(() => new THREE.Vector3(), []);
  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  const { curves, walkers } = useMemo(() => {
    // Path 0: Scenic Front Waterfront Promenade Loop (now cleanly in front of pulled-in About & Timeline)
    const waterfrontCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-9.4, 0.01, 5.2),
        new THREE.Vector3(-6.4, 0.01, 7.2),
        new THREE.Vector3(-2.6, 0.01, 9.2),
        new THREE.Vector3(0.0, 0.01, 9.85),
        new THREE.Vector3(2.8, 0.01, 8.95),
        new THREE.Vector3(6.6, 0.01, 6.95),
        new THREE.Vector3(9.6, 0.01, 4.4),
        new THREE.Vector3(9.8, 0.01, 2.2),
        new THREE.Vector3(4.2, 0.01, 4.9),
        new THREE.Vector3(-2.8, 0.01, 5.2),
        new THREE.Vector3(-8.8, 0.01, 2.6),
      ],
      true,
      'catmullrom',
      0.5,
    );

    // Path 1: Central Urban Plaza & Financial Promenade Stroll
    const plazaCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-3.0, 0.01, 3.2),
        new THREE.Vector3(0.5, 0.01, 3.4),
        new THREE.Vector3(3.4, 0.01, 3.2),
        new THREE.Vector3(4.2, 0.01, 5.4),
        new THREE.Vector3(2.2, 0.01, 6.2),
        new THREE.Vector3(-2.2, 0.01, 6.0),
        new THREE.Vector3(-3.5, 0.01, 4.8),
      ],
      true,
      'catmullrom',
      0.5,
    );

    // Path 2: Summit Bowl-Roof Observatory Viewing Sky Deck Stroll (y = 4.5 + 1.78 = 6.28)
    const summitDeckCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(1.2 - 1.1, 6.28, -6.5 + 0.35),
        new THREE.Vector3(1.2 + 0.1, 6.28, -6.5 + 0.42),
        new THREE.Vector3(1.2 + 0.15, 6.28, -6.5 - 0.35),
        new THREE.Vector3(1.2 - 1.1, 6.28, -6.5 - 0.35),
      ],
      true,
      'catmullrom',
      0.4,
    );

    // Path 3: Heritage Corner Tenement Front Terrace Sidewalk (clear of the sitting ginger cat bench at x=-7.22)
    const tenementTerraceCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-5.8 - 0.85, 1.03, -3.2 + 1.66),
        new THREE.Vector3(-5.8 + 1.55, 1.03, -3.2 + 1.66),
        new THREE.Vector3(-5.8 + 1.65, 1.03, -3.2 + 1.38),
        new THREE.Vector3(-5.8 - 0.85, 1.03, -3.2 + 1.38),
      ],
      true,
      'catmullrom',
      0.3,
    );

    const allCurves = [waterfrontCurve, plazaCurve, summitDeckCurve, tenementTerraceCurve];

    // Muted architectural maquette clothing palette
    const coatPalette = [
      '#2c4a6b', // navy
      '#b87d4b', // camel
      '#3e6b58', // sage
      '#8f3f43', // burgundy
      '#475569', // slate
      '#d8d1c2', // ivory
      '#c48a47', // ochre
      '#334155', // charcoal
    ].map((hex) => new THREE.Color(hex));

    const seeded = (n: number) => {
      const s = Math.sin(n * 78.233 + 19.19) * 43758.5453;
      return s - Math.floor(s);
    };

    const specs: WalkerSpec[] = [];
    const addWalkersOnCurve = (
      curveIndex: number,
      count: number,
      baseSpeed: number,
      lateralSpread: number,
    ) => {
      for (let i = 0; i < count; i++) {
        const id = curveIndex * 100 + i + 1;
        specs.push({
          curveIndex,
          offset: (i / count + seeded(id) * 0.05) % 1,
          speed: baseSpeed * (0.82 + seeded(id * 3) * 0.36),
          direction: i % 2 === 0 ? 1 : -1,
          lateralOffset: (seeded(id * 5) - 0.5) * lateralSpread,
          scale: 0.88 + seeded(id * 7) * 0.22,
          stridePhase: seeded(id * 11) * Math.PI * 2,
          coatColor: coatPalette[Math.floor(seeded(id * 13) * coatPalette.length)],
        });
      }
    };

    addWalkersOnCurve(0, 12, 0.018, 0.55); // 12 waterfront promenade strollers
    addWalkersOnCurve(1, 8, 0.028, 0.45); // 8 urban plaza strollers
    addWalkersOnCurve(2, 3, 0.055, 0.12); // 3 summit sky-deck visitors
    addWalkersOnCurve(3, 3, 0.048, 0.08); // 3 mid-level terrace strollers

    return { curves: allCurves, walkers: specs };
  }, []);

  // Apply per-instance coat colors once on mount
  useEffect(() => {
    if (torsoInstRef.current) {
      walkers.forEach((w, i) => torsoInstRef.current!.setColorAt(i, w.coatColor));
      if (torsoInstRef.current.instanceColor) {
        torsoInstRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [walkers]);

  useFrame(({ clock }) => {
    if (
      !headInstRef.current ||
      !torsoInstRef.current ||
      !leftLegInstRef.current ||
      !rightLegInstRef.current
    ) {
      return;
    }

    const elapsed = clock.getElapsedTime();

    for (let i = 0; i < walkers.length; i++) {
      const w = walkers[i];
      const curve = curves[w.curveIndex];
      const rawU = (w.offset + elapsed * w.speed * w.direction) % 1;
      const u = rawU < 0 ? rawU + 1 : rawU;

      curve.getPointAt(u, tmpPos);
      curve.getTangentAt(u, tmpTan);
      if (w.direction < 0) tmpTan.negate();

      tmpRight.crossVectors(tmpTan, upVec).normalize();

      const wx = tmpPos.x + tmpRight.x * w.lateralOffset;
      const wy = tmpPos.y;
      const wz = tmpPos.z + tmpRight.z * w.lateralOffset;
      const yaw = Math.atan2(tmpTan.x, tmpTan.z);

      const stride = elapsed * 7.2 + w.stridePhase;
      const bob = Math.abs(Math.sin(stride)) * 0.016 * w.scale;
      const legSwing = Math.sin(stride) * 0.42;

      const s = w.scale;

      // Head
      dummy.position.set(wx, wy + 0.305 * s + bob, wz);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(0.046 * s, 0.048 * s, 0.046 * s);
      dummy.updateMatrix();
      headInstRef.current.setMatrixAt(i, dummy.matrix);

      // Tailored coat torso
      dummy.position.set(wx, wy + 0.19 * s + bob, wz);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(0.072 * s, 0.145 * s, 0.052 * s);
      dummy.updateMatrix();
      torsoInstRef.current.setMatrixAt(i, dummy.matrix);

      // Left leg swinging gently with stride
      const legSep = 0.021 * s;
      dummy.position.set(
        wx - tmpRight.x * legSep,
        wy + 0.065 * s + bob * 0.4,
        wz - tmpRight.z * legSep,
      );
      dummy.rotation.set(0, yaw, 0);
      dummy.rotateX(legSwing);
      dummy.scale.set(0.025 * s, 0.125 * s, 0.026 * s);
      dummy.updateMatrix();
      leftLegInstRef.current.setMatrixAt(i, dummy.matrix);

      // Right leg counter-swinging
      dummy.position.set(
        wx + tmpRight.x * legSep,
        wy + 0.065 * s + bob * 0.4,
        wz + tmpRight.z * legSep,
      );
      dummy.rotation.set(0, yaw, 0);
      dummy.rotateX(-legSwing);
      dummy.scale.set(0.025 * s, 0.125 * s, 0.026 * s);
      dummy.updateMatrix();
      rightLegInstRef.current.setMatrixAt(i, dummy.matrix);
    }

    headInstRef.current.instanceMatrix.needsUpdate = true;
    torsoInstRef.current.instanceMatrix.needsUpdate = true;
    leftLegInstRef.current.instanceMatrix.needsUpdate = true;
    rightLegInstRef.current.instanceMatrix.needsUpdate = true;
  });

  const count = walkers.length;

  return (
    <group name="island-pedestrians">
      <instancedMesh ref={headInstRef} raycast={NOOP_RAYCAST} args={[undefined, undefined, count]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshStandardMaterial color="#f1d3b3" roughness={0.78} />
      </instancedMesh>

      <instancedMesh ref={torsoInstRef} raycast={NOOP_RAYCAST} args={[undefined, undefined, count]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.76} />
      </instancedMesh>

      <instancedMesh
        ref={leftLegInstRef}
        raycast={NOOP_RAYCAST}
        args={[undefined, undefined, count]}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#1f2937" roughness={0.82} />
      </instancedMesh>

      <instancedMesh
        ref={rightLegInstRef}
        raycast={NOOP_RAYCAST}
        args={[undefined, undefined, count]}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#1f2937" roughness={0.82} />
      </instancedMesh>
    </group>
  );
});
