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

   On touch, give the card a touch-action of pan-y pinch-zoom or the page can't scroll. */
import { motionQuery, reducedMotion } from "./motion";

const CONTROLS = "button, a, input, select, textarea";
const clamp = (n: number) => Math.max(-1, Math.min(1, n));

export function startLean(
  card: HTMLElement,
  { may = () => true }: { may?: () => boolean } = {},
) {
  const still = card.parentElement!;
  let finger: number | null = null;

  const pose = (how: "follow" | "held" | "settle", x = 0, y = 0) => {
    card.dataset.lean = how;
    card.style.setProperty("--lean-x", x.toFixed(3));
    card.style.setProperty("--lean-y", y.toFixed(3));
    card.style.setProperty("--light", Math.min(1, Math.hypot(x, y)).toFixed(3));
  };
  const toward = (event: PointerEvent, how: "follow" | "held") => {
    if (reducedMotion() || !may()) return;
    const { left, top, width, height } = still.getBoundingClientRect();
    pose(
      how,
      clamp(((event.clientX - left) / width) * 2 - 1),
      clamp(((event.clientY - top) / height) * 2 - 1),
    );
  };
  const settle = () => {
    finger = null;
    if (card.dataset.lean) pose("settle");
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
}
