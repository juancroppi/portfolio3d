import { lazy, Suspense, useEffect, useState } from 'react';
import { AmbientMusicController } from './audio/ambientMusic';
import { GameCanvas } from './game/GameCanvas';
import { DiagnosticsPanel } from './diagnostics/DiagnosticsPanel';
import { detectWebGL } from './device/webgl';
import { useDeviceEnvironment } from './hooks/useDeviceEnvironment';
import { useInputBindings } from './hooks/useInputBindings';
import { useDocumentMeta } from './i18n/useDocumentMeta';
import { useAppViewStore } from './state/appViewStore';
import { useDiagnosticsStore } from './state/diagnosticsStore';
import { ContentModal } from './ui/ContentModal';
import { ControlsHint } from './ui/ControlsHint';
import { InteractionPrompt } from './ui/InteractionPrompt';
import { LanguageButton } from './ui/LanguageButton';
import { LoadingScreen } from './ui/LoadingScreen';
import { SettingsMenu } from './ui/SettingsMenu';
import { TouchControls } from './ui/TouchControls';
import { TourCompass } from './ui/TourCompass';
import { WebGLFallback } from './ui/WebGLFallback';
import { WelcomeScreen } from './ui/WelcomeScreen';
import styles from './App.module.css';

const TechnicalPortfolioView = lazy(() =>
  import('./ui/TechnicalPortfolioView').then((m) => ({ default: m.TechnicalPortfolioView })),
);

/**
 * Composición de la aplicación. Sin lógica de juego: gestiona la pantalla de inicio,
 * la vista clásica de detalle técnico y la escena 3D interactiva.
 */
export default function App() {
  const [capability] = useState(detectWebGL);
  const view = useAppViewStore((s) => s.view);

  useInputBindings();
  useDeviceEnvironment();
  useDocumentMeta();

  // Sin WebGL, el panel no debe tapar la navegación alternativa: arranca colapsado.
  useEffect(() => {
    if (!capability.supported) useDiagnosticsStore.getState().setPanelOpen(false);
  }, [capability.supported]);

  return (
    <main className={styles.app}>
      <AmbientMusicController />
      {capability.supported ? (
        <>
          <GameCanvas />
          <LoadingScreen />
          {view === 'welcome' && <WelcomeScreen webglSupported />}
          {view === 'portfolio' && (
            <Suspense fallback={null}>
              <TechnicalPortfolioView />
            </Suspense>
          )}
          {view === 'playing' && (
            <>
              <TourCompass />
              <SettingsMenu />
              <InteractionPrompt />
              <ContentModal />
              <TouchControls />
              <ControlsHint />
              <LanguageButton placement="hud" />
              <DiagnosticsPanel capability={capability} />
            </>
          )}
        </>
      ) : (
        <>
          <WebGLFallback reason={capability.reason} />
          <DiagnosticsPanel capability={capability} />
        </>
      )}
    </main>
  );
}
