/**
 * All sound effects are synthesised at runtime with the Web Audio API — no audio files,
 * nothing to license.
 */
export type Sfx = 'click' | 'ageUp' | 'win' | 'hurt' | 'contract' | 'death' | 'deny' | 'record' | 'rise';

let ctx: AudioContext | null = null;
let muted = false;

export function setMuted(m: boolean) {
  muted = m;
}

function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType, vol: number, when = 0, slideTo?: number) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + when;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

function noise(dur: number, vol: number, when = 0) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + when;
  const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = a.createBufferSource();
  const g = a.createGain();
  const f = a.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 900;
  g.gain.value = vol;
  src.buffer = buf;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t0);
}

export function play(s: Sfx) {
  if (muted) return;
  switch (s) {
    case 'click': return tone(520, 0.05, 'square', 0.04);
    case 'deny': return tone(140, 0.12, 'square', 0.05);
    case 'ageUp': tone(330, 0.08, 'triangle', 0.08); return tone(495, 0.12, 'triangle', 0.08, 0.07);
    case 'win': tone(440, 0.08, 'sawtooth', 0.05); tone(660, 0.08, 'sawtooth', 0.05, 0.08); return tone(880, 0.16, 'sawtooth', 0.05, 0.16);
    case 'hurt': noise(0.25, 0.25); return tone(180, 0.25, 'sawtooth', 0.06, 0, 60);
    case 'contract': tone(110, 0.6, 'sine', 0.12, 0, 55); return tone(220, 0.5, 'triangle', 0.04, 0.1, 147);
    case 'death': tone(220, 0.4, 'sawtooth', 0.07, 0, 110); tone(165, 0.5, 'sawtooth', 0.07, 0.35, 70); return noise(0.8, 0.15, 0.3);
    case 'record': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, 'square', 0.05, i * 0.1)); return;
    case 'rise': tone(60, 0.9, 'sawtooth', 0.08, 0, 240); return noise(0.5, 0.2);
  }
}
