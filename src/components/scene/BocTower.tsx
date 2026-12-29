import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AppMode } from '../../types/portfolio';

interface BocTowerProps {
  position: [number, number, number];
  mode: AppMode;
}

const NOOP_RAYCAST = () => null;

/**
 * Generates high-resolution procedural CanvasTextures for Bank of China Tower's dark cool blue-grey
 * crystalline glass curtain wall with fine mullions and sparse (~15-20%) interior office flecks
 * so the razor-sharp ice-white exterior X-truss outlines dominate at night.
 */
function createBocCurtainWallTextures(): {
  albedoMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} {
  const width = 512;
  const height = 1024;

  const aCanvas = document.createElement('canvas');
  aCanvas.width = width;
  aCanvas.height = height;
  const aCtx = aCanvas.getContext('2d')!;

  const eCanvas = document.createElement('canvas');
  eCanvas.width = width;
  eCanvas.height = height;
  const eCtx = eCanvas.getContext('2d')!;

  const rand = (seed: number) => {
    const v = Math.sin(seed * 91.7 + 217.3) * 43758.5453123;
    return v - Math.floor(v);
  };

  // Dark cool blue-grey reflective glass base
  const grad = aCtx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#27435c');
  grad.addColorStop(0.5, '#1e354a');
  grad.addColorStop(1, '#233c52');
  aCtx.fillStyle = grad;
  aCtx.fillRect(0, 0, width, height);

  // Strictly dark emissive base (~80%+ glass remains dark & reflective at night)
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, width, height);

  const rows = 72;
  const cols = 16;
  const rowH = height / rows;
  const colW = width / cols;

  // Fine dark curtain-wall mullions + sparse sporadic interior office bands
  for (let r = 0; r < rows; r++) {
    const y = Math.floor(r * rowH);
    const h = Math.ceil(rowH);

    // Subtle horizontal dark mullion bar
    aCtx.fillStyle = '#13212e';
    aCtx.fillRect(0, y, width, 2);

    // Sparse office flecks (~18% lit bays, faint warm-white #F5DFB0 & cool-white #CFE6FF)
    for (let c = 0; c < cols; c++) {
      const s = r * 43 + c * 19 + 11;
      const rnd = rand(s);
      if (rnd < 0.16) {
        const isWarm = rand(s + 5) < 0.55;
        const dim = rand(s + 7) < 0.55;
        eCtx.fillStyle = isWarm
          ? dim
            ? '#8E7D5E'
            : '#F5DFB0'
          : dim
            ? '#6D859C'
            : '#CFE6FF';
        eCtx.fillRect(
          Math.floor(c * colW) + 2,
          y + 3,
          Math.max(3, Math.floor(colW) - 4),
          Math.max(2, h - 5),
        );
      }
    }
  }

  // Fine dark vertical mullions
  aCtx.fillStyle = '#142330';
  eCtx.fillStyle = '#000000';
  for (let c = 0; c < cols; c++) {
    const x = Math.floor(c * colW);
    aCtx.fillRect(x, 0, 2, height);
    eCtx.fillRect(x, 0, 2, height);
  }

  const albedoMap = new THREE.CanvasTexture(aCanvas);
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.RepeatWrapping;
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = 4;

  const emissiveMap = new THREE.CanvasTexture(eCanvas);
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 4;

  return { albedoMap, emissiveMap };
}

/**
 * Builds an exact triangular prism quadrant with vertices [V0=(0,0), V1, V2] rising from yBase,
 * terminating in a true 45-degree sloped triangular glass roof facet from inner spine peak down to outer eave.
 */
function createSlopedTriangularPrism(
  v1: [number, number],
  v2: [number, number],
  yBase: number,
  yEave: number,
  yPeak: number,
): THREE.BufferGeometry {
  const b0 = new THREE.Vector3(0, yBase, 0);
  const b1 = new THREE.Vector3(v1[0], yBase, v1[1]);
  const b2 = new THREE.Vector3(v2[0], yBase, v2[1]);

  const t0 = new THREE.Vector3(0, yPeak, 0);
  const t1 = new THREE.Vector3(v1[0], yEave, v1[1]);
  const t2 = new THREE.Vector3(v2[0], yEave, v2[1]);

  const positions: number[] = [];
  const uvs: number[] = [];

  const pushTri = (
    p0: THREE.Vector3,
    p1: THREE.Vector3,
    p2: THREE.Vector3,
    u0: [number, number],
    u1: [number, number],
    u2: [number, number],
  ) => {
    positions.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    uvs.push(u0[0], u0[1], u1[0], u1[1], u2[0], u2[1]);
  };

  const scaleV = (y: number) => (y - yBase) / 4.2;

  // Outer vertical glass face (b1 -> b2 -> t2 -> t1)
  pushTri(b1, b2, t2, [0, 0], [1, 0], [1, scaleV(yEave)]);
  pushTri(b1, t2, t1, [0, 0], [1, scaleV(yEave)], [0, scaleV(yEave)]);

  // Inner vertical cut face 1 (b0 -> b1 -> t1 -> t0)
  pushTri(b0, b1, t1, [0, 0], [0.7, 0], [0.7, scaleV(yEave)]);
  pushTri(b0, t1, t0, [0, 0], [0.7, scaleV(yEave)], [0, scaleV(yPeak)]);

  // Inner vertical cut face 2 (b2 -> b0 -> t0 -> t2)
  pushTri(b2, b0, t0, [0, 0], [0.7, 0], [0.7, scaleV(yPeak)]);
  pushTri(b2, t0, t2, [0, 0], [0.7, scaleV(yPeak)], [0, scaleV(yEave)]);

  // True 45-degree sloped triangular glass roof facet (t0 -> t1 -> t2)
  pushTri(t0, t1, t2, [0.5, 1], [0, 0.2], [1, 0.2]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Secondary Hero Skyscraper — Bank of China (BOC) Tower Architectural & Night/Dusk Lighting Component:
 * - Asymmetric 4-quadrant interlocking right-triangular prisms rising to 4 staggered heights with true 45° roofs
 *   and twin slender metallic spire antennas at the summit (shorter than Two IFC).
 * - Grand warm light-grey granite podium with deeply recessed ground colonnade & mezzanine square-grid windows.
 * - Vertex-aligned raised 3D metallic X-trusses transforming smoothly from brushed silver-aluminum (09:00)
 *   into razor-sharp ice-white geometric light outlines (#E6F7FF - #FFFFFF) in 18:30 dusk mode,
 *   contrasted with warm amber-gold podium colonnade uplighting (#FFD18C - #FFAE52).
 */
export const BocTower: React.FC<BocTowerProps> = React.memo(({ position, mode }) => {
  const trussInstRef = useRef<THREE.InstancedMesh>(null);
  const mixRef = useRef(mode === 'afterwork' ? 1 : 0);
  const needsInitRef = useRef(true);

  const { prismGeos, trussMatrices, textures, materials } = useMemo(() => {
    const tex = createBocCurtainWallTextures();
    const h = 0.65; // Half-width of square tower plan -> exact 45° slope drop = h (0.65)
    const yBase = 0.66; // Top of grand granite podium base
    const bayH = 0.78; // Exact uniform structural module height for stacked X-bracing

    // Exact mathematically linked 4-quadrant staggered bamboo heights (all roof cuts exactly 45°!)
    const yEave1 = yBase + bayH * 1.45; // East (lowest):   1.79 -> peak 2.44
    const yEave2 = yBase + bayH * 2.45; // South (tier 2):  2.57 -> peak 3.22
    const yEave3 = yBase + bayH * 3.45; // West (tier 3):   3.35 -> peak 4.00
    const yEave4 = yBase + bayH * 4.45; // North (highest): 4.13 -> peak 4.78 (+ twin spires -> 5.45)

    // Note counter-clockwise winding seen from outside for outward normals:
    // East  (+x): v1=(h, h),   v2=(h, -h)
    // North (-z): v1=(h, -h),  v2=(-h, -h)
    // West  (-x): v1=(-h, -h), v2=(-h, h)
    // South (+z): v1=(-h, h),  v2=(h, h)
    const geos = [
      createSlopedTriangularPrism([h, h], [h, -h], yBase, yEave1, yEave1 + h),
      createSlopedTriangularPrism([-h, h], [h, h], yBase, yEave2, yEave2 + h),
      createSlopedTriangularPrism([-h, -h], [-h, h], yBase, yEave3, yEave3 + h),
      createSlopedTriangularPrism([h, -h], [-h, -h], yBase, yEave4, yEave4 + h),
    ];

    // Vertex-aligned raised 3D aluminum/ice-white exoskeleton beams & 45-degree triangular roof outlines
    const struts: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();
    const upAxis = new THREE.Vector3(0, 1, 0);

    const addBeam = (a: THREE.Vector3, b: THREE.Vector3, thickness = 0.028) => {
      const dir = new THREE.Vector3().subVectors(b, a);
      const len = dir.length();
      if (len < 0.001) return;
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      const quat = new THREE.Quaternion().setFromUnitVectors(upAxis, dir.normalize());
      dummy.position.copy(mid);
      dummy.quaternion.copy(quat);
      dummy.scale.set(thickness, len + thickness * 0.45, thickness);
      dummy.updateMatrix();
      struts.push(dummy.matrix.clone());
    };

    const e = h + 0.014; // Slightly proud of glass surface for razor-sharp 3D relief
    const faceDefs: {
      pL: [number, number];
      pR: [number, number];
      yEave: number;
      yPeak: number;
    }[] = [
      { pL: [e, e], pR: [e, -e], yEave: yEave1, yPeak: yEave1 + h }, // East
      { pL: [-e, e], pR: [e, e], yEave: yEave2, yPeak: yEave2 + h }, // South (Front)
      { pL: [-e, -e], pR: [-e, e], yEave: yEave3, yPeak: yEave3 + h }, // West
      { pL: [e, -e], pR: [-e, -e], yEave: yEave4, yPeak: yEave4 + h }, // North (Back Peak)
    ];

    // Build exact X-trusses, horizontal tier dividers, AND 45-degree triangular sloped roof ridges
    faceDefs.forEach(({ pL, pR, yEave, yPeak }) => {
      // Base horizontal beam along podium top
      addBeam(new THREE.Vector3(pL[0], yBase, pL[1]), new THREE.Vector3(pR[0], yBase, pR[1]), 0.03);

      // Stacked X-bracing modules climbing cleanly up to yEave
      const bayCount = Math.max(1, Math.round((yEave - yBase) / bayH));
      const actualBayH = (yEave - yBase) / bayCount;
      for (let k = 0; k < bayCount; k++) {
        const y0 = yBase + k * actualBayH;
        const y1 = yBase + (k + 1) * actualBayH;
        const bl = new THREE.Vector3(pL[0], y0, pL[1]);
        const br = new THREE.Vector3(pR[0], y0, pR[1]);
        const tl = new THREE.Vector3(pL[0], y1, pL[1]);
        const tr = new THREE.Vector3(pR[0], y1, pR[1]);

        // Horizontal divider
        addBeam(tl, tr, 0.028);
        // Full X-frame diagrid crossing at shared vertices
        addBeam(bl, tr, 0.028);
        addBeam(br, tl, 0.028);
      }

      // 45-degree sloped triangular roof facet outline connecting exact outer eave corners to inner spine peak!
      const eaveL = new THREE.Vector3(pL[0], yEave, pL[1]);
      const eaveR = new THREE.Vector3(pR[0], yEave, pR[1]);
      const apex = new THREE.Vector3(0, yPeak, 0);
      addBeam(eaveL, apex, 0.032);
      addBeam(eaveR, apex, 0.032);
    });

    // 4 outer vertical corner spines rising cleanly to the exact height of each corner's tallest adjacent quadrant
    addBeam(new THREE.Vector3(e, yBase, e), new THREE.Vector3(e, yEave2, e), 0.036); // SE corner
    addBeam(new THREE.Vector3(-e, yBase, e), new THREE.Vector3(-e, yEave3, e), 0.036); // SW corner
    addBeam(new THREE.Vector3(-e, yBase, -e), new THREE.Vector3(-e, yEave4, -e), 0.036); // NW corner
    addBeam(new THREE.Vector3(e, yBase, -e), new THREE.Vector3(e, yEave4, -e), 0.036); // NE corner

    // Central vertical diamond spine connecting Tier 1 peak -> Tier 4 apex cleanly!
    addBeam(new THREE.Vector3(0, yEave1 + h, 0), new THREE.Vector3(0, yEave4 + h, 0), 0.034);

    // Internal diagonal step faces (vertical triangle side seams visible above adjacent lower quadrants)
    addBeam(new THREE.Vector3(e, yEave1, -e), new THREE.Vector3(0, yEave4 + h, 0), 0.024);

    const mats = {
      crystallineGlass: new THREE.MeshStandardMaterial({
        map: tex.albedoMap,
        emissiveMap: tex.emissiveMap,
        emissive: new THREE.Color('#ffffff'),
        emissiveIntensity: 0,
        metalness: 0.36,
        roughness: 0.12,
      }),
      trussOutline: new THREE.MeshStandardMaterial({
        color: '#C9D2DC',
        emissive: new THREE.Color('#E6F7FF'),
        emissiveIntensity: 0,
        metalness: 0.72,
        roughness: 0.28,
      }),
      granitePodium: new THREE.MeshStandardMaterial({
        color: '#c8c4bc',
        roughness: 0.78,
        metalness: 0.05,
      }),
      podiumRecessGlow: new THREE.MeshStandardMaterial({
        color: '#5a534a',
        emissive: new THREE.Color('#FFBE66'),
        emissiveIntensity: 0,
        roughness: 0.65,
        metalness: 0.05,
      }),
      mezzanineWindowGlow: new THREE.MeshStandardMaterial({
        color: '#2c3d4d',
        emissive: new THREE.Color('#FFD18C'),
        emissiveIntensity: 0,
        roughness: 0.22,
        metalness: 0.3,
      }),
      spireMat: new THREE.MeshStandardMaterial({
        color: '#dce4ec',
        emissive: new THREE.Color('#E6F7FF'),
        emissiveIntensity: 0,
        metalness: 0.82,
        roughness: 0.24,
      }),
    };

    return {
      prismGeos: geos,
      trussMatrices: struts,
      textures: tex,
      materials: mats,
    };
  }, []);

  useEffect(() => {
    if (trussInstRef.current) {
      trussMatrices.forEach((m, i) => trussInstRef.current!.setMatrixAt(i, m));
      trussInstRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [trussMatrices]);

  useEffect(() => {
    return () => {
      prismGeos.forEach((g) => g.dispose());
      textures.albedoMap.dispose();
      textures.emissiveMap.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [prismGeos, textures, materials]);

  const dayTrussColor = useMemo(() => new THREE.Color('#C9D2DC'), []);
  const duskTrussColor = useMemo(() => new THREE.Color('#FFFFFF'), []);
  const dayRecessColor = useMemo(() => new THREE.Color('#5a534a'), []);
  const duskRecessColor = useMemo(() => new THREE.Color('#FFD18C'), []);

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

      // 09:00 Work -> 0 emissive (brushed silver-aluminum trusses & cool blue-grey glass)
      // 18:30 Dusk -> iconic ice-white linear truss outlines + warm amber-gold podium glow + sparse office flecks
      materials.trussOutline.color.copy(dayTrussColor).lerp(duskTrussColor, m);
      materials.trussOutline.emissiveIntensity = m * 2.25;

      materials.spireMat.emissiveIntensity = m * 1.4;
      materials.crystallineGlass.emissiveIntensity = m * 1.15;

      materials.podiumRecessGlow.color.copy(dayRecessColor).lerp(duskRecessColor, m);
      materials.podiumRecessGlow.emissiveIntensity = m * 1.45;
      materials.mezzanineWindowGlow.emissiveIntensity = m * 1.55;
    }
  });

  // Grand granite colonnade pier positions around the recessed podium perimeter
  const colonnadePiers: [number, number][] = [
    [-0.78, 0.78],
    [-0.26, 0.78],
    [0.26, 0.78],
    [0.78, 0.78],
    [-0.78, -0.78],
    [-0.26, -0.78],
    [0.26, -0.78],
    [0.78, -0.78],
    [-0.78, -0.26],
    [-0.78, 0.26],
    [0.78, -0.26],
    [0.78, 0.26],
  ];

  return (
    <group name="hero-tower-boc" position={position}>
      {/* === 1. GRAND LIGHT-GREY GRANITE PODIUM BASE WITH RECESSED COLONNADE & MEZZANINE === */}
      <group>
        {/* Stepped granite arrival plaza plinth */}
        <mesh position={[0, 0.04, 0]} material={materials.granitePodium} receiveShadow>
          <boxGeometry args={[1.82, 0.08, 1.82]} />
        </mesh>

        {/* Deeply recessed ground-floor colonnade wall (bathed in warm amber-gold uplight at 18:30) */}
        <mesh position={[0, 0.26, 0]} material={materials.podiumRecessGlow} castShadow receiveShadow>
          <boxGeometry args={[1.38, 0.36, 1.38]} />
        </mesh>

        {/* Tall vertical perimeter & corner granite colonnade piers */}
        {colonnadePiers.map(([px, pz], idx) => (
          <mesh
            key={idx}
            position={[px, 0.26, pz]}
            material={materials.granitePodium}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.14, 0.38, 0.14]} />
          </mesh>
        ))}

        {/* Granite lintel & mezzanine cornice band directly above colonnade */}
        <mesh position={[0, 0.48, 0]} material={materials.granitePodium} castShadow receiveShadow>
          <boxGeometry args={[1.74, 0.08, 1.74]} />
        </mesh>

        {/* Mezzanine band of recessed square-grid windows glowing warmly at dusk */}
        <mesh position={[0, 0.56, 0]} material={materials.mezzanineWindowGlow}>
          <boxGeometry args={[1.6, 0.11, 1.6]} />
        </mesh>
        {/* Crisp vertical granite mullions subdividing the mezzanine square-grid windows */}
        {[-0.6, -0.3, 0, 0.3, 0.6].map((mx) => (
          <React.Fragment key={mx}>
            <mesh position={[mx, 0.56, 0.805]} material={materials.granitePodium} raycast={NOOP_RAYCAST}>
              <boxGeometry args={[0.04, 0.12, 0.025]} />
            </mesh>
            <mesh position={[mx, 0.56, -0.805]} material={materials.granitePodium} raycast={NOOP_RAYCAST}>
              <boxGeometry args={[0.04, 0.12, 0.025]} />
            </mesh>
            <mesh position={[0.805, 0.56, mx]} material={materials.granitePodium} raycast={NOOP_RAYCAST}>
              <boxGeometry args={[0.025, 0.12, 0.04]} />
            </mesh>
            <mesh position={[-0.805, 0.56, mx]} material={materials.granitePodium} raycast={NOOP_RAYCAST}>
              <boxGeometry args={[0.025, 0.12, 0.04]} />
            </mesh>
          </React.Fragment>
        ))}

        {/* Upper granite podium cap transitioning cleanly into the diagonal exoskeleton */}
        <mesh position={[0, 0.64, 0]} material={materials.granitePodium} castShadow receiveShadow>
          <boxGeometry args={[1.72, 0.06, 1.72]} />
        </mesh>
      </group>

      {/* === 2. FOUR STAGGERED INTERLOCKING RIGHT-TRIANGULAR PRISMS (TRUE 45° GLASS ROOFS) === */}
      {prismGeos.map((geo, idx) => (
        <mesh
          key={idx}
          geometry={geo}
          material={materials.crystallineGlass}
          castShadow
          receiveShadow
        />
      ))}

      {/* === 3. VERTEX-ALIGNED RAISED 3D X-TRUSS EXOSKELETON & ICE-WHITE DUSK OUTLINES === */}
      <instancedMesh
        ref={trussInstRef}
        raycast={NOOP_RAYCAST}
        args={[undefined, undefined, trussMatrices.length]}
        material={materials.trussOutline}
      >
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>

      {/* === 4. TWIN THIN VERTICAL METALLIC SPIRE ANTENNAS AT THE HIGHEST PEAK === */}
      {[-0.14, 0.14].map((sx) => (
        <mesh
          key={sx}
          position={[sx, 4.98, -0.14]}
          material={materials.spireMat}
          raycast={NOOP_RAYCAST}
        >
          <cylinderGeometry args={[0.008, 0.018, 0.86, 8]} />
        </mesh>
      ))}
    </group>
  );
});
