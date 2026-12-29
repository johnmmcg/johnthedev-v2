/* Plays the line of music over John's head. Each note lights up as it sounds, he changes
   with every bar, and it ends the way a perfect board does in the game. */
import { Timers } from "../../../lib/demo";
import { play, type Note } from "../../../lib/imprint";

/** Seconds a beat lasts. */
const BEAT = 0.3;
const BAR = 4;
const CHAIN = 8;
/* What the game plays for a perfect board: pitch and beat. It waits a moment first. */
const HOLD = 0.8;
const FLOURISH = [
  [0, 0],
  [7, 0.25],
  [16, 0.5],
  [19, 0.75],
  [12, 1.5],
];
type Pose = "joy" | "cue" | "hold" | "finale";

function start(scene: HTMLElement) {
  const button = scene.querySelector<HTMLElement>("[data-play]")!;
  const score = scene.querySelector<HTMLElement>(".score")!;
  const john = scene.querySelector<HTMLElement>("[data-pose]")!;
  const heads = [...scene.querySelectorAll<SVGElement>("[data-note]")];
  const lights = [...scene.querySelectorAll("[data-light]")];
  /* The agents' heads are drawn after all the black ones, and the lights as they sound. */
  heads.sort((a, b) => Number(a.dataset.beat) - Number(b.dataset.beat));
  const beats = heads.map((head) => Number(head.dataset.beat));
  const end = Math.ceil(beats.at(-1)!);

  const timers = new Timers();
  let stop: (() => void) | undefined;
  /** Goes up with every press, so one that is still starting knows it is out of date. */
  let turn = 0;

  const pose = (name: Pose) => (john.dataset.pose = name);
  const near = () => scene.toggleAttribute("data-near", true);
  const light = (i: number, on: boolean) => {
    heads[i].toggleAttribute("data-lit", on);
    lights[i].toggleAttribute("data-lit", on);
  };
  function rest() {
    turn++;
    timers.clear();
    stop?.();
    stop = undefined;
    heads.forEach((_, i) => light(i, false));
    scene.removeAttribute("data-playing");
    scene.removeAttribute("data-second");
    button.setAttribute("aria-label", "Play the music");
  }

  async function begin() {
    rest();
    const mine = turn;
    near();
    pose("joy");
    scene.toggleAttribute("data-playing", true);
    button.setAttribute("aria-label", "Stop the music");

    const line: Note[] = heads.map(({ dataset }, i) => ({
      pitch: Number(dataset.note),
      at: beats[i] * BEAT,
      loud: Number(dataset.loud),
      // The game leans on the fourth link of a chain.
      long: beats[i] % CHAIN === 3,
    }));
    const close = (end + HOLD - 1) * BEAT;
    const flourish = FLOURISH.map(([pitch, beat], i) => ({
      pitch,
      at: close + beat * BEAT,
      loud: 0.9,
      long: i === FLOURISH.length - 1,
    }));
    const halt = await play([...line, ...flourish]);
    if (mine !== turn) return halt();
    stop = halt;

    line.forEach(({ at }, i) => {
      timers.after(at * 1000, () => light(i, true));
      timers.after((at + BEAT * 0.8) * 1000, () => light(i, false));
    });
    for (let beat = BAR; beat < end; beat += BAR) {
      timers.after(beat * BEAT * 1000, () =>
        pose((beat / BAR) % 2 ? "cue" : "joy"),
      );
    }
    /* It turns as the last note before it fades, so the next one is there in time. */
    timers.after((2 * BAR - 0.4) * BEAT * 1000, () =>
      scene.toggleAttribute("data-second", true),
    );
    timers.after(close * 1000, () => {
      pose("finale");
      heads.forEach((_, i) => light(i, true));
    });
    timers.after((close + 1.5 * BEAT + 1.2) * 1000, () => {
      rest();
      pose("joy");
    });
  }

  function press() {
    if (!scene.hasAttribute("data-playing")) return void begin();
    rest();
    pose("hold");
    timers.after(1100, () => pose("joy"));
  }

  button.addEventListener("click", press);
  score.addEventListener("click", press);
  scene.addEventListener("pointerenter", near);
  button.addEventListener("focus", near);
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting || !scene.hasAttribute("data-playing")) return;
    rest();
    pose("joy");
  }).observe(scene);
}

document.querySelectorAll<HTMLElement>("[data-conducting]").forEach(start);
