/* Plays the line of music over John's head. Each note bounces as it is heard: the sound's
   own clock moves the picture, so the two can't drift apart. */
import { play, type Note, type Playing } from "../../../lib/imprint";

/** Seconds a beat lasts. */
const BEAT = 0.3;
/** Beats in a chain, as the game plays it. Two bars, and all a phone shows at once. */
const CHAIN = 8;

function start(scene: HTMLElement) {
  const button = scene.querySelector<HTMLElement>("[data-play]")!;
  /* The black notes and the agents, in the order they sound. */
  const heads = [...scene.querySelectorAll<SVGElement>("[data-note]")].sort(
    (a, b) => Number(a.dataset.beat) - Number(b.dataset.beat),
  );
  const line: Note[] = heads.map(({ dataset }, i) => ({
    pitch: Number(dataset.note),
    at: Number(dataset.beat) * BEAT,
    loud: Number(dataset.loud),
    // The game holds the fourth link of a chain, and here the last note rings out.
    long: Number(dataset.beat) % CHAIN === 3 || i === heads.length - 1,
  }));
  const end = line.at(-1)!.at + 0.7;

  let music: Playing | undefined;
  let playing = false;
  let starting = false;
  let frame = 0;

  function show(on: boolean) {
    playing = on;
    scene.toggleAttribute("data-playing", on);
    button.setAttribute(
      "aria-label",
      on ? "Pause the music" : "Play the music",
    );
  }

  function follow() {
    const now = music!.heard();
    line.forEach(({ at }, i) =>
      heads[i].toggleAttribute("data-lit", now >= at && now < at + 0.4),
    );
    // It turns as the last note before it fades, so the next one is there in time.
    scene.toggleAttribute("data-second", now > (CHAIN - 0.4) * BEAT);
    if (now < end) frame = requestAnimationFrame(follow);
    else {
      scene.removeAttribute("data-second");
      void music!.end();
      music = undefined;
      show(false);
    }
  }

  async function go() {
    show(true);
    if (starting) return;
    starting = true;
    if (music) await music.resume();
    else music = await play(line);
    starting = false;
    // Someone may have paused it while it was starting.
    if (!playing) return void music.pause();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(follow);
  }
  function pause() {
    cancelAnimationFrame(frame);
    show(false);
    void music?.pause();
  }

  button.addEventListener("click", () => (playing ? pause() : void go()));
  new IntersectionObserver((entries) => {
    if (playing && !entries.at(-1)!.isIntersecting) pause();
  }).observe(scene);
}

document.querySelectorAll<HTMLElement>("[data-conducting]").forEach(start);
