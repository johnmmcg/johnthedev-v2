/* Keeps the header's title, its section list and the first screen in step. */
import { cards, sections } from "../../data/site";
import { dismissable } from "../../lib/dismiss";
import { reducedMotion } from "../../lib/motion";
import { currentSection } from "../../lib/sections";
import { currentTitle } from "../../lib/title";
import { startFlight } from "../../lib/title-flight";

const OUT_MS = 180;
const IN_MS = 340;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Shows the name for `id`. The old one slides up and out, and the new one follows it.
    Between two "John the" names only the words after it move. */
function swap(names: HTMLElement[], id: string) {
  const old = names.find((name) => !name.hidden);
  const next = names.find((name) => name.dataset.name === id)!;
  if (old === next) return;
  const box = next.parentElement!;
  const arrow = box.parentElement!.querySelector("svg");
  const arrowWas = arrow?.getBoundingClientRect().left ?? 0;
  for (const name of names) name.hidden = name !== next;
  box.querySelector("[data-leaving]")?.remove();

  const { lifted } = document.documentElement.dataset;
  if (!old || lifted === undefined || reducedMotion()) return;
  const leaving = old.cloneNode(true) as HTMLElement;
  leaving.hidden = false;
  leaving.removeAttribute("data-name");
  leaving.setAttribute("data-leaving", "");
  leaving.setAttribute("aria-hidden", "true");
  box.append(leaving);
  const john = leaving.querySelector<HTMLElement>("[data-john]");
  const both = john && next.querySelector("[data-john]");
  if (both) john.style.visibility = "hidden";
  const moving = (name: HTMLElement) =>
    both ? name.querySelector<HTMLElement>("[data-blank]")! : name;
  moving(leaving).animate(
    { opacity: [1, 0], transform: ["none", "translateY(-0.8em)"] },
    { duration: OUT_MS, easing: "ease-in", fill: "forwards" },
  ).onfinish = () => leaving.remove();
  const arrive = {
    duration: IN_MS,
    delay: 130,
    easing: EASE,
    fill: "backwards",
  } as const;
  moving(next).animate(
    { opacity: [0, 1], transform: ["translateY(0.8em)", "none"] },
    arrive,
  );
  // The arrow after the title goes to its new place with it.
  if (!arrow) return;
  const moved = arrowWas - arrow.getBoundingClientRect().left;
  arrow.animate({ translate: [`${moved}px`, "0px"] }, arrive);
}

export function startHeader(bar: HTMLElement) {
  const opener = bar.querySelector<HTMLButtonElement>("[data-open-sections]")!;
  const nav = bar.querySelector<HTMLElement>("[data-section-nav]")!;
  const links = [...nav.querySelectorAll<HTMLAnchorElement>("a[data-to]")];
  const titles = [
    ...bar.querySelectorAll<HTMLElement>("[data-header-title]"),
  ].map((box) => [...box.querySelectorAll<HTMLElement>("[data-name]")]);

  // ---------- the panel ----------
  const isOpen = () => nav.hasAttribute("data-open");
  const setOpen = (open: boolean) => {
    nav.toggleAttribute("data-open", open);
    opener.setAttribute("aria-expanded", String(open));
  };
  opener.addEventListener("click", () => setOpen(!isOpen()));
  nav.addEventListener("click", (event) => {
    if ((event.target as Element).closest("a")) setOpen(false);
  });
  dismissable(bar, { isOpen, close: () => setOpen(false), opener });

  // ---------- where you are ----------
  /** On the first screen the bar carries the title you picked, and no section is lit. */
  const picked = () =>
    [...sections, ...cards].find((s) => s.title === currentTitle())!.id;

  /** The name of that title, in the one of the two boxes that this window shows. */
  const titleName = () =>
    titles
      .find(([name]) => name.parentElement!.getClientRects().length)!
      .find((name) => name.dataset.name === picked())!;

  function show() {
    // The words in the air are on their way to this name. The next one waits for them.
    const { flying, docked } = document.documentElement.dataset;
    if (flying !== undefined && docked !== undefined && !titleName().hidden)
      return;
    const { section, menu } = currentSection();
    // A section the menu does not list still has a name of its own.
    const own = sections.some((s) => s.id === section && s.under);
    for (const names of titles)
      swap(names, own ? section! : (menu ?? picked()));
    if (!links.some((link) => link.dataset.to === menu)) {
      nav.style.setProperty("--mark-width", "0px");
      opener.style.removeProperty("--dot");
    }
    for (const link of links) {
      if (link.dataset.to !== menu) {
        link.removeAttribute("aria-current");
        continue;
      }
      link.setAttribute("aria-current", "true");
      opener.style.setProperty("--dot", link.style.getPropertyValue("--dot"));
      nav.style.setProperty("--mark-x", `${link.offsetLeft}px`);
      nav.style.setProperty("--mark-width", `${link.offsetWidth}px`);
      nav.style.setProperty("--mark", link.style.getPropertyValue("--chip"));
    }
  }

  show();
  document.addEventListener("section:change", show);
  document.addEventListener("title:change", show);
  document.addEventListener("title:landed", show);
  // Late fonts and resizes move the links.
  new ResizeObserver(show).observe(nav);

  const menu =
    document.querySelector<HTMLDetailsElement>("[data-menu-button]")!;
  startFlight(bar, {
    nameOf: titleName,
    onLeave(to) {
      if (to === "first screen") setOpen(false);
      if (!menu.open) return;
      // Closing hides its links, so the keyboard goes back to the button.
      if (menu.contains(document.activeElement)) {
        menu.querySelector("summary")!.focus({ preventScroll: true });
      }
      menu.open = false;
    },
  });
}
