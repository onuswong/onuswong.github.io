import React from 'react';
import { Bloom, EffectComposer, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';

/**
 * Lightweight selective sunset bloom — lazy-loaded and mounted ONLY in 18:30 After Work mode.
 * High luminanceThreshold (1.15) ensures ONLY emissive architectural accents (Two IFC ribbed crown,
 * BOC ice-white trusses, observatory string lights, waterfront lanterns) receive a crisp halo,
 * keeping geometry, text, and dusk sky razor-sharp with zero muddy neon washout.
 */
const SunsetPostProcessing: React.FC = () => {
  return (
    <EffectComposer multisampling={0} resolutionScale={0.75}>
      <Bloom
        mipmapBlur
        luminanceThreshold={1.15}
        luminanceSmoothing={0.28}
        intensity={0.42}
        radius={0.55}
      />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
};

export default SunsetPostProcessing;
