import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Printer, X } from 'lucide-react';
import { portfolioData, t } from '../../data/portfolioData';
import { Language } from '../../types/portfolio';
import { assembleEmail } from '../../utils/contact';
import { CopyEmailButton } from '../common/CopyEmailButton';

interface AtsResumeModalProps {
  open: boolean;
  language: Language;
  onClose: () => void;
  onNotify: (message: string) => void;
}

/**
 * Single-column English ATS Resume generated exclusively from 09:00 Work structured data
 * in portfolioData.ts. Optimized for @media print with zero 3D canvas or modal chrome artifacts.
 */
export const AtsResumeModal: React.FC<AtsResumeModalProps> = ({
  open,
  language,
  onClose,
  onNotify,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const email = assembleEmail(portfolioData.profile.emailParts);
  const { profile, work } = portfolioData;

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t(portfolioData.ui.sections.atsModalTitle, language)}
          className="ats-print-overlay fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/65 p-3 backdrop-blur-sm sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="ats-print-sheet my-2 w-full max-w-[820px] overflow-hidden rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
          >
            {/* Non-printable Toolbar */}
            <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3.5">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  {t(portfolioData.ui.sections.atsModalTitle, language)}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {t(portfolioData.ui.sections.atsEnglishNote, language)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <CopyEmailButton
                  language={language}
                  mode="work"
                  onNotify={onNotify}
                  compact
                />
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-700"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>{t(portfolioData.ui.sections.printSavePdf, language)}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t(portfolioData.ui.hud.close, language)}
                  className="rounded-xl p-1.5 text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Single-Column Print-Ready English ATS Document */}
            <article className="space-y-5 px-6 py-7 text-[13px] leading-relaxed text-slate-900 sm:px-10 sm:py-9">
              {/* Header */}
              <header className="border-b border-slate-300 pb-4">
                <h1 className="text-2xl font-bold tracking-tight text-slate-950">
                  {profile.name.en}
                </h1>
                <p className="mt-0.5 text-sm font-semibold text-slate-800">
                  {profile.title.en}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {profile.locationAvailability.en}
                </p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-700">
                  <span>{email}</span>
                  <span>{profile.githubUrl}</span>
                  <span>{profile.linkedinUrl}</span>
                </div>
              </header>

              {/* Professional Summary */}
              <section className="print-avoid-break">
                <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900">
                  {portfolioData.ui.sections.summaryHeading.en}
                </h2>
                <p className="mt-2 text-slate-800">{work.about.bio.en}</p>
              </section>

              {/* Work Experience */}
              <section className="space-y-3.5">
                <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900">
                  {portfolioData.ui.sections.experience.en}
                </h2>
                {work.timeline.experience.map((exp) => (
                  <div key={exp.id} className="print-avoid-break">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-bold text-slate-950">
                        {exp.role.en} —{' '}
                        <span className="font-semibold text-slate-800">
                          {exp.organization.en}
                        </span>
                        {exp.badge ? ` (${exp.badge.en})` : ''}
                      </h3>
                      <span className="text-xs font-medium text-slate-600">
                        {exp.period.en}
                      </span>
                    </div>
                    <ul className="mt-1.5 list-disc space-y-1 pl-5 text-slate-800">
                      {exp.bullets.map((bullet, idx) => (
                        <li key={idx}>{bullet.en}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </section>

              {/* Selected Projects */}
              <section className="space-y-3">
                <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900">
                  {portfolioData.ui.sections.selectedProjectsHeading.en}
                </h2>
                {work.projects.map((project) => (
                  <div key={project.id} className="print-avoid-break">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-bold text-slate-950">
                        {project.title.en} —{' '}
                        <span className="font-normal text-slate-700">
                          {project.subtitle.en}
                        </span>
                      </h3>
                      <span className="text-xs text-slate-600">
                        {project.link ? project.link : project.statusBadge?.label.en}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-semibold text-slate-700">
                      {project.kpi.en}
                    </p>
                    <p className="mt-1 text-slate-800">{project.summary.en}</p>
                    <p className="mt-1 text-xs text-slate-700">
                      <span className="font-semibold">Stack:</span> {project.stack.join(', ')}
                    </p>
                  </div>
                ))}
              </section>

              {/* Technical Skills */}
              <section className="print-avoid-break space-y-1.5">
                <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900">
                  {portfolioData.ui.sections.technicalSkillsHeading.en}
                </h2>
                {work.skills.map((group) => (
                  <p key={group.id} className="text-slate-800">
                    <span className="font-bold text-slate-950">{group.category.en}: </span>
                    {group.items.join(', ')}
                  </p>
                ))}
              </section>

              {/* Education */}
              <section className="print-avoid-break space-y-2.5">
                <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900">
                  {portfolioData.ui.sections.education.en}
                </h2>
                {work.timeline.education.map((edu) => (
                  <div key={edu.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-bold text-slate-950">
                        {edu.degree.en} —{' '}
                        <span className="font-normal text-slate-800">
                          {edu.institution.en}
                        </span>
                      </h3>
                      <span className="text-xs font-medium text-slate-600">
                        {edu.period.en}
                      </span>
                    </div>
                    {edu.highlights && (
                      <p className="mt-0.5 text-xs text-slate-700">{edu.highlights.en}</p>
                    )}
                  </div>
                ))}
              </section>

              {/* Certifications & Honors */}
              <section className="print-avoid-break space-y-1.5">
                <h2 className="border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-slate-900">
                  {portfolioData.ui.sections.certificationsHonors.en}
                </h2>
                <ul className="list-disc space-y-1 pl-5 text-slate-800">
                  {work.certsAndLabs.certifications.map((cert) => (
                    <li key={cert.id}>
                      <span className="font-semibold text-slate-950">{cert.title.en}</span> —{' '}
                      {cert.issuer.en} ({cert.meta.en})
                    </li>
                  ))}
                </ul>
              </section>
            </article>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
