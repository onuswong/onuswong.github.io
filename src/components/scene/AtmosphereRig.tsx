import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AppMode } from '../../types/portfolio';

interface AtmosphereRigProps {
  mode: AppMode;
}

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform float uSunsetMix;
  uniform vec3 uDayHorizon;
  uniform vec3 uDayZenith;
  uniform vec3 uDuskHorizon;
  uniform vec3 uDuskMid;
  uniform vec3 uDuskZenith;

  varying vec3 vDirection;

  void main() {
    float h = clamp(vDirection.y, 0.0, 1.0);

    // Crisp coastal morning gradient
    vec3 daySky = mix(uDayHorizon, uDayZenith, pow(h, 0.55));

    // Magic hour terracotta horizon -> warm violet -> deep twilight indigo zenith
    vec3 duskLower = mix(uDuskHorizon, uDuskMid, smoothstep(0.0, 0.24, h));
    vec3 duskSky = mix(duskLower, uDuskZenith, smoothstep(0.18, 0.72, h));

    // Soft sunset horizon sun glow toward back-west
    vec3 duskSunDir = normalize(vec3(-0.68, 0.16, -0.71));
    float sunGlow = pow(max(dot(normalize(vDirection), duskSunDir), 0.0), 10.0);
    duskSky += vec3(1.0, 0.56, 0.30) * sunGlow * 0.45;

    vec3 finalSky = mix(daySky, duskSky, uSunsetMix);
    gl_FragColor = vec4(finalSky, 1.0);
  }
`;

export const AtmosphereRig: React.FC<AtmosphereRigProps> = ({ mode }) => {
  const { scene } = useThree();
  const skyMatRef = useRef<THREE.ShaderMaterial>(null);
  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const mixRef = useRef(mode === 'afterwork' ? 1 : 0);
  const needsInitRef = useRef(true);

  const skyUniforms = useMemo(
    () => ({
      uSunsetMix: { value: mode === 'afterwork' ? 1 : 0 },
      uDayHorizon: { value: new THREE.Color('#cfe6f7') },
      uDayZenith: { value: new THREE.Color('#5a9fd6') },
      uDuskHorizon: { value: new THREE.Color('#d97a54') },
      uDuskMid: { value: new THREE.Color('#543d6e') },
      uDuskZenith: { value: new THREE.Color('#131937') },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const palette = useMemo(
    () => ({
      dayFog: new THREE.Color('#cfe6f7'),
      duskFog: new THREE.Color('#433658'),
      daySunPos: new THREE.Vector3(18, 26, 16),
      duskSunPos: new THREE.Vector3(-22, 8.5, -15),
      daySunColor: new THREE.Color('#fff8ed'),
      duskSunColor: new THREE.Color('#ff9d5c'),
      dayFillColor: new THREE.Color('#c8e2ff'),
      duskFillColor: new THREE.Color('#7a78bd'),
      dayHemiSky: new THREE.Color('#d8eeff'),
      duskHemiSky: new THREE.Color('#6f6ca8'),
      dayHemiGround: new THREE.Color('#5b7985'),
      duskHemiGround: new THREE.Color('#342538'),
    }),
    [],
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = mode === 'afterwork' ? 1 : 0;
    const diff = Math.abs(mixRef.current - target);
    if (diff === 0 && !needsInitRef.current) return;
    needsInitRef.current = false;

    const m =
      diff < 0.0015
        ? target
        : THREE.MathUtils.lerp(mixRef.current, target, 1 - Math.exp(-dt * 4.2));
    mixRef.current = m;

    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uSunsetMix.value = m;
    }

    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(palette.dayFog).lerp(palette.duskFog, m);
    }

    if (sunLightRef.current) {
      sunLightRef.current.position.copy(palette.daySunPos).lerp(palette.duskSunPos, m);
      sunLightRef.current.color.copy(palette.daySunColor).lerp(palette.duskSunColor, m);
      sunLightRef.current.intensity = THREE.MathUtils.lerp(2.15, 1.75, m);
    }

    if (fillLightRef.current) {
      fillLightRef.current.color.copy(palette.dayFillColor).lerp(palette.duskFillColor, m);
      fillLightRef.current.intensity = THREE.MathUtils.lerp(0.45, 0.55, m);
    }

    if (hemiLightRef.current) {
      hemiLightRef.current.color.copy(palette.dayHemiSky).lerp(palette.duskHemiSky, m);
      hemiLightRef.current.groundColor
        .copy(palette.dayHemiGround)
        .lerp(palette.duskHemiGround, m);
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(0.95, 0.68, m);
    }
  });

  return (
    <>
      <fog attach="fog" args={['#cfe6f7', 38, 108]} />

      {/* Procedural Sky Dome */}
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[130, 32, 24]} />
        <shaderMaterial
          ref={skyMatRef}
          side={THREE.BackSide}
          depthWrite={false}
          uniforms={skyUniforms}
          vertexShader={SKY_VERTEX_SHADER}
          fragmentShader={SKY_FRAGMENT_SHADER}
        />
      </mesh>

      {/* Hemisphere ambient bounce */}
      <hemisphereLight ref={hemiLightRef} args={['#d8eeff', '#5b7985', 0.95]} />

      {/* Primary directional sun casting crisp architectural shadows (1024 map tightly fitted to island) */}
      <directionalLight
        ref={sunLightRef}
        position={[18, 26, 16]}
        intensity={2.15}
        color="#fff8ed"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={4}
        shadow-camera-far={62}
        shadow-camera-left={-15.5}
        shadow-camera-right={15.5}
        shadow-camera-top={15.5}
        shadow-camera-bottom={-15.5}
        shadow-bias={-0.0005}
        shadow-normalBias={0.035}
      />

      {/* Soft opposite fill light so shaded facades keep crisp geometric definition */}
      <directionalLight
        ref={fillLightRef}
        position={[-14, 10, 14]}
        intensity={0.45}
        color="#c8e2ff"
      />
    </>
  );
};
