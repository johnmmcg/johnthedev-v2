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

/** True when every word asked for starts one of the words here, in any order. */
export const has = (words: string, asked: string[]) =>
  asked.every((word) => ` ${words}`.includes(` ${word}`));
