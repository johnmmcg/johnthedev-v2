/* A real rubber duck, squeezed once. It is "rubber duck -CsG-.wav" by csaszi
   (freesound.org/s/350917, CC0), pitched down a little over an octave and softened, since a
   small duck squeaks where the ear is sharpest. No two squeezes sound quite the same. */
import file from "../assets/sounds/squeak.mp3?url";

let context: AudioContext | undefined;
let loaded: Promise<ArrayBuffer> | undefined;
let sound: AudioBuffer | undefined;

/** Fetches the sound ahead of the first press. */
export function loadSqueak() {
  loaded ??= fetch(file).then((response) => response.arrayBuffer());
  // Offline, most likely. The next press tries again.
  loaded.catch(() => (loaded = undefined));
  return loaded;
}

export async function squeak() {
  // Safari only starts sound inside the press itself, so this comes before any waiting.
  context ??= new AudioContext();
  if (context.state !== "running") void context.resume();
  try {
    /* A copy: decoding empties what it is given. */
    sound ??= await context.decodeAudioData((await loadSqueak()).slice(0));
  } catch {
    return;
  }
  const voice = new AudioBufferSourceNode(context, {
    buffer: sound,
    playbackRate: 0.96 + Math.random() * 0.08,
  });
  voice.connect(context.destination);
  voice.start();
}
