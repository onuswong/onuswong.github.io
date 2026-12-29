import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  Cat,
  ChevronLeft,
  ChevronRight,
  Expand,
  Mountain,
  UserRound,
  X,
} from 'lucide-react';
import { portfolioData, t } from '../../data/portfolioData';
import { Language, PhotoBoothFrameItem } from '../../types/portfolio';
import { resolvePublicAsset } from '../../utils/contact';

interface AfterWorkPortraitProps {
  imageFile: string;
  alt: string;
  language: Language;
}

/**
 * Circular / soft-rounded portrait frame loading strictly from /public/assets/afterwork/profile.jpg.
 * Gracefully degrades to a warm twilight portrait placeholder if the static image is not yet added.
 */
export const AfterWorkPortrait: React.FC<AfterWorkPortraitProps> = ({
  imageFile,
  alt,
  language,
}) => {
  const [failed, setFailed] = useState(false);
  const src = resolvePublicAsset(`assets/afterwork/${imageFile}`);

  return (
    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-amber-300/45 bg-gradient-to-br from-amber-900/50 via-slate-900 to-indigo-950 shadow-lg ring-4 ring-amber-400/10 sm:h-24 sm:w-24">
      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          aria-label={t(portfolioData.ui.sections.portraitSlotPlaceholder, language)}
          className="flex h-full w-full flex-col items-center justify-center text-amber-200/80"
        >
          <UserRound className="h-7 w-7 opacity-80" />
          <span className="mt-0.5 font-mono text-[9px] uppercase tracking-wider text-amber-200/60">
            OW
          </span>
        </div>
      )}
    </div>
  );
};

interface AfterWorkCardPhotoProps {
  imageFile: string;
  aspect: '4/3' | '16/9';
  kind: 'cat' | 'bouldering';
  alt: string;
  placeholderHint?: string;
  language: Language;
}

/**
 * Soft-framed embedded static photo card for Life & Stillness (cat.jpg, bouldering.jpg).
 */
export const AfterWorkCardPhoto: React.FC<AfterWorkCardPhotoProps> = ({
  imageFile,
  aspect,
  kind,
  alt,
  placeholderHint,
  language,
}) => {
  const [failed, setFailed] = useState(false);
  const src = resolvePublicAsset(`assets/afterwork/${imageFile}`);
  const aspectClass = aspect === '16/9' ? 'aspect-video' : 'aspect-[4/3]';
  const Icon = kind === 'cat' ? Cat : Mountain;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-amber-200/15 bg-slate-950/60 ${aspectClass}`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition duration-500 hover:scale-[1.02]"
        />
      ) : (
        <div
          className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br p-4 text-center ${
            kind === 'cat'
              ? 'from-amber-950/80 via-stone-900 to-orange-950/75 text-amber-200'
              : 'from-slate-900 via-indigo-950/80 to-stone-900 text-amber-100'
          }`}
        >
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full border border-amber-200/20 bg-white/5">
            <Icon className="h-4 w-4 text-amber-300/90" />
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-100/80">
            <Camera className="h-3 w-3 opacity-70" />
            {t(portfolioData.ui.sections.photoSlotPlaceholder, language)}
          </span>
          {placeholderHint && (
            <span className="mt-1 font-mono text-[10px] text-amber-100/45">
              {placeholderHint}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

interface TanzaniaPhotoBoothStripProps {
  photos: PhotoBoothFrameItem[];
  language: Language;
  layout?: 'vertical' | 'grid';
  onOpenLightbox: (index: number) => void;
}

/**
 * Vintage film-strip / photo-booth frame rendering 3 Tanzania stillness frames (01 / 02 / 03)
 * with click-to-zoom lightbox support and warm-dusk placeholders when static files are absent.
 */
export const TanzaniaPhotoBoothStrip: React.FC<TanzaniaPhotoBoothStripProps> = ({
  photos,
  language,
  layout = 'vertical',
  onOpenLightbox,
}) => {
  return (
    <div className="rounded-2xl border border-amber-200/20 bg-[#1a171c]/95 p-3.5 shadow-inner sm:p-4">
      {/* Subtle vintage film-strip header bar */}
      <div className="mb-3 flex items-center justify-between border-b border-amber-200/10 pb-2 font-mono text-[10px] uppercase tracking-[0.22em] text-amber-200/65">
        <span>35MM · FILM ARCHIVE</span>
        <span>01 / 02 / 03</span>
      </div>

      <div
        className={
          layout === 'grid'
            ? 'grid grid-cols-1 gap-4 md:grid-cols-3'
            : 'space-y-4'
        }
      >
        {photos.map((photo, index) => (
          <PhotoBoothFrameCard
            key={photo.id}
            photo={photo}
            language={language}
            onClick={() => onOpenLightbox(index)}
          />
        ))}
      </div>
    </div>
  );
};

interface PhotoBoothFrameCardProps {
  photo: PhotoBoothFrameItem;
  language: Language;
  onClick: () => void;
}

const PhotoBoothFrameCard: React.FC<PhotoBoothFrameCardProps> = ({
  photo,
  language,
  onClick,
}) => {
  const [failed, setFailed] = useState(false);
  const src = resolvePublicAsset(`assets/afterwork/${photo.imageFile}`);

  return (
    <button
      type="button"
      onClick={onClick}
      className="group block w-full overflow-hidden rounded-xl border border-amber-100/20 bg-[#f5efe4]/[0.06] p-2 text-left transition hover:border-amber-300/45 hover:bg-[#f5efe4]/[0.1]"
    >
      {/* Frame number & sprocket accent row */}
      <div className="mb-1.5 flex items-center justify-between px-0.5 font-mono text-[10px] tracking-widest text-amber-300/75">
        <span>{photo.frameNumber}</span>
        <span className="inline-flex items-center gap-1 text-[9px] text-amber-100/55 transition group-hover:text-amber-200">
          <Expand className="h-2.5 w-2.5" />
          <span>{t(portfolioData.ui.sections.zoomPhotoHint, language)}</span>
        </span>
      </div>

      {/* Framed 4:3 photograph */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md border border-amber-100/15 bg-stone-950">
        {!failed ? (
          <img
            src={src}
            alt={t(photo.caption, language)}
            loading="lazy"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-amber-950/75 via-[#211a1d] to-indigo-950/85 p-4 text-center">
            <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full border border-amber-200/25 bg-amber-400/10 text-amber-200">
              <Camera className="h-4 w-4" />
            </div>
            <span className="font-mono text-xs font-semibold tracking-widest text-amber-200/85">
              FRAME {photo.frameNumber}
            </span>
            <span className="mt-1 font-mono text-[10px] text-amber-100/45">
              {t(photo.placeholderHint, language)}
            </span>
          </div>
        )}
      </div>

      {/* Minimal caption below frame */}
      <div className="mt-2 px-0.5 text-xs font-medium tracking-wide text-amber-50/85">
        {t(photo.caption, language)}
      </div>
    </button>
  );
};

interface PhotoBoothLightboxProps {
  photos: PhotoBoothFrameItem[];
  activeIndex: number | null;
  language: Language;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

/**
 * Full-size click-to-zoom modal for the Tanzania Photo Booth frames (closable via Esc, backdrop, or X).
 */
export const PhotoBoothLightbox: React.FC<PhotoBoothLightboxProps> = ({
  photos,
  activeIndex,
  language,
  onChangeIndex,
  onClose,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        onChangeIndex((activeIndex - 1 + photos.length) % photos.length);
      } else if (e.key === 'ArrowRight') {
        onChangeIndex((activeIndex + 1) % photos.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, photos.length, onChangeIndex, onClose]);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <AnimatePresence>
      {activePhoto && activeIndex !== null && (
        <motion.div
          key="photo-booth-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={t(activePhoto.caption, language)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md sm:p-8"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-amber-200/25 bg-[#19161b] p-3.5 text-amber-50 shadow-2xl sm:p-5"
          >
            {/* Header bar */}
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="rounded-md border border-amber-300/30 bg-amber-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-amber-200">
                  {activePhoto.frameNumber} / 0{photos.length}
                </span>
                <span className="text-sm font-medium text-amber-50">
                  {t(activePhoto.caption, language)}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t(portfolioData.ui.hud.close, language)}
                className="rounded-xl p-1.5 text-amber-200/75 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Large vintage-bordered photo view */}
            <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl border border-amber-100/20 bg-stone-950">
              {!imgFailed ? (
                <img
                  src={resolvePublicAsset(`assets/afterwork/${activePhoto.imageFile}`)}
                  alt={t(activePhoto.caption, language)}
                  onError={() => setImgFailed(true)}
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-amber-950/75 via-[#211a1d] to-indigo-950/85 p-6 text-center">
                  <Camera className="mb-3 h-9 w-9 text-amber-300/80" />
                  <p className="font-mono text-sm font-semibold tracking-widest text-amber-200">
                    FRAME {activePhoto.frameNumber}
                  </p>
                  <p className="mt-1.5 font-mono text-xs text-amber-100/55">
                    {t(activePhoto.placeholderHint, language)}
                  </p>
                </div>
              )}
            </div>

            {/* Prev / Next frame controls */}
            <div className="mt-3.5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex - 1 + photos.length) % photos.length)}
                className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-amber-100 transition hover:bg-white/10"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>{t(portfolioData.ui.hud.prevZone, language)}</span>
              </button>

              <div className="flex items-center gap-1.5">
                {photos.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onChangeIndex(idx)}
                    aria-label={t(p.caption, language)}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === activeIndex
                        ? 'w-5 bg-amber-400'
                        : 'w-1.5 bg-white/25 hover:bg-white/50'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex + 1) % photos.length)}
                className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-amber-100 transition hover:bg-white/10"
              >
                <span>{t(portfolioData.ui.hud.nextZone, language)}</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
