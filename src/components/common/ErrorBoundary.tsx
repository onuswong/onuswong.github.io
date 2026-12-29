import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, FileText } from 'lucide-react';
import { portfolioData, t } from '../../data/portfolioData';
import { Language } from '../../types/portfolio';

interface ErrorBoundaryProps {
  children: ReactNode;
  language: Language;
  onFallbackToClassic: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('3D Scene ErrorBoundary caught:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      const { language, onFallbackToClassic } = this.props;
      return (
        <div className="flex h-full w-full items-center justify-center bg-slate-950/90 p-6 text-slate-100">
          <div className="max-w-md rounded-2xl border border-slate-700/80 bg-slate-900/95 p-6 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-semibold">
              {t(portfolioData.ui.sections.sceneErrorTitle, language)}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {t(portfolioData.ui.sections.sceneErrorBody, language)}
            </p>
            <button
              type="button"
              onClick={onFallbackToClassic}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-400"
            >
              <FileText className="h-4 w-4" />
              {t(portfolioData.ui.preloader.openClassicNow, language)}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
