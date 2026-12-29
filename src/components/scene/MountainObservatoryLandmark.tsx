import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AppMode, Language, ZoneConfig } from '../../types/portfolio';
import { getHillsideElevation, islandCoastFactor } from './terrainMath';
import { ZoneBadge } from './ZoneBadge';

interface MountainObservatoryLandmarkProps {
  zone: ZoneConfig;
  mode: AppMode;
  language: Language;
  isSelected: boolean;
  onSelect: () => void;
}

const NOOP_RAYCAST = () => null;

/**
 * Zone 5 (`certs`, [1.2, 4.5, -6.5]):
 * High-craft procedural Lush Mountain Peak & Bowl-Roof Observatory:
 * 1. ~115 terraced stylized low-poly trees (`InstancedMesh` trunks + dual-tier foliage canopies)
 *    planted directly onto `getHillsideElevation(x, z)` across the green mountain slopes.
 * 2. Hillside incline tram track (CatmullRomCurve3 hugging exact terrain elevation) with twin steel rails,
 *    instanced sleepers, stone viaduct piers, and an animated crimson-and-cream funicular carriage.
 * 3. Sculpted curved bowl-roof observatory pavilion with panoramic glass gallery, rooftop sky deck,
 *    equatorial astronomical telescope, and warm glowing sunset festoon string lights (`InstancedMesh`).
 */
export const MountainObservatoryLandmark: React.FC<MountainObservatoryLandmarkProps> = React.memo(
  ({ zone, mode, language, isSelected, onSelect }) => {
    const [hovered, setHovered] = useState(false);

    const trunkInstRef = useRef<THREE.InstancedMesh>(null);
    const canopyLowerInstRef = useRef<THREE.InstancedMesh>(null);
    const canopyUpperInstRef = useRef<THREE.InstancedMesh>(null);
    const inclineSleeperInstRef = useRef<THREE.InstancedMesh>(null);
    const stringBulbInstRef = useRef<THREE.InstancedMesh>(null);
    const funicularRef = useRef<THREE.Group>(null);
    const mixRef = useRef(mode === 'afterwork' ? 1 : 0);
    const needsInitRef = useRef(true);

    const tmpPt = useMemo(() => new THREE.Vector3(), []);
    const tmpTan = useMemo(() => new THREE.Vector3(), []);

    useEffect(() => {
      if (hovered) document.body.style.cursor = 'pointer';
      return () => {
        if (hovered) document.body.style.cursor = 'auto';
      };
    }, [hovered]);

    const {
      bowlRoofGeo,
      treeTrunks,
      treeCanopiesLower,
      treeCanopiesUpper,
      inclineCurve,
      inclineRailLeftGeo,
      inclineRailRightGeo,
      inclineSleepers,
      inclinePiers,
      stringWireGeos,
      stringBulbMatrices,
      sharedMats,
      palette,
    } = useMemo(() => {
      const dummy = new THREE.Object3D();

      // 1. Sculpted upturned curved bowl-roof silhouette (Peak Tower–inspired wok/anvil profile)
      const bowlShape = new THREE.Shape();
      bowlShape.moveTo(-1.12, 0);
      bowlShape.lineTo(1.12, 0);
      // Graceful outward-sweeping concave curve up to cantilevered viewing eaves
      bowlShape.quadraticCurveTo(1.56, 0.22, 1.72, 0.54);
      bowlShape.lineTo(1.66, 0.62);
      bowlShape.lineTo(-1.66, 0.62);
      bowlShape.lineTo(-1.72, 0.54);
      bowlShape.quadraticCurveTo(-1.56, 0.22, -1.12, 0);
      bowlShape.closePath();

      const bowl = new THREE.ExtrudeGeometry(bowlShape, {
        depth: 1.54,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.04,
        bevelSegments: 2,
        curveSegments: 16,
      });
      bowl.translate(0, 0, -0.77);

      // 2. Hillside Incline Tram Track (world coordinates hugging getHillsideElevation smoothly)
      const trackSamples: THREE.Vector3[] = [];
      const trackSteps = 12;
      for (let i = 0; i <= trackSteps; i++) {
        const u = i / trackSteps;
        // Runs diagonally up the front-east mountain slope from lower hill base -> summit terrace edge
        const wx = THREE.MathUtils.lerp(2.55, 1.48, u);
        const wz = THREE.MathUtils.lerp(-0.45, -4.35, u);
        const wy = getHillsideElevation(wx, wz) + 0.09;
        trackSamples.push(new THREE.Vector3(wx, wy, wz));
      }
      const incCurve = new THREE.CatmullRomCurve3(trackSamples);

      const buildInclineRail = (offset: number) => {
        const pts: THREE.Vector3[] = [];
        const up = new THREE.Vector3(0, 1, 0);
        for (let i = 0; i <= 28; i++) {
          const u = i / 28;
          const p = incCurve.getPointAt(u);
          const t = incCurve.getTangentAt(u).normalize();
          const right = new THREE.Vector3().crossVectors(t, up).normalize();
          pts.push(new THREE.Vector3(p.x + right.x * offset, p.y + 0.025, p.z + right.z * offset));
        }
        return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.018, 6, false);
      };

      const railLeft = buildInclineRail(-0.13);
      const railRight = buildInclineRail(0.13);

      // Instanced hillside sleepers + stone support piers along the incline tramway
      const sleepers: THREE.Matrix4[] = [];
      const piers: { x: number; y: number; z: number }[] = [];
      const sleeperCount = 26;
      for (let i = 0; i < sleeperCount; i++) {
        const u = i / (sleeperCount - 1);
        const p = incCurve.getPointAt(u);
        const t = incCurve.getTangentAt(u).normalize();
        const lookTarget = p.clone().add(t);
        dummy.position.copy(p);
        dummy.lookAt(lookTarget);
        dummy.scale.set(0.36, 0.026, 0.08);
        dummy.updateMatrix();
        sleepers.push(dummy.matrix.clone());

        if (i % 5 === 0) {
          piers.push({ x: p.x, y: p.y - 0.14, z: p.z });
        }
      }

      // 3. Terraced Stylized Low-Poly Trees (`InstancedMesh`) across the green mountain slopes
      const trunks: THREE.Matrix4[] = [];
      const lowers: { matrix: THREE.Matrix4; color: THREE.Color }[] = [];
      const uppers: { matrix: THREE.Matrix4; color: THREE.Color }[] = [];

      const seeded = (n: number) => {
        const s = Math.sin(n * 91.3458 + 47.219) * 43758.5453;
        return s - Math.floor(s);
      };
      const foliagePalette = [
        new THREE.Color('#2f6b3e'),
        new THREE.Color('#3b7a47'),
        new THREE.Color('#4c8c4a'),
        new THREE.Color('#285c39'),
        new THREE.Color('#5a944b'),
      ];

      let seed = 10;
      for (let gx = -10.5; gx <= 10.2; gx += 0.98) {
        for (let gz = -9.6; gz <= -0.3; gz += 0.96) {
          seed += 1;
          const jx = (seeded(seed * 2) - 0.5) * 0.72;
          const jz = (seeded(seed * 3) - 0.5) * 0.72;
          const wx = gx + jx;
          const wz = gz + jz;

          if (islandCoastFactor(wx, wz) > 0.89) continue;

          const wy = getHillsideElevation(wx, wz);
          if (wy < 0.38 || wy > 4.28) continue;

          // Clear safe setbacks around Heritage Tenement (skills), Summit Observatory (certs), and Skyline
          if (Math.hypot(wx + 5.8, wz + 3.2) < 2.85) continue;
          if (Math.hypot(wx - 1.2, wz + 6.5) < 2.65) continue;
          if (Math.hypot(wx - 6.8, wz - 2.2) < 3.6) continue;

          // Keep a clean visual corridor around the hillside incline tram track
          const trackXAtZ = THREE.MathUtils.lerp(2.55, 1.48, THREE.MathUtils.clamp((-0.45 - wz) / 3.9, 0, 1));
          if (wz > -4.6 && wz < -0.2 && Math.abs(wx - trackXAtZ) < 0.85) continue;

          // Keep density balanced (~110 lush trees)
          if (seeded(seed * 5) > 0.68) continue;

          const s = 0.72 + seeded(seed * 7) * 0.52;
          const rotY = seeded(seed * 11) * Math.PI * 2;
          const colA = foliagePalette[Math.floor(seeded(seed * 13) * foliagePalette.length)];
          const colB = foliagePalette[Math.floor(seeded(seed * 17) * foliagePalette.length)];

          // Trunk
          dummy.position.set(wx, wy + 0.14 * s, wz);
          dummy.rotation.set(0, rotY, 0);
          dummy.scale.set(0.055 * s, 0.3 * s, 0.055 * s);
          dummy.updateMatrix();
          trunks.push(dummy.matrix.clone());

          // Lower foliage crown
          dummy.position.set(wx, wy + 0.38 * s, wz);
          dummy.rotation.set(0, rotY, 0);
          dummy.scale.set(0.28 * s, 0.25 * s, 0.28 * s);
          dummy.updateMatrix();
          lowers.push({ matrix: dummy.matrix.clone(), color: colA.clone() });

          // Upper offset stylized crown tier
          dummy.position.set(
            wx + Math.cos(rotY) * 0.04 * s,
            wy + 0.57 * s,
            wz + Math.sin(rotY) * 0.04 * s,
          );
          dummy.rotation.set(0, rotY + 0.8, 0);
          dummy.scale.set(0.19 * s, 0.21 * s, 0.19 * s);
          dummy.updateMatrix();
          uppers.push({ matrix: dummy.matrix.clone(), color: colB.clone() });
        }
      }

      // 4. Rooftop Sunset Festoon String Lights (4 draped cables + 28 instanced warm bulbs)
      const deckY = 1.72;
      const postHeight = 0.42;
      const postCorners: [number, number][] = [
        [-1.42, 0.64],
        [1.42, 0.64],
        [1.42, -0.64],
        [-1.42, -0.64],
      ];
      const wireGeos: THREE.TubeGeometry[] = [];
      const bulbs: THREE.Matrix4[] = [];

      const spans: [number, number][] = [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 0],
      ];
      spans.forEach(([ia, ib]) => {
        const a = postCorners[ia];
        const b = postCorners[ib];
        const pStart = new THREE.Vector3(a[0], deckY + postHeight, a[1]);
        const pEnd = new THREE.Vector3(b[0], deckY + postHeight, b[1]);
        const pMid = new THREE.Vector3()
          .addVectors(pStart, pEnd)
          .multiplyScalar(0.5)
          .add(new THREE.Vector3(0, -0.15, 0));

        const sagCurve = new THREE.CatmullRomCurve3([pStart, pMid, pEnd]);
        wireGeos.push(new THREE.TubeGeometry(sagCurve, 16, 0.006, 4, false));

        const bulbsPerSpan = ia === 0 || ia === 2 ? 9 : 5;
        for (let k = 1; k <= bulbsPerSpan; k++) {
          const u = k / (bulbsPerSpan + 1);
          const bp = sagCurve.getPointAt(u);
          dummy.position.set(bp.x, bp.y - 0.025, bp.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          bulbs.push(dummy.matrix.clone());
        }
      });

      const mats = {
        galleryGlass: new THREE.MeshStandardMaterial({
          color: '#466f8d',
          emissive: '#ffb854',
          emissiveIntensity: 0,
          roughness: 0.18,
          metalness: 0.45,
        }),
        stringBulb: new THREE.MeshStandardMaterial({
          color: '#f8fafc',
          emissive: '#ffbe55',
          emissiveIntensity: 0,
          roughness: 0.25,
        }),
        bowlUnderGlow: new THREE.MeshStandardMaterial({
          color: '#d8dee6',
          emissive: '#ffaa44',
          emissiveIntensity: 0,
          roughness: 0.5,
          metalness: 0.22,
        }),
        funicularWin: new THREE.MeshStandardMaterial({
          color: '#2c4254',
          emissive: '#ffd27a',
          emissiveIntensity: 0,
          roughness: 0.25,
          metalness: 0.25,
        }),
      };

      const pal = {
        dayGlass: new THREE.Color('#466f8d'),
        duskGlass: new THREE.Color('#ffd382'),
        dayBulb: new THREE.Color('#f8fafc'),
        duskBulb: new THREE.Color('#ffeaad'),
        dayFunicular: new THREE.Color('#2c4254'),
        duskFunicular: new THREE.Color('#ffdb8a'),
      };

      return {
        bowlRoofGeo: bowl,
        treeTrunks: trunks,
        treeCanopiesLower: lowers,
        treeCanopiesUpper: uppers,
        inclineCurve: incCurve,
        inclineRailLeftGeo: railLeft,
        inclineRailRightGeo: railRight,
        inclineSleepers: sleepers,
        inclinePiers: piers,
        stringWireGeos: wireGeos,
        stringBulbMatrices: bulbs,
        sharedMats: mats,
        palette: pal,
      };
    }, []);

    useEffect(() => {
      if (trunkInstRef.current) {
        treeTrunks.forEach((m, i) => trunkInstRef.current!.setMatrixAt(i, m));
        trunkInstRef.current.instanceMatrix.needsUpdate = true;
      }
      if (canopyLowerInstRef.current) {
        treeCanopiesLower.forEach((entry, i) => {
          canopyLowerInstRef.current!.setMatrixAt(i, entry.matrix);
          canopyLowerInstRef.current!.setColorAt(i, entry.color);
        });
        canopyLowerInstRef.current.instanceMatrix.needsUpdate = true;
        if (canopyLowerInstRef.current.instanceColor) {
          canopyLowerInstRef.current.instanceColor.needsUpdate = true;
        }
      }
      if (canopyUpperInstRef.current) {
        treeCanopiesUpper.forEach((entry, i) => {
          canopyUpperInstRef.current!.setMatrixAt(i, entry.matrix);
          canopyUpperInstRef.current!.setColorAt(i, entry.color);
        });
        canopyUpperInstRef.current.instanceMatrix.needsUpdate = true;
        if (canopyUpperInstRef.current.instanceColor) {
          canopyUpperInstRef.current.instanceColor.needsUpdate = true;
        }
      }
      if (inclineSleeperInstRef.current) {
        inclineSleepers.forEach((m, i) => inclineSleeperInstRef.current!.setMatrixAt(i, m));
        inclineSleeperInstRef.current.instanceMatrix.needsUpdate = true;
      }
      if (stringBulbInstRef.current) {
        stringBulbMatrices.forEach((m, i) => stringBulbInstRef.current!.setMatrixAt(i, m));
        stringBulbInstRef.current.instanceMatrix.needsUpdate = true;
      }
    }, [treeTrunks, treeCanopiesLower, treeCanopiesUpper, inclineSleepers, stringBulbMatrices]);

    useEffect(() => {
      return () => {
        bowlRoofGeo.dispose();
        inclineRailLeftGeo.dispose();
        inclineRailRightGeo.dispose();
        stringWireGeos.forEach((g) => g.dispose());
        Object.values(sharedMats).forEach((m) => m.dispose());
      };
    }, [bowlRoofGeo, inclineRailLeftGeo, inclineRailRightGeo, stringWireGeos, sharedMats]);

    useFrame(({ clock }, delta) => {
      const dt = Math.min(delta, 0.05);
      const elapsed = clock.getElapsedTime();

      // Gentle up-and-down hillside incline tram shuttle motion along the real slope
      if (funicularRef.current) {
        const u = 0.5 + Math.sin(elapsed * 0.24) * 0.42;
        inclineCurve.getPointAt(u, tmpPt);
        inclineCurve.getTangentAt(u, tmpTan);
        funicularRef.current.position.set(tmpPt.x, tmpPt.y + 0.16, tmpPt.z);
        funicularRef.current.lookAt(tmpPt.x + tmpTan.x, tmpPt.y + 0.16 + tmpTan.y, tmpPt.z + tmpTan.z);
      }

      // Smooth ref-driven Day <-> Dusk observatory & string-lights glow
      const target = mode === 'afterwork' ? 1 : 0;
      const diff = Math.abs(mixRef.current - target);
      if (diff > 0 || needsInitRef.current) {
        needsInitRef.current = false;
        const m =
          diff < 0.0015
            ? target
            : THREE.MathUtils.lerp(mixRef.current, target, 1 - Math.exp(-dt * 4.2));
        mixRef.current = m;

        sharedMats.galleryGlass.color.copy(palette.dayGlass).lerp(palette.duskGlass, m);
        sharedMats.galleryGlass.emissiveIntensity = m * 1.55;

        sharedMats.stringBulb.color.copy(palette.dayBulb).lerp(palette.duskBulb, m);
        sharedMats.stringBulb.emissiveIntensity = m * 2.65;

        sharedMats.bowlUnderGlow.emissiveIntensity = m * 0.45;

        sharedMats.funicularWin.color.copy(palette.dayFunicular).lerp(palette.duskFunicular, m);
        sharedMats.funicularWin.emissiveIntensity = m * 1.75;
      }

      // Subtle cozy warm breathing shimmer on observatory string lights during 18:30 dusk
      if (mixRef.current > 0.5) {
        sharedMats.stringBulb.emissiveIntensity =
          mixRef.current * (2.55 + Math.sin(elapsed * 2.1) * 0.18);
      }
    });

    const handleClick = (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onSelect();
    };
    const handleOver = (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      setHovered(true);
    };
    const handleOut = () => setHovered(false);

    return (
      <>
        {/* === 1. TERRACED LUSH LOW-POLY MOUNTAIN FOREST (World-space InstancedMesh) === */}
        <group name="mountain-terraced-trees">
          <instancedMesh
            ref={trunkInstRef}
            raycast={NOOP_RAYCAST}
            args={[undefined, undefined, treeTrunks.length]}
          >
            <cylinderGeometry args={[0.7, 1.0, 1.0, 6]} />
            <meshStandardMaterial color="#6b4e38" roughness={0.92} />
          </instancedMesh>
          <instancedMesh
            ref={canopyLowerInstRef}
            raycast={NOOP_RAYCAST}
            args={[undefined, undefined, treeCanopiesLower.length]}
          >
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#ffffff" roughness={0.88} flatShading />
          </instancedMesh>
          <instancedMesh
            ref={canopyUpperInstRef}
            raycast={NOOP_RAYCAST}
            args={[undefined, undefined, treeCanopiesUpper.length]}
          >
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#ffffff" roughness={0.86} flatShading />
          </instancedMesh>
        </group>

        {/* === 2. HILLSIDE INCLINE TRAM TRACK & ANIMATED FUNICULAR CARRIAGE === */}
        <group
          name="hillside-incline-tramway"
          onClick={handleClick}
          onPointerOver={handleOver}
          onPointerOut={handleOut}
        >
          <mesh geometry={inclineRailLeftGeo} raycast={NOOP_RAYCAST}>
            <meshStandardMaterial color="#64748b" roughness={0.35} metalness={0.75} />
          </mesh>
          <mesh geometry={inclineRailRightGeo} raycast={NOOP_RAYCAST}>
            <meshStandardMaterial color="#64748b" roughness={0.35} metalness={0.75} />
          </mesh>
          <instancedMesh
            ref={inclineSleeperInstRef}
            raycast={NOOP_RAYCAST}
            args={[undefined, undefined, inclineSleepers.length]}
          >
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#7d7468" roughness={0.88} />
          </instancedMesh>
          {inclinePiers.map((pier, idx) => (
            <mesh key={idx} position={[pier.x, pier.y, pier.z]} raycast={NOOP_RAYCAST}>
              <boxGeometry args={[0.32, 0.28, 0.22]} />
              <meshStandardMaterial color="#9aa2ab" roughness={0.85} />
            </mesh>
          ))}

          {/* Classic Crimson & Cream Hillside Incline Tram Carriage */}
          <group ref={funicularRef}>
            <mesh position={[0, -0.06, 0]}>
              <boxGeometry args={[0.3, 0.08, 0.68]} />
              <meshStandardMaterial color="#272f38" roughness={0.65} metalness={0.45} />
            </mesh>
            <mesh position={[0, 0.06, 0]} castShadow>
              <boxGeometry args={[0.34, 0.18, 0.78]} />
              <meshStandardMaterial color="#9e2a2b" roughness={0.48} metalness={0.14} />
            </mesh>
            <mesh position={[0, 0.15, 0]} material={sharedMats.funicularWin}>
              <boxGeometry args={[0.352, 0.11, 0.68]} />
            </mesh>
            <mesh position={[0, 0.22, 0]} castShadow>
              <boxGeometry args={[0.35, 0.045, 0.79]} />
              <meshStandardMaterial color="#f5efe2" roughness={0.55} />
            </mesh>
          </group>
        </group>

        {/* === 3. SUMMIT BOWL-ROOF OBSERVATORY, TELESCOPE & SUNSET STRING LIGHTS === */}
        <group
          name="landmark-mountain-observatory"
          position={zone.target}
          onClick={handleClick}
          onPointerOver={handleOver}
          onPointerOut={handleOut}
        >
          <ZoneBadge
            zone={zone}
            mode={mode}
            language={language}
            isSelected={isSelected}
            isHovered={hovered}
            ringRadius={2.28}
            onSelect={onSelect}
          />

          {/* Stepped granite arrival podium */}
          <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.32, 0.32, 1.48]} />
            <meshStandardMaterial color="#b4bcc4" roughness={0.8} metalness={0.06} />
          </mesh>

          {/* Architectural core piers & sweeping panoramic glass gallery */}
          <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.08, 0.82, 1.24]} />
            <meshStandardMaterial color="#d8dde2" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.74, 0]} material={sharedMats.galleryGlass}>
            <boxGeometry args={[1.82, 0.62, 1.27]} />
          </mesh>
          <mesh position={[0, 0.74, 0]} material={sharedMats.galleryGlass}>
            <boxGeometry args={[2.11, 0.62, 0.92]} />
          </mesh>
          {/* Crisp horizontal louver belt across gallery glass */}
          <mesh position={[0, 0.74, 0]}>
            <boxGeometry args={[2.14, 0.04, 1.3]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.42} metalness={0.55} />
          </mesh>

          {/* Iconic Upturned Curved Bowl-Roof Crown */}
          <mesh
            geometry={bowlRoofGeo}
            position={[0, 1.1, 0]}
            material={sharedMats.bowlUnderGlow}
            castShadow
            receiveShadow
          />
          {/* Dark bronze architectural rim trim framing the bowl roof */}
          <mesh position={[0, 1.725, 0]}>
            <boxGeometry args={[3.38, 0.055, 1.62]} />
            <meshStandardMaterial color="#46525e" roughness={0.45} metalness={0.55} />
          </mesh>
          {/* Warm timber rooftop viewing sky deck inlay */}
          <mesh position={[0, 1.76, 0]} receiveShadow>
            <boxGeometry args={[3.16, 0.03, 1.42]} />
            <meshStandardMaterial color="#b0916d" roughness={0.82} />
          </mesh>

          {/* Clear glass & steel rooftop viewing deck balustrade */}
          <mesh position={[0, 1.88, 0.68]} raycast={NOOP_RAYCAST}>
            <boxGeometry args={[3.14, 0.2, 0.025]} />
            <meshStandardMaterial
              color="#bae6fd"
              transparent
              opacity={0.34}
              roughness={0.15}
              metalness={0.3}
            />
          </mesh>
          <mesh position={[0, 1.88, -0.68]} raycast={NOOP_RAYCAST}>
            <boxGeometry args={[3.14, 0.2, 0.025]} />
            <meshStandardMaterial
              color="#bae6fd"
              transparent
              opacity={0.34}
              roughness={0.15}
              metalness={0.3}
            />
          </mesh>

          {/* === ROOFTOP ASTRONOMICAL TELESCOPE === */}
          <group position={[0.68, 1.78, 0.1]} rotation={[0, -0.45, 0]}>
            {/* Tripod legs */}
            {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, idx) => (
              <mesh
                key={idx}
                position={[Math.cos(ang) * 0.09, 0.14, Math.sin(ang) * 0.09]}
                rotation={[Math.sin(ang) * 0.3, 0, -Math.cos(ang) * 0.3]}
                raycast={NOOP_RAYCAST}
              >
                <cylinderGeometry args={[0.012, 0.015, 0.3, 6]} />
                <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.4} />
              </mesh>
            ))}
            {/* Equatorial mount head */}
            <mesh position={[0, 0.29, 0]}>
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.35} />
            </mesh>
            {/* White optical telescope tube aimed upward toward the night sky */}
            <group position={[0, 0.35, 0]} rotation={[0.58, 0, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.052, 0.044, 0.48, 12]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.35} metalness={0.22} />
              </mesh>
              {/* Brass dew-shield ring & eyepiece */}
              <mesh position={[0, 0.24, 0]}>
                <cylinderGeometry args={[0.058, 0.055, 0.055, 12]} />
                <meshStandardMaterial color="#b48a46" roughness={0.38} metalness={0.72} />
              </mesh>
              <mesh position={[0, -0.25, 0]}>
                <cylinderGeometry args={[0.022, 0.028, 0.07, 8]} />
                <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.5} />
              </mesh>
            </group>
          </group>

          {/* === ROOFTOP SUNSET STRING LIGHTS (Posts, draped cables & 28 instanced warm bulbs) === */}
          {[
            [-1.42, 0.64],
            [1.42, 0.64],
            [1.42, -0.64],
            [-1.42, -0.64],
          ].map(([px, pz], idx) => (
            <mesh key={idx} position={[px, 1.94, pz]} raycast={NOOP_RAYCAST}>
              <cylinderGeometry args={[0.015, 0.018, 0.42, 6]} />
              <meshStandardMaterial color="#334155" roughness={0.48} metalness={0.58} />
            </mesh>
          ))}
          {stringWireGeos.map((geo, idx) => (
            <mesh key={idx} geometry={geo} raycast={NOOP_RAYCAST}>
              <meshStandardMaterial color="#334155" roughness={0.6} />
            </mesh>
          ))}
          <instancedMesh
            ref={stringBulbInstRef}
            raycast={NOOP_RAYCAST}
            args={[undefined, undefined, stringBulbMatrices.length]}
            material={sharedMats.stringBulb}
          >
            <sphereGeometry args={[0.032, 8, 8]} />
          </instancedMesh>
        </group>
      </>
    );
  },
);
