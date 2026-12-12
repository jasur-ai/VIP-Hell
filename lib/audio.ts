/**
 * VIP HELL — sound engine.
 * Every sound is synthesised with WebAudio: no audio files, nothing to download.
 * Low drone + heartbeat + whisper sweep + door + footsteps + bell.
 */

type Ctx = AudioContext;

let ctx: Ctx | null = null;
let master: GainNode | null = null;
let wet: GainNode | null = null;
let droneStops: Array<() => void> = [];
let noiseBufferCache: AudioBuffer | null = null;
let running = false;
let heartTimer: ReturnType<typeof setInterval> | null = null;
let intensity = 0.35;

function AC(): Ctx | null {
  if (typeof window === "undefined") return null;
  if (ctx) return ctx;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  ctx = new Ctor();
  return ctx;
}

function noise(context: Ctx): AudioBuffer {
  if (noiseBufferCache) return noiseBufferCache;
  const len = Math.floor(context.sampleRate * 4);
  const buffer = context.createBuffer(1, len, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  noiseBufferCache = buffer;
  return buffer;
}

/** Small convolution reverb — the sense of a room. */
function reverb(context: Ctx): ConvolverNode {
  const seconds = 2.6;
  const len = Math.floor(context.sampleRate * seconds);
  const impulse = context.createBuffer(2, len, context.sampleRate);
  for (let ch = 0; ch < 2; ch += 1) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
  }
  const conv = context.createConvolver();
  conv.buffer = impulse;
  return conv;
}

export function startAmbience(volume = 0.22) {
  const context = AC();
  if (!context || running) return;
  void context.resume();

  master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);

  const conv = reverb(context);
  wet = context.createGain();
  wet.gain.value = 0.38;
  wet.connect(conv).connect(master);

  // --- low drone: three layers, breathing slowly
  const layers: Array<[number, OscillatorType, number, number]> = [
    [41.2, "sine", 0.3, 0.045],
    [61.74, "sine", 0.18, 0.071],
    [110.5, "triangle", 0.06, 0.11],
  ];
  for (const [freq, type, gainValue, lfoRate] of layers) {
    const osc = context.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;

    const gain = context.createGain();
    gain.gain.value = gainValue;

    const lfo = context.createOscillator();
    lfo.frequency.value = lfoRate;
    const lfoGain = context.createGain();
    lfoGain.gain.value = 0.9;
    lfo.connect(lfoGain).connect(gain.gain);

    osc.connect(gain);
    gain.connect(master);
    const send = context.createGain();
    send.gain.value = 0.32;
    gain.connect(send).connect(wet);

    osc.start();
    lfo.start();
    droneStops.push(() => {
      try {
        osc.stop();
        lfo.stop();
      } catch {
        /* noop */
      }
    });
  }

  // --- air / static
  const air = context.createBufferSource();
  air.buffer = noise(context);
  air.loop = true;
  const airFilter = context.createBiquadFilter();
  airFilter.type = "bandpass";
  airFilter.frequency.value = 320;
  airFilter.Q.value = 0.6;
  const airGain = context.createGain();
  airGain.gain.value = 0.16;
  air.connect(airFilter).connect(airGain).connect(master);
  air.start();
  droneStops.push(() => {
    try {
      air.stop();
    } catch {
      /* noop */
    }
  });

  master.gain.setValueAtTime(0, context.currentTime);
  master.gain.linearRampToValueAtTime(volume, context.currentTime + 2.4);
  running = true;
  scheduleHeart();
}

export function stopAmbience() {
  const context = ctx;
  if (!context || !master) return;
  if (heartTimer) {
    clearInterval(heartTimer);
    heartTimer = null;
  }
  const m = master;
  m.gain.cancelScheduledValues(context.currentTime);
  m.gain.setValueAtTime(m.gain.value, context.currentTime);
  m.gain.linearRampToValueAtTime(0, context.currentTime + 0.6);
  const stops = droneStops;
  droneStops = [];
  setTimeout(() => {
    stops.forEach((fn) => fn());
    try {
      m.disconnect();
    } catch {
      /* noop */
    }
  }, 700);
  master = null;
  wet = null;
  running = false;
}

export function isRunning() {
  return running;
}

export function setIntensity(value: number) {
  intensity = Math.max(0.1, Math.min(1, value));
}

/** Two-beat heartbeat — the metronome of the whole experience. */
function heartbeat(strength = intensity) {
  const context = ctx;
  if (!context || !master) return;
  const now = context.currentTime;
  const beat = (offset: number, amp: number) => {
    const osc = context.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(64, now + offset);
    osc.frequency.exponentialRampToValueAtTime(34, now + offset + 0.16);
    const g = context.createGain();
    g.gain.setValueAtTime(0, now + offset);
    g.gain.linearRampToValueAtTime(amp, now + offset + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.34);
    osc.connect(g).connect(master!);
    osc.start(now + offset);
    osc.stop(now + offset + 0.4);
  };
  beat(0, 0.42 * strength);
  beat(0.19, 0.3 * strength);
}

function scheduleHeart() {
  if (heartTimer) clearInterval(heartTimer);
  const tick = () => {
    if (!running) return;
    heartbeat(intensity);
    const delay = 1250 - intensity * 520 + Math.random() * 140;
    heartTimer = setTimeout(tick, delay) as unknown as ReturnType<typeof setInterval>;
  };
  heartTimer = setTimeout(tick, 900) as unknown as ReturnType<typeof setInterval>;
}

/** A filtered whisper sweep — plays when the hotel answers. */
export function whisperSweep(strength = 0.55) {
  const context = ctx;
  if (!context || !master) return;
  const now = context.currentTime;
  const src = context.createBufferSource();
  src.buffer = noise(context);

  const bp = context.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 9;
  bp.frequency.setValueAtTime(2400, now);
  bp.frequency.exponentialRampToValueAtTime(340, now + 1.2);

  const hp = context.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 180;

  const g = context.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(0.3 * strength, now + 0.1);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

  src.connect(hp).connect(bp).connect(g);
  g.connect(master);
  if (wet) g.connect(wet);
  src.start(now);
  src.stop(now + 1.45);
}

/** A door creak — the moment the reader steps inside. */
export function doorCreak() {
  const context = ctx;
  if (!context || !master) return;
  const now = context.currentTime;

  const osc = context.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(88, now);
  osc.frequency.linearRampToValueAtTime(132, now + 1.6);

  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(520, now);
  filter.frequency.linearRampToValueAtTime(220, now + 1.6);
  filter.Q.value = 6;

  const g = context.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(0.07, now + 0.8);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);

  osc.connect(filter).connect(g).connect(master);
  osc.start(now);
  osc.stop(now + 2);
}

/** Footsteps for the corridor transitions. */
export function footsteps(count = 3) {
  const context = ctx;
  if (!context || !master) return;
  const now = context.currentTime;
  for (let i = 0; i < count; i += 1) {
    const offset = i * 0.52;
    const src = context.createBufferSource();
    src.buffer = noise(context);
    src.playbackRate.value = 0.8 + Math.random() * 0.3;

    const lp = context.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 380;

    const g = context.createGain();
    g.gain.setValueAtTime(0.0001, now + offset);
    g.gain.linearRampToValueAtTime(0.16, now + offset + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.24);

    src.connect(lp).connect(g);
    g.connect(master);
    if (wet) g.connect(wet);
    src.start(now + offset);
    src.stop(now + offset + 0.3);
  }
}

/** A low bell with a long tail — the ending. */
export function judgmentToll() {
  const context = ctx;
  if (!context || !master) return;
  const now = context.currentTime;
  [55, 82.4, 110, 164.8].forEach((freq, i) => {
    const osc = context.createOscillator();
    osc.type = i > 1 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(freq, now);
    const g = context.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.12 / (i + 1), now + 0.05 + i * 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);
    osc.connect(g);
    g.connect(master!);
    if (wet) g.connect(wet);
    osc.start(now);
    osc.stop(now + 4.4);
  });
}

/** A soft hit when a choice is taken. */
export function thump(strength = 0.7) {
  const context = ctx;
  if (!context || !master) return;
  const now = context.currentTime;
  const osc = context.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(70, now);
  osc.frequency.exponentialRampToValueAtTime(30, now + 0.25);
  const g = context.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(0.5 * strength, now + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
  osc.connect(g).connect(master);
  osc.start(now);
  osc.stop(now + 0.5);
}
