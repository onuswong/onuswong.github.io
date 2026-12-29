import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AppMode } from '../../types/portfolio';

interface DuskStarsProps {
  mode: AppMode;
}

const STAR_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vColor = aColor;
    // Gentle organic atmospheric star twinkle
    vTwinkle = 0.68 + 0.32 * sin(uTime * (1.1 + fract(aPhase) * 1.4) + aPhase * 6.2831);

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aSize * uPixelRatio * (180.0 / -mvPosition.z);
  }
`;

const STAR_FRAGMENT_SHADER = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered);
    if (dist > 0.5) discard;

    // Soft circular pinpoint star core with delicate halo
    float alpha = smoothstep(0.5, 0.08, dist) * vTwinkle * uOpacity;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

/**
 * Procedural upper-hemisphere twilight starfield:
 * - Zero external textures; rendered as a single lightweight GLSL Points draw call.
 * - Completely hidden (visible = false, 0 GPU cost) in 09:00 Work daylight mode.
 * - Smoothly fades in with gentle atmospheric twinkle during 18:30 After Work mode.
 */
export const DuskStars: React.FC<DuskStarsProps> = React.memo(({ mode }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const opacityRef = useRef(mode === 'afterwork' ? 0.9 : 0);

  const { geometry, uniforms } = useMemo(() => {
    const skyCount = 260;
    const horizonSparkleCount = 48;
    const count = skyCount + horizonSparkleCount;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    const seeded = (n: number) => {
      const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    };

    const starTints = [
      new THREE.Color('#fff4dc'), // warm champagne
      new THREE.Color('#ffffff'), // pure crisp white
      new THREE.Color('#d8ebff'), // cool blue-white
      new THREE.Color('#ffe4b8'), // soft amber star
    ];

    // Upper & low-horizon dome stars (visible behind skyline & hilltop observatory when focused)
    for (let i = 0; i < skyCount; i++) {
      const s = i + 1;
      const theta = seeded(s * 3) * Math.PI * 2;
      const elev = 0.04 + Math.pow(seeded(s * 5), 0.9) * 1.38;
      const radius = 84 + seeded(s * 7) * 26;

      positions[i * 3] = Math.cos(elev) * Math.cos(theta) * radius;
      positions[i * 3 + 1] = Math.sin(elev) * radius;
      positions[i * 3 + 2] = Math.cos(elev) * Math.sin(theta) * radius;

      sizes[i] = 1.6 + Math.pow(seeded(s * 11), 2.2) * 2.8;
      phases[i] = seeded(s * 13);

      const tint = starTints[Math.floor(seeded(s * 17) * starTints.length)];
      colors[i * 3] = tint.r;
      colors[i * 3 + 1] = tint.g;
      colors[i * 3 + 2] = tint.b;
    }

    // Subtle twilight starlight sparkles over the distant harbour & mountain summit visible in Overview
    for (let j = 0; j < horizonSparkleCount; j++) {
      const i = skyCount + j;
      const s = i + 101;
      const theta = seeded(s * 3) * Math.PI * 2;
      const radius = 22 + seeded(s * 5) * 34;
      const height = 4.2 + seeded(s * 7) * 6.8;

      positions[i * 3] = Math.cos(theta) * radius;
      positions[i * 3 + 1] = height;
      positions[i * 3 + 2] = Math.sin(theta) * radius;

      sizes[i] = 1.15 + seeded(s * 11) * 1.45;
      phases[i] = seeded(s * 13);

      const tint = starTints[Math.floor(seeded(s * 17) * starTints.length)];
      colors[i * 3] = tint.r;
      colors[i * 3 + 1] = tint.g;
      colors[i * 3 + 2] = tint.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    const u = {
      uTime: { value: 0 },
      uOpacity: { value: mode === 'afterwork' ? 0.9 : 0 },
      uPixelRatio: {
        value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio, 1.5) : 1,
      },
    };

    return { geometry: geo, uniforms: u };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame(({ clock }, delta) => {
    if (!matRef.current || !pointsRef.current) return;
    const dt = Math.min(delta, 0.05);
    const target = mode === 'afterwork' ? 0.92 : 0;

    if (Math.abs(opacityRef.current - target) > 0.002) {
      opacityRef.current = THREE.MathUtils.lerp(
        opacityRef.current,
        target,
        1 - Math.exp(-dt * 2.8),
      );
    } else {
      opacityRef.current = target;
    }

    const isVisible = opacityRef.current > 0.01;
    pointsRef.current.visible = isVisible;
    if (!isVisible) return;

    matRef.current.uniforms.uOpacity.value = opacityRef.current;
    matRef.current.uniforms.uTime.value = clock.getElapsedTime();
  });

  return (
    <points ref={pointsRef} geometry={geometry} visible={mode === 'afterwork'} frustumCulled={false}>
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={STAR_VERTEX_SHADER}
        fragmentShader={STAR_FRAGMENT_SHADER}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
});
