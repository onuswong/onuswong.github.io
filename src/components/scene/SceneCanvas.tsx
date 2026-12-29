import React, { Suspense, lazy, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getZoneById, portfolioData } from '../../data/portfolioData';
import { AppMode, Language, ZoneId } from '../../types/portfolio';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { AtmosphereRig } from './AtmosphereRig';
import { CameraRig } from './CameraRig';
import { CoastalTramLandmark } from './CoastalTramLandmark';
import { DuskStars } from './DuskStars';
import { FinancialSkylineLandmark } from './FinancialSkylineLandmark';
import { HarbourWater } from './HarbourWater';
import { HeritageTenementLandmark } from './HeritageTenementLandmark';
import { IslandPedestrians } from './IslandPedestrians';
import { IslandTerrain } from './IslandTerrain';
import { MountainObservatoryLandmark } from './MountainObservatoryLandmark';
import { WaterfrontPierLandmark } from './WaterfrontPierLandmark';

const SunsetPostProcessing = lazy(() => import('./SunsetPostProcessing'));

interface SceneCanvasProps {
  mode: AppMode;
  language: Language;
  selectedZone: ZoneId | null;
  resetSignal: number;
  autoRotatePaused: boolean;
  sceneReady: boolean;
  onSelectZone: (zone: ZoneId | null) => void;
  onProgress: (percent: number) => void;
  onFallbackToClassic: () => void;
}

interface ReadinessTrackerProps {
  onProgress: (percent: number) => void;
}

/**
 * Reports genuine Three.js scene mount & initial WebGL rendered frames (no artificial sleep timers).
 */
const ReadinessTracker: React.FC<ReadinessTrackerProps> = ({ onProgress }) => {
  const frameCountRef = useRef(0);
  const doneRef = useRef(false);

  useEffect(() => {
    onProgress(75);
  }, [onProgress]);

  useFrame(() => {
    if (doneRef.current) return;
    frameCountRef.current += 1;
    if (frameCountRef.current >= 2) {
      doneRef.current = true;
      onProgress(100);
    }
  });

  return null;
};

export const SceneCanvas: React.FC<SceneCanvasProps> = ({
  mode,
  language,
  selectedZone,
  resetSignal,
  autoRotatePaused,
  sceneReady,
  onSelectZone,
  onProgress,
  onFallbackToClassic,
}) => {
  const zoneAbout = useMemo(() => getZoneById('about'), []);
  const zoneTimeline = useMemo(() => getZoneById('timeline'), []);
  const zoneProjects = useMemo(() => getZoneById('projects'), []);
  const zoneSkills = useMemo(() => getZoneById('skills'), []);
  const zoneCerts = useMemo(() => getZoneById('certs'), []);

  return (
    <ErrorBoundary language={language} onFallbackToClassic={onFallbackToClassic}>
      <div className="no-print fixed inset-0 h-full w-full">
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{
            position: portfolioData.overviewCamera.position,
            fov: 36,
            near: 0.5,
            far: 260,
          }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
          }}
          onCreated={({ gl }) => {
            onProgress(45);
            const canvasEl = gl.domElement;
            const handleContextLost = (event: Event) => {
              event.preventDefault();
              onFallbackToClassic();
            };
            canvasEl.addEventListener('webglcontextlost', handleContextLost, false);
          }}
          onPointerMissed={() => {
            if (selectedZone !== null) {
              onSelectZone(null);
            }
          }}
        >
          <ReadinessTracker onProgress={onProgress} />
          <AtmosphereRig mode={mode} />
          <DuskStars mode={mode} />
          <HarbourWater mode={mode} />
          <IslandTerrain mode={mode} />
          <IslandPedestrians />

          {/* All 5 High-Craft Procedural Architectural Landmarks */}
          <WaterfrontPierLandmark
            zone={zoneAbout}
            mode={mode}
            language={language}
            isSelected={selectedZone === 'about'}
            onSelect={() => onSelectZone('about')}
          />
          <CoastalTramLandmark
            zone={zoneTimeline}
            mode={mode}
            language={language}
            isSelected={selectedZone === 'timeline'}
            onSelect={() => onSelectZone('timeline')}
          />
          <FinancialSkylineLandmark
            zone={zoneProjects}
            mode={mode}
            language={language}
            isSelected={selectedZone === 'projects'}
            onSelect={() => onSelectZone('projects')}
          />
          <HeritageTenementLandmark
            zone={zoneSkills}
            mode={mode}
            language={language}
            isSelected={selectedZone === 'skills'}
            onSelect={() => onSelectZone('skills')}
          />
          <MountainObservatoryLandmark
            zone={zoneCerts}
            mode={mode}
            language={language}
            isSelected={selectedZone === 'certs'}
            onSelect={() => onSelectZone('certs')}
          />

          <CameraRig
            selectedZone={selectedZone}
            resetSignal={resetSignal}
            autoRotatePaused={autoRotatePaused}
            sceneReady={sceneReady}
          />

          {/* Lightweight selective sunset bloom enabled ONLY in 18:30 After Work mode */}
          {mode === 'afterwork' && (
            <Suspense fallback={null}>
              <SunsetPostProcessing />
            </Suspense>
          )}
        </Canvas>
      </div>
    </ErrorBoundary>
  );
};
