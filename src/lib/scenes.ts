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
   it was, because the next visit starts over. It can run without an enter() before it.

   Looping motion stops while the stage has data-paused (it is off screen):
     [data-paused] .steam { animation-play-state: paused } */
import type { TitleId } from "../data/site";

export type SceneHooks = {
  enter?: (how: { instant: boolean; reduced: boolean }) => void;
  leave?: () => void;
};

const scenes = new Map<TitleId, SceneHooks>();
let entered: { title: TitleId; instant: boolean; reduced: boolean } | undefined;

export function registerScene(
  title: TitleId,
  setup: (scene: HTMLElement) => SceneHooks,
) {
  const scene = document.querySelector<HTMLElement>(`[data-scene="${title}"]`);
  if (!scene) return;
  const hooks = setup(scene);
  scenes.set(title, hooks);
  // The first scene can arrive before its own script has loaded.
  if (entered?.title === title) hooks.enter?.(entered);
}

/* For the stage only. */
export function enterScene(
  title: TitleId,
  how: { instant: boolean; reduced: boolean },
) {
  entered = { title, ...how };
  scenes.get(title)?.enter?.(how);
}
export function leaveScene(title: TitleId) {
  if (entered?.title === title) entered = undefined;
  scenes.get(title)?.leave?.();
}
