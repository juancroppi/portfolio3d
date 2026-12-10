import { useEffect, useState } from 'react';
import { Loader } from '@react-three/drei';
import { GameCanvas } from './game/GameCanvas';
import { DiagnosticsPanel } from './diagnostics/DiagnosticsPanel';
import { detectWebGL } from './device/webgl';
import { useDeviceEnvironment } from './hooks/useDeviceEnvironment';
import { useInputBindings } from './hooks/useInputBindings';
import { useAppViewStore } from './state/appViewStore';
import { useDiagnosticsStore } from './state/diagnosticsStore';
import { ContentModal } from './ui/ContentModal';
import { ControlsHint } from './ui/ControlsHint';
import { InteractionPrompt } from './ui/InteractionPrompt';
import { SettingsMenu } from './ui/SettingsMenu';
import { TechnicalPortfolioView } from './ui/TechnicalPortfolioView';
import { TouchControls } from './ui/TouchControls';
import { WebGLFallback } from './ui/WebGLFallback';
import { WelcomeScreen } from './ui/WelcomeScreen';
import styles from './App.module.css';

/**
 * Composición de la aplicación. Sin lógica de juego: gestiona la pantalla de inicio,
 * la vista clásica de detalle técnico y la escena 3D interactiva.
 */
export default function App() {
  const [capability] = useState(detectWebGL);
  const view = useAppViewStore((s) => s.view);

  useInputBindings();
  useDeviceEnvironment();

  // Sin WebGL, el panel no debe tapar la navegación alternativa: arranca colapsado.
  useEffect(() => {
    if (!capability.supported) useDiagnosticsStore.getState().setPanelOpen(false);
  }, [capability.supported]);

  return (
    <main className={styles.app}>
      {capability.supported ? (
        <>
          <GameCanvas />
          <Loader />
          {view === 'welcome' && <WelcomeScreen webglSupported />}
          {view === 'portfolio' && <TechnicalPortfolioView webglSupported />}
          {view === 'playing' && (
            <>
              <SettingsMenu />
              <InteractionPrompt />
              <ContentModal />
              <TouchControls />
              <ControlsHint />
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
