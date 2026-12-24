/* Keeps the header's title, its section list and the first screen in step. */
import { sections, type SectionInfo } from "../../data/site";
import { dismissable } from "../../lib/dismiss";
import { currentSection } from "../../lib/sections";
import { currentTitle } from "../../lib/title";
import { startFlight } from "../../lib/title-flight";

export function startHeader(bar: HTMLElement) {
  const opener = bar.querySelector<HTMLButtonElement>("[data-open-sections]")!;
  const nav = bar.querySelector<HTMLElement>("[data-section-nav]")!;
  const links = [...nav.querySelectorAll<HTMLAnchorElement>("a[data-to]")];
  const names = [...bar.querySelectorAll<HTMLElement>("[data-name]")];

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
  /** On the first screen that is the section of the title you picked. */
  const place = () =>
    currentSection().menu ??
    (sections as readonly SectionInfo[]).find(
      (s) => s.title === currentTitle(),
    )!.id;

  function show() {
    const id = place();
    for (const name of names) name.hidden = name.dataset.name !== id;
    for (const link of links) {
      if (link.dataset.to !== id) {
        link.removeAttribute("aria-current");
        continue;
      }
      link.setAttribute("aria-current", "true");
      opener.style.setProperty("--dot", link.style.getPropertyValue("--dot"));
      nav.style.setProperty("--mark-x", `${link.offsetLeft + 8}px`);
      nav.style.setProperty(
        "--mark-width",
        String((link.offsetWidth - 16) / 100),
      );
    }
  }

  show();
  document.addEventListener("section:change", show);
  document.addEventListener("title:change", show);
  // Late fonts and resizes move the links.
  new ResizeObserver(show).observe(nav);

  // After the listeners above: the flight checks which name they left showing.
  const menu =
    document.querySelector<HTMLDetailsElement>("[data-menu-button]")!;
  startFlight(bar, {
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
