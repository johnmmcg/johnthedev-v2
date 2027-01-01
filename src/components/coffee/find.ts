/* What the index's search compares: small letters with no accents and no marks, so "murang'a",
   "Muranga" and "Murang’a" are the same word, and "SL-28" is "SL28". */
export const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\p{M}'’]/gu, "")
    .replace(/\bsl[\s-]+(?=\d)/g, "sl")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/* What a coffee from there is called, where that isn't the country's name and an "n". */
const called: Record<string, string> = {
  Burundi: "Burundian",
  Ecuador: "Ecuadorian",
  Honduras: "Honduran",
  Mexico: "Mexican",
  Myanmar: "Burmese",
  Panama: "Panamanian",
  Thailand: "Thai",
};
/** "Kenyan", so a search for it finds what grew in Kenya. */
export const from = (country: string) => called[country] ?? `${country}n`;

/** True when every word asked for starts one of the words here, in any order. */
export const has = (words: string, asked: string[]) =>
  asked.every((word) => ` ${words}`.includes(` ${word}`));
