/* The share dialog: fetched the first time someone presses Share, then kept.

   It is a real <dialog>, so Escape closes it and the page behind it is out of reach. A
   press outside the panel, the close button and the browser's Back (lib/sheet-history.ts)
   close it too, and focus goes back to the button that opened it. On a phone it can be dragged down to close too
   (lib/sheet-drag.ts).

   The card in it tips once as it opens, to show its foil, leans (lib/lean.ts), turns over on a press or on "Turn it over", and on
   its back the code grows when pressed, so a phone across a table can read it. */
import styles from "../styles/share.css?url";
import { startLean } from "./lean";
import { reducedMotion } from "./motion";
import { keepScroll, startSheetDrag } from "./sheet-drag";
import { closeOnBack } from "./sheet-history";
import { TURN, turnSides } from "./turn";

const COPIED_MS = 1600;
/* A press that moves this far was a drag, not a press. */
const DRAG_PX = 10;
/* How long to wait for the drawing before showing the card without it. */
const DRAWING_MS = 1500;

interface Sheet {
  dialog: HTMLDialogElement;
  /** Runs as it opens: the way back, and the card shown off. */
  show: () => void;
}
const sheets = new Map<string, Promise<Sheet>>();

/* The styles come with the first card, as a file of their own: imported here as styles,
   they would be on the home page from the start. */
let styled: Promise<unknown> | undefined;
const style = () =>
  (styled ??= new Promise((done) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = styles;
    link.onload = link.onerror = done;
    document.head.append(link);
  }));

async function fetchSheet(id: string) {
  const [response] = await Promise.all([fetch(`/share/${id}`), style()]);
  if (!response.ok) throw new Error(`No share card for "${id}"`);
  const holder = document.createElement("template");
  holder.innerHTML = await response.text();
  const sheet = holder.content.querySelector("dialog")!;
  document.body.append(sheet);
  const show = wire(sheet);
  const drawing = sheet.querySelector<HTMLImageElement>(
    "[data-share-art] img, [data-share-picture]",
  );
  await Promise.race([
    drawing?.decode().catch(() => {}),
    new Promise((done) => setTimeout(done, DRAWING_MS)),
  ]);
  return { dialog: sheet, show };
}

/** Opens the dialog for a card. `opener` gets the focus back when it closes. */
export async function openShare(id: string, opener: HTMLElement) {
  if (!sheets.has(id)) sheets.set(id, fetchSheet(id));
  let sheet: Sheet;
  try {
    sheet = await sheets.get(id)!;
  } catch (error) {
    // Offline, most likely. The next press tries again.
    sheets.delete(id);
    throw error;
  }
  const { dialog, show } = sheet;
  if (dialog.open || document.querySelector("dialog[open]")) return;
  // The ring comes back only for a keyboard. Not every browser takes focusVisible yet.
  const back = {
    preventScroll: true,
    focusVisible: opener.matches(":focus-visible"),
  };
  dialog.addEventListener("close", () => opener.focus(back), { once: true });
  dialog.showModal();
  show();
}

/* The card: it leans, turns over, and its code grows. Gives back what shows it off as
   the dialog opens, and what puts it right for the next time. */
function wireCard(sheet: HTMLDialogElement, card: HTMLElement) {
  const find = <T extends HTMLElement>(selector: string) =>
    sheet.querySelector<T>(selector)!;
  const front = find('[data-share-side="front"]');
  const back = find('[data-share-side="back"]');
  const shade = find("[data-share-shade]");
  const code = find("[data-share-code]");
  const turnButton = find("[data-share-turn]");
  let turning = false;
  /* A press while it turns is kept, and it turns again once it lands. */
  let again = false;

  const lean = startLean(find("[data-share-lean]"), { may: () => !turning });

  // ---------- the code ----------
  const grown = () => code.getAttribute("aria-pressed") === "true";
  const grow = (on: boolean) => code.setAttribute("aria-pressed", String(on));
  code.addEventListener("click", (event) => {
    event.stopPropagation();
    grow(!grown());
  });

  // ---------- the turn ----------
  const words = find("[data-share-turn-words]");
  const parts = [front, back, shade];
  /** Which side is up, with nothing moving. */
  function show(side: "front" | "back") {
    const toBack = side === "back";
    front.inert = toBack;
    back.inert = !toBack;
    words.textContent = toBack ? "Back to the front" : "Turn it over";
  }
  function turnOver() {
    if (turning) {
      again = !again;
      return;
    }
    lean.stop();
    const toBack = back.inert;
    grow(false);
    if (!toBack && back.contains(document.activeElement)) turnButton.focus();
    show(toBack ? "back" : "front");
    if (reducedMotion()) return;
    turning = true;
    const [leaving, arriving] = toBack ? [front, back] : [back, front];
    const moves = [
      ...turnSides(leaving, arriving, { back: !toBack }),
      shade.animate({ scale: ["1 1", "0.16 1", "1 1"] }, TURN),
    ];
    Promise.all(moves.map((move) => move.finished.catch(() => {}))).then(() => {
      turning = false;
      if (!again) return;
      again = false;
      turnOver();
    });
  }

  let from = [0, 0];
  let dragged = false;
  card.addEventListener("pointerdown", (event) => {
    from = [event.clientX, event.clientY];
    dragged = false;
  });
  card.addEventListener("pointermove", (event) => {
    if (!event.buttons) return;
    const far = Math.hypot(event.clientX - from[0], event.clientY - from[1]);
    if (far > DRAG_PX) dragged = true;
  });
  card.addEventListener("click", () => {
    if (!dragged) turnOver();
  });
  turnButton.addEventListener("click", turnOver);

  // Next time it opens on the front again.
  const reset = () => {
    lean.stop();
    for (const part of parts) {
      part.getAnimations().forEach((move) => move.cancel());
    }
    turning = false;
    again = false;
    grow(false);
    show("front");
  };
  return { show: lean.show, reset };
}

function wire(sheet: HTMLDialogElement) {
  const find = <T extends HTMLElement>(selector: string) =>
    sheet.querySelector<T>(selector)!;
  const status = find("[data-share-status]");
  /* The coffee nerd's dialog has a picture and no card. */
  const card = sheet.querySelector<HTMLElement>("[data-share-card]");
  const wired = card && wireCard(sheet, card);

  // ---------- copy, share ----------
  const copy = find("[data-share-copy]");
  const copyResult = find("[data-share-copy-result]");
  let copied = 0;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.shareCopy!);
      copyResult.textContent = "Copied";
      status.textContent = "Copied";
    } catch {
      copyResult.textContent = "Couldn’t copy";
      status.textContent = `Couldn’t copy. The address is ${copy.dataset.shareCopy}`;
    }
    copy.toggleAttribute("data-share-copied", true);
    window.clearTimeout(copied);
    copied = window.setTimeout(() => {
      copy.removeAttribute("data-share-copied");
      status.textContent = "";
    }, COPIED_MS);
  });

  const send = find("[data-share-send]");
  if (typeof navigator.share === "function") {
    send.hidden = false;
    send.addEventListener("click", () => {
      const { shareSend: url, shareTitle: title } = send.dataset;
      // Closing the share sheet without sharing isn't an error.
      navigator.share({ title, url }).catch(() => {});
    });
  }

  // ---------- ways out ----------
  const leave = startSheetDrag(sheet, find("[data-share-panel]"));
  find("[data-share-close]").addEventListener("click", leave);
  /* A press outside the panel lands on the dialog itself. A drag that starts on the card
     and ends out there isn't one. */
  let outside = false;
  sheet.addEventListener("pointerdown", (event) => {
    outside = event.target === sheet;
  });
  sheet.addEventListener("click", (event) => {
    if (outside && event.target === sheet) void leave();
  });
  sheet.addEventListener("close", () => {
    wired?.reset();
    window.clearTimeout(copied);
    copy.removeAttribute("data-share-copied");
    status.textContent = "";
  });
  keepScroll(sheet);
  const opened = closeOnBack(sheet, leave);
  return () => {
    opened();
    wired?.show();
  };
}
