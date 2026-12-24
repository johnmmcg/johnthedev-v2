/* Light unless the visitor turned dark on. The inline script in layouts/Base.astro
   reads the same key before the first paint, so there is no flash. */
const KEY = "theme";

export function startThemeSwitches() {
  const root = document.documentElement;
  const switches = document.querySelectorAll<HTMLElement>(
    "[data-theme-switch]",
  );
  const isDark = () => root.dataset.theme === "dark";

  const paint = () => {
    for (const button of switches) {
      button.setAttribute("aria-pressed", String(isDark()));
    }
  };

  const set = (dark: boolean) => {
    if (dark) root.dataset.theme = "dark";
    else delete root.dataset.theme;
    paint();
  };

  for (const button of switches) {
    button.addEventListener("click", () => {
      set(!isDark());
      try {
        localStorage.setItem(KEY, isDark() ? "dark" : "light");
      } catch {
        // Storage can be blocked. The switch still works for this page.
      }
    });
  }

  window.addEventListener("storage", (event) => {
    if (event.key === KEY) set(event.newValue === "dark");
  });
  // The back button can bring back a page as it was before the switch was used.
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    try {
      set(localStorage.getItem(KEY) === "dark");
    } catch {
      // Storage is blocked, so there is nothing to catch up with.
    }
  });
  paint();
}
