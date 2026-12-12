/**
 * VIP HELL — sound engine.
 * Everything is synthesised with WebAudio: no audio files, nothing to download.
 * Low drone · two-beat heart · whisper sweeps · door · footsteps · bell.
 * `setTension()` moves the whole bed with the story.
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let wet: GainNode | null = null;
let droneStops: Array<() => void> = [];
let noiseCache: AudioBuffer | null = null;
let running = false;
let heartTimer: ReturnType<typeof setTimeout> | null = null;
let tension = 0.3;

function context(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (ctx) return ctx;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  ctx = new Ctor();
  return ctx;
}

function noise(c: AudioContext): AudioBuffer {
  if (noiseCache) return noiseCache;
  const len = Math.floor(c.sampleRate * 4);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  noiseCache = buf;
  return buf;
}

function impulse(c: AudioContext): ConvolverNode {
  const seconds = 3.1;
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch += 1) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i += 1) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4);
    }
  }
  const conv = c.createConvolver();
  conv.buffer = buf;
  return conv;
}

export function startAmbience(volume = 0.24) {
  const c = context();
  if (!c || running) return;
  void c.resume();

  master = c.createGain();
  master.gain.value = 0;
  master.connect(c.destination);

  wet = c.createGain();
  wet.gain.value = 0.42;
  wet.connect(impulse(c)).connect(master);

  const layers: Array<[number, OscillatorType, number, number]> = [
    [38.9, "sine", 0.34, 0.031],
    [58.27, "sine", 0.2, 0.052],
    [116.5, "triangle", 0.05, 0.083],
  ];

  for (const [freq, type, level, lfoRate] of layers) {
    const osc = c.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;

    const gain = c.createGain();
    gain.gain.value = level;

    const lfo = c.createOscillator();
    lfo.frequency.value = lfoRate;
    const lfoGain = c.createGain();
    lfoGain.gain.value = 0.8;
    lfo.connect(lfoGain).connect(gain.gain);

    osc.connect(gain);
    gain.connect(master);
    const send = c.createGain();
    send.gain.value = 0.3;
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

  // air
  const air = c.createBufferSource();
  air.buffer = noise(c);
  air.loop = true;
  const airFilter = c.createBiquadFilter();
  airFilter.type = "bandpass";
  airFilter.frequency.value = 280;
  airFilter.Q.value = 0.55;
  const airGain = c.createGain();
  airGain.gain.value = 0.2;
  air.connect(airFilter).connect(airGain).connect(master);
  air.start();
  droneStops.push(() => {
    try {
      air.stop();
    } catch {
      /* noop */
    }
  });

  master.gain.setValueAtTime(0, c.currentTime);
  master.gain.linearRampToValueAtTime(volume, c.currentTime + 3);
  running = true;
  scheduleHeart();
}

export function stopAmbience() {
  const c = ctx;
  if (!c || !master) return;
  if (heartTimer) {
    clearTimeout(heartTimer);
    heartTimer = null;
  }
  const m = master;
  m.gain.cancelScheduledValues(c.currentTime);
  m.gain.setValueAtTime(m.gain.value, c.currentTime);
  m.gain.linearRampToValueAtTime(0, c.currentTime + 0.8);
  const stops = droneStops;
  droneStops = [];
  setTimeout(() => {
    stops.forEach((fn) => fn());
    try {
      m.disconnect();
    } catch {
      /* noop */
    }
  }, 900);
  master = null;
  wet = null;
  running = false;
}

export function isRunning() {
  return running;
}

/** 0 = calm, 1 = the corridor is closing in. */
export function setTension(value: number) {
  tension = Math.max(0.1, Math.min(1, value));
  const c = ctx;
  if (!c || !master) return;
  master.gain.cancelScheduledValues(c.currentTime);
  master.gain.linearRampToValueAtTime(0.18 + tension * 0.14, c.currentTime + 1.6);
}

/** Two-beat heart. Doubles as the "attention" cue during holds. */
export function heartbeatPulse(strength = tension) {
  const c = ctx;
  if (!c || !master) return;
  const now = c.currentTime;
  const beat = (offset: number, amp: number) => {
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(68, now + offset);
    osc.frequency.exponentialRampToValueAtTime(33, now + offset + 0.17);
    const g = c.createGain();
    g.gain.setValueAtTime(0, now + offset);
    g.gain.linearRampToValueAtTime(amp, now + offset + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.36);
    osc.connect(g).connect(master!);
    osc.start(now + offset);
    osc.stop(now + offset + 0.42);
  };
  beat(0, 0.4 * strength);
  beat(0.2, 0.28 * strength);
}

function scheduleHeart() {
  if (heartTimer) clearTimeout(heartTimer);
  const tick = () => {
    if (!running) return;
    heartbeatPulse(tension);
    const delay = 1500 - tension * 640 + Math.random() * 180;
    heartTimer = setTimeout(tick, delay);
  };
  heartTimer = setTimeout(tick, 1100);
}

/** A filtered whisper — used when the hotel answers. */
export function whisperSweep(strength = 0.5) {
  const c = ctx;
  if (!c || !master) return;
  const now = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noise(c);

  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 10;
  bp.frequency.setValueAtTime(2600, now);
  bp.frequency.exponentialRampToValueAtTime(320, now + 1.3);

  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 200;

  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(0.28 * strength, now + 0.12);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

  src.connect(hp).connect(bp).connect(g);
  g.connect(master);
  if (wet) g.connect(wet);
  src.start(now);
  src.stop(now + 1.5);
}

export function doorCreak() {
  const c = ctx;
  if (!c || !master) return;
  const now = c.currentTime;

  const osc = c.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(84, now);
  osc.frequency.linearRampToValueAtTime(126, now + 1.8);

  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(480, now);
  filter.frequency.linearRampToValueAtTime(200, now + 1.8);
  filter.Q.value = 7;

  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(0.06, now + 0.9);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);

  osc.connect(filter).connect(g).connect(master);
  osc.start(now);
  osc.stop(now + 2.2);
}

export function footsteps(count = 2) {
  const c = ctx;
  if (!c || !master) return;
  const now = c.currentTime;
  for (let i = 0; i < count; i += 1) {
    const offset = i * 0.54;
    const src = c.createBufferSource();
    src.buffer = noise(c);
    src.playbackRate.value = 0.75 + Math.random() * 0.3;

    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 340;

    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, now + offset);
    g.gain.linearRampToValueAtTime(0.14, now + offset + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.26);

    src.connect(lp).connect(g);
    g.connect(master);
    if (wet) g.connect(wet);
    src.start(now + offset);
    src.stop(now + offset + 0.32);
  }
}

/** The last page: a low bell with a long tail. */
export function judgmentToll() {
  const c = ctx;
  if (!c || !master) return;
  const now = c.currentTime;
  [52, 78, 104, 156].forEach((freq, i) => {
    const osc = c.createOscillator();
    osc.type = i > 1 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(freq, now);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.11 / (i + 1), now + 0.06 + i * 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 5);
    osc.connect(g);
    g.connect(master!);
    if (wet) g.connect(wet);
    osc.start(now);
    osc.stop(now + 5.2);
  });
}

/** A soft impact when a decision lands. */
export function thump(strength = 0.7) {
  const c = ctx;
  if (!c || !master) return;
  const now = c.currentTime;
  const osc = c.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(72, now);
  osc.frequency.exponentialRampToValueAtTime(29, now + 0.26);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(0.45 * strength, now + 0.016);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
  osc.connect(g).connect(master);
  osc.start(now);
  osc.stop(now + 0.55);
}
