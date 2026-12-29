/* A real rubber duck, squeezed once. It is "rubber duck -CsG-.wav" by csaszi
   (freesound.org/s/350917, CC0), pitched down a little over an octave and softened, since a
   small duck squeaks where the ear is sharpest. No two squeezes sound quite the same. */
import file from "../assets/sounds/squeak.mp3?url";

let context: AudioContext | undefined;
let loaded: Promise<ArrayBuffer> | undefined;
let sound: AudioBuffer | undefined;
/** What each duck is saying. */
const voices = new Map<HTMLElement, AudioBufferSourceNode>();
/** Each duck's last press, so only that one plays once the sound is here. */
const presses = new WeakMap<HTMLElement, symbol>();

/** Fetches the sound ahead of the first press. */
export function loadSqueak() {
  loaded ??= fetch(file).then((response) => response.arrayBuffer());
  // Offline, most likely. The next press tries again.
  loaded.catch(() => (loaded = undefined));
  return loaded;
}

/* One press is one squeak. A new one cuts off the last, and presses while the sound is
   still loading don't pile up. */
async function squeak(duck: HTMLElement, semitones: number) {
  const press = Symbol();
  presses.set(duck, press);
  // Safari only starts sound inside the press itself, so this comes before any waiting.
  context ??= new AudioContext();
  if (context.state !== "running") void context.resume();
  try {
    /* A copy: decoding empties what it is given. */
    sound ??= await context.decodeAudioData((await loadSqueak()).slice(0));
  } catch {
    return;
  }
  if (presses.get(duck) !== press) return;
  voices.get(duck)?.stop();
  const voice = new AudioBufferSourceNode(context, {
    buffer: sound,
    playbackRate: 2 ** (semitones / 12) * (0.96 + Math.random() * 0.08),
  });
  voices.set(duck, voice);
  voice.addEventListener("ended", () => {
    if (voices.get(duck) !== voice) return;
    voices.delete(duck);
    // With nothing left to play, it lets go of the speakers.
    if (!voices.size) void context?.suspend();
  });
  voice.connect(context.destination);
  voice.start();
}

/** Makes a button a rubber duck. `squeeze` moves it, and `semitones` is how much higher
    than the first duck it squeaks. */
export function startDuck(
  duck: HTMLElement,
  squeeze: () => void,
  semitones = 0,
) {
  duck.addEventListener("pointerenter", () => void loadSqueak());
  // A key held down is one press.
  duck.addEventListener("keydown", (event) => {
    if (event.repeat) event.preventDefault();
  });
  duck.addEventListener("click", ({ detail }) => {
    squeeze();
    void squeak(duck, semitones);
    // After a click or a tap the space bar goes back to scrolling the page.
    if (detail) duck.blur();
  });
}
