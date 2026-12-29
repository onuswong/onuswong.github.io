import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AppMode } from '../../types/portfolio';

interface HarbourWaterProps {
  mode: AppMode;
}

const WATER_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldPos;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);

    // Gentle low-amplitude harbour swell
    float wave =
      sin(worldPosition.x * 0.35 + uTime * 0.9) * 0.018 +
      cos(worldPosition.z * 0.32 - uTime * 0.8) * 0.018;
    worldPosition.y += wave;

    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const WATER_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSunsetMix;
  uniform vec3 uDayShallow;
  uniform vec3 uDayDeep;
  uniform vec3 uDuskShallow;
  uniform vec3 uDuskDeep;
  uniform vec3 uSunColorDay;
  uniform vec3 uSunColorDusk;
  uniform vec3 uFogColor;

  varying vec3 vWorldPos;

  // Mirrors terrainMath.ts islandCoastFactor for crisp shoreline foam hugging the real seawall
  float coastFactor(vec2 p) {
    float angle = atan(p.y, p.x);
    float rx = 12.6 + sin(angle * 2.0 + 0.4) * 0.55 + cos(angle * 3.0) * 0.35;
    float rz = 10.2 + cos(angle * 2.0 - 0.3) * 0.55;
    float pier = p.y > 4.5 ? exp(-pow(p.x / 3.1, 2.0)) * smoothstep(4.5, 8.5, p.y) * 0.19 : 0.0;
    float cove = (p.y > 3.5 && p.x > 1.5)
      ? exp(-pow((p.x - 5.2) / 3.4, 2.0)) * smoothstep(3.5, 8.0, p.y) * 0.12
      : 0.0;
    return length(vec2(p.x / rx, p.y / rz)) - pier + cove;
  }

  void main() {
    vec2 p = vWorldPos.xz;
    float coast = coastFactor(p);
    float shallowFactor = 1.0 - smoothstep(1.0, 2.2, coast);

    // Fine multi-octave directional wave facets (smooth, refined harbour shimmer)
    float nx =
      sin(p.x * 0.95 + p.y * 0.55 + uTime * 0.85) * 0.025 +
      cos(p.x * 2.4 - p.y * 1.9 + uTime * 1.35) * 0.015 +
      sin(p.x * 4.8 + p.y * 3.2 - uTime * 1.65) * 0.008;
    float nz =
      cos(p.y * 1.15 - p.x * 0.45 - uTime * 0.75) * 0.025 +
      sin(p.y * 2.7 + p.x * 1.7 + uTime * 1.25) * 0.015 +
      cos(p.y * 5.1 - p.x * 2.9 + uTime * 1.55) * 0.008;

    vec3 normal = normalize(vec3(nx, 1.0, nz));
    vec3 viewDir = normalize(cameraPosition - vWorldPos);

    // Fresnel sky tint for realistic glossy coastal water
    float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.4);

    vec3 shallowColor = mix(uDayShallow, uDuskShallow, uSunsetMix);
    vec3 deepColor = mix(uDayDeep, uDuskDeep, uSunsetMix);
    vec3 baseWater = mix(deepColor, shallowColor, shallowFactor);
    vec3 skyReflect = mix(vec3(0.68, 0.86, 0.97), vec3(0.76, 0.45, 0.44), uSunsetMix);
    baseWater = mix(baseWater, skyReflect, fresnel * 0.42);

    // Delicate animated shoreline foam band right along the seawall
    float waveBand = sin((coast - 1.0) * 34.0 - uTime * 2.2) * 0.5 + 0.5;
    float foamOuter = smoothstep(1.09, 1.01, coast) * smoothstep(0.98, 1.01, coast);
    float foamInner = smoothstep(1.035, 1.00, coast);
    float foam = clamp(foamInner * 0.65 + foamOuter * waveBand * 0.35, 0.0, 1.0);
    vec3 foamColor = mix(vec3(0.92, 0.97, 1.0), vec3(0.96, 0.76, 0.62), uSunsetMix);
    baseWater = mix(baseWater, foamColor, foam * 0.52);

    // Crisp sun specular sparkle path across water ripples
    vec3 sunDir = normalize(mix(vec3(0.55, 0.72, 0.42), vec3(-0.72, 0.24, -0.64), uSunsetMix));
    vec3 halfVec = normalize(sunDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), mix(96.0, 48.0, uSunsetMix));
    vec3 sunTint = mix(uSunColorDay, uSunColorDusk, uSunsetMix);

    vec3 color = baseWater + sunTint * spec * mix(0.45, 0.82, uSunsetMix);

    // Smooth radial blend into horizon fog
    float radialDist = length(p);
    float fogFactor = smoothstep(32.0, 94.0, radialDist);
    color = mix(color, uFogColor, fogFactor);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const HarbourWater: React.FC<HarbourWaterProps> = ({ mode }) => {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSunsetMix: { value: mode === 'afterwork' ? 1 : 0 },
      uDayShallow: { value: new THREE.Color('#47a3bd') },
      uDayDeep: { value: new THREE.Color('#25698f') },
      uDuskShallow: { value: new THREE.Color('#394c7a') },
      uDuskDeep: { value: new THREE.Color('#182242') },
      uSunColorDay: { value: new THREE.Color('#f0f9ff') },
      uSunColorDusk: { value: new THREE.Color('#ffb070') },
      uFogColor: { value: new THREE.Color('#cfe6f7') },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const dayFog = useMemo(() => new THREE.Color('#cfe6f7'), []);
  const duskFog = useMemo(() => new THREE.Color('#433658'), []);

  useFrame((_, delta) => {
    if (!matRef.current) return;
    const clampedDelta = Math.min(delta, 0.05);
    matRef.current.uniforms.uTime.value += clampedDelta;

    const targetMix = mode === 'afterwork' ? 1 : 0;
    const nextMix = THREE.MathUtils.lerp(
      matRef.current.uniforms.uSunsetMix.value,
      targetMix,
      1 - Math.exp(-clampedDelta * 3.5),
    );
    matRef.current.uniforms.uSunsetMix.value = nextMix;
    matRef.current.uniforms.uFogColor.value.copy(dayFog).lerp(duskFog, nextMix);
  });

  return (
    <mesh position={[0, -0.35, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[115, 80]} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={WATER_VERTEX_SHADER}
        fragmentShader={WATER_FRAGMENT_SHADER}
      />
    </mesh>
  );
};
