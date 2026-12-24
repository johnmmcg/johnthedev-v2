/** Runs the tabs and panels inside `root`: click, Left and Right, Home and End. The panel
    in view has data-shown. `onPick` runs after each choice, the current one included. */
export function startTabs(root: HTMLElement, onPick?: () => void) {
  const tabs = [...root.querySelectorAll<HTMLElement>("[role=tab]")];
  const panels = tabs.map((tab) =>
    document.getElementById(tab.getAttribute("aria-controls")!)!,
  );

  const pick = (chosen: number) => {
    tabs.forEach((tab, i) => {
      tab.ariaSelected = String(i === chosen);
      tab.tabIndex = i === chosen ? 0 : -1;
      panels[i].toggleAttribute("data-shown", i === chosen);
    });
    onPick?.();
  };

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
