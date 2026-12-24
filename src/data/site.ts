/* The names, links and order that more than one part of the site needs. */

export const email = "john.maurer.mcguinness@gmail.com";

export const links = {
  resume: "/resume",
  linkedin: "https://www.linkedin.com/in/johnmmcg/",
  github: "https://github.com/johnmmcg",
  source: "https://github.com/johnmmcg/johnthedev-v2",
  unfurl: "https://playunfurl.com",
} as const;

/* The six titles, in the order of the picker. "John the" comes before each one. */
export const titleIds = [
  "dev",
  "lead",
  "product",
  "designer",
  "puzzle",
  "coffee",
] as const;
export type TitleId = (typeof titleIds)[number];

export const titleNames: Record<TitleId, string> = {
  dev: "dev",
  lead: "lead",
  product: "product mind",
  designer: "UX designer",
  puzzle: "puzzle maker",
  coffee: "coffee nerd",
};

export function isTitleId(value: unknown): value is TitleId {
  return titleIds.includes(value as TitleId);
}

/* The homepage sections, top to bottom. The id is the address: /#hood.
   `title` marks the six "John the" sections. `under` is for a section the menu does
   not list: the menu shows the one named there while it is on screen. */
export type SectionInfo = {
  id: string;
  name: string;
  title?: TitleId;
  under?: string;
  /** The header names it, and the row of links has no room for it. */
  unlisted?: boolean;
};

export const sections = [
  { id: "dev", name: "dev", title: "dev" },
  { id: "ai", name: "AI" },
  { id: "lead", name: "lead", title: "lead" },
  { id: "quotes", name: "quotes", under: "lead" },
  { id: "principles", name: "principles", under: "lead" },
  { id: "product", name: "product mind", title: "product" },
  { id: "design", name: "UX designer", title: "designer" },
  { id: "hood", name: "under the hood" },
  { id: "puzzle", name: "puzzle maker", title: "puzzle" },
  { id: "coffee", name: "coffee nerd", title: "coffee" },
  { id: "resume", name: "résumé" },
  { id: "hi", name: "say hi" },
] as const satisfies readonly SectionInfo[];

export type SectionId = (typeof sections)[number]["id"];

/* A page can show its own list, in its own order: it sets Astro.locals.sections before
   anything renders. Everything that reads a section takes that list, or this one. */
export function sectionInfo(
  id: string,
  list: readonly SectionInfo[] = sections,
): SectionInfo {
  const found = list.find((section) => section.id === id);
  if (!found) throw new Error(`No section "${id}" in this page's list`);
  return found;
}

/* The sections the header and its menu list. */
export const menuOf = (list: readonly SectionInfo[] = sections) =>
  list.filter((section) => !section.under);
