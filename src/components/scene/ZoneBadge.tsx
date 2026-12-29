import React, { useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { t } from '../../data/portfolioData';
import { AppMode, Language, ZoneConfig } from '../../types/portfolio';

interface ZoneBadgeProps {
  zone: ZoneConfig;
  mode: AppMode;
  language: Language;
  isSelected: boolean;
  isHovered: boolean;
  ringRadius?: number;
  showRing?: boolean;
  onSelect: () => void;
}

/**
 * Shared floating 3D-to-2D pill badge & subtle ground selection halo ring used by all 5 landmarks.
 * Uses crisp frosted surfaces without expensive per-frame WebGL backdrop-blur readbacks.
 */
export const ZoneBadge: React.FC<ZoneBadgeProps> = React.memo(
  ({
    zone,
    mode,
    language,
    isSelected,
    isHovered,
    ringRadius = 1.85,
    showRing = true,
    onSelect,
  }) => {
    const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);

    const ringColors = useMemo(
      () => ({
        dayIdle: new THREE.Color('#64748b'),
        daySelect: new THREE.Color('#0284c7'),
        duskIdle: new THREE.Color('#f59e0b'),
        duskSelect: new THREE.Color('#fbbf24'),
      }),
      [],
    );

    useFrame((_, delta) => {
      if (!ringMatRef.current) return;
      const dt = Math.min(delta, 0.05);
      const alpha = 1 - Math.exp(-dt * 5.0);
      const isDark = mode === 'afterwork';

      const targetColor = isSelected
        ? isDark
          ? ringColors.duskSelect
          : ringColors.daySelect
        : isDark
          ? ringColors.duskIdle
          : ringColors.dayIdle;

      const targetOpacity = isSelected ? 0.85 : isHovered ? 0.52 : 0.16;

      ringMatRef.current.color.lerp(targetColor, alpha);
      ringMatRef.current.opacity = THREE.MathUtils.lerp(
        ringMatRef.current.opacity,
        targetOpacity,
        alpha,
      );
    });

    const isDark = mode === 'afterwork';
    const label =
      mode === 'work' ? t(zone.workLabel, language) : t(zone.afterWorkLabel, language);

    return (
      <>
        {showRing && (
          <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[ringRadius - 0.14, ringRadius, 48]} />
            <meshBasicMaterial ref={ringMatRef} color="#64748b" transparent opacity={0.16} />
          </mesh>
        )}

        <Html position={zone.badgeOffset} center zIndexRange={[20, 0]}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className={`group flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-tight shadow-md transition-transform duration-150 hover:scale-105 ${
              isSelected
                ? isDark
                  ? 'border-amber-300/80 bg-amber-500 text-slate-950'
                  : 'border-sky-400 bg-sky-600 text-white'
                : isDark
                  ? 'border-amber-200/30 bg-slate-950/90 text-amber-100 hover:border-amber-300/60'
                  : 'border-slate-200/95 bg-white/95 text-slate-800 hover:border-sky-300'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isSelected
                  ? isDark
                    ? 'bg-slate-950'
                    : 'bg-white'
                  : isDark
                    ? 'bg-amber-400'
                    : 'bg-sky-500'
              }`}
            />
            <span>{label}</span>
          </button>
        </Html>
      </>
    );
  },
);
