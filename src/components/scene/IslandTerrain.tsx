import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AppMode } from '../../types/portfolio';
import {
  buildCoastlineShape,
  getHillsideElevation,
  islandCoastFactor,
  sampleWaterfrontEdge,
  smoothstep,
} from './terrainMath';

interface IslandTerrainProps {
  mode: AppMode;
}

const TERRAIN_SHADER_HELPERS = /* glsl */ `
  varying vec3 vTerrainWorldPos;
  varying vec3 vTerrainWorldNormal;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i + vec2(0.0, 0.0)), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm3(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * vnoise(p);
      p = p * 2.07 + vec2(17.1, 31.7);
      a *= 0.5;
    }
    return v;
  }

  float coastMetric(vec2 p) {
    float angle = atan(p.y, p.x);
    float rx = 12.6 + sin(angle * 2.0 + 0.4) * 0.55 + cos(angle * 3.0) * 0.35;
    float rz = 10.2 + cos(angle * 2.0 - 0.3) * 0.55;
    float pier = p.y > 4.5 ? exp(-pow(p.x / 3.1, 2.0)) * smoothstep(4.5, 8.5, p.y) * 0.19 : 0.0;
    float cove = (p.y > 3.5 && p.x > 1.5)
      ? exp(-pow((p.x - 5.2) / 3.4, 2.0)) * smoothstep(3.5, 8.0, p.y) * 0.12
      : 0.0;
    return length(vec2(p.x / rx, p.y / rz)) - pier + cove;
  }
`;

const TERRAIN_COLOR_FRAGMENT = /* glsl */ `
  vec2 wp = vTerrainWorldPos.xz;
  float h = vTerrainWorldPos.y;
  vec3 wn = normalize(vTerrainWorldNormal);
  float slope = 1.0 - clamp(wn.y, 0.0, 1.0);
  float coast = coastMetric(wp);

  // Subtle organic micro-grain and broad botanical variation evaluated per pixel (zero stair-stepping)
  float broadNoise = fbm3(wp * 0.32);
  float fineGrain = vnoise(wp * 4.2) - 0.5;
  float microGrain = vnoise(wp * 14.0) - 0.5;

  // 1. Urban & Waterfront Promenade architectural stone palettes (linear PBR color space)
  vec3 promenadeStone = vec3(0.64, 0.60, 0.52) + fineGrain * 0.025 + microGrain * 0.014;
  vec3 urbanPlaza = vec3(0.50, 0.54, 0.58) + fineGrain * 0.02 + microGrain * 0.012;

  // Delicate architectural flagstone grid lines on flat plazas
  vec2 tileUv = fract(wp * 0.85);
  float tileSeam = (smoothstep(0.0, 0.038, tileUv.x) * smoothstep(0.0, 0.038, tileUv.y));
  float gridDarken = mix(0.90, 1.0, tileSeam);

  // Warm sand-limestone promenade along the front harbour edge
  float promenadeMask = smoothstep(3.1, 4.7, wp.y);
  vec3 flatSurface = mix(urbanPlaza, promenadeStone, promenadeMask) * gridDarken;

  // Subtle darker harbour-edge granite curb border hugging the curved coastline
  float copingBand = smoothstep(0.885, 0.925, coast);
  vec3 graniteCoping = vec3(0.28, 0.31, 0.35) + microGrain * 0.016;
  flatSurface = mix(flatSurface, graniteCoping, copingBand * 0.85);

  // 2. Lush subtropical hillside foliage + topographic miniature contour lines + granite rock (linear space)
  vec3 lushLow = vec3(0.11, 0.28, 0.10);
  vec3 lushMid = vec3(0.06, 0.20, 0.08);
  vec3 lushRidge = vec3(0.19, 0.37, 0.13);

  vec3 grass = mix(lushLow, lushMid, smoothstep(0.35, 2.4, h));
  grass = mix(grass, lushRidge, smoothstep(2.2, 4.6, h) * 0.72 + broadNoise * 0.26);

  // Delicate architectural diorama contour bands every ~0.42 elevation units
  float contourPhase = abs(fract(h * 2.35) - 0.5);
  float contourLine = 1.0 - smoothstep(0.02, 0.09, contourPhase);
  grass *= mix(1.0, 0.86, contourLine * 0.65);
  grass += fineGrain * 0.024 + microGrain * 0.010;

  // Weathered granite outcrops on steeper slopes (only on steep rock faces)
  vec3 rockBase = vec3(0.23, 0.25, 0.24) + fineGrain * 0.03 + microGrain * 0.015;
  float rockMask = smoothstep(0.34, 0.58, slope + (broadNoise - 0.5) * 0.12);
  vec3 hillsideColor = mix(grass, rockBase, rockMask * 0.65);

  // 3. Pixel-sharp organic transition with stone park-wall trim between flat plaza and green mountain
  float organicEdge = h + (broadNoise - 0.5) * 0.055;
  float greenBlend = smoothstep(0.11, 0.24, organicEdge);
  float curbTrim = smoothstep(0.06, 0.13, organicEdge) * (1.0 - smoothstep(0.15, 0.24, organicEdge));

  vec3 surfaceColor = mix(flatSurface, hillsideColor, greenBlend);
  surfaceColor = mix(surfaceColor, vec3(0.38, 0.41, 0.44), curbTrim * 0.7);

  // 4. Crisp circular/rounded architectural pads evaluated per-pixel (zero polygonal jaggies)
  float timelineDist = length(wp - vec2(-6.2, 3.8));
  float timelinePad = 1.0 - smoothstep(2.35, 2.55, timelineDist);
  float timelineRing = smoothstep(2.22, 2.34, timelineDist) * timelinePad;
  surfaceColor = mix(surfaceColor, promenadeStone * mix(0.88, 1.0, 1.0 - timelineRing), timelinePad);

  float skillsDist = max(abs(wp.x + 5.8) / 2.25, abs(wp.y + 3.2) / 2.05);
  float skillsPad = 1.0 - smoothstep(0.95, 1.05, skillsDist);
  surfaceColor = mix(surfaceColor, urbanPlaza * gridDarken, skillsPad * smoothstep(0.7, 0.95, h));

  float certsDist = length(wp - vec2(1.2, -6.5));
  float certsPad = 1.0 - smoothstep(2.22, 2.42, certsDist);
  surfaceColor = mix(surfaceColor, promenadeStone * 0.95, certsPad * smoothstep(4.0, 4.4, h));

  // Seawall dropoff tint
  float seawallDrop = smoothstep(0.952, 0.982, coast);
  surfaceColor = mix(surfaceColor, vec3(0.21, 0.24, 0.27), seawallDrop);

  diffuseColor.rgb = surfaceColor;

  // Per-pixel PBR roughness variation: satin stone plazas vs matte botanical turf
  float terrainRoughness = mix(0.74, 0.91, greenBlend);
  terrainRoughness = mix(terrainRoughness, 0.88, rockMask * greenBlend);
`;

/**
 * Sculpted coastal cross-section miniature island (~26 x 22 units) with:
 * - Per-pixel procedural PBR terrain shader (razor-sharp organic curves, stone flagstones, hillside contours & rock)
 * - Multi-tier dressed granite seawall & coping lip
 * - Instanced waterfront promenade bollards & dusk-glowing harbour lamp posts
 */
const NOOP_RAYCAST = () => null;

export const IslandTerrain: React.FC<IslandTerrainProps> = ({ mode }) => {
  const bollardRef = useRef<THREE.InstancedMesh>(null);
  const lampPostRef = useRef<THREE.InstancedMesh>(null);
  const lampGlobeRef = useRef<THREE.InstancedMesh>(null);
  const lampGlobeMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const {
    underwaterBaseGeo,
    seawallDeckGeo,
    hillsideGeo,
    terrainMaterial,
    bollardSamples,
    lampSamples,
  } = useMemo(() => {
    // 1. Submerged basalt cross-section foundation plinth (y = -1.95 to y = -0.45)
    const outerShape = buildCoastlineShape(1.038, 128);
    const underwaterBase = new THREE.ExtrudeGeometry(outerShape, {
      depth: 1.4,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.2,
      bevelSegments: 2,
      curveSegments: 1,
    });
    underwaterBase.rotateX(-Math.PI / 2);
    underwaterBase.translate(0, -1.95, 0);

    // 2. Dressed granite seawall & harbour bulkhead (top cleanly at y = -0.05)
    const deckShape = buildCoastlineShape(1.004, 128);
    const seawallDeck = new THREE.ExtrudeGeometry(deckShape, {
      depth: 0.41,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.09,
      bevelSegments: 2,
      curveSegments: 1,
    });
    seawallDeck.rotateX(-Math.PI / 2);
    seawallDeck.translate(0, -0.50, 0);

    // 3. Coastline-clipped terrain mesh (104 x 92 — razor-sharp curves are shaded per-pixel in GLSL)
    const gridW = 28.0;
    const gridD = 24.5;
    const segX = 104;
    const segZ = 92;
    const rawGeo = new THREE.PlaneGeometry(gridW, gridD, segX, segZ);
    rawGeo.rotateX(-Math.PI / 2);

    const rawPos = rawGeo.attributes.position as THREE.BufferAttribute;
    const vertexCount = rawPos.count;
    const coastValues = new Float32Array(vertexCount);

    for (let i = 0; i < vertexCount; i++) {
      const x = rawPos.getX(i);
      const z = rawPos.getZ(i);
      const coast = islandCoastFactor(x, z);
      coastValues[i] = coast;

      if (coast > 0.985) {
        rawPos.setY(i, -0.58);
      } else {
        let y = getHillsideElevation(x, z);
        if (coast > 0.952) {
          const edgeDrop = smoothstep(0.952, 0.985, coast);
          y = THREE.MathUtils.lerp(y, -0.14, edgeDrop);
        }
        rawPos.setY(i, y);
      }
    }

    const rawIndex = rawGeo.getIndex();
    if (rawIndex) {
      const keptIndices: number[] = [];
      for (let i = 0; i < rawIndex.count; i += 3) {
        const a = rawIndex.getX(i);
        const b = rawIndex.getX(i + 1);
        const c = rawIndex.getX(i + 2);
        if (coastValues[a] <= 0.985 || coastValues[b] <= 0.985 || coastValues[c] <= 0.985) {
          keptIndices.push(a, b, c);
        }
      }
      rawGeo.setIndex(keptIndices);
    }

    rawGeo.computeVertexNormals();

    // 4. Per-pixel procedural PBR terrain material preserving full shadows, lighting & fog
    const mat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.85,
      metalness: 0.03,
    });
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          varying vec3 vTerrainWorldPos;
          varying vec3 vTerrainWorldNormal;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vTerrainWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
          vTerrainWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`,
        );

      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${TERRAIN_SHADER_HELPERS}`)
        .replace('#include <color_fragment>', TERRAIN_COLOR_FRAGMENT)
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
          roughnessFactor = terrainRoughness;`,
        );
    };
    mat.customProgramCacheKey = () => 'coastal-diorama-terrain-pbr-v2';

    const bollards = sampleWaterfrontEdge(38, 0.945);
    const lamps = sampleWaterfrontEdge(11, 0.915);

    return {
      underwaterBaseGeo: underwaterBase,
      seawallDeckGeo: seawallDeck,
      hillsideGeo: rawGeo,
      terrainMaterial: mat,
      bollardSamples: bollards,
      lampSamples: lamps,
    };
  }, []);

  // Populate InstancedMesh transforms for promenade bollards & harbour lamps
  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (bollardRef.current) {
      bollardSamples.forEach((pt, idx) => {
        dummy.position.set(pt.x, pt.y + 0.08, pt.z);
        dummy.rotation.set(0, -pt.angle, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        bollardRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      bollardRef.current.instanceMatrix.needsUpdate = true;
    }

    if (lampPostRef.current && lampGlobeRef.current) {
      lampSamples.forEach((pt, idx) => {
        dummy.position.set(pt.x, pt.y + 0.34, pt.z);
        dummy.rotation.set(0, -pt.angle, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        lampPostRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(pt.x, pt.y + 0.72, pt.z);
        dummy.updateMatrix();
        lampGlobeRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      lampPostRef.current.instanceMatrix.needsUpdate = true;
      lampGlobeRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [bollardSamples, lampSamples]);

  // Smoothly animate waterfront promenade lantern warmth in 18:30 After Work mode
  const dayLampColor = useMemo(() => new THREE.Color('#f1f5f9'), []);
  const duskLampColor = useMemo(() => new THREE.Color('#ffe4a0'), []);
  const lampEmissiveColor = useMemo(() => new THREE.Color('#ffaa44'), []);
  const lampMixRef = useRef(mode === 'afterwork' ? 1 : 0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = mode === 'afterwork' ? 1 : 0;
    lampMixRef.current = THREE.MathUtils.lerp(
      lampMixRef.current,
      target,
      1 - Math.exp(-dt * 4),
    );
    if (lampGlobeMatRef.current) {
      lampGlobeMatRef.current.color
        .copy(dayLampColor)
        .lerp(duskLampColor, lampMixRef.current);
      lampGlobeMatRef.current.emissive.copy(lampEmissiveColor);
      lampGlobeMatRef.current.emissiveIntensity = lampMixRef.current * 2.2;
    }
  });

  return (
    <group name="island-terrain">
      {/* Submerged architectural diorama cross-section plinth */}
      <mesh geometry={underwaterBaseGeo} receiveShadow>
        <meshStandardMaterial color="#37414d" roughness={0.92} metalness={0.05} />
      </mesh>

      {/* Dressed granite seawall & harbour bulkhead (receives shadows; hero landmarks cast shadows) */}
      <mesh geometry={seawallDeckGeo} receiveShadow>
        <meshStandardMaterial color="#87919b" roughness={0.82} metalness={0.08} />
      </mesh>

      {/* Seamless per-pixel procedural PBR terrain surface */}
      <mesh geometry={hillsideGeo} material={terrainMaterial} receiveShadow />

      {/* Layered architectural retaining wall with pilasters supporting mid-level skills terrace */}
      <group position={[-5.8, 0, -3.2]}>
        <mesh position={[0, 0.46, 1.98]} receiveShadow>
          <boxGeometry args={[4.4, 0.92, 0.24]} />
          <meshStandardMaterial color="#8f99a3" roughness={0.82} metalness={0.06} />
        </mesh>
        {/* Retaining wall beveled capstone */}
        <mesh position={[0, 0.96, 1.98]} receiveShadow>
          <boxGeometry args={[4.56, 0.09, 0.34]} />
          <meshStandardMaterial color="#b8c0c7" roughness={0.76} metalness={0.05} />
        </mesh>
        {/* Pilaster ribs */}
        {[-1.8, -0.6, 0.6, 1.8].map((px) => (
          <mesh key={px} position={[px, 0.46, 2.12]} receiveShadow>
            <boxGeometry args={[0.16, 0.9, 0.08]} />
            <meshStandardMaterial color="#7d8791" roughness={0.84} />
          </mesh>
        ))}
        {/* Crisp dressed stone terrace deck */}
        <mesh position={[0, 1.015, 0]} receiveShadow>
          <boxGeometry args={[4.2, 0.03, 3.8]} />
          <meshStandardMaterial color="#cdd2d7" roughness={0.8} metalness={0.04} />
        </mesh>
      </group>

      {/* Summit stone lookout terrace with chamfered parapet ring */}
      <group position={[1.2, 4.5, -6.5]}>
        <mesh position={[0, -0.05, 0]} receiveShadow>
          <cylinderGeometry args={[2.32, 2.58, 0.16, 40]} />
          <meshStandardMaterial color="#b8c0c8" roughness={0.8} metalness={0.06} />
        </mesh>
        <mesh position={[0, 0.045, 0]} receiveShadow>
          <cylinderGeometry args={[2.18, 2.24, 0.05, 40]} />
          <meshStandardMaterial color="#d4d7dc" roughness={0.78} metalness={0.04} />
        </mesh>
      </group>

      {/* Raised coastal promenade plinth supporting timeline tramway [-6.2, 0.15, 3.8] */}
      <group position={[-6.2, 0.15, 3.8]}>
        <mesh position={[0, -0.065, 0]} receiveShadow>
          <cylinderGeometry args={[2.52, 2.72, 0.14, 40]} />
          <meshStandardMaterial color="#b6b9be" roughness={0.82} metalness={0.04} />
        </mesh>
        <mesh position={[0, 0.008, 0]} receiveShadow>
          <cylinderGeometry args={[2.38, 2.44, 0.025, 40]} />
          <meshStandardMaterial color="#dad6cc" roughness={0.78} metalness={0.03} />
        </mesh>
      </group>

      {/* Instanced waterfront granite bollards along the harbour seawall */}
      <instancedMesh
        ref={bollardRef}
        raycast={NOOP_RAYCAST}
        args={[undefined, undefined, bollardSamples.length]}
        receiveShadow
      >
        <cylinderGeometry args={[0.045, 0.055, 0.16, 8]} />
        <meshStandardMaterial color="#59636e" roughness={0.62} metalness={0.35} />
      </instancedMesh>

      {/* Instanced slender harbour promenade lamp posts */}
      <instancedMesh
        ref={lampPostRef}
        raycast={NOOP_RAYCAST}
        args={[undefined, undefined, lampSamples.length]}
      >
        <cylinderGeometry args={[0.022, 0.032, 0.68, 8]} />
        <meshStandardMaterial color="#38424d" roughness={0.5} metalness={0.55} />
      </instancedMesh>

      {/* Instanced harbour lantern globes (soft opal by day, warm amber glow at 18:30) */}
      <instancedMesh
        ref={lampGlobeRef}
        raycast={NOOP_RAYCAST}
        args={[undefined, undefined, lampSamples.length]}
      >
        <sphereGeometry args={[0.065, 10, 10]} />
        <meshStandardMaterial
          ref={lampGlobeMatRef}
          color="#f1f5f9"
          roughness={0.35}
          metalness={0.05}
          emissive="#ffaa44"
          emissiveIntensity={0}
        />
      </instancedMesh>
    </group>
  );
};
