import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AppMode, Language, ZoneConfig } from '../../types/portfolio';
import { ZoneBadge } from './ZoneBadge';

interface HeritageTenementLandmarkProps {
  zone: ZoneConfig;
  mode: AppMode;
  language: Language;
  isSelected: boolean;
  onSelect: () => void;
}

const NOOP_RAYCAST = () => null;

/**
 * Zone 4 (`skills`, [-5.8, 1.0, -3.2]):
 * High-craft procedural Heritage Corner Tenement (Tong Lau–inspired verandah colonnade):
 * - Ground-floor verandah arcade with granite-plinth columns & warm recessed shop/studio doors
 * - 3 upper storeys with deep recessed wrap-around balconies, ornamental balustrades & louvered timber shutters
 * - Stepped scalloped rooftop parapet, stairwell bulkhead, water tank & planter terrace
 * - Small sculpted sitting ginger cat resting peacefully on the sunlit front-west terrace ledge
 *   (strictly no street market stall or ice cream van).
 */
export const HeritageTenementLandmark: React.FC<HeritageTenementLandmarkProps> = React.memo(
  ({ zone, mode, language, isSelected, onSelect }) => {
    const [hovered, setHovered] = useState(false);

    const shutterInstRef = useRef<THREE.InstancedMesh>(null);
    const balusterInstRef = useRef<THREE.InstancedMesh>(null);
    const catTailRef = useRef<THREE.Group>(null);
    const catHeadRef = useRef<THREE.Group>(null);
    const mixRef = useRef(mode === 'afterwork' ? 1 : 0);
    const needsInitRef = useRef(true);

    useEffect(() => {
      if (hovered) document.body.style.cursor = 'pointer';
      return () => {
        if (hovered) document.body.style.cursor = 'auto';
      };
    }, [hovered]);

    const { shutterMatrices, balusterMatrices, sharedMats, palette } = useMemo(() => {
      const dummy = new THREE.Object3D();

      // 1. Heritage green louvered timber shutters flanking recessed upper balcony windows
      const shutters: THREE.Matrix4[] = [];
      const floorHeights = [1.1, 1.68, 2.26];

      for (const fy of floorHeights) {
        // Front facade (+z side) — 3 pairs of angled louvered shutters
        for (const wx of [-0.72, 0.0, 0.72]) {
          for (const side of [-1, 1]) {
            dummy.position.set(wx + side * 0.21, fy, 0.72);
            dummy.rotation.set(0, side * -0.28, 0);
            dummy.scale.set(0.11, 0.36, 0.028);
            dummy.updateMatrix();
            shutters.push(dummy.matrix.clone());
          }
        }
        // West facade (-x side, directly facing Skills camera focus) — 2 pairs of louvered shutters
        for (const wz of [-0.36, 0.36]) {
          for (const side of [-1, 1]) {
            dummy.position.set(-1.02, fy, wz + side * 0.2);
            dummy.rotation.set(0, Math.PI / 2 + side * 0.28, 0);
            dummy.scale.set(0.11, 0.36, 0.028);
            dummy.updateMatrix();
            shutters.push(dummy.matrix.clone());
          }
        }
        // East facade (+x side) — 2 pairs of louvered shutters
        for (const wz of [-0.36, 0.36]) {
          for (const side of [-1, 1]) {
            dummy.position.set(1.02, fy, wz + side * 0.2);
            dummy.rotation.set(0, Math.PI / 2 - side * 0.28, 0);
            dummy.scale.set(0.11, 0.36, 0.028);
            dummy.updateMatrix();
            shutters.push(dummy.matrix.clone());
          }
        }
      }

      // 2. Ornamental wrought-iron verandah balustrade vertical spindles across all 3 upper storeys
      const balusters: THREE.Matrix4[] = [];
      const railYLevels = [0.95, 1.53, 2.11];
      for (const ry of railYLevels) {
        // Front balcony railing (+z = 1.04)
        for (let i = 0; i < 15; i++) {
          const x = -1.14 + (i / 14) * 2.28;
          dummy.position.set(x, ry, 1.04);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.018, 0.22, 0.018);
          dummy.updateMatrix();
          balusters.push(dummy.matrix.clone());
        }
        // West wrap-around verandah railing (-x = -1.24)
        for (let i = 0; i < 11; i++) {
          const z = -0.82 + (i / 10) * 1.84;
          dummy.position.set(-1.24, ry, z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(0.018, 0.22, 0.018);
          dummy.updateMatrix();
          balusters.push(dummy.matrix.clone());
        }
      }

      const mats = {
        warmWindow: new THREE.MeshStandardMaterial({
          color: '#2d3f4d',
          emissive: '#ffaa42',
          emissiveIntensity: 0,
          roughness: 0.28,
          metalness: 0.22,
        }),
        verandahLamp: new THREE.MeshStandardMaterial({
          color: '#eef2f6',
          emissive: '#ffbf5e',
          emissiveIntensity: 0,
          roughness: 0.3,
        }),
        rooftopLantern: new THREE.MeshStandardMaterial({
          color: '#fef3c7',
          emissive: '#ffa63b',
          emissiveIntensity: 0,
          roughness: 0.3,
        }),
      };

      const pal = {
        dayWin: new THREE.Color('#2d3f4d'),
        duskWin: new THREE.Color('#ffd480'),
        dayLamp: new THREE.Color('#eef2f6'),
        duskLamp: new THREE.Color('#ffe4a0'),
      };

      return {
        shutterMatrices: shutters,
        balusterMatrices: balusters,
        sharedMats: mats,
        palette: pal,
      };
    }, []);

    useEffect(() => {
      if (shutterInstRef.current) {
        shutterMatrices.forEach((m, i) => shutterInstRef.current!.setMatrixAt(i, m));
        shutterInstRef.current.instanceMatrix.needsUpdate = true;
      }
      if (balusterInstRef.current) {
        balusterMatrices.forEach((m, i) => balusterInstRef.current!.setMatrixAt(i, m));
        balusterInstRef.current.instanceMatrix.needsUpdate = true;
      }
    }, [shutterMatrices, balusterMatrices]);

    useEffect(() => {
      return () => {
        Object.values(sharedMats).forEach((m) => m.dispose());
      };
    }, [sharedMats]);

    useFrame(({ clock }, delta) => {
      const dt = Math.min(delta, 0.05);
      const elapsed = clock.getElapsedTime();

      // Subtle peaceful ginger cat tail sway & tiny curious head breathing
      if (catTailRef.current) {
        catTailRef.current.rotation.y = Math.sin(elapsed * 1.35) * 0.14;
      }
      if (catHeadRef.current) {
        catHeadRef.current.rotation.z = Math.sin(elapsed * 0.7) * 0.05;
      }

      // Smooth ref-driven Day <-> Dusk warm residential window & verandah lamp glow
      const target = mode === 'afterwork' ? 1 : 0;
      const diff = Math.abs(mixRef.current - target);
      if (diff > 0 || needsInitRef.current) {
        needsInitRef.current = false;
        const m =
          diff < 0.0015
            ? target
            : THREE.MathUtils.lerp(mixRef.current, target, 1 - Math.exp(-dt * 4.2));
        mixRef.current = m;

        sharedMats.warmWindow.color.copy(palette.dayWin).lerp(palette.duskWin, m);
        sharedMats.warmWindow.emissiveIntensity = m * 1.7;

        sharedMats.verandahLamp.color.copy(palette.dayLamp).lerp(palette.duskLamp, m);
        sharedMats.verandahLamp.emissiveIntensity = m * 2.15;

        sharedMats.rooftopLantern.emissiveIntensity = m * 2.3;
      }
    });

    const verandahColumns: [number, number][] = [
      [-1.24, 1.04],
      [-0.45, 1.04],
      [0.35, 1.04],
      [1.14, 1.04],
      [-1.24, 0.25],
      [-1.24, -0.55],
      [-1.24, -0.92],
    ];

    return (
      <group
        name="landmark-heritage-tenement"
        position={zone.target}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <ZoneBadge
          zone={zone}
          mode={mode}
          language={language}
          isSelected={isSelected}
          isHovered={hovered}
          ringRadius={2.2}
          onSelect={onSelect}
        />

        {/* === 1. TERRACE STONE PLINTH & VERANDAH COLONNADE ARCADE (Ground Floor) === */}
        <group position={[0.12, 0.02, -0.08]}>
          {/* Dressed granite foundation plinth */}
          <mesh position={[0, 0.05, 0]} receiveShadow>
            <boxGeometry args={[2.92, 0.1, 2.46]} />
            <meshStandardMaterial color="#b4babf" roughness={0.84} />
          </mesh>

          {/* Recessed ground-floor studio core behind verandah colonnade */}
          <mesh position={[0.1, 0.44, -0.14]} castShadow receiveShadow>
            <boxGeometry args={[2.12, 0.72, 1.66]} />
            <meshStandardMaterial color="#c9ba9f" roughness={0.82} />
          </mesh>
          {/* Heritage dark-green timber shopfront doors & warm glowing transom glass */}
          <mesh position={[0.05, 0.4, 0.705]}>
            <boxGeometry args={[1.65, 0.52, 0.04]} />
            <meshStandardMaterial color="#275240" roughness={0.68} />
          </mesh>
          <mesh position={[0.05, 0.48, 0.728]} material={sharedMats.warmWindow}>
            <boxGeometry args={[1.42, 0.22, 0.02]} />
          </mesh>
          {/* West-facing recessed studio entrance */}
          <mesh position={[-0.975, 0.4, -0.12]}>
            <boxGeometry args={[0.04, 0.52, 1.15]} />
            <meshStandardMaterial color="#275240" roughness={0.68} />
          </mesh>
          <mesh position={[-0.998, 0.48, -0.12]} material={sharedMats.warmWindow}>
            <boxGeometry args={[0.02, 0.22, 0.96]} />
          </mesh>

          {/* Ground-floor verandah colonnade columns + granite bases + classical capitals */}
          {verandahColumns.map(([cx, cz], idx) => (
            <group key={idx} position={[cx, 0.1, cz]}>
              <mesh position={[0, 0.08, 0]}>
                <boxGeometry args={[0.18, 0.16, 0.18]} />
                <meshStandardMaterial color="#8f979e" roughness={0.82} />
              </mesh>
              <mesh position={[0, 0.42, 0]} castShadow>
                <boxGeometry args={[0.13, 0.56, 0.13]} />
                <meshStandardMaterial color="#e3d6be" roughness={0.76} />
              </mesh>
              <mesh position={[0, 0.71, 0]}>
                <boxGeometry args={[0.19, 0.06, 0.19]} />
                <meshStandardMaterial color="#d2c2a7" roughness={0.74} />
              </mesh>
            </group>
          ))}

          {/* Warm under-verandah arcade ceiling lamps */}
          {[
            [-0.85, 0.92],
            [0.0, 0.92],
            [0.75, 0.92],
            [-1.12, 0.1],
          ].map(([lx, lz], idx) => (
            <mesh
              key={idx}
              position={[lx, 0.77, lz]}
              material={sharedMats.verandahLamp}
              raycast={NOOP_RAYCAST}
            >
              <sphereGeometry args={[0.04, 8, 8]} />
            </mesh>
          ))}

          {/* === 2. THREE UPPER RESIDENTIAL STOREYS WITH RECESSED BALCONIES === */}
          {/* Main recessed pastel-ochre stucco tenement core */}
          <mesh position={[0.08, 1.72, -0.12]} castShadow receiveShadow>
            <boxGeometry args={[2.16, 1.78, 1.68]} />
            <meshStandardMaterial color="#e1d1b3" roughness={0.8} metalness={0.02} />
          </mesh>

          {/* Horizontal cantilevered verandah balcony slabs & terracotta-cream cornice moldings */}
          {[0.82, 1.4, 1.98, 2.58].map((sy, idx) => (
            <group key={idx} position={[-0.04, sy, 0.06]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[2.56, 0.085, 2.12]} />
                <meshStandardMaterial
                  color={idx === 3 ? '#d4b58f' : '#dfd2ba'}
                  roughness={0.76}
                />
              </mesh>
              {/* Terracotta frieze trim line */}
              <mesh position={[0, -0.05, 0]}>
                <boxGeometry args={[2.48, 0.03, 2.04]} />
                <meshStandardMaterial color="#b36a4c" roughness={0.82} />
              </mesh>
            </group>
          ))}

          {/* Upper verandah corner piers supporting the cantilevered balconies */}
          {[
            [-1.24, 1.04],
            [-0.45, 1.04],
            [0.35, 1.04],
            [1.14, 1.04],
            [-1.24, 0.12],
            [-1.24, -0.88],
          ].map(([px, pz], idx) => (
            <mesh key={idx} position={[px, 1.7, pz]} castShadow>
              <boxGeometry args={[0.1, 1.72, 0.1]} />
              <meshStandardMaterial color="#e5d8c0" roughness={0.76} />
            </mesh>
          ))}

          {/* Top handrails for all 3 recessed balconies */}
          {[1.07, 1.65, 2.23].map((hy, idx) => (
            <group key={idx}>
              <mesh position={[-0.04, hy, 1.04]} raycast={NOOP_RAYCAST}>
                <boxGeometry args={[2.42, 0.028, 0.036]} />
                <meshStandardMaterial color="#244b3c" roughness={0.5} metalness={0.45} />
              </mesh>
              <mesh position={[-1.24, hy, 0.08]} raycast={NOOP_RAYCAST}>
                <boxGeometry args={[0.036, 0.028, 1.94]} />
                <meshStandardMaterial color="#244b3c" roughness={0.5} metalness={0.45} />
              </mesh>
            </group>
          ))}

          {/* Recessed French window glass bays glowing cozy amber in 18:30 mode */}
          {[1.1, 1.68, 2.26].map((fy, fIdx) => (
            <group key={fIdx}>
              {/* Front recessed windows */}
              {[-0.72, 0.0, 0.72].map((wx, wIdx) => (
                <mesh
                  key={`f-${wIdx}`}
                  position={[wx, fy, 0.725]}
                  material={sharedMats.warmWindow}
                >
                  <boxGeometry args={[0.26, 0.36, 0.022]} />
                </mesh>
              ))}
              {/* West recessed windows */}
              {[-0.36, 0.36].map((wz, wIdx) => (
                <mesh
                  key={`w-${wIdx}`}
                  position={[-1.005, fy, wz]}
                  material={sharedMats.warmWindow}
                >
                  <boxGeometry args={[0.022, 0.36, 0.25]} />
                </mesh>
              ))}
              {/* East recessed windows */}
              {[-0.36, 0.36].map((wz, wIdx) => (
                <mesh
                  key={`e-${wIdx}`}
                  position={[1.165, fy, wz]}
                  material={sharedMats.warmWindow}
                >
                  <boxGeometry args={[0.022, 0.36, 0.25]} />
                </mesh>
              ))}
            </group>
          ))}

          {/* Instanced emerald-sage louvered timber shutters */}
          <instancedMesh
            ref={shutterInstRef}
            raycast={NOOP_RAYCAST}
            args={[undefined, undefined, shutterMatrices.length]}
          >
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#2f6b4e" roughness={0.72} metalness={0.06} />
          </instancedMesh>

          {/* Instanced wrought-iron balustrade spindles */}
          <instancedMesh
            ref={balusterInstRef}
            raycast={NOOP_RAYCAST}
            args={[undefined, undefined, balusterMatrices.length]}
          >
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#244b3c" roughness={0.5} metalness={0.48} />
          </instancedMesh>

          {/* === 3. ROOFTOP PARAPET, STAIRWELL BULKHEAD, WATER TANK & PLANTERS === */}
          <group position={[-0.04, 2.62, 0.06]}>
            {/* Heritage parapet walls around roof perimeter */}
            <mesh position={[0, 0.12, 1.01]}>
              <boxGeometry args={[2.52, 0.24, 0.09]} />
              <meshStandardMaterial color="#dfd2ba" roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.12, -1.01]}>
              <boxGeometry args={[2.52, 0.24, 0.09]} />
              <meshStandardMaterial color="#dfd2ba" roughness={0.78} />
            </mesh>
            <mesh position={[-1.22, 0.12, 0]}>
              <boxGeometry args={[0.09, 0.24, 2.02]} />
              <meshStandardMaterial color="#dfd2ba" roughness={0.78} />
            </mesh>
            <mesh position={[1.22, 0.12, 0]}>
              <boxGeometry args={[0.09, 0.24, 2.02]} />
              <meshStandardMaterial color="#dfd2ba" roughness={0.78} />
            </mesh>
            {/* Central raised heritage corner pediment crest */}
            <mesh position={[0, 0.27, 1.01]}>
              <boxGeometry args={[0.72, 0.12, 0.11]} />
              <meshStandardMaterial color="#c9956b" roughness={0.78} />
            </mesh>

            {/* Rooftop stairwell penthouse bulkhead with terracotta roof */}
            <mesh position={[0.45, 0.24, -0.32]} castShadow>
              <boxGeometry args={[0.88, 0.48, 0.72]} />
              <meshStandardMaterial color="#d8c8ad" roughness={0.8} />
            </mesh>
            <mesh position={[0.45, 0.51, -0.32]} castShadow>
              <boxGeometry args={[0.96, 0.07, 0.8]} />
              <meshStandardMaterial color="#9e533e" roughness={0.78} />
            </mesh>

            {/* Vintage elevated stainless-steel water tank on corner frame */}
            <group position={[-0.68, 0.28, -0.45]}>
              <mesh position={[0, 0.18, 0]}>
                <cylinderGeometry args={[0.2, 0.2, 0.34, 14]} />
                <meshStandardMaterial color="#a8b3bd" roughness={0.38} metalness={0.68} />
              </mesh>
              <mesh position={[0, 0.37, 0]}>
                <coneGeometry args={[0.21, 0.07, 14]} />
                <meshStandardMaterial color="#94a3b8" roughness={0.38} metalness={0.7} />
              </mesh>
              {[
                [-0.12, -0.12],
                [0.12, -0.12],
                [-0.12, 0.12],
                [0.12, 0.12],
              ].map(([lx, lz], idx) => (
                <mesh key={idx} position={[lx, -0.1, lz]} raycast={NOOP_RAYCAST}>
                  <cylinderGeometry args={[0.014, 0.014, 0.22, 6]} />
                  <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.5} />
                </mesh>
              ))}
            </group>

            {/* Terracotta potted greenery & cozy rooftop lantern */}
            {[
              [-0.78, 0.65],
              [-0.45, 0.7],
              [0.72, 0.68],
            ].map(([gx, gz], idx) => (
              <group key={idx} position={[gx, 0.07, gz]} raycast={NOOP_RAYCAST}>
                <mesh>
                  <cylinderGeometry args={[0.08, 0.06, 0.1, 8]} />
                  <meshStandardMaterial color="#a65a3c" roughness={0.85} />
                </mesh>
                <mesh position={[0, 0.1, 0]}>
                  <dodecahedronGeometry args={[0.1, 0]} />
                  <meshStandardMaterial color="#467a4e" roughness={0.9} />
                </mesh>
              </group>
            ))}
            <mesh position={[0.02, 0.32, 0.15]} material={sharedMats.rooftopLantern}>
              <sphereGeometry args={[0.05, 10, 10]} />
            </mesh>
          </group>
        </group>

        {/* === 4. SMALL SCULPTED SITTING GINGER CAT ON FRONT-WEST SUNLIT TERRACE LEDGE === */}
        <group position={[-1.42, 0.04, 1.38]} rotation={[0, 0.68, 0]}>
          {/* Low sunlit granite terrace garden bench / stone step */}
          <mesh position={[0, 0.08, 0]} receiveShadow>
            <boxGeometry args={[0.56, 0.16, 0.4]} />
            <meshStandardMaterial color="#d2ccc0" roughness={0.8} />
          </mesh>

          {/* Sitting Ginger Cat Miniature (resting peacefully on the sunlit terrace) */}
          <group position={[0.02, 0.16, 0.01]} scale={1.15}>
            {/* Rounded seated ginger haunches & torso */}
            <mesh position={[0, 0.09, -0.02]} castShadow>
              <sphereGeometry args={[0.095, 12, 10]} />
              <meshStandardMaterial color="#e08434" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.16, 0.025]} rotation={[0.25, 0, 0]} castShadow>
              <capsuleGeometry args={[0.068, 0.08, 6, 10]} />
              <meshStandardMaterial color="#e58c3c" roughness={0.82} />
            </mesh>
            {/* Cream-white chest bib */}
            <mesh position={[0, 0.145, 0.08]}>
              <sphereGeometry args={[0.046, 10, 8]} />
              <meshStandardMaterial color="#f7efe0" roughness={0.86} />
            </mesh>
            {/* Neat tucked front paws */}
            {[-0.036, 0.036].map((px) => (
              <mesh key={px} position={[px, 0.028, 0.085]}>
                <sphereGeometry args={[0.026, 8, 8]} />
                <meshStandardMaterial color="#f7efe0" roughness={0.85} />
              </mesh>
            ))}

            {/* Sculpted head with pointed ginger ears, pink nose & dark curious eyes */}
            <group ref={catHeadRef} position={[0, 0.265, 0.045]}>
              <mesh castShadow>
                <sphereGeometry args={[0.072, 12, 10]} />
                <meshStandardMaterial color="#e89040" roughness={0.8} />
              </mesh>
              {/* Pointed triangular ears */}
              {[-0.044, 0.044].map((ex, idx) => (
                <mesh
                  key={idx}
                  position={[ex, 0.068, 0.0]}
                  rotation={[0.08, 0, ex < 0 ? 0.24 : -0.24]}
                >
                  <coneGeometry args={[0.028, 0.056, 4]} />
                  <meshStandardMaterial color="#d97a2b" roughness={0.82} />
                </mesh>
              ))}
              {/* Tiny muzzle & pink nose */}
              <mesh position={[0, -0.014, 0.065]}>
                <sphereGeometry args={[0.024, 8, 8]} />
                <meshStandardMaterial color="#f7efe0" roughness={0.84} />
              </mesh>
              <mesh position={[0, -0.005, 0.084]}>
                <sphereGeometry args={[0.01, 6, 6]} />
                <meshStandardMaterial color="#e8949a" roughness={0.6} />
              </mesh>
              {/* Eyes */}
              {[-0.026, 0.026].map((ex) => (
                <mesh key={ex} position={[ex, 0.012, 0.064]}>
                  <sphereGeometry args={[0.009, 6, 6]} />
                  <meshStandardMaterial color="#1e293b" roughness={0.25} />
                </mesh>
              ))}
            </group>

            {/* Gracefully curled ginger tail wrapping around the cat's side */}
            <group ref={catTailRef} position={[0.055, 0.032, -0.04]}>
              <mesh rotation={[Math.PI / 2, 0, 0.55]}>
                <torusGeometry args={[0.075, 0.019, 8, 16, Math.PI * 1.15]} />
                <meshStandardMaterial color="#d97a2b" roughness={0.82} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    );
  },
);
