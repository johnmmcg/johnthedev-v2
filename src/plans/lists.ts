import { sections, type SectionInfo } from "../data/site";

/* The plans for a new homepage, side by side at /plan-a to /plan-d. This is
   what the header, its menu and the switch know about each one. */
export type Plan = "a" | "b" | "c" | "d";

const all: Record<string, SectionInfo> = Object.fromEntries(
  sections.map((section) => [section.id, section]),
);
// The header says "Quotes" over the quotes now, not "John the lead".
all.quotes = { id: "quotes", name: "quotes" };
all.principles = { id: "principles", name: "principles", unlisted: true };
all.also = { id: "also", name: "also John" };

const list = (ids: string) => ids.split(" ").map((id) => all[id]);

export const lists: Record<Plan, SectionInfo[]> = {
  // With "under the hood" the row is full, so here the quotes have a name and no link.
  a: list(
    "resume dev ai lead quotes principles product design hood puzzle coffee hi",
  ).map((section) =>
    section.id === "quotes" ? { ...section, unlisted: true } : section,
  ),
  b: list(
    "resume lead quotes principles dev ai product design puzzle coffee hi",
  ),
  c: list("resume lead dev ai quotes also hi"),
  d: list("resume lead dev ai quotes principles also hi"),
};
