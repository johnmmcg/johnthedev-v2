/* Writes MathML from a short line of text, so the notation can be read in the data.

     s_7  r^n       a subscript, a superscript
     N_[4×4]        square brackets hold more than one thing together
     [1]/[48]       a fraction
     "rA4 lB2"      plain words

   A letter is a variable, a longer word is the name of a function, and a number keeps its
   commas and its sign (−1, but s − 1 takes one away). */
const TOKENS = /"[^"]*"|\d{1,3}(?:,\d{3})+|[−+]?\d+|[a-z]{2,}|\S/giu;

const TIGHT = 'stretchy="false" lspace="0" rspace="0"';
const spaced = (em: number) => `lspace="${em}em" rspace="${em}em"`;
const operators: Record<string, string> = {
  "(": TIGHT,
  ")": TIGHT,
  "{": TIGHT,
  "}": TIGHT,
  "|": TIGHT,
  "′": TIGHT,
  "∘": TIGHT,
  ":": spaced(0.3),
  "⟹": spaced(0.6),
  "⟺": spaced(0.6),
  // These can start a line that carries on from the one above.
  "+": 'form="infix"',
  "=": 'form="infix"',
};

function one(token: string) {
  if (token.startsWith('"')) return `<mtext>${token.slice(1, -1)}</mtext>`;
  if (/\d/.test(token)) return `<mn>${token}</mn>`;
  if (/\p{L}/u.test(token)) return `<mi>${token}</mi>`;
  const text = token === "<" ? "&lt;" : token;
  return `<mo ${operators[token] ?? ""}>${text}</mo>`;
}

/** On a narrow card a line can break after the colon that ends its "for every". */
export const mathml = (line: string) =>
  (line.includes("{") ? [line] : line.split(/(?<= :) /))
    .map(piece)
    .join("<wbr>");

function piece(line: string) {
  const tokens = line.match(TOKENS)!;
  let at = 0;

  const row = (end?: string) => {
    let out = "";
    while (at < tokens.length && tokens[at] !== end) out += item();
    return out;
  };
  /** One token, or everything inside square brackets. */
  const group = () => {
    if (tokens[at] !== "[") return one(tokens[at++]);
    at++;
    const inside = row("]");
    at++;
    return `<mrow>${inside}</mrow>`;
  };
  /** A group, and whatever is over, under or beside it. */
  const item = () => {
    const name = tokens[at];
    let out = group();
    if (name === "[" && tokens[at] === "/") {
      at++;
      out = `<mfrac>${out}${group()}</mfrac>`;
    }
    if (tokens[at] === "_") {
      at++;
      const tag = name === "max" ? "munder" : "msub";
      out = `<${tag}>${out}${group()}</${tag}>`;
    }
    if (tokens[at] === "^") {
      at++;
      out = `<msup>${out}${group()}</msup>`;
    }
    return out;
  };

  return `<math displaystyle="true">${row()}</math>`;
}
