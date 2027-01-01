/* Turns a card over. The side that is up turns until it is edge on, and stops there. Only
   then does the other side turn in, from edge on. So neither side is ever past edge on,
   where its back would show, mirrored. One element that turns all the way, with its sides
   swapped halfway, showed that for a frame or two in Safari.

   At rest a side is flat, and the page hides the one that is down. */

const DURATION = 640;
/* cubic-bezier(.45, 0, .25, 1), cut where it is halfway. */
const HALFWAY = 0.3875;
const FIRST = "cubic-bezier(.5806, 0, .7419, .5)";
const SECOND = "cubic-bezier(.1633, .5, .3878, 1)";
/** The two halves as one, for what moves along with the card. */
export const TURN = {
  duration: DURATION,
  easing: "cubic-bezier(.45, 0, .25, 1)",
};

/** `back` turns it the other way, as it goes when it returns to its front. `depth` is a
    perspective() to put before the turn, and `away` how far back the card moves while it's on
    edge. About 1.4 times half its width keeps the near edge from ever standing taller than
    the card, so nothing around it has to make room. */
export function turnSides(
  leaving: HTMLElement,
  arriving: HTMLElement,
  { back = false, depth = "", away = "0px" } = {},
) {
  const at = (deg: number, visibility = "visible") => ({
    transform: `${depth} translateZ(${deg ? `calc(-1 * ${away})` : "0px"}) rotateY(${back ? -deg : deg}deg)`,
    visibility,
  });
  const offset = HALFWAY;
  return [
    leaving.animate(
      [
        { ...at(0), easing: FIRST },
        { ...at(90), offset },
        { ...at(90, "hidden"), offset },
        at(90, "hidden"),
      ],
      DURATION,
    ),
    arriving.animate(
      [
        at(-90, "hidden"),
        { ...at(-90, "hidden"), offset },
        { ...at(-90), offset, easing: SECOND },
        at(0),
      ],
      DURATION,
    ),
  ];
}
