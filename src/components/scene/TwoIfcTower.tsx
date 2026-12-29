import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AppMode } from '../../types/portfolio';

interface TwoIfcTowerProps {
  position: [number, number, number];
  mode: AppMode;
}

const NOOP_RAYCAST = () => null;

/**
 * Generates high-resolution procedural CanvasTextures (albedo, roughness, organic patchy dusk emissive)
 * for Two IFC's horizontally striated metallic-silver & dark-glass curtain wall,
 * including strictly unlit mechanical louver bands and 2 brighter upper-mid sky-lobby bands.
 */
function createTwoIfcCurtainWallTextures(): {
  albedoMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  const width = 512;
  const height = 1024;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const aCtx = albedoCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const eCtx = emissiveCanvas.getContext('2d')!;

  // Deterministic pseudo-random helper for realistic patchy office occupancy
  const rand = (seed: number) => {
    const v = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return v - Math.floor(v);
  };

  // Base dark glossy architectural glass + unlit black emissive base
  aCtx.fillStyle = '#243547';
  aCtx.fillRect(0, 0, width, height);

  // Glossy glass roughness (~0.12 -> RGB ~31)
  rCtx.fillStyle = 'rgb(32, 32, 32)';
  rCtx.fillRect(0, 0, width, height);

  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, width, height);

  const floors = 84;
  const bays = 16;
  const floorH = height / floors;
  const bayW = width / bays;

  // 3 darker horizontal louvered mechanical floor zones (strictly unlit inside)
  const isMechanicalFloor = (f: number) =>
    (f >= 21 && f <= 23) || (f >= 46 && f <= 48) || (f >= 69 && f <= 71);

  // 2 continuous brighter horizontal sky-lobby bands in the upper-mid shaft
  const isSkyLobbyFloor = (f: number) => f === 55 || f === 63;

  for (let f = 0; f < floors; f++) {
    const y = Math.floor(f * floorH);
    const h = Math.ceil(floorH);
    const spandrelH = Math.max(3, Math.round(floorH * 0.36));
    const glassY = y + spandrelH;
    const glassH = Math.max(3, h - spandrelH);

    if (isMechanicalFloor(f)) {
      // Darker horizontal louvered mechanical band (unlit at dusk)
      aCtx.fillStyle = '#1e2733';
      aCtx.fillRect(0, y, width, h);
      rCtx.fillStyle = 'rgb(115, 115, 115)';
      rCtx.fillRect(0, y, width, h);
      // Fine metallic horizontal louver blades
      aCtx.fillStyle = '#475569';
      for (let ly = y + 1; ly < y + h; ly += 3) {
        aCtx.fillRect(0, ly, width, 1);
      }
      continue;
    }

    // Metallic cool silver-grey horizontal spandrel band
    aCtx.fillStyle = '#9aa8b8';
    aCtx.fillRect(0, y, width, spandrelH);
    // Crisp top bevel glint on spandrel
    aCtx.fillStyle = '#c5d1de';
    aCtx.fillRect(0, y, width, 1);

    // Metallic spandrel roughness (~0.28 -> RGB ~72)
    rCtx.fillStyle = 'rgb(72, 72, 72)';
    rCtx.fillRect(0, y, width, spandrelH);

    // Subtle glass reflection gradient across window row
    const glassGrad = aCtx.createLinearGradient(0, glassY, 0, glassY + glassH);
    glassGrad.addColorStop(0, '#1d2d3d');
    glassGrad.addColorStop(0.55, '#2b4257');
    glassGrad.addColorStop(1, '#1a2836');
    aCtx.fillStyle = glassGrad;
    aCtx.fillRect(0, glassY, width, glassH);

    // Organic patchy office lighting in emissive map (~65% dark/dim for realistic depth)
    if (isSkyLobbyFloor(f)) {
      // Brighter continuous horizontal lit sky-lobby band
      eCtx.fillStyle = f === 55 ? '#F5E4B0' : '#E5F2FF';
      eCtx.fillRect(0, glassY + 1, width, Math.max(2, glassH - 2));
    } else {
      let b = 0;
      while (b < bays) {
        const s = f * 37 + b * 13 + 7;
        const r = rand(s);
        // Cluster occupancy (~32% lit bays, ~68% dark/dim)
        if (r < 0.3) {
          const clusterLen = Math.min(bays - b, 1 + Math.floor(rand(s + 3) * 4));
          const isWarm = rand(s + 5) < 0.56;
          const intensity = 0.45 + rand(s + 9) * 0.55;
          const hex = isWarm
            ? intensity > 0.72
              ? '#F5E4B0'
              : '#B8A276'
            : intensity > 0.72
              ? '#D9ECFF'
              : '#8BA8C4';

          eCtx.fillStyle = hex;
          eCtx.fillRect(
            Math.floor(b * bayW) + 2,
            glassY + 1,
            Math.max(4, Math.floor(clusterLen * bayW) - 4),
            Math.max(2, glassH - 2),
          );
          b += clusterLen;
        } else {
          b += 1;
        }
      }
    }
  }

  // Subtle vertical cool silver-grey mullions crossing all floors
  for (let b = 0; b < bays; b++) {
    const mx = Math.floor(b * bayW);
    aCtx.fillStyle = 'rgba(176, 190, 206, 0.78)';
    aCtx.fillRect(mx, 0, 2, height);
    rCtx.fillStyle = 'rgb(76, 76, 76)';
    rCtx.fillRect(mx, 0, 2, height);
    // Keep mullions unlit on emissive map for razor-sharp architectural contrast
    eCtx.fillStyle = '#000000';
    eCtx.fillRect(mx, 0, 3, height);
  }

  // Smooth warm champagne vertical crown uplight falloff at the very top (~top 5% of shaft UV)
  const topGlowGrad = eCtx.createLinearGradient(0, 0, 0, height * 0.065);
  topGlowGrad.addColorStop(0, 'rgba(255, 240, 200, 0.85)');
  topGlowGrad.addColorStop(0.55, 'rgba(255, 229, 168, 0.32)');
  topGlowGrad.addColorStop(1, 'rgba(255, 229, 168, 0.0)');
  eCtx.fillStyle = topGlowGrad;
  eCtx.fillRect(0, 0, width, height * 0.065);

  const setupTex = (canvas: HTMLCanvasElement, srgb: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    albedoMap: setupTex(albedoCanvas, true),
    roughnessMap: setupTex(roughCanvas, false),
    emissiveMap: setupTex(emissiveCanvas, true),
  };
}

/**
 * Generates a vertical warm champagne luminance falloff texture for the sculpted ribbed crown.
 */
function createCrownGradientTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#FFF8E4');
  grad.addColorStop(0.35, '#FFF4D6');
  grad.addColorStop(0.75, '#FFE5A8');
  grad.addColorStop(1.0, '#D4B06A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a notched-corner square cross-section (authentic Two IFC stepped recessed corner notches)
 * extruded vertically to `height`, with clean box-projected UVs so horizontal striations align seamlessly.
 */
function createNotchedTierGeometry(
  halfSize: number,
  notch: number,
  height: number,
  vStart: number,
  vEnd: number,
): THREE.BufferGeometry {
  const s = halfSize;
  const n = notch;
  const shape = new THREE.Shape();
  shape.moveTo(-s + n, -s);
  shape.lineTo(s - n, -s);
  shape.lineTo(s - n, -s + n);
  shape.lineTo(s, -s + n);
  shape.lineTo(s, s - n);
  shape.lineTo(s - n, s - n);
  shape.lineTo(s - n, s);
  shape.lineTo(-s + n, s);
  shape.lineTo(-s + n, s - n);
  shape.lineTo(-s, s - n);
  shape.lineTo(-s, -s + n);
  shape.lineTo(-s + n, -s + n);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 1,
  });
  geo.rotateX(-Math.PI / 2);

  // Remap UVs so V tracks exact vertical shaft height [vStart -> vEnd] and U wraps smoothly across each face
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const norm = geo.attributes.normal as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const nz = Math.abs(norm.getZ(i));

    if (ny > 0.7) {
      uv.setXY(i, (x + s) / (2 * s), (z + s) / (2 * s));
    } else {
      const uCoord = nx > nz ? (z + s) / (2 * s) : (x + s) / (2 * s);
      // Canvas Y=0 is top (V=1 in Three.js), so top of tower maps to V=1
      const vNorm = THREE.MathUtils.clamp(y / height, 0, 1);
      const vMapped = THREE.MathUtils.lerp(vStart, vEnd, vNorm);
      uv.setXY(i, uCoord, vMapped);
    }
  }
  uv.needsUpdate = true;
  return geo;
}

/**
 * Builds a single sculptural curved-arch crown rib curving smoothly inward from bottom to open tip.
 */
function createCurvedCrownRibGeometry(
  height: number,
  inwardCurve: number,
  thickness: number,
  depth: number,
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(depth, 0);
  shape.quadraticCurveTo(depth * 0.92 - inwardCurve * 0.4, height * 0.55, depth * 0.45 - inwardCurve, height);
  shape.lineTo(-inwardCurve, height);
  shape.quadraticCurveTo(-inwardCurve * 0.3, height * 0.55, 0, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 10,
  });
  geo.translate(0, 0, -thickness * 0.5);

  // Normalize V along vertical height [0 -> 1] so crown gradient texture flows cleanly bottom-to-top
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const v = THREE.MathUtils.clamp(pos.getY(i) / height, 0, 1);
    uv.setXY(i, 0.5, v);
  }
  uv.needsUpdate = true;
  return geo;
}

/**
 * Hero Skyscraper — Two IFC Architectural & Night/Dusk Lighting Component:
 * - 5 stepped notched-corner vertical tiers rising to y = 5.45 + sculptural curved ribbed crown to y = 6.18
 * - Procedural metallic silver-grey & dark glossy glass curtain wall with unlit mechanical bands
 * - Warm champagne-white beacon crown glow, cool-white setback fin uplights, corner edge grazing,
 *   and organic non-uniform office occupancy map smoothly animating from 0 (09:00) to full dusk glow (18:30).
 */
export const TwoIfcTower: React.FC<TwoIfcTowerProps> = React.memo(({ position, mode }) => {
  const setbackFinInstRef = useRef<THREE.InstancedMesh>(null);
  const cornerGrazingInstRef = useRef<THREE.InstancedMesh>(null);
  const mixRef = useRef(mode === 'afterwork' ? 1 : 0);
  const needsInitRef = useRef(true);

  const {
    tierSpecs,
    tierGeos,
    crownRibGeo,
    crownRibPlacements,
    setbackFinMatrices,
    cornerGrazingMatrices,
    textures,
    crownGradTex,
    materials,
  } = useMemo(() => {
    const tex = createTwoIfcCurtainWallTextures();
    const crownTex = createCrownGradientTexture();

    // 5 stacked notched-corner vertical tiers creating the obelisk-like tapered silhouette
    const specs = [
      { y: 0.42, h: 1.55, half: 0.69, notch: 0.11, v0: 0.04, v1: 0.34 }, // Tier 1 (lower)
      { y: 1.97, h: 1.25, half: 0.62, notch: 0.10, v0: 0.34, v1: 0.57 }, // Tier 2 (lower-mid)
      { y: 3.22, h: 1.05, half: 0.54, notch: 0.09, v0: 0.57, v1: 0.77 }, // Tier 3 (mid)
      { y: 4.27, h: 0.78, half: 0.46, notch: 0.08, v0: 0.77, v1: 0.91 }, // Tier 4 (upper-mid)
      { y: 5.05, h: 0.42, half: 0.40, notch: 0.065, v0: 0.91, v1: 1.0 }, // Tier 5 (pre-crown louver)
    ];

    const geos = specs.map((t) => createNotchedTierGeometry(t.half, t.notch, t.h, t.v0, t.v1));

    // Signature open sculptural curved-arch ribbed crown (5 curved tapered ribs per face x 4 faces = 20 ribs)
    const ribGeo = createCurvedCrownRibGeometry(0.72, 0.24, 0.036, 0.11);
    const ribPlacements: { x: number; z: number; rotY: number }[] = [];
    const crownHalf = 0.39;
    const ribOffsets = [-0.25, -0.125, 0, 0.125, 0.25];
    for (let side = 0; side < 4; side++) {
      const rotY = (side * Math.PI) / 2;
      for (const off of ribOffsets) {
        // Place along outer rim of each face pointing inward (-X in rib local space -> toward center)
        const p = new THREE.Vector3(crownHalf, 0, off).applyAxisAngle(
          new THREE.Vector3(0, 1, 0),
          rotY,
        );
        ribPlacements.push({ x: p.x, z: p.z, rotY });
      }
    }

    const dummy = new THREE.Object3D();

    // Short, fine vertical fin rows accentuating each horizontal setback ledge (uplighted cool-white at dusk)
    const finMats: THREE.Matrix4[] = [];
    const ledgeSpecs = [
      { y: 1.98, half: 0.67, count: 7, finH: 0.14 },
      { y: 3.23, half: 0.60, count: 6, finH: 0.14 },
      { y: 4.28, half: 0.52, count: 5, finH: 0.15 },
      { y: 5.06, half: 0.44, count: 5, finH: 0.16 },
    ];
    ledgeSpecs.forEach(({ y, half, count, finH }) => {
      for (let side = 0; side < 4; side++) {
        const rotY = (side * Math.PI) / 2;
        for (let i = 0; i < count; i++) {
          const frac = (i + 0.5) / count - 0.5;
          const v = new THREE.Vector3(frac * (half * 1.55), y + finH * 0.5, half + 0.015).applyAxisAngle(
            new THREE.Vector3(0, 1, 0),
            rotY,
          );
          dummy.position.copy(v);
          dummy.rotation.set(0, rotY, 0);
          dummy.scale.set(0.024, finH, 0.036);
          dummy.updateMatrix();
          finMats.push(dummy.matrix.clone());
        }
      }
    });

    // Thin vertical grazing light highlight ribs running up all 4 chamfered outer corners per tier
    const cornerMats: THREE.Matrix4[] = [];
    specs.forEach((tier) => {
      const cOff = tier.half - tier.notch * 0.62;
      const corners: [number, number][] = [
        [-cOff, -cOff],
        [cOff, -cOff],
        [-cOff, cOff],
        [cOff, cOff],
      ];
      for (const [cx, cz] of corners) {
        dummy.position.set(cx, tier.y + tier.h * 0.5, cz);
        dummy.rotation.set(0, Math.PI / 4, 0);
        dummy.scale.set(0.022, tier.h - 0.04, 0.022);
        dummy.updateMatrix();
        cornerMats.push(dummy.matrix.clone());
      }
    });

    const mats = {
      curtainWall: new THREE.MeshStandardMaterial({
        map: tex.albedoMap,
        roughnessMap: tex.roughnessMap,
        emissiveMap: tex.emissiveMap,
        emissive: new THREE.Color('#ffffff'),
        emissiveIntensity: 0,
        metalness: 0.68,
        roughness: 1.0, // Driven per-pixel by roughnessMap (0.12 glass, 0.28 mullions)
      }),
      crownRibMat: new THREE.MeshStandardMaterial({
        color: '#d4dde6',
        emissiveMap: crownTex,
        emissive: new THREE.Color('#FFF4D6'),
        emissiveIntensity: 0,
        metalness: 0.72,
        roughness: 0.26,
      }),
      crownInnerBeaconMat: new THREE.MeshStandardMaterial({
        color: '#6e7e90',
        emissiveMap: crownTex,
        emissive: new THREE.Color('#FFE5A8'),
        emissiveIntensity: 0,
        metalness: 0.35,
        roughness: 0.35,
      }),
      setbackFinMat: new THREE.MeshStandardMaterial({
        color: '#c9d4df',
        emissive: new THREE.Color('#E8F3FF'),
        emissiveIntensity: 0,
        metalness: 0.72,
        roughness: 0.26,
      }),
      cornerGrazingMat: new THREE.MeshStandardMaterial({
        color: '#cfd9e3',
        emissive: new THREE.Color('#E8F3FF'),
        emissiveIntensity: 0,
        metalness: 0.75,
        roughness: 0.25,
      }),
      podiumMat: new THREE.MeshStandardMaterial({
        color: '#b4bcc6',
        roughness: 0.72,
        metalness: 0.14,
      }),
      podiumGlassMat: new THREE.MeshStandardMaterial({
        color: '#2b3e52',
        emissive: new THREE.Color('#F5E4B0'),
        emissiveIntensity: 0,
        roughness: 0.15,
        metalness: 0.45,
      }),
    };

    return {
      tierSpecs: specs,
      tierGeos: geos,
      crownRibGeo: ribGeo,
      crownRibPlacements: ribPlacements,
      setbackFinMatrices: finMats,
      cornerGrazingMatrices: cornerMats,
      textures: tex,
      crownGradTex: crownTex,
      materials: mats,
    };
  }, []);

  useEffect(() => {
    if (setbackFinInstRef.current) {
      setbackFinMatrices.forEach((m, i) => setbackFinInstRef.current!.setMatrixAt(i, m));
      setbackFinInstRef.current.instanceMatrix.needsUpdate = true;
    }
    if (cornerGrazingInstRef.current) {
      cornerGrazingMatrices.forEach((m, i) => cornerGrazingInstRef.current!.setMatrixAt(i, m));
      cornerGrazingInstRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [setbackFinMatrices, cornerGrazingMatrices]);

  useEffect(() => {
    return () => {
      tierGeos.forEach((g) => g.dispose());
      crownRibGeo.dispose();
      textures.albedoMap.dispose();
      textures.roughnessMap.dispose();
      textures.emissiveMap.dispose();
      crownGradTex.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [tierGeos, crownRibGeo, textures, crownGradTex, materials]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = mode === 'afterwork' ? 1 : 0;
    const diff = Math.abs(mixRef.current - target);
    if (diff > 0 || needsInitRef.current) {
      needsInitRef.current = false;
      const m =
        diff < 0.0015
          ? target
          : THREE.MathUtils.lerp(mixRef.current, target, 1 - Math.exp(-dt * 4.0));
      mixRef.current = m;

      // 09:00 Work -> 0 emissive (clean metallic silver-glass); 18:30 Dusk -> smooth architectural glow
      materials.curtainWall.emissiveIntensity = m * 1.55;
      materials.crownRibMat.emissiveIntensity = m * 2.15;
      materials.crownInnerBeaconMat.emissiveIntensity = m * 1.75;
      materials.setbackFinMat.emissiveIntensity = m * 1.45;
      materials.cornerGrazingMat.emissiveIntensity = m * 0.95;
      materials.podiumGlassMat.emissiveIntensity = m * 1.25;
    }
  });

  return (
    <group name="hero-tower-two-ifc" position={position}>
      {/* Granite & glass architectural arrival podium base */}
      <mesh position={[0, 0.21, 0]} material={materials.podiumMat} castShadow receiveShadow>
        <boxGeometry args={[1.56, 0.42, 1.56]} />
      </mesh>
      <mesh position={[0, 0.2, 0]} material={materials.podiumGlassMat}>
        <boxGeometry args={[1.42, 0.28, 1.58]} />
      </mesh>
      <mesh position={[0, 0.2, 0]} material={materials.podiumGlassMat}>
        <boxGeometry args={[1.58, 0.28, 1.42]} />
      </mesh>

      {/* 5 Stacked Notched-Corner Architectural Tiers */}
      {tierGeos.map((geo, idx) => (
        <mesh
          key={idx}
          position={[0, tierSpecs[idx].y, 0]}
          geometry={geo}
          material={materials.curtainWall}
          castShadow
          receiveShadow
        />
      ))}

      {/* Crisp Metallic Horizontal Setback Ledges between tiers */}
      {tierSpecs.slice(1).map((tier, idx) => (
        <mesh key={idx} position={[0, tier.y, 0]} raycast={NOOP_RAYCAST}>
          <boxGeometry args={[tier.half * 2.16, 0.04, tier.half * 2.16]} />
          <meshStandardMaterial color="#cfd8e2" roughness={0.28} metalness={0.72} />
        </mesh>
      ))}

      {/* Instanced Short Vertical Fin Rows at Setback Ledges (Cool-White Uplights at Dusk) */}
      <instancedMesh
        ref={setbackFinInstRef}
        raycast={NOOP_RAYCAST}
        args={[undefined, undefined, setbackFinMatrices.length]}
        material={materials.setbackFinMat}
      >
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>

      {/* Instanced Vertical Corner Edge Grazing Highlights */}
      <instancedMesh
        ref={cornerGrazingInstRef}
        raycast={NOOP_RAYCAST}
        args={[undefined, undefined, cornerGrazingMatrices.length]}
        material={materials.cornerGrazingMat}
      >
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>

      {/* === SIGNATURE OPEN SCULPTURAL CURVED-ARCH RIBBED CROWN (Primary Dusk Beacon) === */}
      <group position={[0, 5.47, 0]}>
        {/* Recessed luminous inner louver core (visible through narrow vertical slits between curved ribs) */}
        <mesh position={[0, 0.25, 0]} material={materials.crownInnerBeaconMat} raycast={NOOP_RAYCAST}>
          <cylinderGeometry args={[0.16, 0.3, 0.5, 8]} />
        </mesh>

        {/* 20 Evenly Spaced Tapered Curved Metallic Ribs curving symmetrically inward from all 4 faces */}
        {crownRibPlacements.map((rib, idx) => (
          <mesh
            key={idx}
            position={[rib.x, 0, rib.z]}
            rotation={[0, rib.rotY, 0]}
            geometry={crownRibGeo}
            material={materials.crownRibMat}
            raycast={NOOP_RAYCAST}
          />
        ))}

        {/* Subtle open tip collar & fine paired crown spire accents */}
        <mesh position={[0, 0.71, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.crownRibMat} raycast={NOOP_RAYCAST}>
          <torusGeometry args={[0.12, 0.016, 8, 16]} />
        </mesh>
        {[-0.08, 0.08].map((sx) => (
          <mesh key={sx} position={[sx, 0.79, 0]} material={materials.crownRibMat} raycast={NOOP_RAYCAST}>
            <cylinderGeometry args={[0.008, 0.014, 0.18, 6]} />
          </mesh>
        ))}
      </group>
    </group>
  );
});
