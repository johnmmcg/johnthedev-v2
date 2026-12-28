/* A duck's quack, made on the spot so there is no file to download: a buzzy tone that
   rises and falls, through three resonances that open and close like a bill. Each one is
   a little higher or lower than the last. */
let context: AudioContext | undefined;

const LASTS = 0.26;
/** Where each resonance starts, opens to and closes at, in hertz. */
const BILL = [
  { path: [650, 1150, 800], width: 5, level: 1 },
  { path: [1500, 2050, 1650], width: 7, level: 0.55 },
  { path: [2700, 3100, 2800], width: 8, level: 0.16 },
];

export function quack(
  audio: BaseAudioContext = (context ??= new AudioContext()),
) {
  if (audio instanceof AudioContext && audio.state !== "running") {
    void audio.resume();
  }
  const start = audio.currentTime + 0.01;
  const pitch = 0.94 + Math.random() * 0.12;
  const glide = (param: AudioParam, [from, open, close]: number[]) => {
    param.setValueAtTime(from, start);
    param.exponentialRampToValueAtTime(open, start + 0.06);
    param.exponentialRampToValueAtTime(close, start + LASTS);
  };

  const voice = new OscillatorNode(audio, { type: "sawtooth" });
  glide(
    voice.frequency,
    [205, 268, 172].map((hertz) => hertz * pitch),
  );
  // The rasp.
  const rasp = new OscillatorNode(audio, { type: "triangle", frequency: 58 });
  const depth = new GainNode(audio, { gain: 0.3 });
  const throat = new GainNode(audio, { gain: 0.7 });
  rasp.connect(depth).connect(throat.gain);
  voice.connect(throat);

  const out = new GainNode(audio, { gain: 0 });
  out.gain.setValueAtTime(0.0001, start);
  out.gain.exponentialRampToValueAtTime(1.4, start + 0.022);
  out.gain.setValueAtTime(1.4, start + 0.13);
  out.gain.linearRampToValueAtTime(0, start + LASTS);
  for (const { path, width, level } of BILL) {
    const bill = new BiquadFilterNode(audio, { type: "bandpass", Q: width });
    glide(bill.frequency, path);
    throat
      .connect(bill)
      .connect(new GainNode(audio, { gain: level }))
      .connect(out);
  }
  out.connect(audio.destination);

  for (const tone of [voice, rasp]) {
    tone.start(start);
    tone.stop(start + LASTS + 0.02);
  }
}
