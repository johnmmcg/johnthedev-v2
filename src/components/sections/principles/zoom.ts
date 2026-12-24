/* Zooming into the wall, and back out.

   There is one camera move. The wall, the doorway and the "My principles" link are the
   real ones on the homepage, and they move as the camera would see them. The letters are
   the big ones of the close-up from the first frame, starting at the size and place of the
   small ones, so a letter is never drawn twice and nothing shows through it. At the end
   the close-up's own wall, which looks the same, takes over.

   Every piece of a move has the same length on the clock (a delay, the motion, a rest), so
   turning back midway is the same move run backward from where it is.

   The address is /principles#ownership while zoomed in. Back, Escape and "Homepage" all go
   through the browser's history, and `popstate` does the moving. */
import { reducedMotion } from "../../../lib/motion";
import { startPages } from "./pages";

const ZOOM = { start: 0, length: 680, easing: "cubic-bezier(0.6, 0, 0.12, 1)" };
const FILL = "cubic-bezier(0.22, 1, 0.36, 1)";

type Part = { start: number; length: number; easing?: string };
type Piece = {
  el: Element;
  /** How it looks on the homepage, and up close. */
  far: Keyframe;
  near: Keyframe;
  in: Part;
  out: Part;
};
type Box = { x: number; y: number; w: number; h: number };

const boxOf = (el: Element): Box => {
  const { left, top, width, height } = el.getBoundingClientRect();
  return { x: left, y: top, w: width, h: height };
};
/** The transform that draws a box where another one is. Both have the same shape. */
const onto = (from: Box, to: Box, rotate = "0deg") =>
  `translate(${to.x + to.w / 2 - from.x - from.w / 2}px, ${
    to.y + to.h / 2 - from.y - from.h / 2
  }px) scale(${to.w / from.w}) rotate(${rotate})`;
const STAY = "translate(0px, 0px) scale(1) rotate(0deg)";
const px = (n: number) => `${n}px`;
/** The black line and the white mat of a print, for when it is drawn `scale` times as big. */
const edge = (print: Element, scale = 1): Keyframe => {
  const { borderTopWidth, paddingTop } = getComputedStyle(print);
  return {
    borderWidth: px(parseFloat(borderTopWidth) / scale),
    padding: px(parseFloat(paddingTop) / scale),
  };
};

export function startZoom(section: HTMLElement) {
  const find = (selector: string) =>
    section.querySelector<HTMLElement>(selector)!;
  const all = (selector: string) => [
    ...section.querySelectorAll<HTMLElement>(selector),
  ];
  const dialog = find("[data-zoomed]") as HTMLDialogElement;
  const frames = all("[data-frame]");
  const small = {
    wall: find("[data-wall]"),
    top: find("[data-top]"),
    door: find("[data-door]"),
  };
  const big = {
    wall: find("dialog [data-wall]"),
    top: find("dialog [data-top]"),
    pager: find("dialog [data-pager]"),
    prints: all("dialog [data-print]"),
    words: all("dialog [data-words]"),
  };
  const pages = startPages(find("dialog [data-close-up]"));

  let goal: "far" | "near" = "far";
  let moves: Animation[] = [];
  let opener = frames[0];
  let width = 0;
  let leaving = false;

  // ---------- the move ----------
  function pieces(): Piece[] {
    const at = pages.current();
    const letters = frames.map(boxOf);
    const prints = big.prints.map(boxOf);
    const [from, to] = [letters[at], prints[at]];
    const zoom = to.w / from.w;
    const { innerWidth, innerHeight } = window;
    const seen = ({ x, y, w, h }: Box): Box => ({
      x: to.x + (x - from.x) * zoom,
      y: to.y + (y - from.y) * zoom,
      w: w * zoom,
      h: h * zoom,
    });
    const list: Piece[] = [];
    const add = (el: Element, far: Keyframe, near: Keyframe, parts = {}) =>
      list.push({ el, far, near, in: ZOOM, out: ZOOM, ...parts });

    // The wall grows to the close-up's wall, floor and baseboard with it.
    const room = boxOf(small.wall.offsetParent!);
    const sides = (wall: HTMLElement): Keyframe => {
      const { x, y, w, h } = boxOf(wall);
      const style = getComputedStyle(wall);
      return {
        inset: "auto",
        left: px(x - room.x),
        top: px(y - room.y),
        width: px(w),
        height: px(h),
        borderRadius: style.borderTopLeftRadius,
        "--floor": style.getPropertyValue("--floor"),
        "--ledge": style.getPropertyValue("--ledge"),
      };
    };
    add(small.wall, sides(small.wall), sides(big.wall));

    const door = boxOf(small.door);
    const doorSeen = seen(door);
    doorSeen.x = Math.max(doorSeen.x, innerWidth + 16);
    add(small.door, { transform: STAY }, { transform: onto(door, doorSeen) });

    const top = boxOf(small.top);
    add(small.top, { transform: STAY }, { transform: onto(top, seen(top)) });
    add(
      small.top,
      { opacity: 1 },
      { opacity: 0 },
      { in: { start: 0, length: 200 }, out: { start: 400, length: 260 } },
    );

    big.prints.forEach((print, i) => {
      const box = prints[i];
      // Beside the one you picked, in both places: it stays beside it. A letter that hangs
      // somewhere else up close leaves with the doorway and comes back with its words.
      const beside =
        box.w > 0 &&
        Math.abs(box.y - to.y) < 2 &&
        Math.abs(letters[i].y - from.y) < letters[i].h / 2;
      frames[i].toggleAttribute("data-lifted", beside);
      if (beside) {
        const small = frames[i].firstElementChild!;
        const { rotate } = getComputedStyle(small);
        const turn = rotate === "none" ? "0deg" : rotate;
        add(
          print,
          {
            transform: onto(box, letters[i], turn),
            ...edge(small, letters[i].w / box.w),
          },
          { transform: STAY, ...edge(print) },
        );
        return;
      }
      const away = seen(letters[i]);
      if (letters[i].x > from.x + 1) away.x = Math.max(away.x, innerWidth + 16);
      else if (letters[i].x < from.x - 1) away.x = Math.min(away.x, -away.w);
      if (letters[i].y > from.y + 1)
        away.y = Math.max(away.y, innerHeight + 16);
      else if (letters[i].y < from.y - 1) away.y = Math.min(away.y, -away.h);
      add(
        frames[i],
        { transform: STAY },
        { transform: onto(letters[i], away) },
      );
      // Its edge ends up as thin as the one beside it.
      const small = frames[i].firstElementChild!;
      add(small, edge(small), edge(big.prints[at], zoom));
      if (box.w) fill(print, 480);
    });

    // Then the details fill in.
    const lower = "translateY(0.875rem)";
    function fill(el: Element, start: number, transform = lower) {
      add(
        el,
        { opacity: 0, transform },
        { opacity: 1, transform: "none" },
        {
          in: { start, length: 380, easing: FILL },
          out: { start: 0, length: 160 },
        },
      );
    }
    big.words.forEach((words, i) => fill(words, 430 + i * 50));
    fill(big.top, 430, "none");
    fill(big.pager, 430);

    // The header covers what is scrolled under it until that has turned into wall.
    const bar = document.querySelector<HTMLElement>("[data-bar]")!;
    const parts = {
      in: { start: 140, length: 140 },
      out: { start: 360, length: 120 },
    };
    for (const el of [bar, document.querySelector("[data-menu-button]")!]) {
      const { opacity } = getComputedStyle(el);
      add(el, { opacity }, { opacity: 0 }, parts);
    }
    add(
      dialog,
      { clipPath: `inset(${px(bar.offsetHeight)} 0 0)` },
      { clipPath: "inset(0 0 0)" },
      parts,
    );
    return list;
  }

  function play(list: Piece[]) {
    const closing = goal === "far";
    const part = (piece: Piece) => (closing ? piece.out : piece.in);
    const end = Math.max(
      ...list.map((piece) => part(piece).start + part(piece).length),
    );
    moves = list.map((piece) => {
      const { start, length, easing = "linear" } = part(piece);
      const states = [piece.far, piece.near];
      return piece.el.animate(closing ? states.reverse() : states, {
        delay: start,
        duration: length,
        endDelay: end - start - length,
        easing,
        fill: "both",
      });
    });
    moves[0].onfinish = arrived;
  }

  const focusName = (i: number) =>
    pages.ones[i]
      .querySelector<HTMLElement>("[data-name-of]")!
      .focus({ preventScroll: true });

  function arrived() {
    if (goal === "far") dialog.close();
    for (const move of moves) move.cancel();
    moves = [];
    section.removeAttribute("data-moving");
    for (const frame of frames) frame.removeAttribute("data-lifted");
    if (goal === "near") {
      const at = pages.current();
      pages.show(at);
      // Closing and opening again midway can leave the focus on the page behind.
      if (!dialog.contains(document.activeElement)) focusName(at);
    }
    // Only now: a letter that is still hidden can't take focus.
    else opener.focus({ preventScroll: true });
  }

  function move(to: "far" | "near", start: () => void) {
    if (goal === to) return;
    goal = to;
    if (moves.length) {
      // Midway: turn around.
      for (const animation of moves) {
        animation.updatePlaybackRate(-animation.playbackRate);
      }
      return;
    }
    start();
    if (reducedMotion()) {
      const part = { start: 0, length: 160 };
      const far = { opacity: 0 };
      play([{ el: dialog, far, near: { opacity: 1 }, in: part, out: part }]);
      return;
    }
    section.dataset.moving = "";
    play(pieces());
  }

  const open = (i: number) =>
    move("near", () => {
      width = window.innerWidth;
      dialog.showModal();
      dialog.scrollTop = 0;
      pages.show(i);
      pages.ones[i].scrollIntoView({ block: "nearest", behavior: "instant" });
      focusName(i);
    });

  const close = () =>
    move("far", () => {
      // Turning the phone moves everything on the homepage, so find the wall again.
      const { top, bottom } = section.getBoundingClientRect();
      const lost = bottom < 120 || top > window.innerHeight - 120;
      if (lost || width !== window.innerWidth) {
        section.scrollIntoView({ block: "center", behavior: "instant" });
      }
    });

  // ---------- ways in ----------
  for (const link of all("a[data-zoom]")) {
    link.addEventListener("click", (event) => {
      if (event.button || event.metaKey || event.ctrlKey) return;
      if (event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (goal === "near") return;
      opener = link;
      const { hash, pathname } = link as HTMLAnchorElement;
      history.pushState({ principles: true }, "", pathname + hash);
      open(pages.indexOf(hash));
    });
  }

  // ---------- ways out ----------
  function leave() {
    if (leaving || !history.state?.principles) return;
    leaving = true;
    history.back();
  }
  window.addEventListener("popstate", () => {
    leaving = false;
    // Next the browser scrolls to where it remembers this page. Measure after that.
    requestAnimationFrame(() => {
      if (history.state?.principles) open(pages.indexOf(location.hash));
      else close();
    });
  });
  find("dialog [data-leave]").addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    leave();
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    leave();
  });
  // The browser may close a dialog without asking.
  dialog.addEventListener("close", () => {
    if (goal === "far" || dialog.open) return;
    goal = "far";
    arrived();
    leave();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth !== width) moves[0]?.finish();
  });
  // A scroll in here is not a scroll of the page (lib/jump.ts and lib/settle.ts).
  for (const type of [
    "wheel",
    "touchstart",
    "touchmove",
    "touchend",
    "touchcancel",
    "keydown",
  ]) {
    dialog.addEventListener(type, (event) => event.stopPropagation(), {
      passive: true,
    });
  }
}
