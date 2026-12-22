/**
 * Optional, ultra-subtle ambient audio generated with the Web Audio API.
 * Nothing is created until the visitor explicitly switches audio ON, so the
 * default page load stays silent and autoplay-safe.
 */

let ctx = null;
let master = null;
let enabled = false;
let built = false;
let suspendTimer = 0;
const sources = [];

function build() {
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return false;

  ctx = new AudioCtor();
  master = ctx.createGain();
  master.gain.value = 0.0001;
  master.connect(ctx.destination);

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 260;
  lowpass.Q.value = 0.6;
  lowpass.connect(master);

  const voice = (freq, gainValue, type = 'sine') => {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.value = gainValue;
    osc.connect(gain);
    gain.connect(lowpass);
    osc.start();
    sources.push(osc, gain);
    return gain;
  };

  voice(55, 0.32);
  const fifth = voice(82.41, 0.1);
  voice(110.2, 0.045);

  // slow breathing on the fifth
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.06;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.04;
  lfo.connect(lfoGain);
  lfoGain.connect(fifth.gain);
  lfo.start();
  sources.push(lfo, lfoGain);

  // brown-noise solar wind
  const length = Math.floor(ctx.sampleRate * 3);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.1;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  const noiseGain = ctx.createGain();
  noiseGain.gain.value = 0.2;
  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = 'lowpass';
  noiseFilter.frequency.value = 420;
  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(master);
  noise.start();
  sources.push(noise, noiseGain, noiseFilter);

  built = true;
  return true;
}

export async function enableAmbient() {
  try {
    if (!built && !build()) return false;
    enabled = true;
    window.clearTimeout(suspendTimer);
    if (ctx.state === 'suspended') await ctx.resume();
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setTargetAtTime(0.24, t, 0.9);
    return true;
  } catch {
    return false;
  }
}

export function disableAmbient() {
  enabled = false;
  if (!ctx || !master) return;
  try {
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setTargetAtTime(0.0001, t, 0.22);
    suspendTimer = window.setTimeout(() => {
      if (!enabled && ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
    }, 1000);
  } catch {
    /* audio teardown must never break the UI */
  }
}

export function isAudioEnabled() {
  return enabled;
}

/** Soft mechanical focuser click. */
export function playFocusTick(strength = 1) {
  if (!enabled || !ctx || ctx.state !== 'running') return;
  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1650, t);
    osc.frequency.exponentialRampToValueAtTime(740, t + 0.028);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.045 * strength, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.05);
  } catch {
    /* ignore */
  }
}

/** Two-note confirmation when the focuser reaches ∞. */
export function playLockChime() {
  if (!enabled || !ctx || ctx.state !== 'running') return;
  try {
    [880, 1320].forEach((freq, index) => {
      const t = ctx.currentTime + index * 0.09;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.05, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.55);
    });
  } catch {
    /* ignore */
  }
}
