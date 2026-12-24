/* Brings up one of the lines in a <OneOf>, by its key. Gives back its words, for a
   screen reader. */
export function showOne(oneOf: HTMLElement, key: string | number): string {
  let words = "";
  for (const line of oneOf.querySelectorAll<HTMLElement>("[data-line]")) {
    const on = line.dataset.line === String(key);
    line.toggleAttribute("data-on", on);
    if (on) words = line.textContent!.trim();
  }
  return words;
}
