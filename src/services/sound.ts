// Простейшие звуковые эффекты на WebAudio. Работают только если
// в настройках включён звук (useShellStore.menuSettings.soundOn).

import { useShellStore } from '@/store/useShellStore';

let ctx: AudioContext | null = null;

type SfxKind = 'click' | 'buy' | 'open' | 'error';

const TONES: Record<SfxKind, { freq: number; dur: number; type: OscillatorType }> = {
  click: { freq: 320, dur: 0.07, type: 'square' },
  buy: { freq: 520, dur: 0.12, type: 'triangle' },
  open: { freq: 240, dur: 0.1, type: 'sine' },
  error: { freq: 140, dur: 0.15, type: 'sawtooth' },
};

export function sfx(kind: SfxKind): void {
  if (!useShellStore.getState().menuSettings.soundOn) return;
  try {
    if (!ctx) {
      const Ctor = window.AudioContext
        ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      ctx = new Ctor();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    const tone = TONES[kind];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = tone.type;
    osc.frequency.value = tone.freq;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + tone.dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + tone.dur);
  } catch {
    // звук не критичен — молча игнорируем ошибки
  }
}
