/** WebAudio orqali dahshat muhiti — tashqi audio fayl kerak emas. */

type Ctx = AudioContext & { _vipHell?: boolean };

let ctx: Ctx | null = null;
let master: GainNode | null = null;
let droneNodes: OscillatorNode[] = [];
let noiseSource: AudioBufferSourceNode | null = null;
let running = false;

function getCtx(): Ctx | null {
  if (typeof window === "undefined") return null;
  if (ctx) return ctx;
  const AC =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC() as Ctx;
  return ctx;
}

function noiseBuffer(context: AudioContext): AudioBuffer {
  const length = context.sampleRate * 4;
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  return buffer;
}

export function startAmbience(volume = 0.16) {
  const context = getCtx();
  if (!context || running) return;
  void context.resume();

  master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);
  master.gain.linearRampToValueAtTime(volume, context.currentTime + 3.5);

  // past chastotali drone
  const freqs = [55, 82.41, 110.5];
  droneNodes = freqs.map((f, index) => {
    const osc = context.createOscillator();
    osc.type = index === 2 ? "triangle" : "sine";
    osc.frequency.value = f;
    const gain = context.createGain();
    gain.gain.value = index === 2 ? 0.08 : 0.22;

    const lfo = context.createOscillator();
    lfo.frequency.value = 0.06 + index * 0.031;
    const lfoGain = context.createGain();
    lfoGain.gain.value = 1.4 + index;
    lfo.connect(lfoGain).connect(osc.frequency);
    lfo.start();

    osc.connect(gain).connect(master!);
    osc.start();
    return osc;
  });

  // havo shovqini
  const noise = context.createBufferSource();
  noise.buffer = noiseBuffer(context);
  noise.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 420;
  filter.Q.value = 0.7;
  const noiseGain = context.createGain();
  noiseGain.gain.value = 0.22;
  noise.connect(filter).connect(noiseGain).connect(master);
  noise.start();
  noiseSource = noise;

  running = true;
}

export function stopAmbience() {
  if (!ctx || !master) return;
  const context = ctx;
  master.gain.cancelScheduledValues(context.currentTime);
  master.gain.linearRampToValueAtTime(0, context.currentTime + 0.8);
  const currentMaster = master;
  setTimeout(() => {
    droneNodes.forEach((n) => {
      try {
        n.stop();
      } catch {
        /* allaqachon to'xtagan */
      }
    });
    try {
      noiseSource?.stop();
    } catch {
      /* allaqachon to'xtagan */
    }
    currentMaster.disconnect();
  }, 900);
  droneNodes = [];
  noiseSource = null;
  master = null;
  running = false;
}

export function isRunning() {
  return running;
}

/** Yurak urishi — javob berganda. */
export function thump(strength = 0.5) {
  const context = ctx;
  if (!context || !master || !running) return;
  const now = context.currentTime;

  const osc = context.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(58, now);
  osc.frequency.exponentialRampToValueAtTime(32, now + 0.22);

  const gain = context.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.5 * strength, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

  osc.connect(gain).connect(master);
  osc.start(now);
  osc.stop(now + 0.45);
}

/** Dahshatli "shivirlash" — filtrdan o'tgan shovqin portlashi. */
export function whisperSweep() {
  const context = ctx;
  if (!context || !master || !running) return;
  const now = context.currentTime;

  const src = context.createBufferSource();
  src.buffer = noiseBuffer(context);
  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 6;
  filter.frequency.setValueAtTime(1600, now);
  filter.frequency.exponentialRampToValueAtTime(280, now + 1.1);

  const gain = context.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.32, now + 0.12);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);

  src.connect(filter).connect(gain).connect(master);
  src.start(now);
  src.stop(now + 1.4);
}
