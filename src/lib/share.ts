/* The Share buttons (components/share/ShareButton.astro). This is all of the share cards
   that loads with the page: a press fetches the rest (lib/share-dialog.ts).

   A button names its card in data-share. The one on the first screen says "title", and
   shares whichever John is picked. */
import { titleNames } from "../data/site";
import { currentTitle } from "./title";

export function startShare() {
  document.addEventListener("click", (event) => {
    const button = (event.target as Element).closest<HTMLElement>(
      "[data-share]",
    );
    if (!button) return;
    const { share } = button.dataset;
    const id = share === "title" ? currentTitle() : share!;
    import("./share-dialog").then(({ openShare }) => openShare(id, button));
  });

  const following =
    document.querySelectorAll<HTMLElement>("[data-share=title]");
  const name = () => {
    for (const button of following) {
      // The one John it has nothing to share for, if there is one.
      button.hidden = button.dataset.shareNot === currentTitle();
      button.setAttribute(
        "aria-label",
        `Share John the ${titleNames[currentTitle()]}`,
      );
    }
  };
  name();
  document.addEventListener("title:change", name);
}
