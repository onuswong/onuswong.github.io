import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Box,
  ChevronDown,
  FileText,
  LayoutList,
  Mail,
  Minus,
  Plus,
  Sun,
  Sunset,
} from 'lucide-react';
import { portfolioData, t } from '../../data/portfolioData';
import { AppMode, Language, ViewMode, ZoneId } from '../../types/portfolio';

interface TopBarHUDProps {
  mode: AppMode;
  language: Language;
  viewMode: ViewMode;
  selectedZone: ZoneId | null;
  webglSupported: boolean;
  onModeChange: (mode: AppMode) => void;
  onLanguageChange: (lang: Language) => void;
  onViewModeToggle: () => void;
  onOpenAtsModal: () => void;
  onOpenQuickContact: () => void;
  onResetOverview: () => void;
}

const ONBOARDING_HINT_STORAGE_KEY = 'onus_mode_switch_hint_seen';

export const TopBarHUD: React.FC<TopBarHUDProps> = ({
  mode,
  language,
  viewMode,
  selectedZone,
  webglSupported,
  onModeChange,
  onLanguageChange,
  onViewModeToggle,
  onOpenAtsModal,
  onOpenQuickContact,
  onResetOverview,
}) => {
  const isDark = mode === 'afterwork';
  const isClassic = viewMode === 'classic';

  // Top-left 3-Second Value Proposition HUD card: expanded by default on desktop (>=768px) in 09:00 Work mode
  const [cardExpanded, setCardExpanded] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.innerWidth >= 768;
  });

  // Auto-collapse whenever any 3D landmark drawer opens or switching to 18:30 Off-Duty / Classic View
  useEffect(() => {
    if (selectedZone !== null || mode === 'afterwork' || isClassic) {
      setCardExpanded(false);
    }
  }, [selectedZone, mode, isClassic]);

  // One-time per-session onboarding tooltip anchored beneath the 18:30 segment (3s delay -> 5s display)
  const [showModeHint, setShowModeHint] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      if (window.sessionStorage.getItem(ONBOARDING_HINT_STORAGE_KEY) === '1') {
        return;
      }
    } catch {
      // Ignore storage access restrictions
    }

    let hideTimer: number | null = null;
    let dismissed = false;

    const markDismissed = () => {
      if (dismissed) return;
      dismissed = true;
      setShowModeHint(false);
      if (hideTimer !== null) {
        window.clearTimeout(hideTimer);
        hideTimer = null;
      }
      try {
        window.sessionStorage.setItem(ONBOARDING_HINT_STORAGE_KEY, '1');
      } catch {
        // Ignore storage access restrictions
      }
    };

    const showTimer = window.setTimeout(() => {
      if (dismissed) return;
      setShowModeHint(true);
      try {
        window.sessionStorage.setItem(ONBOARDING_HINT_STORAGE_KEY, '1');
      } catch {
        // Ignore storage access restrictions
      }
      hideTimer = window.setTimeout(() => {
        setShowModeHint(false);
      }, 5000);
    }, 3000);

    // Dismiss immediately on any user click, drag/pointerdown, or keyboard interaction
    const handleAnyInteraction = () => {
      window.clearTimeout(showTimer);
      markDismissed();
    };

    window.addEventListener('pointerdown', handleAnyInteraction, { passive: true });
    window.addEventListener('keydown', handleAnyInteraction, { passive: true });

    return () => {
      window.clearTimeout(showTimer);
      if (hideTimer !== null) window.clearTimeout(hideTimer);
      window.removeEventListener('pointerdown', handleAnyInteraction);
      window.removeEventListener('keydown', handleAnyInteraction);
    };
  }, []);

  // Also dismiss tooltip immediately if mode toggles programmatically
  useEffect(() => {
    if (mode === 'afterwork' && showModeHint) {
      setShowModeHint(false);
    }
  }, [mode, showModeHint]);

  const surfaceClass = isDark
    ? 'border-white/15 bg-slate-950/85 text-slate-100 shadow-glass-dark'
    : 'border-white/80 bg-white/90 text-slate-800 shadow-glass';

  const headerWrapperClass = isClassic
    ? `no-print sticky top-0 z-40 w-full border-b px-3 py-2.5 backdrop-blur-md transition-colors duration-300 sm:px-4 sm:py-3 ${
        isDark
          ? 'border-white/10 bg-slate-950/85 text-slate-100'
          : 'border-slate-200/80 bg-slate-50/85 text-slate-900'
      }`
    : 'no-print pointer-events-none fixed inset-x-0 top-0 z-30 p-3 sm:p-4';

  const showExpandedCard = !isClassic && cardExpanded;

  return (
    <header className={headerWrapperClass}>
      <div
        className={`mx-auto flex max-w-7xl flex-wrap justify-between gap-2.5 lg:grid lg:grid-cols-[1fr_auto_1fr] ${
          isClassic ? 'items-center' : 'items-start'
        }`}
      >
        {/* === LEFT: Collapsible 3-Second Value Proposition HUD Card (3D) / Compact Identity Pill (Classic & Collapsed) === */}
        <div className="pointer-events-auto relative z-20 lg:justify-self-start">
          <AnimatePresence mode="wait" initial={false}>
            {showExpandedCard ? (
              <motion.section
                key="hud-value-card-expanded"
                aria-label={t(portfolioData.profile.name, language)}
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.18 }}
                className={`w-[332px] max-w-[calc(100vw-24px)] rounded-2xl border p-3.5 backdrop-blur-md sm:w-[342px] sm:p-4 ${surfaceClass}`}
              >
                {/* Header row: Name & Role + Collapse button */}
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={onResetOverview}
                    className="flex min-w-0 items-center gap-2.5 text-left"
                  >
                    <span
                      className={`mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                        isDark
                          ? 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.8)]'
                          : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.55)]'
                      }`}
                    />
                    <div className="min-w-0 leading-tight">
                      <div className="text-sm font-bold tracking-tight">
                        {t(portfolioData.profile.name, language)}
                      </div>
                      <div
                        className={`mt-0.5 text-[11px] font-semibold ${
                          isDark ? 'text-amber-300' : 'text-sky-700'
                        }`}
                      >
                        {t(portfolioData.ui.valueCard.role, language)}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCardExpanded(false)}
                    aria-label={t(portfolioData.ui.valueCard.collapseLabel, language)}
                    title={t(portfolioData.ui.valueCard.collapseLabel, language)}
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs transition ${
                      isDark
                        ? 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white'
                        : 'border-slate-200/90 bg-slate-100/80 text-slate-500 hover:bg-slate-200/80 hover:text-slate-900'
                    }`}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* 1-Line Value Proposition */}
                <p
                  className={`mt-2.5 text-xs leading-relaxed ${
                    isDark ? 'text-slate-200' : 'text-slate-600'
                  }`}
                >
                  {t(portfolioData.ui.valueCard.valueProposition, language)}
                </p>

                {/* 3 Compact Proof Pills */}
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {portfolioData.ui.valueCard.proofPills.map((pill, idx) => (
                    <span
                      key={idx}
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-tight ${
                        isDark
                          ? 'border-amber-300/25 bg-amber-400/10 text-amber-100'
                          : 'border-sky-200/80 bg-sky-50/90 text-sky-900'
                      }`}
                    >
                      {t(pill, language)}
                    </span>
                  ))}
                </div>

                {/* Action Row: Primary CTA + Secondary Ghost ATS PDF */}
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onOpenQuickContact}
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold shadow-sm transition ${
                      isDark
                        ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">
                      {t(portfolioData.ui.valueCard.primaryCta, language)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenAtsModal}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                      isDark
                        ? 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/15 hover:text-white'
                        : 'border-slate-200/90 bg-white/70 text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5 opacity-80" />
                    <span>{t(portfolioData.ui.valueCard.secondaryCta, language)}</span>
                  </button>
                </div>
              </motion.section>
            ) : (
              <motion.div
                key="hud-value-card-collapsed"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className={`flex items-center gap-1.5 rounded-2xl border px-3 py-1.5 backdrop-blur-md ${surfaceClass}`}
              >
                <button
                  type="button"
                  onClick={onResetOverview}
                  className="flex items-center gap-2 text-left"
                >
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                      isDark
                        ? 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.8)]'
                        : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.55)]'
                    }`}
                  />
                  <div className="leading-tight">
                    <div className="flex items-center gap-1.5 text-xs font-bold tracking-tight sm:text-sm">
                      <span>{t(portfolioData.profile.name, language)}</span>
                      <span
                        className={`text-[10px] font-medium md:hidden ${
                          isDark ? 'text-amber-200/80' : 'text-slate-500'
                        }`}
                      >
                        · {t(portfolioData.ui.valueCard.mobileRoleShort, language)}
                      </span>
                    </div>
                    <div
                      className={`hidden text-[10px] font-medium md:block ${
                        isDark ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {t(portfolioData.ui.valueCard.role, language)}
                    </div>
                  </div>
                </button>

                {!isClassic && (
                  <button
                    type="button"
                    onClick={() => setCardExpanded(true)}
                    aria-label={t(portfolioData.ui.valueCard.expandLabel, language)}
                    title={t(portfolioData.ui.valueCard.expandLabel, language)}
                    className={`ml-1 flex h-6 w-6 items-center justify-center rounded-lg transition ${
                      isDark
                        ? 'text-slate-300 hover:bg-white/15 hover:text-white'
                        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <ChevronDown className="h-3.5 w-3.5 md:hidden" />
                    <Plus className="hidden h-3.5 w-3.5 md:block" />
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* === CENTER: Segmented Dual-Mode Switch + One-Time Onboarding Tooltip === */}
        <div className="pointer-events-auto relative order-3 mx-auto flex w-full flex-col items-center sm:order-2 sm:w-auto lg:justify-self-center">
          <div
            role="tablist"
            aria-label="Portfolio mode"
            className={`flex w-full items-center justify-center rounded-2xl border p-1 backdrop-blur-md sm:w-auto ${surfaceClass}`}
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
                  onClick={() => {
                    setShowModeHint(false);
                    onModeChange(item);
                  }}
                  className={`relative flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition sm:flex-initial sm:px-3.5 sm:text-xs ${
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
                    className={`relative z-10 h-3.5 w-3.5 shrink-0 ${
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

          {/* Subtle One-Time Onboarding Tooltip anchored beneath the 18:30 segment */}
          <AnimatePresence>
            {showModeHint && mode === 'work' && (
              <motion.div
                key="mode-onboarding-tooltip"
                role="status"
                initial={{ opacity: 0, y: -4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.96 }}
                transition={{ duration: 0.25 }}
                className="pointer-events-none absolute right-2 top-full mt-2 z-40"
              >
                <div className="relative rounded-full border border-amber-300/40 bg-slate-900/95 px-3 py-1.5 text-[11px] font-medium text-amber-100 shadow-lg backdrop-blur-md whitespace-nowrap">
                  <span className="absolute -top-1 right-10 h-2 w-2 rotate-45 border-l border-t border-amber-300/40 bg-slate-900/95" />
                  {t(portfolioData.ui.modes.onboardingHint, language)}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* === RIGHT: EN | 繁, Classic View, ATS PDF === */}
        <div className="pointer-events-auto order-2 flex items-center gap-1.5 sm:order-3 sm:gap-2 lg:justify-self-end">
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
