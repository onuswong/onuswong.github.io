import React, { useEffect, useMemo, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { getZoneById, portfolioData } from '../../data/portfolioData';
import { ZoneId } from '../../types/portfolio';

interface CameraRigProps {
  selectedZone: ZoneId | null;
  resetSignal: number;
  autoRotatePaused: boolean;
  sceneReady: boolean;
}

const INITIAL_HOLD_SECONDS = 1.0; // Hold hero front framing for 1s after loading completes
const SPEED_RAMP_SECONDS = 1.6; // Gentle ease-in from 0 to cruise speed
const AUTO_ROTATE_SPEED_RAD_PER_SEC = 0.063; // 1.5x previous 0.042 rad/s (~100s full 360° panoramic revolution)

/**
 * Automated panoramic CameraRig (manual drag/pan disabled for smooth lag-free viewing):
 * - Holds the initial hero framing cleanly for 1 second after loading finishes.
 * - Then gently eases into a smooth 360° panoramic rotation around the island.
 * - Selecting any zone pauses rotation and glides smoothly to that zone's exact PRD focus framing.
 * - Scroll zoom remains safely clamped within [minDistance, maxDistance] and polar angle locked above water.
 */
export const CameraRig: React.FC<CameraRigProps> = ({
  selectedZone,
  resetSignal,
  autoRotatePaused,
  sceneReady,
}) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();

  // Adapt vertical FOV smoothly on portrait/narrow mobile screens so the entire island stays cleanly framed
  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const aspect = size.width / Math.max(1, size.height);
    const responsiveFov =
      aspect < 1.0 ? THREE.MathUtils.clamp(36 / Math.pow(aspect, 0.44), 36, 52) : 36;
    if (Math.abs(camera.fov - responsiveFov) > 0.1) {
      camera.fov = responsiveFov;
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height]);

  const overviewCenter = useMemo(
    () => new THREE.Vector3(...portfolioData.overviewCamera.target),
    [],
  );
  const defaultOverviewPos = useMemo(
    () => new THREE.Vector3(...portfolioData.overviewCamera.position),
    [],
  );

  const baseOrbitRadius = useMemo(
    () =>
      Math.hypot(
        defaultOverviewPos.x - overviewCenter.x,
        defaultOverviewPos.z - overviewCenter.z,
      ),
    [defaultOverviewPos, overviewCenter],
  );
  const baseOrbitHeight = defaultOverviewPos.y;

  const orbitAngleRef = useRef(
    Math.atan2(
      defaultOverviewPos.x - overviewCenter.x,
      defaultOverviewPos.z - overviewCenter.z,
    ),
  );
  const readyElapsedRef = useRef(0);
  const currentSpeedRef = useRef(0);
  const isReturningToOverviewRef = useRef(false);
  const isFocusingZoneRef = useRef(false);

  const desiredPos = useMemo(() => defaultOverviewPos.clone(), [defaultOverviewPos]);
  const desiredTarget = useMemo(() => overviewCenter.clone(), [overviewCenter]);
  const prevResetSignalRef = useRef(resetSignal);

  useEffect(() => {
    if (selectedZone) {
      const zone = getZoneById(selectedZone);
      desiredPos.set(...zone.cameraPosition);
      desiredTarget.set(...(zone.cameraTarget ?? zone.target));
      isFocusingZoneRef.current = true;
      isReturningToOverviewRef.current = false;
      currentSpeedRef.current = 0;
    } else {
      if (resetSignal !== prevResetSignalRef.current) {
        orbitAngleRef.current = Math.atan2(
          defaultOverviewPos.x - overviewCenter.x,
          defaultOverviewPos.z - overviewCenter.z,
        );
        readyElapsedRef.current = 0;
        currentSpeedRef.current = 0;
        prevResetSignalRef.current = resetSignal;
      }
      isFocusingZoneRef.current = false;
      isReturningToOverviewRef.current = true;
    }
  }, [selectedZone, resetSignal, desiredPos, desiredTarget, defaultOverviewPos, overviewCenter]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const dt = Math.min(delta, 0.05);

    if (selectedZone) {
      if (isFocusingZoneRef.current) {
        const alpha = 1 - Math.exp(-dt * 4.8);
        camera.position.lerp(desiredPos, alpha);
        controls.target.lerp(desiredTarget, alpha);

        if (
          camera.position.distanceTo(desiredPos) < 0.03 &&
          controls.target.distanceTo(desiredTarget) < 0.03
        ) {
          camera.position.copy(desiredPos);
          controls.target.copy(desiredTarget);
          isFocusingZoneRef.current = false;
        }
      }
    } else {
      // Wait 2.0 seconds after scene load completes before gently ramping up slow auto-rotation
      if (sceneReady && !autoRotatePaused && !isReturningToOverviewRef.current) {
        readyElapsedRef.current += dt;
        const canRotate = readyElapsedRef.current >= INITIAL_HOLD_SECONDS;
        const targetSpeed = canRotate ? AUTO_ROTATE_SPEED_RAD_PER_SEC : 0;
        const rampAlpha = 1 - Math.exp(-dt * (3.0 / SPEED_RAMP_SECONDS));
        currentSpeedRef.current = THREE.MathUtils.lerp(
          currentSpeedRef.current,
          targetSpeed,
          rampAlpha,
        );
        orbitAngleRef.current += dt * currentSpeedRef.current;
      } else {
        currentSpeedRef.current = THREE.MathUtils.lerp(
          currentSpeedRef.current,
          0,
          1 - Math.exp(-dt * 6.0),
        );
      }

      const currentHorizRadius = Math.hypot(
        camera.position.x - controls.target.x,
        camera.position.z - controls.target.z,
      );
      const targetRadius = isReturningToOverviewRef.current
        ? baseOrbitRadius
        : THREE.MathUtils.clamp(currentHorizRadius, 12.5, 31.5);
      const targetY = isReturningToOverviewRef.current
        ? baseOrbitHeight
        : THREE.MathUtils.clamp(camera.position.y, 6.5, 22.0);

      desiredPos.set(
        overviewCenter.x + Math.sin(orbitAngleRef.current) * targetRadius,
        targetY,
        overviewCenter.z + Math.cos(orbitAngleRef.current) * targetRadius,
      );

      const alpha = isReturningToOverviewRef.current
        ? 1 - Math.exp(-dt * 4.2)
        : 1 - Math.exp(-dt * 12.0);

      camera.position.lerp(desiredPos, alpha);
      controls.target.lerp(overviewCenter, 1 - Math.exp(-dt * 5.0));

      if (
        isReturningToOverviewRef.current &&
        camera.position.distanceTo(desiredPos) < 0.12 &&
        controls.target.distanceTo(overviewCenter) < 0.06
      ) {
        isReturningToOverviewRef.current = false;
      }
    }

    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -10, 10);
    controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0, 5.2);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -8, 10);

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      enableRotate={false}
      rotateSpeed={1.5}
      enablePan={false}
      enableZoom
      zoomSpeed={0.75}
      minDistance={selectedZone ? 9.0 : 13}
      maxDistance={34}
      minPolarAngle={Math.PI / 6.5}
      maxPolarAngle={Math.PI / 2.25}
    />
  );
};
