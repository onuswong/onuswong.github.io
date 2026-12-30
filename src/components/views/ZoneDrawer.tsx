import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Cat,
  ChevronLeft,
  ChevronRight,
  Coffee,
  ExternalLink,
  FlaskConical,
  Github,
  Linkedin,
  Lock,
  MapPin,
  Mountain,
  Music,
  Quote,
  X,
} from 'lucide-react';
import { getActiveZonesForMode, getZoneById, portfolioData, t } from '../../data/portfolioData';
import { AppMode, Language, LifeStillnessCardItem, ZoneId } from '../../types/portfolio';
import {
  AfterWorkCardPhoto,
  AfterWorkPortrait,
  TanzaniaPhotoBoothStrip,
} from '../common/AfterWorkMedia';
import { CopyEmailButton } from '../common/CopyEmailButton';
import { InstitutionBadge } from '../common/InstitutionBadge';

interface ZoneDrawerProps {
  zoneId: ZoneId | null;
  mode: AppMode;
  language: Language;
  disableEscClose?: boolean;
  onSelectZone: (zone: ZoneId) => void;
  onOpenLightbox: (index: number) => void;
  onClose: () => void;
  onNotify: (message: string) => void;
}

function renderLifeStillnessIcon(kind: LifeStillnessCardItem['kind']) {
  switch (kind) {
    case 'cat':
      return <Cat className="h-4 w-4" />;
    case 'sado':
      return <Coffee className="h-4 w-4" />;
    case 'bouldering':
      return <Mountain className="h-4 w-4" />;
    case 'cantopop':
      return <Music className="h-4 w-4" />;
  }
}

export const ZoneDrawer: React.FC<ZoneDrawerProps> = ({
  zoneId,
  mode,
  language,
  disableEscClose = false,
  onSelectZone,
  onOpenLightbox,
  onClose,
  onNotify,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Immediately reset drawer scroll position to top whenever zone, mode, or language changes
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    el.scrollTop = 0;
  }, [zoneId, mode, language]);

  useEffect(() => {
    if (!zoneId || disableEscClose) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [zoneId, disableEscClose, onClose]);

  const isDark = mode === 'afterwork';
  const activeZones = getActiveZonesForMode(mode);
  const rawZone = zoneId ? getZoneById(zoneId) : null;
  const zone = rawZone && (mode === 'work' || rawZone.afterWorkActive) ? rawZone : null;

  const currentIndex = zone ? activeZones.findIndex((z) => z.id === zone.id) : -1;
  const prevZone =
    currentIndex >= 0
      ? activeZones[(currentIndex - 1 + activeZones.length) % activeZones.length]
      : null;
  const nextZone =
    currentIndex >= 0 ? activeZones[(currentIndex + 1) % activeZones.length] : null;

  const cardSurface = isDark
    ? 'border-white/10 bg-slate-900/70 text-slate-100'
    : 'border-slate-200/90 bg-slate-50/90 text-slate-800';

  const mutedText = isDark ? 'text-slate-300' : 'text-slate-600';

  const renderContent = (id: ZoneId) => {
    // === 09:00 WORK MODE (Untouched) ===
    if (mode === 'work') {
      switch (id) {
        case 'about':
          return (
            <div className="space-y-5">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{t(portfolioData.profile.locationAvailability, language)}</span>
                </div>
                <p className="text-sm font-semibold text-slate-600">
                  {t(portfolioData.profile.tagline, language)}
                </p>
                <p className="text-sm leading-relaxed text-slate-700">
                  {t(portfolioData.work.about.bio, language)}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {portfolioData.work.about.kpis.map((kpi, idx) => (
                  <div
                    key={idx}
                    className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-3 text-center shadow-sm"
                  >
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-500 to-teal-500" />
                    <div className="mt-0.5 text-sm font-extrabold tracking-tight text-slate-900 tabular-nums sm:text-base">
                      {t(kpi.value, language)}
                    </div>
                    <div className="mt-1 text-[11px] leading-snug text-slate-500">
                      {t(kpi.label, language)}
                    </div>
                  </div>
                ))}
              </div>

              <div className={`rounded-2xl border p-4 ${cardSurface}`}>
                <div className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {t(portfolioData.ui.sections.contactHeading, language)}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <CopyEmailButton
                    language={language}
                    mode={mode}
                    onNotify={onNotify}
                    showAddress
                  />
                  <a
                    href={portfolioData.profile.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>GitHub</span>
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                  <a
                    href={portfolioData.profile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                  >
                    <Linkedin className="h-3.5 w-3.5" />
                    <span>LinkedIn</span>
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                </div>
              </div>
            </div>
          );

        case 'timeline':
          return (
            <div className="space-y-6">
              <section className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t(portfolioData.ui.sections.experience, language)}
                </h3>
                <div className="relative space-y-3.5 pl-4 before:absolute before:bottom-3 before:left-[5px] before:top-3 before:w-px before:bg-slate-200">
                  {portfolioData.work.timeline.experience.map((exp, idx) => (
                    <article
                      key={exp.id}
                      className="relative rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm"
                    >
                      <span
                        className={`absolute -left-[15px] top-5 h-2.5 w-2.5 rounded-full ring-4 ring-white ${
                          idx === 0 ? 'bg-sky-600' : 'bg-slate-400'
                        }`}
                      />
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900">
                            {t(exp.role, language)}
                          </h4>
                          <p className="text-xs font-semibold text-sky-700">
                            {t(exp.organization, language)}
                          </p>
                        </div>
                        <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600">
                          {t(exp.period, language)}
                        </span>
                      </div>
                      {exp.badge && (
                        <span className="mt-2 inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                          {t(exp.badge, language)}
                        </span>
                      )}
                      <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-slate-600">
                        {exp.bullets.map((bullet, bIdx) => (
                          <li key={bIdx} className="flex gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                            <span>{t(bullet, language)}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t(portfolioData.ui.sections.education, language)}
                </h3>
                <div className="space-y-3">
                  {portfolioData.work.timeline.education.map((edu) => (
                    <article
                      key={edu.id}
                      className="flex gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-sm"
                    >
                      <InstitutionBadge
                        logoFile={edu.logoFile}
                        monogram={edu.monogram}
                        institutionName={t(edu.institution, language)}
                        mode={mode}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-1">
                          <h4 className="text-xs font-bold text-slate-900 sm:text-sm">
                            {t(edu.degree, language)}
                          </h4>
                          <span className="font-mono text-[11px] text-slate-500">
                            {t(edu.period, language)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-slate-600">
                          {t(edu.institution, language)}
                        </p>
                        {edu.highlights && (
                          <p className="mt-2 rounded-xl bg-slate-50 px-2.5 py-1.5 text-xs leading-relaxed text-slate-600">
                            <span className="font-semibold text-slate-800">
                              {t(portfolioData.ui.sections.highlightsLabel, language)}:{' '}
                            </span>
                            {t(edu.highlights, language)}
                          </p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          );

        case 'projects':
          return (
            <div className="space-y-3.5">
              {portfolioData.work.projects.map((project) => (
                <article
                  key={project.id}
                  className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition hover:border-sky-200"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        {t(project.title, language)}
                      </h4>
                      <p className="text-xs font-medium text-slate-500">
                        {t(project.subtitle, language)}
                      </p>
                    </div>
                    {project.statusBadge && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          project.statusBadge.kind === 'confidential'
                            ? 'bg-slate-100 text-slate-700 ring-1 ring-slate-200'
                            : 'bg-teal-50 text-teal-800 ring-1 ring-teal-200'
                        }`}
                      >
                        {project.statusBadge.kind === 'confidential' ? (
                          <Lock className="h-3 w-3" />
                        ) : (
                          <FlaskConical className="h-3 w-3" />
                        )}
                        {t(project.statusBadge.label, language)}
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 rounded-xl bg-sky-50/90 px-3 py-1.5 text-[11px] font-semibold text-sky-900 ring-1 ring-sky-200/70">
                    {t(project.kpi, language)}
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                    {t(project.summary, language)}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-700 ring-1 ring-slate-200/80"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {project.link && (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                    >
                      <Github className="h-3.5 w-3.5" />
                      <span>{t(portfolioData.ui.sections.viewRepository, language)}</span>
                      <ExternalLink className="h-3 w-3 opacity-75" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          );

        case 'skills':
          return (
            <div className="space-y-3.5">
              {portfolioData.work.skills.map((group) => (
                <article
                  key={group.id}
                  className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm"
                >
                  <h4 className="text-sm font-bold text-slate-900">
                    {t(group.category, language)}
                  </h4>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200/90"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                  <p className="mt-3 rounded-xl bg-sky-50/60 px-3 py-2 text-xs leading-relaxed text-slate-700 ring-1 ring-sky-100">
                    <span className="font-semibold text-sky-900">
                      {t(portfolioData.ui.sections.proofLabel, language)}:{' '}
                    </span>
                    {t(group.proof, language)}
                  </p>
                </article>
              ))}
            </div>
          );

        case 'certs':
          return (
            <div className="space-y-6">
              <section className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t(portfolioData.ui.sections.certificationsHonors, language)}
                </h3>
                <div className="space-y-2.5">
                  {portfolioData.work.certsAndLabs.certifications.map((cert) => (
                    <article
                      key={cert.id}
                      className="flex items-start gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-sm"
                    >
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                        <Award className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 sm:text-sm">
                          {t(cert.title, language)}
                        </h4>
                        <p className="text-xs font-medium text-slate-600">
                          {t(cert.issuer, language)}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                          {t(cert.meta, language)}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              <section className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t(portfolioData.ui.sections.researchFocus, language)}
                </h3>
                <div className="space-y-2.5">
                  {portfolioData.work.certsAndLabs.researchFocus.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-sm"
                    >
                      <h4 className="text-xs font-bold text-slate-900 sm:text-sm">
                        {t(item.title, language)}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {t(item.description, language)}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          );
      }
    }

    // === 18:30 AFTER WORK MODE (Option A: 3 Calm Editorial Zones) ===
    switch (id) {
      case 'about': {
        const { offDuty } = portfolioData.afterWork;
        return (
          <div className="space-y-6">
            {/* Portrait + Identity Pills */}
            <div className="flex items-center gap-4">
              <AfterWorkPortrait
                imageFile={offDuty.profileImageFile}
                alt={t(portfolioData.profile.name, language)}
                language={language}
              />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="text-base font-bold tracking-tight text-amber-50">
                  {t(portfolioData.profile.name, language)}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {offDuty.identityTags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="rounded-full border border-amber-300/25 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-100"
                    >
                      {t(tag, language)}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Candid Short Bio */}
            <p className={`text-sm leading-relaxed ${mutedText}`}>
              {t(offDuty.bio, language)}
            </p>

            {/* Featured Quote Box */}
            <blockquote className="rounded-2xl border border-amber-300/25 bg-gradient-to-br from-amber-500/15 via-slate-900/60 to-rose-500/10 p-5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-300/90">
                <Quote className="h-3.5 w-3.5" />
                <span>{t(offDuty.quoteLabel, language)}</span>
              </div>
              <p className="mt-2.5 text-sm font-medium leading-relaxed text-amber-50 sm:text-[15px]">
                {t(offDuty.quote, language)}
              </p>
            </blockquote>

            {/* Minimal Coffee / Matcha Chat Copy Email Button */}
            <div className="pt-1">
              <CopyEmailButton
                language={language}
                mode={mode}
                onNotify={onNotify}
                customLabel={t(offDuty.chatButtonLabel, language)}
              />
            </div>
          </div>
        );
      }

      case 'skills':
        return (
          <div className="space-y-5">
            {portfolioData.afterWork.lifeAndStillness.map((card) => (
              <article
                key={card.id}
                className={`space-y-3 rounded-2xl border p-4 sm:p-5 ${cardSurface}`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
                    {renderLifeStillnessIcon(card.kind)}
                  </div>
                  <h4 className="text-sm font-bold tracking-tight text-amber-50">
                    {t(card.title, language)}
                  </h4>
                </div>

                {card.imageFile && (card.kind === 'cat' || card.kind === 'bouldering') && (
                  <AfterWorkCardPhoto
                    imageFile={card.imageFile}
                    aspect={card.imageAspect ?? '4/3'}
                    kind={card.kind}
                    alt={t(card.title, language)}
                    placeholderHint={
                      card.placeholderHint ? t(card.placeholderHint, language) : undefined
                    }
                    language={language}
                  />
                )}

                <p className={`text-xs leading-relaxed sm:text-sm ${mutedText}`}>
                  {t(card.description, language)}
                </p>
              </article>
            ))}
          </div>
        );

      case 'certs':
        return (
          <div className="space-y-5">
            <p className={`text-sm leading-relaxed ${mutedText}`}>
              {t(portfolioData.afterWork.photoBooth.intro, language)}
            </p>
            <TanzaniaPhotoBoothStrip
              photos={portfolioData.afterWork.photoBooth.photos}
              language={language}
              layout="vertical"
              onOpenLightbox={onOpenLightbox}
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <AnimatePresence>
      {zone && (
        <>
          {/* Mobile tap backdrop */}
          <motion.div
            key="drawer-mobile-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="no-print fixed inset-0 z-30 bg-slate-950/35 backdrop-blur-[2px] md:hidden"
          />

          <motion.aside
            key="zone-drawer-panel"
            role="dialog"
            aria-label={
              mode === 'work'
                ? t(zone.workLabel, language)
                : t(zone.afterWorkLabel, language)
            }
            initial={{ opacity: 0, x: 40, y: 20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 40, y: 20 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className={`no-print fixed inset-x-3 bottom-20 z-40 flex max-h-[70vh] flex-col overflow-hidden rounded-3xl border backdrop-blur-xl md:inset-x-auto md:bottom-24 md:right-4 md:top-20 md:max-h-none md:w-[445px] ${
              isDark
                ? 'border-white/15 bg-slate-950/90 text-slate-100 shadow-glass-dark'
                : 'border-white/90 bg-white/95 text-slate-900 shadow-glass'
            }`}
          >
            {/* Mode-tinted top accent strip */}
            <div
              className={`h-1 w-full shrink-0 ${
                isDark
                  ? 'bg-gradient-to-r from-amber-500 via-orange-400 to-rose-500'
                  : 'bg-gradient-to-r from-sky-500 via-teal-500 to-emerald-500'
              }`}
            />

            {/* Mobile bottom-sheet grip indicator */}
            <div className="flex justify-center pt-2 md:hidden">
              <div
                className={`h-1 w-10 rounded-full ${isDark ? 'bg-white/20' : 'bg-slate-300'}`}
              />
            </div>

            {/* Header */}
            <div
              className={`flex items-start justify-between gap-3 border-b px-5 py-4 ${
                isDark ? 'border-white/10' : 'border-slate-200/80'
              }`}
            >
              <div>
                <div
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    isDark ? 'text-amber-300' : 'text-sky-600'
                  }`}
                >
                  {mode === 'work'
                    ? t(zone.workSubtitle, language)
                    : t(zone.afterWorkSubtitle, language)}
                </div>
                <h2 className="mt-0.5 text-lg font-bold tracking-tight">
                  {mode === 'work'
                    ? t(zone.workLabel, language)
                    : t(zone.afterWorkLabel, language)}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={t(portfolioData.ui.hud.close, language)}
                className={`rounded-xl p-2 transition ${
                  isDark
                    ? 'text-slate-300 hover:bg-white/10 hover:text-white'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Editorial Body */}
            <div
              ref={scrollContainerRef}
              className={`flex-1 overflow-y-auto px-5 ${
                isDark ? 'py-5 sm:px-6 sm:py-6' : 'py-4'
              }`}
            >
              {renderContent(zone.id)}
            </div>

            {/* Footer Prev / Next Zone Stepper (strictly scoped to active zones in current mode) */}
            {prevZone && nextZone && (
              <div
                className={`flex items-center justify-between gap-2 border-t px-4 py-2.5 text-xs ${
                  isDark
                    ? 'border-white/10 bg-slate-900/60 text-slate-300'
                    : 'border-slate-200/80 bg-slate-50/90 text-slate-600'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectZone(prevZone.id)}
                  className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 font-semibold transition ${
                    isDark
                      ? 'hover:bg-white/10 hover:text-white'
                      : 'hover:bg-white hover:text-slate-900'
                  }`}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span className="max-w-[125px] truncate">
                    {mode === 'work'
                      ? t(prevZone.workLabel, language)
                      : t(prevZone.afterWorkLabel, language)}
                  </span>
                </button>

                <div className="flex items-center gap-1.5">
                  {activeZones.map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => onSelectZone(z.id)}
                      aria-label={
                        mode === 'work'
                          ? t(z.workLabel, language)
                          : t(z.afterWorkLabel, language)
                      }
                      className={`h-1.5 rounded-full transition-all ${
                        z.id === zone.id
                          ? isDark
                            ? 'w-4 bg-amber-400'
                            : 'w-4 bg-sky-600'
                          : isDark
                            ? 'w-1.5 bg-white/25 hover:bg-white/50'
                            : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectZone(nextZone.id)}
                  className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 font-semibold transition ${
                    isDark
                      ? 'hover:bg-white/10 hover:text-white'
                      : 'hover:bg-white hover:text-slate-900'
                  }`}
                >
                  <span className="max-w-[125px] truncate">
                    {mode === 'work'
                      ? t(nextZone.workLabel, language)
                      : t(nextZone.afterWorkLabel, language)}
                  </span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
