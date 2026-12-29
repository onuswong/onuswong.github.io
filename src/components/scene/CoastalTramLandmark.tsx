import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AppMode, Language, ZoneConfig } from '../../types/portfolio';
import { ZoneBadge } from './ZoneBadge';

interface CoastalTramLandmarkProps {
  zone: ZoneConfig;
  mode: AppMode;
  language: Language;
  isSelected: boolean;
  onSelect: () => void;
}

/**
 * Zone 2 (`timeline`, [-7.5, 0.15, 4.5]):
 * High-craft procedural Coastal Double-Decker Tram gliding smoothly along a closed
 * CatmullRomCurve3 waterfront promenade rail loop, complete with recessed trackbed,
 * twin steel rails, instanced sleepers, overhead catenary masts & wire, and a covered tram stop shelter.
 */
const NOOP_RAYCAST = () => null;

export const CoastalTramLandmark: React.FC<CoastalTramLandmarkProps> = React.memo(
  ({ zone, mode, language, isSelected, onSelect }) => {
    const [hovered, setHovered] = useState(false);

    const tramRef = useRef<THREE.Group>(null);
    const sleeperInstRef = useRef<THREE.InstancedMesh>(null);
    const mixRef = useRef(mode === 'afterwork' ? 1 : 0);
    const needsInitRef = useRef(true);
    const tmpPoint = useMemo(() => new THREE.Vector3(), []);
    const tmpTangent = useMemo(() => new THREE.Vector3(), []);

    const isInteractive = mode === 'work' || zone.afterWorkActive;

    useEffect(() => {
      if (!isInteractive && hovered) {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }
    }, [isInteractive, hovered]);

    useEffect(() => {
      if (hovered && isInteractive) document.body.style.cursor = 'pointer';
      return () => {
        if (hovered) document.body.style.cursor = 'auto';
      };
    }, [hovered, isInteractive]);

    const {
      trackCurve,
      innerRailGeo,
      outerRailGeo,
      catenaryWireGeo,
      sleeperMatrices,
      catenaryPoles,
      sharedMats,
      palette,
    } = useMemo(() => {
      // Graceful closed oval tramway loop sitting cleanly on the y = 0.15 coastal promenade plinth
      const pts: THREE.Vector3[] = [];
      const controlCount = 12;
      const rx = 1.92;
      const rz = 1.56;
      for (let i = 0; i < controlCount; i++) {
        const a = (i / controlCount) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * rx, 0.032, Math.sin(a) * rz));
      }
      const centerCurve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);

      const buildOffsetCurve = (offset: number, height: number) => {
        const offsetPts: THREE.Vector3[] = [];
        const samples = 48;
        const up = new THREE.Vector3(0, 1, 0);
        for (let i = 0; i < samples; i++) {
          const u = i / samples;
          const p = centerCurve.getPointAt(u);
          const t = centerCurve.getTangentAt(u).normalize();
          const right = new THREE.Vector3().crossVectors(t, up).normalize();
          offsetPts.push(new THREE.Vector3(p.x + right.x * offset, height, p.z + right.z * offset));
        }
        return new THREE.CatmullRomCurve3(offsetPts, true, 'catmullrom', 0.5);
      };

      const innerRail = new THREE.TubeGeometry(buildOffsetCurve(-0.16, 0.042), 96, 0.02, 6, true);
      const outerRail = new THREE.TubeGeometry(buildOffsetCurve(0.16, 0.042), 96, 0.02, 6, true);
      const catenaryWire = new THREE.TubeGeometry(buildOffsetCurve(0, 1.48), 80, 0.008, 5, true);

      // Instanced wooden/stone sleepers around the curve
      const sleeperCount = 44;
      const sleepers: THREE.Matrix4[] = [];
      const dummy = new THREE.Object3D();
      for (let i = 0; i < sleeperCount; i++) {
        const u = i / sleeperCount;
        const p = centerCurve.getPointAt(u);
        const t = centerCurve.getTangentAt(u);
        dummy.position.set(p.x, 0.025, p.z);
        dummy.rotation.set(0, Math.atan2(t.x, t.z), 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        sleepers.push(dummy.matrix.clone());
      }

      // 4 overhead catenary mast positions neatly inside the curve
      const poleAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
      const poles = poleAngles.map((a) => {
        const u = a / (Math.PI * 2);
        const p = centerCurve.getPointAt(u);
        const radial = new THREE.Vector3(p.x, 0, p.z).normalize();
        const mastX = p.x - radial.x * 0.44;
        const mastZ = p.z - radial.z * 0.44;
        const rotY = Math.atan2(radial.x, radial.z);
        return { x: mastX, z: mastZ, rotY };
      });

      const mats = {
        tramWindow: new THREE.MeshStandardMaterial({
          color: '#294052',
          emissive: '#ffb84d',
          emissiveIntensity: 0,
          roughness: 0.24,
          metalness: 0.28,
        }),
        headlamp: new THREE.MeshStandardMaterial({
          color: '#fef9c3',
          emissive: '#ffe08a',
          emissiveIntensity: 0.2,
          roughness: 0.2,
        }),
        taillamp: new THREE.MeshStandardMaterial({
          color: '#991b1b',
          emissive: '#ef4444',
          emissiveIntensity: 0.15,
          roughness: 0.3,
        }),
        shelterLight: new THREE.MeshStandardMaterial({
          color: '#e2e8f0',
          emissive: '#ffbb55',
          emissiveIntensity: 0,
          roughness: 0.3,
        }),
      };

      const pal = {
        dayWin: new THREE.Color('#294052'),
        duskWin: new THREE.Color('#ffda85'),
        dayLamp: new THREE.Color('#e2e8f0'),
        duskLamp: new THREE.Color('#ffe4a0'),
      };

      return {
        trackCurve: centerCurve,
        innerRailGeo: innerRail,
        outerRailGeo: outerRail,
        catenaryWireGeo: catenaryWire,
        sleeperMatrices: sleepers,
        catenaryPoles: poles,
        sharedMats: mats,
        palette: pal,
      };
    }, []);

    useEffect(() => {
      if (sleeperInstRef.current) {
        sleeperMatrices.forEach((m, i) => sleeperInstRef.current!.setMatrixAt(i, m));
        sleeperInstRef.current.instanceMatrix.needsUpdate = true;
      }
    }, [sleeperMatrices]);

    useEffect(() => {
      return () => {
        innerRailGeo.dispose();
        outerRailGeo.dispose();
        catenaryWireGeo.dispose();
        Object.values(sharedMats).forEach((m) => m.dispose());
      };
    }, [innerRailGeo, outerRailGeo, catenaryWireGeo, sharedMats]);

    useFrame(({ clock }, delta) => {
      const dt = Math.min(delta, 0.05);

      // Smooth continuous double-decker tram glide along CatmullRomCurve3 loop
      if (tramRef.current) {
        const u = (clock.getElapsedTime() * 0.058 + 0.18) % 1;
        trackCurve.getPointAt(u, tmpPoint);
        trackCurve.getTangentAt(u, tmpTangent);
        tramRef.current.position.set(tmpPoint.x, 0.045, tmpPoint.z);
        tramRef.current.rotation.y = Math.atan2(tmpTangent.x, tmpTangent.z);
      }

      // Smooth ref-driven Day <-> Dusk illumination transition
      const target = mode === 'afterwork' ? 1 : 0;
      const diff = Math.abs(mixRef.current - target);
      if (diff > 0 || needsInitRef.current) {
        needsInitRef.current = false;
        const m =
          diff < 0.0015
            ? target
            : THREE.MathUtils.lerp(mixRef.current, target, 1 - Math.exp(-dt * 4.2));
        mixRef.current = m;

        sharedMats.tramWindow.color.copy(palette.dayWin).lerp(palette.duskWin, m);
        sharedMats.tramWindow.emissiveIntensity = m * 1.8;

        sharedMats.headlamp.emissiveIntensity = 0.25 + m * 2.4;
        sharedMats.taillamp.emissiveIntensity = 0.15 + m * 1.6;

        sharedMats.shelterLight.color.copy(palette.dayLamp).lerp(palette.duskLamp, m);
        sharedMats.shelterLight.emissiveIntensity = m * 2.1;
      }
    });

    return (
      <group
        name="landmark-coastal-tram"
        position={zone.target}
        onClick={(e) => {
          if (!isInteractive) return;
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          if (!isInteractive) return;
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => {
          if (hovered) setHovered(false);
        }}
      >
        {isInteractive && (
          <ZoneBadge
            zone={zone}
            mode={mode}
            language={language}
            isSelected={isSelected}
            isHovered={hovered}
            showRing={false}
            onSelect={onSelect}
          />
        )}

        {/* === 1. RECESSED TRACKBED, TWIN STEEL RAILS & INSTANCED SLEEPERS === */}
        <mesh geometry={innerRailGeo}>
          <meshStandardMaterial color="#6b7280" roughness={0.32} metalness={0.78} />
        </mesh>
        <mesh geometry={outerRailGeo}>
          <meshStandardMaterial color="#6b7280" roughness={0.32} metalness={0.78} />
        </mesh>
        <instancedMesh
          ref={sleeperInstRef}
          raycast={NOOP_RAYCAST}
          args={[undefined, undefined, sleeperMatrices.length]}
          receiveShadow
        >
          <boxGeometry args={[0.48, 0.018, 0.085]} />
          <meshStandardMaterial color="#878d94" roughness={0.85} />
        </instancedMesh>

        {/* Overhead catenary contact wire + 4 curved-arm heritage masts */}
        <mesh geometry={catenaryWireGeo}>
          <meshStandardMaterial color="#3f4a56" roughness={0.45} metalness={0.65} />
        </mesh>
        {catenaryPoles.map((pole, idx) => (
          <group key={idx} position={[pole.x, 0, pole.z]} rotation={[0, pole.rotY, 0]}>
            <mesh position={[0, 0.06, 0]}>
              <cylinderGeometry args={[0.048, 0.062, 0.12, 8]} />
              <meshStandardMaterial color="#27473b" roughness={0.55} metalness={0.4} />
            </mesh>
            <mesh position={[0, 0.82, 0]}>
              <cylinderGeometry args={[0.022, 0.032, 1.48, 8]} />
              <meshStandardMaterial color="#27473b" roughness={0.5} metalness={0.45} />
            </mesh>
            {/* Cantilever bracket arm reaching to catenary wire */}
            <mesh position={[0, 1.5, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.012, 0.015, 0.52, 6]} />
              <meshStandardMaterial color="#27473b" roughness={0.48} metalness={0.5} />
            </mesh>
          </group>
        ))}

        {/* === 2. CENTRAL PROMENADE TRAM STOP SHELTER & PLANTER === */}
        <group position={[0, 0.02, -0.05]}>
          {/* Dressed stone boarding island platform */}
          <mesh position={[0, 0.045, 0]} receiveShadow>
            <boxGeometry args={[1.65, 0.09, 0.86]} />
            <meshStandardMaterial color="#c4c8cd" roughness={0.82} />
          </mesh>
          {/* 4 slender dark-green wrought-iron shelter columns */}
          {[
            [-0.64, -0.26],
            [0.64, -0.26],
            [-0.64, 0.26],
            [0.64, 0.26],
          ].map(([sx, sz], idx) => (
            <mesh key={idx} position={[sx, 0.42, sz]}>
              <cylinderGeometry args={[0.022, 0.026, 0.68, 8]} />
              <meshStandardMaterial color="#1f4e3d" roughness={0.52} metalness={0.4} />
            </mesh>
          ))}
          {/* Back glass windscreen + timber bench */}
          <mesh position={[0, 0.38, -0.24]}>
            <boxGeometry args={[1.18, 0.44, 0.025]} />
            <meshStandardMaterial
              color="#93c5fd"
              transparent
              opacity={0.38}
              roughness={0.18}
              metalness={0.35}
            />
          </mesh>
          <mesh position={[0, 0.21, -0.1]}>
            <boxGeometry args={[0.88, 0.045, 0.16]} />
            <meshStandardMaterial color="#8c6239" roughness={0.78} />
          </mesh>
          {/* Arched dark-green shelter roof + warm interior light bar */}
          <mesh position={[0, 0.78, 0]} castShadow>
            <boxGeometry args={[1.56, 0.06, 0.78]} />
            <meshStandardMaterial color="#1f4e3d" roughness={0.55} metalness={0.18} />
          </mesh>
          <mesh position={[0, 0.825, 0]}>
            <boxGeometry args={[1.42, 0.04, 0.56]} />
            <meshStandardMaterial color="#e5dfd3" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.735, 0]} material={sharedMats.shelterLight}>
            <boxGeometry args={[0.96, 0.025, 0.14]} />
          </mesh>
        </group>

        {/* === 3. CLASSIC DOUBLE-DECKER TRAM (Gliding along CatmullRomCurve3) === */}
        <group ref={tramRef}>
          {/* Undercarriage bogie & cowcatcher bumpers */}
          <mesh position={[0, 0.09, 0]}>
            <boxGeometry args={[0.42, 0.14, 1.15]} />
            <meshStandardMaterial color="#272d35" roughness={0.75} metalness={0.45} />
          </mesh>
          {[-0.36, 0.36].map((wz) => (
            <group key={wz} position={[0, 0.08, wz]}>
              <mesh position={[-0.22, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.075, 0.075, 0.04, 12]} />
                <meshStandardMaterial color="#1f2937" roughness={0.4} metalness={0.7} />
              </mesh>
              <mesh position={[0.22, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.075, 0.075, 0.04, 12]} />
                <meshStandardMaterial color="#1f2937" roughness={0.4} metalness={0.7} />
              </mesh>
            </group>
          ))}
          {[0.74, -0.74].map((bz) => (
            <mesh key={bz} position={[0, 0.13, bz]}>
              <boxGeometry args={[0.46, 0.05, 0.08]} />
              <meshStandardMaterial color="#374151" roughness={0.5} metalness={0.55} />
            </mesh>
          ))}

          {/* Lower deck heritage racing-green chassis */}
          <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.56, 0.4, 1.44]} />
            <meshStandardMaterial color="#175c40" roughness={0.48} metalness={0.14} />
          </mesh>
          {/* Lower deck illuminated window band */}
          <mesh position={[0, 0.41, 0]} material={sharedMats.tramWindow}>
            <boxGeometry args={[0.575, 0.17, 1.18]} />
          </mesh>
          {/* Lower deck front & rear windscreens */}
          <mesh position={[0, 0.41, 0]} material={sharedMats.tramWindow}>
            <boxGeometry args={[0.42, 0.17, 1.455]} />
          </mesh>
          {/* Crisp cream horizontal beltline molding between lower & upper decks */}
          <mesh position={[0, 0.56, 0]}>
            <boxGeometry args={[0.59, 0.055, 1.48]} />
            <meshStandardMaterial color="#f5efe2" roughness={0.58} />
          </mesh>

          {/* Upper deck saloon (cream upper panels + emerald waist trim) */}
          <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.58, 0.43, 1.48]} />
            <meshStandardMaterial color="#f3ede0" roughness={0.52} />
          </mesh>
          <mesh position={[0, 0.65, 0]}>
            <boxGeometry args={[0.59, 0.13, 1.49]} />
            <meshStandardMaterial color="#175c40" roughness={0.48} metalness={0.12} />
          </mesh>

          {/* Upper deck continuous illuminated window band + vertical window mullions */}
          <mesh position={[0, 0.85, 0]} material={sharedMats.tramWindow}>
            <boxGeometry args={[0.595, 0.21, 1.32]} />
          </mesh>
          <mesh position={[0, 0.85, 0]} material={sharedMats.tramWindow}>
            <boxGeometry args={[0.44, 0.21, 1.495]} />
          </mesh>
          {/* Crisp vertical window mullions along both sides of the upper saloon */}
          {[-0.44, -0.22, 0, 0.22, 0.44].map((mz) => (
            <mesh key={mz} position={[0, 0.85, mz]}>
              <boxGeometry args={[0.606, 0.22, 0.025]} />
              <meshStandardMaterial color="#e8e1d1" roughness={0.55} />
            </mesh>
          ))}

          {/* Cambered ivory roof + central ventilation clerestory */}
          <mesh position={[0, 1.035, 0]} castShadow>
            <boxGeometry args={[0.56, 0.055, 1.46]} />
            <meshStandardMaterial color="#e6e0d4" roughness={0.62} />
          </mesh>
          <mesh position={[0, 1.075, 0]}>
            <boxGeometry args={[0.32, 0.035, 1.18]} />
            <meshStandardMaterial color="#d2ccc0" roughness={0.68} />
          </mesh>

          {/* Front warm headlamp & rear crimson taillight */}
          <mesh
            position={[0, 0.25, 0.728]}
            rotation={[Math.PI / 2, 0, 0]}
            material={sharedMats.headlamp}
          >
            <cylinderGeometry args={[0.055, 0.055, 0.025, 12]} />
          </mesh>
          <mesh
            position={[0, 0.25, -0.728]}
            rotation={[Math.PI / 2, 0, 0]}
            material={sharedMats.taillamp}
          >
            <cylinderGeometry args={[0.042, 0.042, 0.02, 10]} />
          </mesh>

          {/* Articulated roof pantograph / trolley pole touching the overhead catenary wire */}
          <group position={[0, 1.1, -0.05]}>
            <mesh position={[0, 0.03, 0]}>
              <boxGeometry args={[0.16, 0.04, 0.16]} />
              <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.18, -0.14]} rotation={[-0.62, 0, 0]}>
              <cylinderGeometry args={[0.01, 0.012, 0.42, 6]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.34, -0.26]}>
              <boxGeometry args={[0.18, 0.018, 0.025]} />
              <meshStandardMaterial color="#64748b" metalness={0.75} roughness={0.3} />
            </mesh>
          </group>
        </group>
      </group>
    );
  },
);
