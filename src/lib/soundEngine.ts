const SOUND_KEY = 'typingghost-sound-on';
let audioCtx: AudioContext | null = null;
let lastTickAt = 0;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (audioCtx) {
    if (audioCtx.state === 'suspended') void audioCtx.resume().catch(() => {});
    return audioCtx;
  }
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  audioCtx = new Ctx();
  return audioCtx;
}

export function isSoundEnabled(
  storage: Pick<Storage, 'getItem'> | null = typeof localStorage !== 'undefined' ? localStorage : null,
): boolean {
  try {
    return storage?.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setSoundEnabled(
  on: boolean,
  storage: Pick<Storage, 'setItem'> | null = typeof localStorage !== 'undefined' ? localStorage : null,
): void {
  try {
    storage?.setItem(SOUND_KEY, on ? 'on' : 'off');
  } catch {
    // ignore
  }
}

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.06, endFreq?: number) {
  if (!isSoundEnabled()) return;
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  } catch {
    // ignore
  }
}

export function playKeyTick(): void {
  const now = performance.now();
  if (now - lastTickAt < 35) return;
  lastTickAt = now;
  const pitch = 520 + Math.floor(Math.random() * 80);
  playTone(pitch, 0.035, 'triangle', 0.035);
}

export function playMistakeThud(): void {
  playTone(150, 0.08, 'sine', 0.08, 85);
}

export function playOvertake(ahead: boolean): void {
  playTone(ahead ? 440 : 360, 0.14, 'sine', 0.07, ahead ? 680 : 220);
}

export function playFinishFanfare(won: boolean): void {
  if (won) {
    playTone(523.25, 0.12, 'triangle', 0.09, 659.25);
    window.setTimeout(() => playTone(783.99, 0.22, 'triangle', 0.09, 1046.5), 110);
  } else {
    playTone(392, 0.14, 'sine', 0.07, 440);
  }
}
