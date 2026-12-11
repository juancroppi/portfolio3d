import { useEffect } from 'react';
import { useAppViewStore } from '../state/appViewStore';
import { useSettingsStore } from '../state/settingsStore';

/**
 * Motor ligero de música ambiental de exploración (Web Audio API, 0 archivos externos).
 * Genera acordes cálidos suaves + notas melódicas tipo piano eléctrico/kalimba en bucle infinito.
 */
class AmbientExplorationAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private stepTimer: number | null = null;
  private running = false;
  private volume = 0.25;
  private stepIndex = 0;

  // Progresión serena en Do mayor (Cmaj7 -> Am7 -> Fmaj7 -> G6) en Hz
  private readonly chords: readonly (readonly number[])[] = [
    [261.63, 329.63, 392.0, 493.88], // Cmaj7
    [220.0, 261.63, 329.63, 392.0], // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 329.63], // G6
  ];

  // Notas melódicas pentatónicas suaves por paso (null = silencio respirado)
  private readonly melody: readonly (number | null)[] = [
    523.25, null, 659.25, 587.33, 523.25, null, 440.0, null,
    392.0, null, 523.25, null, 587.33, 659.25, null, null,
    523.25, null, 440.0, 392.0, 329.63, null, 392.0, null,
    440.0, null, 523.25, null, 392.0, null, null, null,
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.masterGain && this.running) {
      const now = this.ctx.currentTime;
      const target = this.volume <= 0.001 ? 0.0001 : this.volume * 0.35;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(target, now, 0.12);
    }
  }

  public start(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {
        // Se reanudará en la próxima interacción del usuario.
      });
    }

    if (this.running) {
      this.setVolume(this.volume);
      return;
    }

    this.running = true;
    this.setVolume(this.volume);
    this.tick();
    // Un paso cada 800 ms (75 BPM tranquilos), bucle infinito
    this.stepTimer = window.setInterval(() => this.tick(), 800);
  }

  public stop(): void {
    this.running = false;
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.25);
    }
  }

  private tick(): void {
    if (!this.running || !this.ctx || !this.masterGain || this.ctx.state !== 'running') return;
    if (this.volume <= 0.001) {
      this.stepIndex = (this.stepIndex + 1) % this.melody.length;
      return;
    }

    const now = this.ctx.currentTime;

    // Cada 8 pasos (6.4 s) entra un acorde pad cálido nuevo
    if (this.stepIndex % 8 === 0) {
      const chordIdx = Math.floor(this.stepIndex / 8) % this.chords.length;
      this.playPadChord(this.chords[chordIdx], now, 6.6);
    }

    // Nota melódica suave
    const note = this.melody[this.stepIndex];
    if (note) {
      this.playBellNote(note, now, 1.9);
    }

    this.stepIndex = (this.stepIndex + 1) % this.melody.length;
  }

  private playPadChord(freqs: readonly number[], startTime: number, duration: number): void {
    if (!this.ctx || !this.masterGain) return;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 650;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(0.16, startTime + 1.4);
    env.gain.setValueAtTime(0.14, startTime + duration - 1.6);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    filter.connect(env);
    env.connect(this.masterGain);

    for (const freq of freqs) {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);
      osc.connect(filter);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    }
  }

  private playBellNote(freq: number, startTime: number, duration: number): void {
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(0.22, startTime + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(env);
    env.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }
}

const ambientAudio = new AmbientExplorationAudio();

/**
 * Componente sin UI que enciende la música de exploración al entrar al mundo 3D
 * y la detiene al volver al inicio o a la vista técnica.
 */
export function AmbientMusicController() {
  const view = useAppViewStore((s) => s.view);
  const musicVolume = useSettingsStore((s) => s.musicVolume);

  useEffect(() => {
    ambientAudio.setVolume(musicVolume);
  }, [musicVolume]);

  useEffect(() => {
    if (view !== 'playing') {
      ambientAudio.stop();
      return;
    }

    ambientAudio.start();

    // Si el navegador bloqueó el audio antes de un gesto, reintenta en la primera interacción.
    const unlock = () => ambientAudio.start();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });

    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      ambientAudio.stop();
    };
  }, [view]);

  return null;
}
