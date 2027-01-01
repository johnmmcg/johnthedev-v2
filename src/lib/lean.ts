/* A card that leans toward the pointer, and rights itself when the pointer leaves. A mouse
   leans it by moving over it, a finger by pressing it. With reduced motion it stays flat.

     <div><div class="lean">…</div></div>   and import styles/lean.css
     startLean(card, { may })               `may` says whether it can lean right now

   The pointer is read on the element around the card, which has to be the card's size and
   stay still. Browsers lose track of the pointer on a card that is tilting under it.

   It sets three numbers on the card, which anything on it that catches the light can use:
     --lean-x, --lean-y                 the pointer, from the middle of the card, -1 to 1
     --light                            how far the card leans, 0 to 1
   and data-lean, which is "follow" for a mouse, "held" for a finger, "settle" on the way back.

   It gives back `show`, which tips the card one way and the other on its own, once, so its
   light is seen before anyone touches it, and `stop`. A pointer on the card takes over.

   On touch, give the card a touch-action of pan-y pinch-zoom or the page can't scroll. */
import { motionQuery, reducedMotion } from "./motion";

const CONTROLS = "button, a, input, select, textarea";
/** The card waits for what it is in to arrive, then tips. */
const SHOW_WAIT_MS = 260;
const SHOW_MS = 2800;
const clamp = (n: number) => Math.max(-1, Math.min(1, n));

export function startLean(
  card: HTMLElement,
  { may = () => true }: { may?: () => boolean } = {},
) {
  const still = card.parentElement!;
  let finger: number | null = null;
  let frame = 0;

  const pose = (how: "follow" | "held" | "settle", x = 0, y = 0) => {
    card.dataset.lean = how;
    card.style.setProperty("--lean-x", x.toFixed(3));
    card.style.setProperty("--lean-y", y.toFixed(3));
    card.style.setProperty("--light", Math.min(1, Math.hypot(x, y)).toFixed(3));
  };
  const toward = (event: PointerEvent, how: "follow" | "held") => {
    if (reducedMotion() || !may()) return;
    cancelAnimationFrame(frame);
    const { left, top, width, height } = still.getBoundingClientRect();
    pose(
      how,
      clamp(((event.clientX - left) / width) * 2 - 1),
      clamp(((event.clientY - top) / height) * 2 - 1),
    );
  };
  const settle = () => {
    finger = null;
    cancelAnimationFrame(frame);
    if (card.dataset.lean) pose("settle");
  };

  /** To the right, back through the middle, and to the left. It starts and ends at rest. */
  const show = () => {
    if (reducedMotion()) return;
    let start = 0;
    const step = (now: number) => {
      start ||= now + SHOW_WAIT_MS;
      const at = Math.max(0, Math.min(1, (now - start) / SHOW_MS));
      const much = Math.sin(Math.PI * at);
      const round = 2 * Math.PI * at;
      pose(
        "held",
        1.2 * much * Math.sin(round),
        -0.5 * much ** 2 * Math.cos(round),
      );
      if (at < 1) frame = requestAnimationFrame(step);
    };
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(step);
  };

  still.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    if ((event.target as Element).closest(CONTROLS)) return;
    finger = event.pointerId;
    toward(event, "follow");
  });
  still.addEventListener("pointermove", (event) => {
    if (event.pointerType === "mouse") toward(event, "follow");
    else if (event.pointerId === finger) toward(event, "held");
  });
  for (const type of ["pointerup", "pointercancel"] as const) {
    still.addEventListener(type, (event) => {
      if (event.pointerId === finger) settle();
    });
  }
  // A finger leaves when something around the card takes over its drag.
  still.addEventListener("pointerleave", settle);
  motionQuery.addEventListener("change", settle);
  return { show, stop: settle };
}
