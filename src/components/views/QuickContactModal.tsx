import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, ExternalLink, Github, Linkedin, Mail, Sparkles, X } from 'lucide-react';
import { portfolioData, t } from '../../data/portfolioData';
import { AppMode, Language } from '../../types/portfolio';
import { assembleEmail, copyTextToClipboard } from '../../utils/contact';

interface QuickContactModalProps {
  open: boolean;
  mode: AppMode;
  language: Language;
  onClose: () => void;
  onNotify: (message: string) => void;
}

/**
 * Lightweight Quick-Contact Modal triggered from the top-left 3-Second Value Proposition HUD card.
 * Completely independent of the 3D pier landmark; reuses dynamic obfuscated email assembly.
 */
export const QuickContactModal: React.FC<QuickContactModalProps> = ({
  open,
  mode,
  language,
  onClose,
  onNotify,
}) => {
  const [copied, setCopied] = useState(false);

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

  const isDark = mode === 'afterwork';
  const email = assembleEmail(portfolioData.profile.emailParts);

  const handleCopyEmail = async () => {
    const ok = await copyTextToClipboard(email);
    if (ok) {
      setCopied(true);
      onNotify(t(portfolioData.ui.hud.emailCopied, language));
      window.setTimeout(() => setCopied(false), 2200);
    } else {
      onNotify(t(portfolioData.ui.hud.emailCopyFailed, language));
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="quick-contact-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={t(portfolioData.ui.quickContact.modalTitle, language)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-md overflow-hidden rounded-3xl border shadow-2xl ${
              isDark
                ? 'border-white/15 bg-slate-950/95 text-slate-100'
                : 'border-slate-200/90 bg-white text-slate-900'
            }`}
          >
            <div
              className={`h-1 w-full ${
                isDark
                  ? 'bg-gradient-to-r from-amber-500 via-orange-400 to-rose-500'
                  : 'bg-gradient-to-r from-sky-500 via-teal-500 to-emerald-500'
              }`}
            />

            <div className="p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold tracking-tight">
                    {t(portfolioData.profile.name, language)}
                  </h2>
                  <p
                    className={`mt-0.5 text-xs font-semibold ${
                      isDark ? 'text-amber-300' : 'text-sky-700'
                    }`}
                  >
                    {t(portfolioData.ui.valueCard.role, language)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t(portfolioData.ui.hud.close, language)}
                  className={`rounded-xl p-1.5 transition ${
                    isDark
                      ? 'text-slate-300 hover:bg-white/10 hover:text-white'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Availability Badge */}
              <div
                className={`mt-4 inline-flex items-start gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-semibold leading-snug ${
                  isDark
                    ? 'border-emerald-400/25 bg-emerald-500/10 text-emerald-200'
                    : 'border-emerald-500/25 bg-emerald-50 text-emerald-800'
                }`}
              >
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                <span>{t(portfolioData.ui.quickContact.availabilityBadge, language)}</span>
              </div>

              {/* Primary One-Click Copy Email Box */}
              <div
                className={`mt-4 flex items-center justify-between gap-2 rounded-2xl border p-3 ${
                  isDark
                    ? 'border-white/10 bg-slate-900/80'
                    : 'border-slate-200 bg-slate-50/90'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isDark ? 'bg-amber-500/15 text-amber-300' : 'bg-sky-100 text-sky-700'
                    }`}
                  >
                    <Mail className="h-4 w-4" />
                  </div>
                  <span className="truncate font-mono text-xs font-medium">{email}</span>
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    copied
                      ? 'bg-emerald-600 text-white'
                      : isDark
                        ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>{t(portfolioData.ui.quickContact.copiedLabel, language)}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{t(portfolioData.ui.hud.copyEmail, language)}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Direct External Links: LinkedIn & GitHub */}
              <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                <a
                  href={portfolioData.profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                    isDark
                      ? 'border-white/15 bg-white/5 text-slate-100 hover:bg-white/10'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300 hover:bg-sky-50/40'
                  }`}
                >
                  <Linkedin className="h-4 w-4 text-sky-600" />
                  <span>LinkedIn</span>
                  <ExternalLink className="h-3 w-3 opacity-60" />
                </a>

                <a
                  href={portfolioData.profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                    isDark
                      ? 'border-white/15 bg-white/5 text-slate-100 hover:bg-white/10'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <Github className="h-4 w-4" />
                  <span>GitHub</span>
                  <ExternalLink className="h-3 w-3 opacity-60" />
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
