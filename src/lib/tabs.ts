/** Runs the tabs and panels inside `root`: click, Left and Right, Home and End. The panel
    in view has data-shown. `onPick` runs after each choice, the current one included. */
export function startTabs(root: HTMLElement, onPick?: () => void) {
  const tabs = [...root.querySelectorAll<HTMLElement>("[role=tab]")];
  const panels = tabs.map((tab) =>
    document.getElementById(tab.getAttribute("aria-controls")!)!,
  );

  // Safari's Tab key skips links, so each panel takes a stop of its own.
  for (const panel of panels) panel.tabIndex = 0;

  const pick = (chosen: number) => {
    tabs.forEach((tab, i) => {
      tab.ariaSelected = String(i === chosen);
      tab.tabIndex = i === chosen ? 0 : -1;
      panels[i].toggleAttribute("data-shown", i === chosen);
    });
    onPick?.();
  };

  // A link to a panel, or to something in one, shows it.
  const reveal = (target: Element | null) => {
    const i = panels.findIndex((panel) => panel.contains(target));
    if (!target || i < 0) return;
    pick(i);
    // The focus follows a link here. A ring around the whole panel is for the Tab key only.
    if (target !== panels[i]) return;
    panels[i].dataset.landed = "";
    panels[i].addEventListener(
      "blur",
      () => panels[i].removeAttribute("data-landed"),
      { once: true },
    );
  };
  root.addEventListener("reveal", (event) => reveal(event.target as Element));
  const id = decodeURIComponent(location.hash.slice(1));
  if (id) reveal(document.getElementById(id));

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => pick(i));
    tab.addEventListener("keydown", (event) => {
      const last = tabs.length - 1;
      const to = {
        ArrowRight: i === last ? 0 : i + 1,
        ArrowLeft: i === 0 ? last : i - 1,
        Home: 0,
        End: last,
      }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      pick(to);
      tabs[to].focus({ preventScroll: true });
    });
  });
}
