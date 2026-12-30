import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PhotoBoothLightbox } from './components/common/AfterWorkMedia';
import { BottomDock } from './components/hud/BottomDock';
import { Preloader } from './components/hud/Preloader';
import { Toast } from './components/hud/Toast';
import { TopBarHUD } from './components/hud/TopBarHUD';
import { SceneCanvas } from './components/scene/SceneCanvas';
import { AtsResumeModal } from './components/views/AtsResumeModal';
import { ClassicView } from './components/views/ClassicView';
import { QuickContactModal } from './components/views/QuickContactModal';
import { ZoneDrawer } from './components/views/ZoneDrawer';
import { getZoneById, portfolioData } from './data/portfolioData';
import { AppMode, Language, ViewMode, ZoneId } from './types/portfolio';
import { detectWebGLSupport } from './utils/webgl';

export const App: React.FC = () => {
  const webglInfo = useMemo(() => detectWebGLSupport(), []);

  const [mode, setMode] = useState<AppMode>('work');
  const [language, setLanguage] = useState<Language>('en');
  const [viewMode, setViewMode] = useState<ViewMode>(webglInfo.supported ? '3d' : 'classic');
  const [selectedZone, setSelectedZone] = useState<ZoneId | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [autoRotatePaused, setAutoRotatePaused] = useState(false);
  const [atsOpen, setAtsOpen] = useState(false);
  const [quickContactOpen, setQuickContactOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const [sceneProgress, setSceneProgress] = useState<number>(webglInfo.supported ? 15 : 0);
  const [preloaderDismissed, setPreloaderDismissed] = useState<boolean>(!webglInfo.supported);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const handleNotify = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleModeChange = useCallback((nextMode: AppMode) => {
    setMode(nextMode);
    if (nextMode === 'work') {
      setLightboxIndex(null);
    } else {
      // Smoothly close drawer if switching into 18:30 while an ambient-only zone (Zone 2 or 3) is open
      setSelectedZone((current) => {
        if (!current) return null;
        if (!getZoneById(current).afterWorkActive) {
          setResetSignal((n) => n + 1);
          return null;
        }
        return current;
      });
    }
  }, []);

  const handleProgress = useCallback((percent: number) => {
    setSceneProgress((prev) => Math.max(prev, percent));
    if (percent >= 100) {
      setPreloaderDismissed(true);
    }
  }, []);

  const handleSkipToClassic = useCallback(() => {
    setPreloaderDismissed(true);
    setSelectedZone(null);
    setViewMode('classic');
  }, []);

  const handleToggleViewMode = useCallback(() => {
    setViewMode((prev) => {
      if (prev === '3d') {
        setSelectedZone(null);
        return 'classic';
      }
      if (!webglInfo.supported) {
        return 'classic';
      }
      return '3d';
    });
  }, [webglInfo.supported]);

  const handleSelectZone = useCallback((zone: ZoneId | null) => {
    setSelectedZone(zone);
    if (zone === null) {
      setResetSignal((n) => n + 1);
    }
  }, []);

  const handleResetOverview = useCallback(() => {
    setSelectedZone(null);
    setResetSignal((n) => n + 1);
  }, []);

  const showPreloader = viewMode === '3d' && !preloaderDismissed;

  return (
    <div className="relative min-h-full w-full">
      <Preloader
        visible={showPreloader}
        progress={sceneProgress}
        webglSupported={webglInfo.supported}
        isConstrainedViewport={webglInfo.isConstrainedViewport}
        language={language}
        onSkipToClassic={handleSkipToClassic}
      />

      <TopBarHUD
        mode={mode}
        language={language}
        viewMode={viewMode}
        selectedZone={selectedZone}
        webglSupported={webglInfo.supported}
        onModeChange={handleModeChange}
        onLanguageChange={setLanguage}
        onViewModeToggle={handleToggleViewMode}
        onOpenAtsModal={() => setAtsOpen(true)}
        onOpenQuickContact={() => setQuickContactOpen(true)}
        onResetOverview={handleResetOverview}
      />

      {viewMode === '3d' && webglInfo.supported ? (
        <>
          <SceneCanvas
            mode={mode}
            language={language}
            selectedZone={selectedZone}
            resetSignal={resetSignal}
            autoRotatePaused={autoRotatePaused}
            sceneReady={preloaderDismissed}
            onSelectZone={handleSelectZone}
            onProgress={handleProgress}
            onFallbackToClassic={handleSkipToClassic}
          />

          <ZoneDrawer
            zoneId={selectedZone}
            mode={mode}
            language={language}
            disableEscClose={atsOpen || quickContactOpen || lightboxIndex !== null}
            onSelectZone={handleSelectZone}
            onOpenLightbox={setLightboxIndex}
            onClose={() => handleSelectZone(null)}
            onNotify={handleNotify}
          />

          <BottomDock
            mode={mode}
            language={language}
            selectedZone={selectedZone}
            autoRotatePaused={autoRotatePaused}
            onSelectZone={handleSelectZone}
            onToggleAutoRotate={() => setAutoRotatePaused((p) => !p)}
          />
        </>
      ) : (
        <ClassicView
          mode={mode}
          language={language}
          onSwitchToWork={() => handleModeChange('work')}
          onOpenLightbox={setLightboxIndex}
          onNotify={handleNotify}
        />
      )}

      <AtsResumeModal
        open={atsOpen}
        language={language}
        onClose={() => setAtsOpen(false)}
        onNotify={handleNotify}
      />

      <QuickContactModal
        open={quickContactOpen}
        mode={mode}
        language={language}
        onClose={() => setQuickContactOpen(false)}
        onNotify={handleNotify}
      />

      <PhotoBoothLightbox
        photos={portfolioData.afterWork.photoBooth.photos}
        activeIndex={lightboxIndex}
        language={language}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />

      <Toast message={toastMessage} mode={mode} />
    </div>
  );
};

export default App;
