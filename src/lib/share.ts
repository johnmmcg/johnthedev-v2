/* The Share buttons (components/share/ShareButton.astro). This is all of the share cards
   that loads with the page: a press fetches the rest (lib/share-dialog.ts).

   A button names its card in data-share. The one on the first screen says "title", and
   shares whichever John is picked. */
import { sharePath, type ShareId } from "../data/share";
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
    import("./share-dialog").then(
      ({ openShare }) => openShare(id, button),
      // A page left open through an update asks for a script that is gone. The phone's own
      // share sheet still works, and a fresh copy of the page has the new one.
      () => {
        const url = new URL(sharePath(id as ShareId), location.origin).href;
        if (navigator.share) return navigator.share({ url }).catch(() => {});
        if (navigator.onLine) location.reload();
      },
    );
  });

  const following =
    document.querySelectorAll<HTMLElement>("[data-share=title]");
  const name = () => {
    for (const button of following) {
      button.setAttribute(
        "aria-label",
        `Share John the ${titleNames[currentTitle()]}`,
      );
    }
  };
  name();
  document.addEventListener("title:change", name);
}
