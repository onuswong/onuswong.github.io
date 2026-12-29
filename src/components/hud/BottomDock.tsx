import React from 'react';
import {
  Award,
  Building2,
  Camera,
  Compass,
  Cpu,
  History,
  Pause,
  Play,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { getActiveZonesForMode, portfolioData, t } from '../../data/portfolioData';
import { AppMode, Language, ZoneId } from '../../types/portfolio';

interface BottomDockProps {
  mode: AppMode;
  language: Language;
  selectedZone: ZoneId | null;
  autoRotatePaused: boolean;
  onSelectZone: (zone: ZoneId | null) => void;
  onToggleAutoRotate: () => void;
}

const workZoneIcons: Record<ZoneId, React.ComponentType<{ className?: string }>> = {
  about: UserRound,
  timeline: History,
  projects: Building2,
  skills: Cpu,
  certs: Award,
};

const afterWorkZoneIcons: Record<ZoneId, React.ComponentType<{ className?: string }>> = {
  about: UserRound,
  timeline: History,
  projects: Building2,
  skills: Sparkles,
  certs: Camera,
};

export const BottomDock: React.FC<BottomDockProps> = ({
  mode,
  language,
  selectedZone,
  autoRotatePaused,
  onSelectZone,
  onToggleAutoRotate,
}) => {
  const isDark = mode === 'afterwork';
  const activeZones = getActiveZonesForMode(mode);

  return (
    <nav
      aria-label="Island zones navigation"
      className="no-print pointer-events-none fixed inset-x-0 bottom-3 z-30 flex flex-col items-center gap-2 px-3 sm:bottom-5"
    >
      <div
        className={`no-scrollbar pointer-events-auto flex max-w-[calc(100vw-24px)] items-center gap-1 overflow-x-auto rounded-2xl border p-1 backdrop-blur-md sm:max-w-full sm:p-1.5 ${
          isDark
            ? 'border-white/15 bg-slate-950/85 text-slate-200 shadow-glass-dark'
            : 'border-white/85 bg-white/90 text-slate-700 shadow-glass'
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectZone(null)}
          className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition sm:px-3 sm:py-2 sm:text-xs ${
            selectedZone === null
              ? isDark
                ? 'bg-amber-500/25 text-amber-100 ring-1 ring-amber-300/40'
                : 'bg-slate-900 text-white'
              : isDark
                ? 'text-slate-300 hover:bg-white/10 hover:text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Compass className="h-3.5 w-3.5" />
          <span>{t(portfolioData.ui.hud.overview, language)}</span>
        </button>

        <button
          type="button"
          onClick={onToggleAutoRotate}
          title={
            autoRotatePaused
              ? t(portfolioData.ui.hud.resumeOrbit, language)
              : t(portfolioData.ui.hud.pauseOrbit, language)
          }
          aria-label={
            autoRotatePaused
              ? t(portfolioData.ui.hud.resumeOrbit, language)
              : t(portfolioData.ui.hud.pauseOrbit, language)
          }
          className={`flex shrink-0 items-center justify-center rounded-xl p-2 text-xs font-semibold transition ${
            isDark
              ? 'text-slate-300 hover:bg-white/10 hover:text-white'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          {autoRotatePaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
        </button>

        <div
          className={`mx-0.5 h-5 w-px shrink-0 ${isDark ? 'bg-white/15' : 'bg-slate-200'}`}
        />

        {activeZones.map((zone) => {
          const Icon = isDark ? afterWorkZoneIcons[zone.id] : workZoneIcons[zone.id];
          const active = selectedZone === zone.id;
          const label =
            mode === 'work'
              ? t(zone.workLabel, language)
              : t(zone.afterWorkLabel, language);

          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => onSelectZone(zone.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition sm:px-3 sm:py-2 sm:text-xs ${
                active
                  ? isDark
                    ? 'bg-gradient-to-r from-amber-500/85 to-rose-500/80 text-white shadow-sm'
                    : 'bg-sky-600 text-white shadow-sm'
                  : isDark
                    ? 'text-slate-300 hover:bg-white/10 hover:text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>

      <p
        className={`hidden text-[11px] font-medium tracking-wide sm:block ${
          isDark
            ? 'text-amber-100/75 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]'
            : 'text-slate-700/80 drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)]'
        }`}
      >
        {t(portfolioData.ui.hud.exploreHint, language)}
      </p>
    </nav>
  );
};
