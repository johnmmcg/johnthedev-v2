/* Motion for the six title scenes.

   A scene that moves registers itself from its own <script>:

     import { registerScene } from "../../../lib/scenes";
     registerScene("lead", (scene) => ({
       enter({ reduced }) { ... },
       leave() { ... },
     }));

   enter() runs once the scene has arrived. `instant` is true on the first load, when
   there was no wipe. `reduced` is true with reduced motion: go straight to the end
   state, nothing travels.
   leave() runs once the scene is covered. Clear every timer and put the scene back as
   it was, because the next visit starts over.
   They always come in pairs. Going away and back before the scene was covered runs
   neither, and a scene that was left before it arrived gets neither.

   Looping motion stops while the stage has data-paused (it is off screen):
     :global([data-paused]) .steam { animation-play-state: paused } */
import type { TitleId } from "../data/site";

export type SceneHooks = {
  enter?: (arrival: Arrival) => void;
  leave?: () => void;
};

type Arrival = { instant: boolean; reduced: boolean };

const scenes = new Map<TitleId, SceneHooks>();
/** Scenes that have entered and not left. Two for a moment, while one covers the other. */
const entered = new Map<TitleId, Arrival>();

export function registerScene(
  title: TitleId,
  setup: (scene: HTMLElement) => SceneHooks,
) {
  const scene = document.querySelector<HTMLElement>(`[data-scene="${title}"]`);
  if (!scene) return;
  const hooks = setup(scene);
  scenes.set(title, hooks);
  // The first scene can arrive before its own script has loaded.
  const arrival = entered.get(title);
  if (arrival) hooks.enter?.(arrival);
}

/* For the stage only. */
export function enterScene(title: TitleId, arrival: Arrival) {
  if (entered.has(title)) return;
  entered.set(title, arrival);
  scenes.get(title)?.enter?.(arrival);
}
export function leaveScene(title: TitleId) {
  if (entered.delete(title)) scenes.get(title)?.leave?.();
}
