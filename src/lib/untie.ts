/* The build ties some words together with spaces that don't break (lib/typeset.ts). On a
   phone with large text (styles/tokens.css) two tied words can be wider than the screen,
   so there they are plain spaces again. */
export function untieWords() {
  const large = window.matchMedia("(max-width: 19.99rem)");
  const untie = () => {
    if (!large.matches) return;
    large.removeEventListener("change", untie);
    const words = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    while (words.nextNode()) {
      const text = words.currentNode as Text;
      if (text.data.includes("\u00a0"))
        text.data = text.data.replaceAll("\u00a0", " ");
    }
  };
  large.addEventListener("change", untie);
  untie();
}
