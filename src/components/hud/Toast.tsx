import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { AppMode } from '../../types/portfolio';

interface ToastProps {
  message: string | null;
  mode: AppMode;
}

export const Toast: React.FC<ToastProps> = ({ message, mode }) => {
  const isDark = mode === 'afterwork';

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          className={`no-print pointer-events-none fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium shadow-lg backdrop-blur-md ${
            isDark
              ? 'border-amber-300/25 bg-slate-900/90 text-amber-100'
              : 'border-slate-200 bg-slate-900/90 text-white'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
