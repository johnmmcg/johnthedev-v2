/* The current title, "John the ___".

   <html data-title="dev"> is the one place it is kept. This file is the only one that
   writes it. An inline script in TitleStage.astro sets the first value from ?t= before
   the page paints.

   Everything else listens for "title:change" on document. */
import { isTitleId, type TitleId } from "../data/site";

export type TitleChange = { title: TitleId; previous: TitleId };

declare global {
  interface DocumentEventMap {
    "title:change": CustomEvent<TitleChange>;
  }
}

export function currentTitle(): TitleId {
  const { title } = document.documentElement.dataset;
  return isTitleId(title) ? title : "dev";
}

function show(title: TitleId) {
  const previous = currentTitle();
  if (title === previous) return;
  document.documentElement.dataset.title = title;
  document.dispatchEvent(
    new CustomEvent("title:change", { detail: { title, previous } }),
  );
}

export function selectTitle(title: TitleId) {
  const url = new URL(location.href);
  if (title === "dev") url.searchParams.delete("t");
  else url.searchParams.set("t", title);
  history.replaceState(history.state, "", url);
  show(title);
}

// Back and forward can land on an address with another title in it.
window.addEventListener("popstate", () => {
  const asked = new URLSearchParams(location.search).get("t");
  show(isTitleId(asked) ? asked : "dev");
});
