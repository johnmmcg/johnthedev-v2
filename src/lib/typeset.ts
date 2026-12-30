/* Words that must not end up on two lines get a space that doesn't break: a number and
   its unit, a short name, a short link, and the last two words of a block of copy. Safari
   has no way to ask for the last one alone (see --copy-wrap in base.css). This runs once,
   at build time, and changes nothing but spaces. A block too narrow for two words on a
   line says data-loose. */
const PART =
  /<!--[\s\S]*?-->|<(script|style|pre|code|textarea|title|svg|math)(?=[\s>])[\s\S]*?<\/\1>|<(?:"[^"]*"|'[^']*'|[^>"'])*>|[^<]+/g;

/* A tag that doesn't end a block: the last space can be in a link or a bold word. */
const INLINE = /^<\/?(a|b|i|em|strong|span|small|abbr|time|sub|sup|wbr)\b/;
const COPY_ENDS = /^<\/(p|li|dd|div|figcaption|blockquote)>/;
/* Longer than this, two words may not fit a narrow column. */
const LONGEST = 24;
const FEWEST_WORDS = 5;
/* The space before the last word. Marks that stand alone, like a closing quote, go with
   the word before them. */
const LAST_SPACE = /\s+(?=\S*[\p{L}\p{N}]\S*(?:\s+[^\p{L}\p{N}\s]+)*\s*$)/u;

const NUMBER =
  /(\d)\s+(?=(?:%|MB|KB|ms|am|pm|(?:seconds?|minutes?|hours?|days?|weeks?|months?|years?|times?|places?|edits?|chats?|options?)\b))/g;
const NAMES = [
  "Apple Music",
  "Claude Code",
  "Greenlight Rent",
  "in the Loop",
  "Music Choice",
  "New York",
  "T3 Code",
  "Tailwind CSS",
];
const NAME = new RegExp(
  `\\b(?:${NAMES.join("|").replaceAll(" ", "\\s+")})\\b`,
  "g",
);

const join = (text: string) => text.replace(/\s+/g, "\u00a0");

export function keepTogether(html: string) {
  const start = html.indexOf("<body");
  if (start < 0) return html;
  const parts = html.slice(start).match(PART) ?? [];
  // The text of the block being read, and where its last <span> or <b> began. Either can
  // be a whole line that shows on its own.
  let block: number[] = [];
  let began = 0;
  let loose = false;
  parts.forEach((part, i) => {
    if (!part.startsWith("<")) {
      if (loose) return;
      const short = part.trim().length <= LONGEST;
      const link = parts[i - 1]?.startsWith("<a ") && parts[i + 1] === "</a>";
      parts[i] =
        short && link
          ? part.replace(/(?<=\S)\s+(?=\S)/g, "\u00a0")
          : part.replace(NUMBER, "$1\u00a0").replace(NAME, join);
      block.push(i);
      return;
    }
    if (/^<(span|b)[\s>]/.test(part)) began = i;
    if (/^<\/(span|b)>/.test(part))
      joinLast(
        parts,
        block.filter((at) => at > began),
      );
    else if (COPY_ENDS.test(part)) joinLast(parts, block);
    if (INLINE.test(part)) return;
    block = [];
    loose = /\sdata-loose\b/.test(part);
  });
  return html.slice(0, start) + parts.join("");
}

/** Joins the last two words of a block, whichever of its parts the space is in. */
function joinLast(parts: string[], block: number[]) {
  const text = block.map((i) => parts[i]).join("");
  const space = text.match(LAST_SPACE);
  if (!space || text.trim().split(/\s+/).length < FEWEST_WORDS) return;
  const before = text.slice(0, space.index).split(/\s+/).at(-1)!;
  const after = text.slice(space.index! + space[0].length).trim();
  if (before.length + 1 + after.length > LONGEST) return;
  let at = space.index!;
  for (const i of block) {
    if (at < parts[i].length) {
      // A space alone between two tags may be between two rows of a layout, where a
      // space that doesn't break becomes a row of its own.
      if (!parts[i].trim()) return;
      parts[i] =
        parts[i].slice(0, at) + "\u00a0" + parts[i].slice(at).trimStart();
      return;
    }
    at -= parts[i].length;
  }
}
