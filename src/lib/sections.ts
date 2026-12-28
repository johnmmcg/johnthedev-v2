/* Which section is on screen.

   Every <Section> carries data-section (its id) and data-menu (the id the menu shows
   for it). The current one is the last whose top is above a line 42% down the view.
   Above the first section, `current` is null: that is the first screen. One that is
   folded away does not count.

   Listen for "section:change" on document. */
export type SectionChange = { section: string | null; menu: string | null };

declare global {
  interface DocumentEventMap {
    "section:change": CustomEvent<SectionChange>;
  }
}

const LINE = 0.42;

export const sectionElements = () => [
  ...document.querySelectorAll<HTMLElement>("[data-section]"),
];

function read(elements: HTMLElement[]): HTMLElement | null {
  const line = window.innerHeight * LINE;
  const bottom = window.scrollY + window.innerHeight;
  if (
    window.scrollY > 0 &&
    bottom >= document.documentElement.scrollHeight - 4
  ) {
    return elements.at(-1) ?? null;
  }
  return (
    elements.findLast(
      (el) =>
        el.getClientRects().length && el.getBoundingClientRect().top <= line,
    ) ?? null
  );
}

let current: SectionChange = { section: null, menu: null };
export const currentSection = () => current;

export function startSections() {
  const elements = sectionElements();
  let due = 0;

  const update = () => {
    due = 0;
    const el = read(elements);
    const section = el?.dataset.section ?? null;
    if (section === current.section) return;
    current = { section, menu: el?.dataset.menu ?? null };
    document.dispatchEvent(
      new CustomEvent("section:change", { detail: current }),
    );
  };
  const ask = () => {
    due ||= requestAnimationFrame(update);
  };

  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  // Something opened or closed, so the sections under it moved.
  new ResizeObserver(ask).observe(document.body);
  update();
  return update;
}
