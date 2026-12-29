import React from 'react';
import { motion } from 'framer-motion';
import { Box, FileText, LayoutList, Sun, Sunset } from 'lucide-react';
import { portfolioData, t } from '../../data/portfolioData';
import { AppMode, Language, ViewMode } from '../../types/portfolio';

interface TopBarHUDProps {
  mode: AppMode;
  language: Language;
  viewMode: ViewMode;
  webglSupported: boolean;
  onModeChange: (mode: AppMode) => void;
  onLanguageChange: (lang: Language) => void;
  onViewModeToggle: () => void;
  onOpenAtsModal: () => void;
  onResetOverview: () => void;
}

export const TopBarHUD: React.FC<TopBarHUDProps> = ({
  mode,
  language,
  viewMode,
  webglSupported,
  onModeChange,
  onLanguageChange,
  onViewModeToggle,
  onOpenAtsModal,
  onResetOverview,
}) => {
  const isDark = mode === 'afterwork';

  const surfaceClass = isDark
    ? 'border-white/15 bg-slate-950/85 text-slate-100 shadow-glass-dark'
    : 'border-white/80 bg-white/90 text-slate-800 shadow-glass';

  return (
    <header className="no-print pointer-events-none fixed inset-x-0 top-0 z-30 p-3 sm:p-4">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5">
        {/* Left Identity Pill */}
        <button
          type="button"
          onClick={onResetOverview}
          className={`pointer-events-auto flex items-center gap-2.5 rounded-2xl border px-3.5 py-2 text-left backdrop-blur-md transition hover:scale-[1.01] ${surfaceClass}`}
        >
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isDark
                ? 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.8)]'
                : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.55)]'
            }`}
          />
          <div className="leading-tight">
            <div className="text-xs font-bold tracking-tight sm:text-sm">
              {t(portfolioData.profile.name, language)}
            </div>
            <div
              className={`hidden text-[10px] font-medium md:block ${
                isDark ? 'text-slate-300' : 'text-slate-500'
              }`}
            >
              {t(portfolioData.profile.title, language)}
            </div>
          </div>
        </button>

        {/* Center Segmented Dual-Mode Switch */}
        <div
          role="tablist"
          aria-label="Portfolio mode"
          className={`pointer-events-auto order-3 mx-auto flex w-full items-center justify-center rounded-2xl border p-1 backdrop-blur-md sm:order-2 sm:w-auto ${surfaceClass}`}
        >
          {(['work', 'afterwork'] as const).map((item) => {
            const active = mode === item;
            const Icon = item === 'work' ? Sun : Sunset;
            const label =
              item === 'work'
                ? t(portfolioData.ui.modes.work, language)
                : t(portfolioData.ui.modes.afterwork, language);

            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onModeChange(item)}
                className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition sm:flex-initial sm:px-3.5 ${
                  active
                    ? item === 'work'
                      ? 'text-slate-900'
                      : 'text-amber-50'
                    : isDark
                      ? 'text-slate-300 hover:text-white'
                      : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mode-segmented-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={`absolute inset-0 rounded-xl shadow-sm ${
                      item === 'work'
                        ? 'bg-amber-100/95 ring-1 ring-amber-300/70'
                        : 'bg-gradient-to-r from-amber-600/90 to-rose-600/85 ring-1 ring-amber-300/40'
                    }`}
                  />
                )}
                <Icon
                  className={`relative z-10 h-3.5 w-3.5 ${
                    item === 'work'
                      ? active
                        ? 'text-amber-600'
                        : 'text-amber-500/80'
                      : active
                        ? 'text-amber-200'
                        : 'text-rose-400/80'
                  }`}
                />
                <span className="relative z-10 whitespace-nowrap">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Controls: EN | 繁, Classic View, ATS PDF */}
        <div className="pointer-events-auto order-2 flex items-center gap-1.5 sm:order-3 sm:gap-2">
          <div
            role="group"
            aria-label="Language toggle"
            className={`flex items-center rounded-xl border p-0.5 text-xs font-semibold backdrop-blur-md ${surfaceClass}`}
          >
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`rounded-lg px-2 py-1.5 transition ${
                language === 'en'
                  ? isDark
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-900 text-white'
                  : isDark
                    ? 'text-slate-300 hover:text-white'
                    : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('zh-HK')}
              className={`rounded-lg px-2 py-1.5 transition ${
                language === 'zh-HK'
                  ? isDark
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-900 text-white'
                  : isDark
                    ? 'text-slate-300 hover:text-white'
                    : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              繁
            </button>
          </div>

          {webglSupported && (
            <button
              type="button"
              onClick={onViewModeToggle}
              aria-label={
                viewMode === '3d'
                  ? t(portfolioData.ui.hud.classicView, language)
                  : t(portfolioData.ui.hud.interactive3D, language)
              }
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold backdrop-blur-md transition sm:px-3 ${surfaceClass} ${
                isDark ? 'hover:bg-slate-900/85' : 'hover:bg-white'
              }`}
            >
              {viewMode === '3d' ? (
                <LayoutList className="h-3.5 w-3.5" />
              ) : (
                <Box className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {viewMode === '3d'
                  ? t(portfolioData.ui.hud.classicView, language)
                  : t(portfolioData.ui.hud.interactive3D, language)}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenAtsModal}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold shadow-sm transition sm:px-3 ${
              isDark
                ? 'border-amber-300/35 bg-amber-500/20 text-amber-100 backdrop-blur-md hover:bg-amber-500/30'
                : 'border-slate-900 bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{t(portfolioData.ui.hud.atsPdf, language)}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
