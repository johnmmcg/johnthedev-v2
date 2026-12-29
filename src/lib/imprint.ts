/* unfurl's own voice, "imprint", the one every new player starts with: a soft press with a
   little paper in it. Ported from the game, with the way it mixes. */
const MIDDLE_C = 261.63;
/** What the game turns this voice up by. */
const LEVEL = 1.26;
const SILENT = 0.0001;

export interface Note {
  /** Half steps above middle C. */
  pitch: number;
  /** Seconds from the start. */
  at: number;
  /** 0 to 1. */
  loud: number;
  /** It rings on. */
  long?: boolean;
}

/** Plays the notes. Call it inside a click: a browser starts sound for nothing less. It
    resolves once the first note is on its way, to a function that stops them. */
export async function play(notes: Note[]) {
  const context = new AudioContext();
  // Safari only starts sound inside the press itself, so this comes before any waiting.
  await context.resume();

  const out = new GainNode(context, { gain: 0.55 });
  out
    .connect(new BiquadFilterNode(context, { frequency: 9500, Q: 0.5 }))
    .connect(
      new DynamicsCompressorNode(context, {
        threshold: -16,
        knee: 12,
        ratio: 6,
        attack: 0.003,
        release: 0.25,
      }),
    )
    .connect(context.destination);

  const hiss = new AudioBuffer({
    length: context.sampleRate / 10,
    sampleRate: context.sampleRate,
  });
  const grain = hiss.getChannelData(0);
  for (let i = 0; i < grain.length; i++) grain[i] = Math.random() * 2 - 1;

  /** Quick to its loudest, then away. */
  function swell(t: number, lasts: number, peak: number, attack: number) {
    const gain = new GainNode(context, { gain: 0 });
    gain.gain.setValueAtTime(SILENT, t);
    gain.gain.linearRampToValueAtTime(peak, t + attack);
    gain.gain.exponentialRampToValueAtTime(SILENT, t + lasts);
    gain.connect(out);
    return gain;
  }
  function tone(
    type: OscillatorType,
    frequency: number,
    t: number,
    lasts: number,
    peak: number,
  ) {
    const voice = new OscillatorNode(context, { type, frequency });
    voice.connect(swell(t, lasts, peak, 0.003));
    voice.start(t);
    voice.stop(t + lasts + 0.02);
  }
  function press(frequency: number, t: number, peak: number) {
    const voice = new AudioBufferSourceNode(context, { buffer: hiss });
    voice
      .connect(
        new BiquadFilterNode(context, { type: "bandpass", frequency, Q: 3 }),
      )
      .connect(swell(t, 0.012, peak, 0.001));
    voice.start(t);
    voice.stop(t + 0.03);
  }

  const start = context.currentTime + 0.02;
  for (const { pitch, at, loud, long } of notes) {
    const f = MIDDLE_C * 2 ** (pitch / 12);
    const v = loud * LEVEL;
    const lasts = long ? 0.6 : 0.12;
    tone("triangle", f, start + at, lasts, 0.3 * v);
    tone("sine", f * 2, start + at, lasts * 0.45, 0.05 * v);
    tone("sine", f / 2, start + at, 0.08, 0.1 * v);
    press(Math.min(8000, f * 4), start + at, 0.14 * v);
  }

  return () => {
    // A hard stop would click.
    out.gain.setTargetAtTime(0, context.currentTime, 0.015);
    window.setTimeout(() => void context.close(), 120);
  };
}
