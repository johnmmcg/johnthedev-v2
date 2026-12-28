/* A real mallard, quacking. Three quacks from "Mallard Duck Quack Flying Away" by
   WavJunction.com (freesound.org/s/456770, CC0), half a second apart in one file. They
   play in turn, each a little higher or lower than it was recorded. */
import file from "../assets/sounds/quacks.mp3?url";

const QUACKS = 3;
const APART = 0.5;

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
    playbackRate: 0.96 + Math.random() * 0.08,
  });
  voice.connect(context.destination);
  voice.start(0, next * APART, APART);
  next = (next + 1) % QUACKS;
}
