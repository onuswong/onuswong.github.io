import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowRight, Compass } from 'lucide-react';
import { portfolioData, t } from '../../data/portfolioData';
import { Language } from '../../types/portfolio';

interface PreloaderProps {
  visible: boolean;
  progress: number;
  webglSupported: boolean;
  isConstrainedViewport: boolean;
  language: Language;
  onSkipToClassic: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({
  visible,
  progress,
  webglSupported,
  isConstrainedViewport,
  language,
  onSkipToClassic,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  const statusLabel =
    clamped >= 100
      ? t(portfolioData.ui.preloader.ready, language)
      : clamped >= 70
        ? t(portfolioData.ui.preloader.buildingTerrain, language)
        : clamped >= 35
          ? t(portfolioData.ui.preloader.creatingCanvas, language)
          : t(portfolioData.ui.preloader.initializing, language);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeOut' } }}
          className="no-print fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-slate-50 via-sky-50/70 to-slate-100 px-6 text-slate-900"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-200/90 bg-white/90 p-7 text-center shadow-glass backdrop-blur-xl">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-md">
              {webglSupported ? (
                <Compass className="h-6 w-6 animate-pulse" />
              ) : (
                <AlertCircle className="h-6 w-6 text-amber-400" />
              )}
            </div>

            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              {t(portfolioData.profile.name, language)}
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-600">
              {t(portfolioData.profile.title, language)}
            </p>

            {webglSupported ? (
              <div className="mt-6">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>{statusLabel}</span>
                  <span className="font-mono font-semibold text-slate-800">{clamped}%</span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-sky-500 to-teal-500"
                    initial={{ width: '0%' }}
                    animate={{ width: `${clamped}%` }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                  />
                </div>
                {isConstrainedViewport && (
                  <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                    {t(portfolioData.ui.preloader.mobileCompactHint, language)}
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-left">
                <p className="text-sm font-semibold text-amber-950">
                  {t(portfolioData.ui.preloader.webglUnavailableTitle, language)}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-amber-900/80">
                  {t(portfolioData.ui.preloader.webglUnavailableBody, language)}
                </p>
              </div>
            )}

            <div className="mt-6">
              <button
                type="button"
                onClick={onSkipToClassic}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-900 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <span>
                  {webglSupported
                    ? t(portfolioData.ui.preloader.skipToClassic, language)
                    : t(portfolioData.ui.preloader.openClassicNow, language)}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
