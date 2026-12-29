import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AppMode, Language, ZoneConfig } from '../../types/portfolio';
import { ZoneBadge } from './ZoneBadge';

interface WaterfrontPierLandmarkProps {
  zone: ZoneConfig;
  mode: AppMode;
  language: Language;
  isSelected: boolean;
  onSelect: () => void;
}

/**
 * Zone 1 (`about`, [0, 0, 9.0] + Ferry [4.5, -0.25, 11.2]):
 * High-craft procedural Waterfront Stone Pier, Edwardian Red-Brick & Granite Clock Tower
 * with four illuminated clock dials + cupola spire, covered boarding pavilion,
 * and an animated double-ended harbour ferry with gentle bobbing and smooth dusk cabin glow.
 */
const NOOP_RAYCAST = () => null;

export const WaterfrontPierLandmark: React.FC<WaterfrontPierLandmarkProps> = React.memo(
  ({ zone, mode, language, isSelected, onSelect }) => {
    const [hovered, setHovered] = useState(false);

    const ferryGroupRef = useRef<THREE.Group>(null);
    const wakeRingRef = useRef<THREE.Mesh>(null);
    const quoinInstRef = useRef<THREE.InstancedMesh>(null);
    const pierBollardRef = useRef<THREE.InstancedMesh>(null);
    const hourHandRefs = useRef<(THREE.Group | null)[]>([]);
    const minuteHandRefs = useRef<(THREE.Group | null)[]>([]);
    const mixRef = useRef(mode === 'afterwork' ? 1 : 0);
    const needsInitRef = useRef(true);

    useEffect(() => {
      if (hovered) document.body.style.cursor = 'pointer';
      return () => {
        if (hovered) document.body.style.cursor = 'auto';
      };
    }, [hovered]);

    // Shared geometries & ref-driven materials so every window/clock/lantern transitions smoothly together
    const {
      ferryHullGeo,
      ferryGreenBandGeo,
      quoinMatrices,
      pierBollardPositions,
      sharedMats,
      palette,
    } = useMemo(() => {
      const makeBoatShape = (halfLen: number, halfBeam: number) => {
        const s = new THREE.Shape();
        s.moveTo(-halfLen, 0);
        s.quadraticCurveTo(-halfLen * 0.58, halfBeam, 0, halfBeam);
        s.quadraticCurveTo(halfLen * 0.58, halfBeam, halfLen, 0);
        s.quadraticCurveTo(halfLen * 0.58, -halfBeam, 0, -halfBeam);
        s.quadraticCurveTo(-halfLen * 0.58, -halfBeam, -halfLen, 0);
        return s;
      };

      const lowerShape = makeBoatShape(1.02, 0.34);
      const hull = new THREE.ExtrudeGeometry(lowerShape, {
        depth: 0.16,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.025,
        bevelSegments: 2,
        curveSegments: 16,
      });
      hull.rotateX(-Math.PI / 2);

      const bandShape = makeBoatShape(0.98, 0.325);
      const greenBand = new THREE.ExtrudeGeometry(bandShape, {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.015,
        bevelSegments: 1,
        curveSegments: 16,
      });
      greenBand.rotateX(-Math.PI / 2);

      // Alternating granite corner quoins along all 4 edges of the brick clock tower shaft
      const quoins: THREE.Matrix4[] = [];
      const dummy = new THREE.Object3D();
      const cornerCoords: [number, number][] = [
        [-0.36, -0.36],
        [0.36, -0.36],
        [-0.36, 0.36],
        [0.36, 0.36],
      ];
      for (let tier = 0; tier < 9; tier++) {
        const y = 0.72 + tier * 0.15;
        const wideX = tier % 2 === 0;
        for (const [cx, cz] of cornerCoords) {
          dummy.position.set(cx, y, cz);
          dummy.scale.set(wideX ? 0.17 : 0.12, 0.1, wideX ? 0.12 : 0.17);
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          quoins.push(dummy.matrix.clone());
        }
      }

      const bollards: [number, number, number][] = [
        [-1.65, 0.24, 0.96],
        [-0.85, 0.24, 0.96],
        [0.0, 0.24, 0.96],
        [0.85, 0.24, 0.96],
        [1.65, 0.24, 0.96],
        [-1.65, 0.24, 0.15],
        [1.65, 0.24, 0.15],
      ];

      const mats = {
        windowGlow: new THREE.MeshStandardMaterial({
          color: '#2d4356',
          emissive: '#ffaa3b',
          emissiveIntensity: 0,
          roughness: 0.28,
          metalness: 0.25,
        }),
        clockDial: new THREE.MeshStandardMaterial({
          color: '#f6f1e4',
          emissive: '#ffcf75',
          emissiveIntensity: 0,
          roughness: 0.4,
        }),
        lanternGlow: new THREE.MeshStandardMaterial({
          color: '#e2e8f0',
          emissive: '#ffaa3b',
          emissiveIntensity: 0,
          roughness: 0.3,
        }),
        wake: new THREE.MeshBasicMaterial({
          color: '#e0f2fe',
          transparent: true,
          opacity: 0.28,
        }),
      };

      const pal = {
        dayWin: new THREE.Color('#2d4356'),
        duskWin: new THREE.Color('#ffd37a'),
        dayDial: new THREE.Color('#f6f1e4'),
        duskDial: new THREE.Color('#fff1c7'),
        dayLantern: new THREE.Color('#e2e8f0'),
        duskLantern: new THREE.Color('#ffda85'),
        dayWake: new THREE.Color('#e0f2fe'),
        duskWake: new THREE.Color('#f7b277'),
      };

      return {
        ferryHullGeo: hull,
        ferryGreenBandGeo: greenBand,
        quoinMatrices: quoins,
        pierBollardPositions: bollards,
        sharedMats: mats,
        palette: pal,
      };
    }, []);

    useEffect(() => {
      if (quoinInstRef.current) {
        quoinMatrices.forEach((mat, i) => quoinInstRef.current!.setMatrixAt(i, mat));
        quoinInstRef.current.instanceMatrix.needsUpdate = true;
      }
      if (pierBollardRef.current) {
        const dummy = new THREE.Object3D();
        pierBollardPositions.forEach(([x, y, z], i) => {
          dummy.position.set(x, y, z);
          dummy.updateMatrix();
          pierBollardRef.current!.setMatrixAt(i, dummy.matrix);
        });
        pierBollardRef.current.instanceMatrix.needsUpdate = true;
      }
    }, [quoinMatrices, pierBollardPositions]);

    useEffect(() => {
      return () => {
        ferryHullGeo.dispose();
        ferryGreenBandGeo.dispose();
        Object.values(sharedMats).forEach((m) => m.dispose());
      };
    }, [ferryHullGeo, ferryGreenBandGeo, sharedMats]);

    useFrame(({ clock }, delta) => {
      const dt = Math.min(delta, 0.05);
      const elapsed = clock.getElapsedTime();

      if (ferryGroupRef.current && zone.ferryAnchor) {
        ferryGroupRef.current.position.y =
          zone.ferryAnchor[1] + Math.sin(elapsed * 1.65) * 0.045;
        ferryGroupRef.current.rotation.z = Math.sin(elapsed * 1.25 + 0.4) * 0.03;
        ferryGroupRef.current.rotation.x = Math.cos(elapsed * 1.4) * 0.018;
      }
      if (wakeRingRef.current) {
        const pulse = 1 + Math.sin(elapsed * 1.65) * 0.06;
        wakeRingRef.current.scale.set(pulse, pulse, 1);
      }

      const target = mode === 'afterwork' ? 1 : 0;
      const diff = Math.abs(mixRef.current - target);
      if (diff > 0 || needsInitRef.current) {
        needsInitRef.current = false;
        const m =
          diff < 0.0015
            ? target
            : THREE.MathUtils.lerp(mixRef.current, target, 1 - Math.exp(-dt * 4.2));
        mixRef.current = m;

        sharedMats.windowGlow.color.copy(palette.dayWin).lerp(palette.duskWin, m);
        sharedMats.windowGlow.emissiveIntensity = m * 1.75;

        sharedMats.clockDial.color.copy(palette.dayDial).lerp(palette.duskDial, m);
        sharedMats.clockDial.emissiveIntensity = m * 1.4;

        sharedMats.lanternGlow.color.copy(palette.dayLantern).lerp(palette.duskLantern, m);
        sharedMats.lanternGlow.emissiveIntensity = m * 2.25;

        sharedMats.wake.color.copy(palette.dayWake).lerp(palette.duskWake, m);

        // Smoothly rotate all 4 Clock Tower dials between 09:00 (Work) and 18:30 (After Work)
        // 09:00 -> hour at +PI/2 (9 o'clock), minute at 0 (12 o'clock)
        // 18:30 -> hour at +PI*1.083 (6:30), minute at +PI (6 o'clock)
        const hourAngle = THREE.MathUtils.lerp(Math.PI * 0.5, Math.PI * 1.083, m);
        const minuteAngle = THREE.MathUtils.lerp(0, Math.PI, m);
        for (let i = 0; i < 4; i++) {
          const hh = hourHandRefs.current[i];
          const mh = minuteHandRefs.current[i];
          if (hh) hh.rotation.z = hourAngle;
          if (mh) mh.rotation.z = minuteAngle;
        }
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
        <group
          name="landmark-waterfront-pier"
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
            ringRadius={2.25}
            onSelect={onSelect}
          />

          {/* === 1. DRESSED STONE WATERFRONT PIER DECK === */}
          <group position={[0, 0, 0.1]}>
            <mesh position={[0, 0.08, 0]} receiveShadow>
              <boxGeometry args={[3.75, 0.16, 2.25]} />
              <meshStandardMaterial color="#8f98a2" roughness={0.84} metalness={0.05} />
            </mesh>
            <mesh position={[0, 0.18, 0]} receiveShadow>
              <boxGeometry args={[3.56, 0.06, 2.08]} />
              <meshStandardMaterial color="#d8d2c6" roughness={0.82} metalness={0.03} />
            </mesh>
            <mesh position={[0, 0.215, 0.62]} receiveShadow>
              <boxGeometry args={[3.28, 0.015, 0.56]} />
              <meshStandardMaterial color="#9c7b5c" roughness={0.86} metalness={0.02} />
            </mesh>
            <mesh position={[0, 0.06, 1.14]}>
              <boxGeometry args={[3.5, 0.07, 0.06]} />
              <meshStandardMaterial color="#363c42" roughness={0.9} />
            </mesh>

            <instancedMesh
              ref={pierBollardRef}
              raycast={NOOP_RAYCAST}
              args={[undefined, undefined, pierBollardPositions.length]}
            >
              <cylinderGeometry args={[0.042, 0.052, 0.14, 10]} />
              <meshStandardMaterial color="#374151" roughness={0.5} metalness={0.5} />
            </instancedMesh>
          </group>

          {/* === 2. COVERED HARBOUR PIER BOARDING PAVILION === */}
          <group position={[0.92, 0.21, -0.05]}>
            <mesh position={[0, 0.03, 0]} receiveShadow>
              <boxGeometry args={[1.45, 0.06, 1.05]} />
              <meshStandardMaterial color="#cbc5b8" roughness={0.84} />
            </mesh>
            {[
              [-0.6, -0.4],
              [0, -0.4],
              [0.6, -0.4],
              [-0.6, 0.4],
              [0, 0.4],
              [0.6, 0.4],
            ].map(([cx, cz], idx) => (
              <mesh key={idx} position={[cx, 0.38, cz]}>
                <cylinderGeometry args={[0.028, 0.035, 0.66, 8]} />
                <meshStandardMaterial color="#1f4e3d" roughness={0.55} metalness={0.35} />
              </mesh>
            ))}
            <mesh position={[0, 0.34, -0.08]} material={sharedMats.windowGlow}>
              <boxGeometry args={[0.92, 0.54, 0.44]} />
            </mesh>
            <mesh position={[0, 0.72, 0]} castShadow>
              <boxGeometry args={[1.56, 0.08, 1.16]} />
              <meshStandardMaterial color="#e8e2d5" roughness={0.72} />
            </mesh>
            <mesh position={[0, 0.87, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[1.08, 0.24, 4]} />
              <meshStandardMaterial color="#235e4a" roughness={0.62} metalness={0.14} />
            </mesh>
            {[-0.45, 0.45].map((lx) => (
              <mesh key={lx} position={[lx, 0.65, 0.45]} material={sharedMats.lanternGlow}>
                <sphereGeometry args={[0.045, 10, 10]} />
              </mesh>
            ))}
          </group>

          {/* === 3. EDWARDIAN RED-BRICK & GRANITE CLOCK TOWER === */}
          <group position={[-0.78, 0.21, -0.18]}>
            <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.04, 0.18, 1.04]} />
              <meshStandardMaterial color="#b4aba0" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.39, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.88, 0.44, 0.88]} />
              <meshStandardMaterial color="#cbc3b7" roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.64, 0]} castShadow>
              <boxGeometry args={[0.96, 0.08, 0.96]} />
              <meshStandardMaterial color="#dfd8cc" roughness={0.74} />
            </mesh>

            {[0.445, -0.445].map((dz, idx) => (
              <group key={idx} position={[0, 0.34, dz]}>
                <mesh>
                  <boxGeometry args={[0.3, 0.38, 0.04]} />
                  <meshStandardMaterial color="#4a382b" roughness={0.7} />
                </mesh>
                <mesh
                  position={[0, 0.16, dz > 0 ? 0.015 : -0.015]}
                  material={sharedMats.windowGlow}
                >
                  <boxGeometry args={[0.22, 0.1, 0.025]} />
                </mesh>
              </group>
            ))}

            {/* Red-brick main shaft */}
            <mesh position={[0, 1.38, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.76, 1.4, 0.76]} />
              <meshStandardMaterial color="#a4483a" roughness={0.86} metalness={0.03} />
            </mesh>

            {/* Instanced contrasting granite corner quoins */}
            <instancedMesh
              ref={quoinInstRef}
              raycast={NOOP_RAYCAST}
              args={[undefined, undefined, quoinMatrices.length]}
            >
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color="#dfd8cc" roughness={0.76} />
            </instancedMesh>

            {/* Recessed tall arched windows with granite surrounds on all 4 facades */}
            {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((rotY, idx) => (
              <group key={idx} rotation={[0, rotY, 0]}>
                <mesh position={[0, 1.42, 0.382]}>
                  <boxGeometry args={[0.24, 0.62, 0.03]} />
                  <meshStandardMaterial color="#ddd6ca" roughness={0.76} />
                </mesh>
                <mesh position={[0, 1.42, 0.398]} material={sharedMats.windowGlow}>
                  <boxGeometry args={[0.16, 0.5, 0.016]} />
                </mesh>
                <mesh position={[0, 1.09, 0.405]}>
                  <boxGeometry args={[0.28, 0.045, 0.06]} />
                  <meshStandardMaterial color="#e3ddd2" roughness={0.74} />
                </mesh>
              </group>
            ))}

            <mesh position={[0, 2.11, 0]} castShadow>
              <boxGeometry args={[0.96, 0.09, 0.96]} />
              <meshStandardMaterial color="#e1dad0" roughness={0.72} />
            </mesh>
            <mesh position={[0, 2.42, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.8, 0.54, 0.8]} />
              <meshStandardMaterial color="#d9d1c5" roughness={0.75} />
            </mesh>

            {/* 4 Illuminated Circular Clock Faces */}
            {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((rotY, idx) => (
              <group key={idx} rotation={[0, rotY, 0]} position={[0, 2.42, 0]}>
                <mesh position={[0, 0, 0.405]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.21, 0.21, 0.03, 24]} />
                  <meshStandardMaterial color="#6e5a3a" roughness={0.4} metalness={0.65} />
                </mesh>
                <mesh
                  position={[0, 0, 0.422]}
                  rotation={[Math.PI / 2, 0, 0]}
                  material={sharedMats.clockDial}
                >
                  <cylinderGeometry args={[0.175, 0.175, 0.015, 24]} />
                </mesh>
                {/* Dynamic Clock Hands animating smoothly between 09:00 and 18:30 */}
                <group
                  ref={(el) => {
                    hourHandRefs.current[idx] = el;
                  }}
                  position={[0, 0, 0.433]}
                  rotation={[0, 0, Math.PI * 0.5]}
                >
                  <mesh position={[0, 0.042, 0]}>
                    <boxGeometry args={[0.018, 0.088, 0.008]} />
                    <meshStandardMaterial color="#1f2937" roughness={0.5} />
                  </mesh>
                </group>
                <group
                  ref={(el) => {
                    minuteHandRefs.current[idx] = el;
                  }}
                  position={[0, 0, 0.436]}
                >
                  <mesh position={[0, 0.056, 0]}>
                    <boxGeometry args={[0.013, 0.115, 0.008]} />
                    <meshStandardMaterial color="#1f2937" roughness={0.5} />
                  </mesh>
                </group>
              </group>
            ))}

            <mesh position={[0, 2.72, 0]} castShadow>
              <boxGeometry args={[0.9, 0.08, 0.9]} />
              <meshStandardMaterial color="#e5dfd5" roughness={0.72} />
            </mesh>
            {[
              [-0.38, -0.38],
              [0.38, -0.38],
              [-0.38, 0.38],
              [0.38, 0.38],
            ].map(([fx, fz], idx) => (
              <mesh key={idx} position={[fx, 2.84, fz]}>
                <coneGeometry args={[0.05, 0.16, 4]} />
                <meshStandardMaterial color="#ddd6ca" roughness={0.75} />
              </mesh>
            ))}

            <mesh position={[0, 2.86, 0]} castShadow>
              <cylinderGeometry args={[0.26, 0.3, 0.22, 8]} />
              <meshStandardMaterial color="#d7cfc2" roughness={0.76} />
            </mesh>
            <mesh position={[0, 3.06, 0]} castShadow>
              <sphereGeometry args={[0.25, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#4a6e63" roughness={0.48} metalness={0.35} />
            </mesh>
            <mesh position={[0, 3.36, 0]}>
              <cylinderGeometry args={[0.01, 0.025, 0.32, 8]} />
              <meshStandardMaterial color="#587066" roughness={0.4} metalness={0.6} />
            </mesh>
          </group>
        </group>

        {/* === 4. ANIMATED DOUBLE-ENDED HARBOUR FERRY ([4.5, -0.25, 11.2]) === */}
        {zone.ferryAnchor && (
          <group
            ref={ferryGroupRef}
            name="landmark-harbour-ferry"
            position={zone.ferryAnchor}
            rotation={[0, -0.48, 0]}
            onClick={handleClick}
            onPointerOver={handleOver}
            onPointerOut={handleOut}
          >
            <mesh
              ref={wakeRingRef}
              position={[0, -0.02, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              material={sharedMats.wake}
            >
              <ringGeometry args={[0.78, 0.96, 32]} />
            </mesh>

            <mesh geometry={ferryHullGeo} position={[0, -0.04, 0]}>
              <meshStandardMaterial color="#8c2d2d" roughness={0.7} />
            </mesh>
            <mesh geometry={ferryGreenBandGeo} position={[0, 0.1, 0]} castShadow>
              <meshStandardMaterial color="#186043" roughness={0.52} metalness={0.1} />
            </mesh>
            <mesh position={[0, 0.24, 0]} castShadow>
              <boxGeometry args={[1.52, 0.05, 0.56]} />
              <meshStandardMaterial color="#f5f2ea" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.37, 0]} material={sharedMats.windowGlow}>
              <boxGeometry args={[1.15, 0.21, 0.42]} />
            </mesh>
            <mesh position={[0, 0.5, 0]} castShadow>
              <boxGeometry args={[1.48, 0.05, 0.58]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.62, 0]} castShadow>
              <boxGeometry args={[1.18, 0.19, 0.48]} />
              <meshStandardMaterial color="#f8f6f0" roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.625, 0]} material={sharedMats.windowGlow}>
              <boxGeometry args={[1.2, 0.095, 0.495]} />
            </mesh>
            <mesh position={[0, 0.73, 0]} castShadow>
              <boxGeometry args={[1.24, 0.04, 0.52]} />
              <meshStandardMaterial color="#ebe6db" roughness={0.62} />
            </mesh>
            {[-0.64, 0.64].map((wx) => (
              <mesh key={wx} position={[wx, 0.62, 0]} castShadow>
                <cylinderGeometry args={[0.13, 0.15, 0.17, 12]} />
                <meshStandardMaterial color="#f8f6f0" roughness={0.55} />
              </mesh>
            ))}
            <group position={[0, 0.87, 0]} rotation={[0, 0, -0.1]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.075, 0.09, 0.24, 12]} />
                <meshStandardMaterial color="#efe8d5" roughness={0.58} />
              </mesh>
              <mesh position={[0, 0.09, 0]}>
                <cylinderGeometry args={[0.078, 0.08, 0.065, 12]} />
                <meshStandardMaterial color="#186043" roughness={0.52} />
              </mesh>
            </group>
            <mesh position={[0.25, 0.96, 0]}>
              <cylinderGeometry args={[0.01, 0.014, 0.42, 6]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.4} />
            </mesh>
            <mesh position={[0.25, 1.18, 0]} material={sharedMats.lanternGlow}>
              <sphereGeometry args={[0.032, 8, 8]} />
            </mesh>
          </group>
        )}
      </>
    );
  },
);
