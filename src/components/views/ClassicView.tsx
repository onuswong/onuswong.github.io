import React from 'react';
import {
  Award,
  Cat,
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
  Sun,
} from 'lucide-react';
import { portfolioData, t } from '../../data/portfolioData';
import { AppMode, Language, LifeStillnessCardItem } from '../../types/portfolio';
import {
  AfterWorkCardPhoto,
  AfterWorkPortrait,
  TanzaniaPhotoBoothStrip,
} from '../common/AfterWorkMedia';
import { CopyEmailButton } from '../common/CopyEmailButton';
import { InstitutionBadge } from '../common/InstitutionBadge';

interface ClassicViewProps {
  mode: AppMode;
  language: Language;
  onSwitchToWork: () => void;
  onOpenLightbox: (index: number) => void;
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

export const ClassicView: React.FC<ClassicViewProps> = ({
  mode,
  language,
  onSwitchToWork,
  onOpenLightbox,
  onNotify,
}) => {
  const isDark = mode === 'afterwork';

  const cardClass = isDark
    ? 'border-white/10 bg-slate-900/70 text-slate-100'
    : 'border-slate-200/90 bg-white text-slate-900 shadow-sm';

  return (
    <main
      className={`no-print min-h-screen pb-20 pt-32 transition-colors duration-300 sm:pt-24 ${
        isDark
          ? 'bg-gradient-to-b from-slate-950 via-[#12162b] to-slate-950 text-slate-100'
          : 'bg-gradient-to-b from-slate-50 via-white to-slate-100/80 text-slate-900'
      }`}
    >
      <div className="mx-auto max-w-5xl space-y-8 px-4 sm:px-6">
        {/* Recruiter 1-click return to Work Mode when viewing 18:30 After Work */}
        {isDark && (
          <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-amber-300/25 bg-amber-500/10 p-4 sm:flex-row sm:items-center">
            <p className="text-xs font-medium text-amber-100 sm:text-sm">
              {t(portfolioData.ui.sections.switchToWorkBanner, language)}
            </p>
            <button
              type="button"
              onClick={onSwitchToWork}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-200 px-3.5 py-2 text-xs font-bold text-slate-900 transition hover:bg-amber-100"
            >
              <Sun className="h-3.5 w-3.5 text-amber-700" />
              <span>{t(portfolioData.ui.sections.switchToWorkButton, language)}</span>
            </button>
          </div>
        )}

        {mode === 'work' ? (
          <>
            {/* === 09:00 WORK MODE (Untouched) === */}
            <section className={`rounded-3xl border p-6 sm:p-8 ${cardClass}`}>
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
                <div className="max-w-2xl space-y-3">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{t(portfolioData.profile.locationAvailability, language)}</span>
                  </div>

                  <div>
                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                      {t(portfolioData.profile.name, language)}
                    </h1>
                    <p className="mt-1 text-base font-semibold text-sky-700">
                      {t(portfolioData.profile.title, language)}
                    </p>
                  </div>

                  <p className="text-sm font-medium text-slate-500">
                    {t(portfolioData.profile.tagline, language)}
                  </p>

                  <p className="text-sm leading-relaxed text-slate-700">
                    {t(portfolioData.work.about.bio, language)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 md:flex-col md:items-stretch">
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
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 sm:text-sm"
                  >
                    <Github className="h-4 w-4" />
                    <span>GitHub</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                  </a>
                  <a
                    href={portfolioData.profile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 sm:text-sm"
                  >
                    <Linkedin className="h-4 w-4" />
                    <span>LinkedIn</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                  </a>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {portfolioData.work.about.kpis.map((kpi, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3.5"
                  >
                    <div className="text-xl font-bold tracking-tight text-slate-900">
                      {t(kpi.value, language)}
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-slate-600">
                      {t(kpi.label, language)}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Experience */}
            <section className="space-y-4">
              <h2 className="text-lg font-bold tracking-tight text-slate-900">
                {t(portfolioData.ui.sections.experience, language)}
              </h2>
              <div className="space-y-4">
                {portfolioData.work.timeline.experience.map((exp) => (
                  <article key={exp.id} className={`rounded-3xl border p-6 ${cardClass}`}>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-slate-900">
                            {t(exp.role, language)}
                          </h3>
                          {exp.badge && (
                            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                              {t(exp.badge, language)}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-sm font-semibold text-sky-700">
                          {t(exp.organization, language)}
                        </p>
                      </div>
                      <span className="rounded-xl bg-slate-100 px-3 py-1 font-mono text-xs font-medium text-slate-600">
                        {t(exp.period, language)}
                      </span>
                    </div>
                    <ul className="mt-4 space-y-2 text-sm leading-relaxed text-slate-700">
                      {exp.bullets.map((bullet, idx) => (
                        <li key={idx} className="flex gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                          <span>{t(bullet, language)}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </section>

            {/* Education */}
            <section className="space-y-4">
              <h2 className="text-lg font-bold tracking-tight text-slate-900">
                {t(portfolioData.ui.sections.education, language)}
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {portfolioData.work.timeline.education.map((edu) => (
                  <article
                    key={edu.id}
                    className={`flex flex-col gap-3 rounded-3xl border p-5 ${cardClass}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <InstitutionBadge
                        logoFile={edu.logoFile}
                        monogram={edu.monogram}
                        institutionName={t(edu.institution, language)}
                        mode={mode}
                      />
                      <span className="font-mono text-xs font-medium text-slate-500">
                        {t(edu.period, language)}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {t(edu.degree, language)}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-slate-600">
                        {t(edu.institution, language)}
                      </p>
                      {edu.highlights && (
                        <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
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

            {/* Projects */}
            <section className="space-y-4">
              <h2 className="text-lg font-bold tracking-tight text-slate-900">
                {t(portfolioData.ui.sections.projects, language)}
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {portfolioData.work.projects.map((project) => (
                  <article
                    key={project.id}
                    className={`flex flex-col justify-between rounded-3xl border p-5 ${cardClass}`}
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="text-base font-bold text-slate-900">
                            {t(project.title, language)}
                          </h3>
                          <p className="text-xs font-medium text-slate-500">
                            {t(project.subtitle, language)}
                          </p>
                        </div>
                        {project.statusBadge && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              project.statusBadge.kind === 'confidential'
                                ? 'bg-slate-100 text-slate-700'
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

                      <div className="mt-3 rounded-xl bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-900 ring-1 ring-sky-200/70">
                        {t(project.kpi, language)}
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-slate-600">
                        {t(project.summary, language)}
                      </p>
                    </div>

                    <div className="mt-4 space-y-3">
                      <div className="flex flex-wrap gap-1.5">
                        {project.stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-lg bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700 ring-1 ring-slate-200"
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
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900"
                        >
                          <Github className="h-3.5 w-3.5" />
                          <span>{t(portfolioData.ui.sections.viewRepository, language)}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Skills */}
            <section className="space-y-4">
              <h2 className="text-lg font-bold tracking-tight text-slate-900">
                {t(portfolioData.ui.sections.skills, language)}
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {portfolioData.work.skills.map((group) => (
                  <article key={group.id} className={`rounded-3xl border p-5 ${cardClass}`}>
                    <h3 className="text-sm font-bold text-slate-900">
                      {t(group.category, language)}
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {group.items.map((item) => (
                        <span
                          key={item}
                          className="rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                    <p className="mt-3.5 rounded-xl bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">
                      <span className="font-semibold text-slate-800">
                        {t(portfolioData.ui.sections.proofLabel, language)}:{' '}
                      </span>
                      {t(group.proof, language)}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            {/* Certs & Research Focus */}
            <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <h2 className="text-lg font-bold tracking-tight text-slate-900">
                  {t(portfolioData.ui.sections.certificationsHonors, language)}
                </h2>
                <div className="space-y-3">
                  {portfolioData.work.certsAndLabs.certifications.map((cert) => (
                    <article
                      key={cert.id}
                      className={`flex items-start gap-3 rounded-2xl border p-4 ${cardClass}`}
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                        <Award className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          {t(cert.title, language)}
                        </h3>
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
              </div>

              <div className="space-y-3">
                <h2 className="text-lg font-bold tracking-tight text-slate-900">
                  {t(portfolioData.ui.sections.researchFocus, language)}
                </h2>
                <div className="space-y-3">
                  {portfolioData.work.certsAndLabs.researchFocus.map((item) => (
                    <article key={item.id} className={`rounded-2xl border p-4 ${cardClass}`}>
                      <h3 className="text-sm font-bold text-slate-900">
                        {t(item.title, language)}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {t(item.description, language)}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          </>
        ) : (
          <>
            {/* === 18:30 AFTER WORK MODE (Option A: 3 Calm Editorial Sections) === */}

            {/* Section 1: Off Duty */}
            <section className={`rounded-3xl border p-6 sm:p-8 ${cardClass}`}>
              <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  <AfterWorkPortrait
                    imageFile={portfolioData.afterWork.offDuty.profileImageFile}
                    alt={t(portfolioData.profile.name, language)}
                    language={language}
                  />
                  <div className="max-w-xl space-y-3.5">
                    <div>
                      <h1 className="text-2xl font-bold tracking-tight text-amber-50 sm:text-3xl">
                        {t(portfolioData.profile.name, language)}
                      </h1>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {portfolioData.afterWork.offDuty.identityTags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="rounded-full border border-amber-300/25 bg-amber-400/10 px-3 py-0.5 text-xs font-medium text-amber-100"
                          >
                            {t(tag, language)}
                          </span>
                        ))}
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed text-slate-300">
                      {t(portfolioData.afterWork.offDuty.bio, language)}
                    </p>
                  </div>
                </div>

                <div className="shrink-0">
                  <CopyEmailButton
                    language={language}
                    mode={mode}
                    onNotify={onNotify}
                    customLabel={t(portfolioData.afterWork.offDuty.chatButtonLabel, language)}
                  />
                </div>
              </div>

              <blockquote className="mt-6 rounded-2xl border border-amber-300/25 bg-gradient-to-br from-amber-500/15 via-slate-900/60 to-rose-500/10 p-5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-300/90">
                  <Quote className="h-3.5 w-3.5" />
                  <span>{t(portfolioData.afterWork.offDuty.quoteLabel, language)}</span>
                </div>
                <p className="mt-2 text-base font-medium leading-relaxed text-amber-50">
                  {t(portfolioData.afterWork.offDuty.quote, language)}
                </p>
              </blockquote>
            </section>

            {/* Section 2: Life & Stillness (4 Compact Editorial Cards) */}
            <section className="space-y-4">
              <h2 className="text-lg font-bold tracking-tight text-amber-50">
                {t(portfolioData.ui.sections.lifeStillness, language)}
              </h2>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {portfolioData.afterWork.lifeAndStillness.map((card) => (
                  <article
                    key={card.id}
                    className={`flex flex-col justify-between gap-4 rounded-3xl border p-5 sm:p-6 ${cardClass}`}
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
                          {renderLifeStillnessIcon(card.kind)}
                        </div>
                        <h3 className="text-base font-bold text-amber-50">
                          {t(card.title, language)}
                        </h3>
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

                      <p className="text-sm leading-relaxed text-slate-300">
                        {t(card.description, language)}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Section 3: Tanzania Photo Booth (3-Frame Vintage Strip + Lightbox) */}
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-amber-50">
                  {t(portfolioData.ui.sections.photoBooth, language)}
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  {t(portfolioData.afterWork.photoBooth.intro, language)}
                </p>
              </div>
              <TanzaniaPhotoBoothStrip
                photos={portfolioData.afterWork.photoBooth.photos}
                language={language}
                layout="grid"
                onOpenLightbox={onOpenLightbox}
              />
            </section>
          </>
        )}
      </div>
    </main>
  );
};
