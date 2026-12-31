/* The deck's cover, where the page has no room for the deck: three cards in a fan, and a
   button that opens the deck over the whole screen. index.astro says when it shows. */
import { keepScroll, startSheetDrag } from "../../../../lib/sheet-drag";
import { closeOnBack } from "../../../../lib/sheet-history";

/** The two behind, then the one in front. */
const FANNED = [1, 2, 0];
const SMALLEST = 0.84;

export function startCover(root: HTMLElement, deck: HTMLElement) {
  const find = <T extends HTMLElement>(name: string) =>
    root.querySelector<T>(`[data-${name}]`)!;
  const sheet = find<HTMLDialogElement>("sheet");
  const cards = find("cards");
  const open = find("open");

  const all = [...cards.children];
  find("fanned").append(
    ...FANNED.map((i) => {
      const card = all[i].cloneNode(true) as HTMLElement;
      card.querySelectorAll("[data-side] ~ [data-side]").forEach((back) => {
        back.remove();
      });
      card.removeAttribute("data-card");
      card.setAttribute("data-current", "");
      return card;
    }),
  );

  const leave = startSheetDrag(sheet, deck);
  keepScroll(sheet);
  const opened = closeOnBack(sheet, leave);

  /* On a short phone the cards are drawn a little smaller, so a whole one fits. Past that
     the words would be too small to read, and the card scrolls. */
  const fit = () => {
    if (!sheet.open) return;
    cards.style.setProperty("--fit", "1");
    const { paddingTop, paddingBottom } = getComputedStyle(cards);
    const room =
      cards.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom);
    const tall = (cards.firstElementChild as HTMLElement).offsetHeight;
    const size = Math.max(SMALLEST, Math.min(1, room / tall));
    cards.style.setProperty("--tall", `${tall}px`);
    cards.style.setProperty("--fit", size.toFixed(3));
    cards.toggleAttribute("data-scrolls", tall * size > room + 1);
  };
  new ResizeObserver(fit).observe(cards);

  const show = () => {
    if (sheet.open) return;
    sheet.append(deck);
    sheet.showModal();
    opened();
    fit();
    deck.focus({ preventScroll: true });
  };
  open.addEventListener("click", show);
  find("fan").addEventListener("click", show);
  find("close").addEventListener("click", leave);
  sheet.addEventListener("close", () => {
    sheet.before(deck);
    open.focus({ preventScroll: true });
  });
}
