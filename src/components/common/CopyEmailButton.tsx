import React, { useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { portfolioData, t } from '../../data/portfolioData';
import { AppMode, Language } from '../../types/portfolio';
import { assembleEmail, copyTextToClipboard } from '../../utils/contact';

interface CopyEmailButtonProps {
  language: Language;
  mode?: AppMode;
  onNotify: (message: string) => void;
  showAddress?: boolean;
  compact?: boolean;
  customLabel?: string;
}

export const CopyEmailButton: React.FC<CopyEmailButtonProps> = ({
  language,
  mode = 'work',
  onNotify,
  showAddress = false,
  compact = false,
  customLabel,
}) => {
  const [copied, setCopied] = useState(false);
  const email = assembleEmail(portfolioData.profile.emailParts);
  const isDark = mode === 'afterwork';

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(email);
    if (ok) {
      setCopied(true);
      onNotify(t(portfolioData.ui.hud.emailCopied, language));
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      onNotify(t(portfolioData.ui.hud.emailCopyFailed, language));
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-2 rounded-xl border font-medium transition ${
        compact ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-xs sm:text-sm'
      } ${
        isDark
          ? 'border-amber-300/30 bg-amber-500/15 text-amber-100 hover:bg-amber-500/25'
          : 'border-slate-200 bg-slate-900 text-white hover:bg-slate-800'
      }`}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-emerald-400" />
      ) : showAddress ? (
        <Mail className="h-3.5 w-3.5 opacity-80" />
      ) : (
        <Copy className="h-3.5 w-3.5 opacity-80" />
      )}
      <span>
        {customLabel
          ? customLabel
          : showAddress
            ? email
            : t(portfolioData.ui.hud.copyEmail, language)}
      </span>
    </button>
  );
};
