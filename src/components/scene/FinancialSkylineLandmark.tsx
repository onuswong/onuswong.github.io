import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AppMode, Language, ZoneConfig } from '../../types/portfolio';
import { BocTower } from './BocTower';
import { TwoIfcTower } from './TwoIfcTower';
import { ZoneBadge } from './ZoneBadge';

interface FinancialSkylineLandmarkProps {
  zone: ZoneConfig;
  mode: AppMode;
  language: Language;
  isSelected: boolean;
  onSelect: () => void;
}

const NOOP_RAYCAST = () => null;

/**
 * Zone 3 (`projects`, [6.8, 0, 2.2]):
 * Modern Financial Skyline ensemble composing:
 * - Standalone Hero Skyscraper: TwoIfcTower (tallest, 6.18 units with curved ribbed crown)
 * - Standalone Secondary Hero: BocTower (staggered 45° triangular prisms + ice-white dusk trusses)
 * - Connecting Harbour Gallery Podium with rooftop greenery
 * - Slowly rotating Waterfront Observation Wheel with 48 instanced spokes & 16 gravity-levelled gondolas
 */
export const FinancialSkylineLandmark: React.FC<FinancialSkylineLandmarkProps> = React.memo(
  ({ zone, mode, language, isSelected, onSelect }) => {
    const [hovered, setHovered] = useState(false);

    const wheelRotorRef = useRef<THREE.Group>(null);
    const gondolaRefs = useRef<(THREE.Group | null)[]>([]);
    const spokeInstRef = useRef<THREE.InstancedMesh>(null);
    const mixRef = useRef(mode === 'afterwork' ? 1 : 0);
    const needsInitRef = useRef(true);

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

    const gondolaCount = 16;
    const wheelRadius = 1.28;

    const { spokeMatrices, gondolaAngles, sharedMats, palette } = useMemo(() => {
      const dummy = new THREE.Object3D();
      const spokes: THREE.Matrix4[] = [];
      const spokeCount = 24;
      for (let i = 0; i < spokeCount; i++) {
        const angle = (i / spokeCount) * Math.PI * 2;
        for (const zOff of [-0.075, 0.075]) {
          dummy.position.set(
            Math.cos(angle) * (wheelRadius * 0.5),
            Math.sin(angle) * (wheelRadius * 0.5),
            zOff,
          );
          dummy.rotation.set(0, 0, angle - Math.PI / 2);
          dummy.scale.set(0.011, wheelRadius, 0.011);
          dummy.updateMatrix();
          spokes.push(dummy.matrix.clone());
        }
      }

      const gAngles = Array.from({ length: gondolaCount }, (_, i) => (i / gondolaCount) * Math.PI * 2);

      const mats = {
        galleryGlass: new THREE.MeshStandardMaterial({
          color: '#5c8aa8',
          emissive: '#ffcf7d',
          emissiveIntensity: 0,
          roughness: 0.2,
          metalness: 0.55,
        }),
        wheelRimGlow: new THREE.MeshStandardMaterial({
          color: '#e2e8f0',
          emissive: '#ffd280',
          emissiveIntensity: 0,
          roughness: 0.35,
          metalness: 0.45,
        }),
        gondolaGlass: new THREE.MeshStandardMaterial({
          color: '#345168',
          emissive: '#ffca6b',
          emissiveIntensity: 0,
          roughness: 0.22,
          metalness: 0.35,
        }),
      };

      const pal = {
        dayGallery: new THREE.Color('#5c8aa8'),
        duskGallery: new THREE.Color('#30466b'),
        dayGondola: new THREE.Color('#345168'),
        duskGondola: new THREE.Color('#ffe09e'),
      };

      return {
        spokeMatrices: spokes,
        gondolaAngles: gAngles,
        sharedMats: mats,
        palette: pal,
      };
    }, []);

    useEffect(() => {
      if (spokeInstRef.current) {
        spokeMatrices.forEach((m, i) => spokeInstRef.current!.setMatrixAt(i, m));
        spokeInstRef.current.instanceMatrix.needsUpdate = true;
      }
    }, [spokeMatrices]);

    useEffect(() => {
      return () => {
        Object.values(sharedMats).forEach((m) => m.dispose());
      };
    }, [sharedMats]);

    useFrame(({ clock }, delta) => {
      const dt = Math.min(delta, 0.05);

      if (wheelRotorRef.current) {
        const wheelAngle = clock.getElapsedTime() * 0.16;
        wheelRotorRef.current.rotation.z = wheelAngle;
        for (let i = 0; i < gondolaRefs.current.length; i++) {
          const g = gondolaRefs.current[i];
          if (g) {
            g.rotation.z = -wheelAngle;
          }
        }
      }

      const target = mode === 'afterwork' ? 1 : 0;
      const diff = Math.abs(mixRef.current - target);
      if (diff > 0 || needsInitRef.current) {
        needsInitRef.current = false;
        const m =
          diff < 0.0015
            ? target
            : THREE.MathUtils.lerp(mixRef.current, target, 1 - Math.exp(-dt * 4.0));
        mixRef.current = m;

        sharedMats.galleryGlass.color.copy(palette.dayGallery).lerp(palette.duskGallery, m);
        sharedMats.galleryGlass.emissiveIntensity = m * 0.95;

        sharedMats.wheelRimGlow.emissiveIntensity = m * 1.35;

        sharedMats.gondolaGlass.color.copy(palette.dayGondola).lerp(palette.duskGondola, m);
        sharedMats.gondolaGlass.emissiveIntensity = m * 1.65;
      }
    });

    return (
      <group
        name="landmark-financial-skyline"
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
            ringRadius={2.75}
            onSelect={onSelect}
          />
        )}

        {/* Secondary Hero Skyscraper — Bank of China Tower (4.78 apex / 5.41 spires) */}
        <BocTower position={[-1.02, 0, -0.38]} mode={mode} />

        {/* Primary Tall Hero Skyscraper — Two IFC (6.18 sculpted ribbed crown) */}
        <TwoIfcTower position={[1.16, 0, -0.78]} mode={mode} />

        {/* Connecting Mid-Rise Harbour Gallery Podium & Roof Garden */}
        <group position={[0.08, 0, -1.68]}>
          <mesh position={[0, 0.54, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.45, 1.08, 0.86]} />
            <meshStandardMaterial color="#c8cfd6" roughness={0.74} metalness={0.08} />
          </mesh>
          <mesh position={[0, 0.56, 0.435]} material={sharedMats.galleryGlass}>
            <boxGeometry args={[1.18, 0.7, 0.025]} />
          </mesh>
          <mesh position={[0, 1.1, 0]}>
            <boxGeometry args={[1.34, 0.05, 0.74]} />
            <meshStandardMaterial color="#4b7f52" roughness={0.9} />
          </mesh>
        </group>

        {/* Slowly Rotating Waterfront Observation Wheel */}
        <group position={[0.45, 0, 1.56]} rotation={[0, -0.22, 0]}>
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <boxGeometry args={[2.15, 0.12, 1.15]} />
            <meshStandardMaterial color="#c7c1b5" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.35, -0.35]}>
            <boxGeometry args={[0.92, 0.34, 0.32]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
          </mesh>

          {[-0.24, 0.24].map((lz, idx) => (
            <group key={idx} position={[0, 0.12, lz]}>
              <mesh position={[-0.4, 0.78, 0]} rotation={[0, 0, -0.24]} castShadow>
                <cylinderGeometry args={[0.036, 0.052, 1.66, 8]} />
                <meshStandardMaterial color="#475569" roughness={0.42} metalness={0.68} />
              </mesh>
              <mesh position={[0.4, 0.78, 0]} rotation={[0, 0, 0.24]} castShadow>
                <cylinderGeometry args={[0.036, 0.052, 1.66, 8]} />
                <meshStandardMaterial color="#475569" roughness={0.42} metalness={0.68} />
              </mesh>
            </group>
          ))}

          <mesh
            position={[0, 1.68, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            material={sharedMats.wheelRimGlow}
          >
            <cylinderGeometry args={[0.13, 0.13, 0.56, 16]} />
          </mesh>

          <group ref={wheelRotorRef} position={[0, 1.68, 0]}>
            {[-0.075, 0.075].map((rz, idx) => (
              <group key={idx} position={[0, 0, rz]}>
                <mesh
                  material={sharedMats.wheelRimGlow}
                  castShadow={idx === 0}
                  raycast={NOOP_RAYCAST}
                >
                  <torusGeometry args={[wheelRadius, 0.03, 10, 48]} />
                </mesh>
                <mesh raycast={NOOP_RAYCAST}>
                  <torusGeometry args={[wheelRadius * 0.88, 0.018, 8, 40]} />
                  <meshStandardMaterial color="#94a3b8" roughness={0.38} metalness={0.65} />
                </mesh>
              </group>
            ))}

            <instancedMesh
              ref={spokeInstRef}
              raycast={NOOP_RAYCAST}
              args={[undefined, undefined, spokeMatrices.length]}
            >
              <cylinderGeometry args={[1, 1, 1, 6]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.72} />
            </instancedMesh>

            {gondolaAngles.map((angle, idx) => (
              <group
                key={idx}
                position={[
                  Math.cos(angle) * wheelRadius,
                  Math.sin(angle) * wheelRadius,
                  0,
                ]}
              >
                <group
                  ref={(el) => {
                    gondolaRefs.current[idx] = el;
                  }}
                >
                  <mesh position={[0, -0.055, 0]} raycast={NOOP_RAYCAST}>
                    <cylinderGeometry args={[0.008, 0.008, 0.1, 6]} />
                    <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.35} />
                  </mesh>
                  <mesh position={[0, -0.15, 0]} raycast={NOOP_RAYCAST}>
                    <boxGeometry args={[0.15, 0.13, 0.16]} />
                    <meshStandardMaterial color="#f8fafc" roughness={0.45} />
                  </mesh>
                  <mesh
                    position={[0, -0.145, 0]}
                    material={sharedMats.gondolaGlass}
                    raycast={NOOP_RAYCAST}
                  >
                    <boxGeometry args={[0.16, 0.068, 0.17]} />
                  </mesh>
                </group>
              </group>
            ))}
          </group>
        </group>
      </group>
    );
  },
);
