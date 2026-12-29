import React, { useState } from 'react';
import { AppMode } from '../../types/portfolio';
import { resolvePublicAsset } from '../../utils/contact';

interface InstitutionBadgeProps {
  logoFile: string;
  monogram: string;
  institutionName: string;
  mode?: AppMode;
}

/**
 * Loads official institution logo strictly from /public/assets/logos/{polyu,hkust,hkcc}.png.
 * Falls back gracefully to a minimal typographic monogram badge if the file is absent.
 */
export const InstitutionBadge: React.FC<InstitutionBadgeProps> = ({
  logoFile,
  monogram,
  institutionName,
  mode = 'work',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const src = resolvePublicAsset(`assets/logos/${logoFile}`);

  const isDark = mode === 'afterwork';

  if (imgFailed) {
    return (
      <div
        aria-label={institutionName}
        className={`flex h-11 w-14 shrink-0 items-center justify-center rounded-xl border text-[11px] font-bold tracking-wider uppercase ${
          isDark
            ? 'border-amber-200/20 bg-slate-800/80 text-amber-200'
            : 'border-slate-200 bg-slate-100 text-slate-700'
        }`}
      >
        {monogram}
      </div>
    );
  }

  return (
    <div
      className={`flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border p-1.5 ${
        isDark
          ? 'border-white/15 bg-white/95'
          : 'border-slate-200/90 bg-white'
      }`}
    >
      <img
        src={src}
        alt={institutionName}
        loading="lazy"
        onError={() => setImgFailed(true)}
        className="max-h-full max-w-full object-contain"
      />
    </div>
  );
};
