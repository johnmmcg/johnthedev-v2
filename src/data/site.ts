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

/* The homepage sections, top to bottom. The id is the address: /#lead.
   `title` marks a "John the" section. `under` is for a section the menu does not list:
   the menu shows the one named there while it is on screen. `back` is for a name that
   doesn't read well after "Back to". */
export type SectionInfo = {
  id: string;
  name: string;
  title?: TitleId;
  under?: string;
  back?: string;
};

export const sections: readonly SectionInfo[] = [
  { id: "resume", name: "the résumé" },
  { id: "lead", name: "lead", title: "lead" },
  { id: "dev", name: "dev", title: "dev" },
  { id: "hood", name: "under the hood", under: "dev" },
  { id: "ai", name: "AI", back: "John the AI dev" },
  { id: "references", name: "references", back: "the references" },
  { id: "principles", name: "the principles" },
  { id: "also", name: "also John" },
  { id: "hi", name: "say hi" },
];

/* The other four titles. Each is a card in "Also John", and its id is an address too. */
export const cards: readonly SectionInfo[] = [
  { id: "product", name: "product mind", title: "product" },
  { id: "design", name: "UX designer", title: "designer" },
  { id: "puzzle", name: "puzzle maker", title: "puzzle" },
  { id: "coffee", name: "coffee nerd", title: "coffee" },
];

export function sectionInfo(id: string): SectionInfo {
  const found = sections.find((section) => section.id === id);
  if (!found) throw new Error(`No section "${id}" in data/site.ts`);
  return found;
}

/** What the way back calls a section: "Back to John the lead". */
export function placeName(id: string): string {
  const { name, title, back } = sectionInfo(id);
  return back ?? (title ? `John the ${name}` : name);
}

/* The sections the header and its menu list. */
export const menuOf = () => sections.filter((section) => !section.under);

/** The name of /principles, on its own and when the homepage zooms into it. */
export const principlesTitle = "My principles | John the Dev";
