/** Close a menu on Escape, a press outside it, or focus moving out of it. */
export function dismissable(
  root: HTMLElement,
  options: { isOpen: () => boolean; close: () => void; opener: HTMLElement },
) {
  const { isOpen, close } = options;

  document.addEventListener("pointerdown", (event) => {
    if (isOpen() && !root.contains(event.target as Node)) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !isOpen()) return;
    const { opener } = options;
    close();
    opener.focus();
  });
  root.addEventListener("focusout", (event) => {
    const to = event.relatedTarget as Node | null;
    if (to && isOpen() && !root.contains(to)) close();
  });
}
