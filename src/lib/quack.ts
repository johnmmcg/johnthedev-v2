/* A real mallard, quacking. Three quacks from "Mallard Duck Quack Flying Away" by
   WavJunction.com (freesound.org/s/456770, CC0), half a second apart in one file. They
   play in turn, lower and softer than they were recorded: the duck was all in the range
   the ear finds sharpest. Each is a little different from the last. */
import file from "../assets/sounds/quacks.mp3?url";

const QUACKS = 3;
const APART = 0.5;
/** Slower is lower: about three and a half half steps down. */
const PITCH = 0.82;
/** Hz. The edge above this is rounded off. */
const SOFTEN = 1500;
const LOUD = 0.7;
/** Seconds. Eases in, so it never starts with a snap. */
const EASE_IN = 0.03;

let context: AudioContext | undefined;
let loaded: Promise<ArrayBuffer> | undefined;
let sound: AudioBuffer | undefined;
let next = 0;

/** Fetches the sound ahead of the first press. */
export function loadQuack() {
  loaded ??= fetch(file).then((response) => response.arrayBuffer());
  // Offline, most likely. The next press tries again.
  loaded.catch(() => (loaded = undefined));
  return loaded;
}

export async function quack() {
  // Safari only starts sound inside the press itself, so this comes before any waiting.
  context ??= new AudioContext();
  if (context.state !== "running") void context.resume();
  try {
    /* A copy: decoding empties what it is given. */
    sound ??= await context.decodeAudioData((await loadQuack()).slice(0));
  } catch {
    return;
  }
  const voice = new AudioBufferSourceNode(context, {
    buffer: sound,
    playbackRate: PITCH * (0.97 + Math.random() * 0.06),
  });
  const soft = new BiquadFilterNode(context, {
    type: "lowpass",
    frequency: SOFTEN,
    Q: 0,
  });
  const level = new GainNode(context, { gain: 0 });
  level.gain.setValueAtTime(0, context.currentTime);
  level.gain.linearRampToValueAtTime(LOUD, context.currentTime + EASE_IN);
  voice.connect(soft).connect(level).connect(context.destination);
  voice.start(0, next * APART, APART);
  next = (next + 1) % QUACKS;
}
