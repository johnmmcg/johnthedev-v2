import coffees, { type Coffee } from "./coffee";

/* A line drawing for every tasting note on the coffee list, in the middle of a 32 by 32
   box. The coffee pages show them one by one and repeated as a pattern. */
const around = (count: number, draw: string) =>
  Array.from(
    { length: count },
    (_, i) => `<g transform="rotate(${(360 / count) * i})">${draw}</g>`,
  ).join("");
const dots = (...spots: [number, number][]) =>
  spots
    .map(
      ([x, y]) =>
        `<circle cx="${x}" cy="${y}" r=".95" fill="currentColor" stroke="none"/>`,
    )
    .join("");
const rounds = (radius: number, ...spots: [number, number][]) =>
  spots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${radius}"/>`).join("");
const leaf = "M0 -9.4C2.6 -13.8 7 -13.8 9.6 -12C7.4 -8.8 3.4 -7.8 0 -9.4";

const peach =
  '<path d="M0 -6.5C-4 -9.6 -11.8 -7.6 -11.8 .4C-11.8 8 -5 11.6 0 13C5 11.6 11.8 8 11.8 .4C11.8 -7.6 4 -9.6 0 -6.5C-2.4 -3.2 -2.6 1.4 -1 5M0 -6.5C0 -9 .6 -11 1.6 -12.6M1 -9.4C3.6 -13.8 8 -13.8 10.6 -12C8.4 -8.8 4.4 -7.8 1 -9.4"/>';
const cherries =
  '<circle cx="-6.4" cy="7" r="5.4"/><circle cx="6.8" cy="5.4" r="5.4"/><path d="M-6 1.6C-5 -4 -1.6 -9 3.4 -12.4C4.4 -8 5.6 -4 6.4 0M3.4 -12.4C-1 -14.4 -5.6 -13 -7.6 -9.6C-3.4 -8.4 .6 -9.4 3.4 -12.4M-9 6C-8.8 5 -8.2 4.2 -7.2 3.8"/>';
const grapes = `${rounds(3.3, [-7, -4], [0, -4], [7, -4], [-3.5, 2.2], [3.5, 2.2], [0, 8.4])}<path d="M0 -7.4V-13M0 -10.4C2.4 -13.6 6.2 -13.8 8.4 -12C6.4 -9.6 2.8 -8.8 0 -10.4"/>`;
const teacup =
  '<path d="M-11 -3H8C8 5.6 4.4 10 -1.5 10S-11 5.6 -11 -3ZM8 -1C13.6 -2.4 14 5 6.6 4.8M-7.5 13.2H4.5M-5 -6C-7 -8 -3 -10 -5 -12.5M2 -6C0 -8 4 -10 2 -12.5"/>';

const drawings: Record<string, string> = {
  Apricot:
    '<path d="M0 -8C7.4 -8 11 -3 11 2.4C11 8.6 6 13 0 13S-11 8.6 -11 2.4C-11 -3 -7.4 -8 0 -8ZM0 -8C4 -4 4.6 5 .6 9.6M0 -8V-12.6"/><path d="M0 -10C-2.8 -13.8 -7 -13.6 -9.2 -11.6C-6.8 -8.8 -3 -8.2 0 -10"/>',
  Bergamot: `<path d="M0 -8.6C2 -7 4 -7.4 6 -5.6C10 -2.2 10.8 3.4 8 7.6C6 10.6 3 11.4 1.6 13H-1.6C-3 11.4 -6 10.6 -8 7.6C-10.8 3.4 -10 -2.2 -6 -5.6C-4 -7.4 -2 -7 0 -8.6ZM0 -8.6V-12.8${leaf}"/>${dots([-4, 0], [1, -2], [5, 2], [-1, 4], [-5, 5], [3, 7])}`,
  "Black Cherry": cherries,
  "Black Tea": teacup,
  Cherry: cherries,
  Chrysanthemum: `${around(12, '<path d="M-1.6 -4C-3 -8 -2.4 -12 0 -13.6C2.4 -12 3 -8 1.6 -4"/>')}<circle r="3.6"/>`,
  Creamy:
    '<path d="M-6.6 -8.4H4.6L8.6 -10.6L7 -5.6C9.4 -1 9.6 6 7.4 12.4H-7.4C-9.8 5.4 -9.4 -2 -6.6 -8.4ZM-8.4 1.6C-5 -.8 -2.4 4 .8 2C3.6 .2 5.8 .2 8.6 2.2M-7.2 -6.6C-13 -7.6 -14.4 2.4 -8.8 4.4"/>',
  Currant: `<path d="M2 -13.6C-1 -7 -1 2 .4 7.6M-.2 -6.6L-5.4 -5.4M-.4 -3L5 -1.8M-.4 2L-5 3.4"/>${rounds(3.2, [-8, -3.6], [7.8, -0.4], [-7.4, 5.2], [1, 10.6], [6.2, 6.4])}`,
  "Dark Caramel":
    '<rect x="-7" y="-6" width="14" height="12" rx="3"/><path d="M-7 -2.6L-14 -6.4C-12.8 -2.6 -12.8 2.6 -14 6.4L-7 2.6M7 -2.6L14 -6.4C12.8 -2.6 12.8 2.6 14 6.4L7 2.6M-2.8 -6L2.8 6"/>',
  Floral: `${around(5, '<path d="M-1.5 -2.6C-5.4 -7 -3.4 -11.4 0 -14C3.4 -11.4 5.4 -7 1.5 -2.6"/>')}<circle r="2.6"/>`,
  "Golden Raisin":
    '<path d="M-11.4 -3.4C-10.6 -8.4 -4.4 -10.4 -.4 -7.4C2.6 -5 1.6 -.4 -2 1.4C-6.4 3.6 -12.2 1.6 -11.4 -3.4ZM-8.6 -4.2C-6.6 -3.2 -6 -5.6 -4 -4.6M-7 -.6C-5 -.2 -4 -2 -1.8 -1.4"/><path d="M-.6 7C-.4 2.4 5 .2 9 2.4C12.6 4.4 12.4 9.4 9 11.4C5 13.8 -.8 12 -.6 7ZM2.2 6.4C4.2 7.4 5 5 7 6M4 9.6C6 9.8 7 8.2 9 8.8"/>',
  "Haribo Peach": `<circle r="12"/><circle r="4.2"/>${dots([-8, -2], [-5, 6], [1, 8.4], [7.6, 3], [6, -5.6], [-2, -8.2])}`,
  Jackfruit: `<path d="M0 -9C7.5 -9 10.5 -3.4 10.2 2.6C9.9 9 5.6 13.4 0 13.4S-9.9 9 -10.2 2.6C-10.5 -3.4 -7.5 -9 0 -9ZM0 -9V-13.6M0 -11.6C2.4 -14.4 5.8 -14.2 7.6 -12.8C5.8 -10.8 2.6 -10.2 0 -11.6"/>${dots([-3.4, -5], [3.4, -5], [-6.6, -1], [0, -1], [6.6, -1], [-3.4, 3], [3.4, 3], [-6.4, 6.6], [0, 7], [6.4, 6.6], [-2.8, 10.4], [2.8, 10.4])}`,
  Lavender: `<ellipse cy="-11.6" rx="1.9" ry="3"/>${[-7.5, -2.8, 1.9]
    .flatMap((y) =>
      [-1, 1].map(
        (side) =>
          `<ellipse cx="${3.3 * side}" cy="${y}" rx="1.9" ry="3" transform="rotate(${38 * side} ${3.3 * side} ${y})"/>`,
      ),
    )
    .join(
      "",
    )}<path d="M0 -8.4V14M0 11.5C-2.6 11 -5 8.8 -5.6 6.4M0 12.6C2.6 12 4.6 10.4 5.4 8.2"/>`,
  Lemon:
    '<g transform="rotate(-28)"><path d="M-13.6 0C-11.6 -1 -11 -2.4 -9.6 -4.4C-5.4 -10.2 5.4 -10.2 9.6 -4.4C11 -2.4 11.6 -1 13.6 0C11.6 1 11 2.4 9.6 4.4C5.4 10.2 -5.4 10.2 -9.6 4.4C-11 2.4 -11.6 1 -13.6 0ZM-5.4 -4C-3 -6 0 -6.4 2.6 -5.8"/></g>',
  Mango:
    '<path d="M3 -9.5C10 -9 13.5 -2 11 4.5C8 11.5 -1 13 -7.5 9.5C-14 6 -12.5 -.5 -7.5 -3C-3 -5.2 -3 -10 3 -9.5ZM3 -9.5C3.2 -11.2 4 -12.4 5 -13M3.4 -11C-.5 -14.5 -4.5 -13.6 -6.5 -11.6C-3.6 -9.6 .4 -9.4 3.4 -11M7.6 -3.2C8.8 .2 7.6 3.6 5 5.4"/>',
  "Maple Syrup":
    '<path d="M0 -13.5L2.6 -8.6L5.2 -10L4.3 -3.4L8.2 -7L9.2 -4.8L13.2 -5.2L11.6 -1.4L13.4 .4L6.4 5.6L7.2 8.2L.9 7.4H-.9L-7.2 8.2L-6.4 5.6L-13.4 .4L-11.6 -1.4L-13.2 -5.2L-9.2 -4.8L-8.2 -7L-4.3 -3.4L-5.2 -10L-2.6 -8.6ZM0 13.8V-4M0 3L5.6 -1M0 3L-5.6 -1"/>',
  "Milky Oolong":
    '<path d="M-11.5 -2.5H11.5C11.5 6 6 10.5 0 10.5S-11.5 6 -11.5 -2.5ZM-5 13.2H5M-4 -6C-6 -8 -2 -10 -4 -12.5M3 -6C1 -8 5 -10 3 -12.5"/>',
  Molasses:
    '<path d="M-6.6 -9.4H6.6M-5.6 -13H5.6V-9.4C5.6 -7 9 -6.6 9 -2.6V9.6C9 11.8 7.8 13 5.6 13H-5.6C-7.8 13 -9 11.8 -9 9.6V-2.6C-9 -6.6 -5.6 -7 -5.6 -9.4ZM-9 1C-6 -1 -4.4 -.6 -3.4 1.4C-2.6 3.2 -2.8 6 -1.2 6S.2 3 1.4 1.4C3 -.6 6 -.4 9 1"/>',
  "Muscat Grape": grapes,
  Musk: '<path d="M-9.4 -.6C-9.4 -3.4 -7.6 -5 -4.8 -5H4.8C7.6 -5 9.4 -3.4 9.4 -.6V9C9.4 11.6 7.8 13 5.4 13H-5.4C-7.8 13 -9.4 11.6 -9.4 9ZM-3 -5V-8.4H3V-5M-9.4 3.6C-6 1.8 -3.4 5 0 3.6S6 2 9.4 3.6"/><circle cy="-11" r="2.6"/>',
  Orange: `<circle r="12.4"/><circle r="9.4"/>${around(8, '<path d="M0 -2.4V-9.4"/>')}`,
  Peach: peach,
  Persimmon:
    '<path d="M0 -6.6C8 -8.4 12.4 -3.4 12.4 2C12.4 8.6 6.8 12.4 0 12.4S-12.4 8.6 -12.4 2C-12.4 -3.4 -8 -8.4 0 -6.6ZM0 -6.6C-2.6 -10.4 -6.6 -9.8 -8.8 -7C-6.4 -5 -3 -4.6 0 -6.6C-2.4 -4 -2 -1 0 .8C2 -1 2.4 -4 0 -6.6C3 -4.6 6.4 -5 8.8 -7C6.6 -9.8 2.6 -10.4 0 -6.6V-12.6"/>',
  Pineapple:
    '<path d="M0 -4C5.4 -4 8 0 8 4.6S5 13.6 0 13.6S-8 9.4 -8 4.6S-5.4 -4 0 -4ZM-6.6 -.4L5 11.6M-1.8 -3.8L7.8 6.2M6.6 -.4L-5 11.6M1.8 -3.8L-7.8 6.2M0 -4C-3 -5 -5.6 -7.2 -6.4 -10.4C-4.4 -10 -3 -9.4 -2 -8.2C-2 -10.4 -1.2 -12.4 0 -14C1.2 -12.4 2 -10.4 2 -8.2C3 -9.4 4.4 -10 6.4 -10.4C5.6 -7.2 3 -5 0 -4Z"/>',
  Raspberry:
    '<path d="M0 -6.4C6.4 -8 10.6 -4.4 9.6 1.4C8.6 8 4.6 13.4 0 13.4S-8.6 8 -9.6 1.4C-10.6 -4.4 -6.4 -8 0 -6.4ZM0 -6.4C-1.4 -10.4 -5.6 -11.8 -8.8 -10.6M0 -6.4C1.4 -10.4 5.6 -11.8 8.8 -10.6M0 -6.4V-13M-6.4 -1.6a2.3 2.3 0 0 0 4.6 0M1.8 -1.6a2.3 2.3 0 0 0 4.6 0M-2.3 2.6a2.3 2.3 0 0 0 4.6 0M-6 5.4a2.1 2.1 0 0 0 3.4 .8M6 5.4a2.1 2.1 0 0 1 -3.4 .8M-1.6 8.6a1.7 1.7 0 0 0 3.2 0"/>',
  "Red Fruits": `<path d="M0 -6.4C6 -8 11 -5.4 10.4 0C9.8 6 4.4 11.6 0 13.6C-4.4 11.6 -9.8 6 -10.4 0C-11 -5.4 -6 -8 0 -6.4ZM0 -6.4C-1.4 -10.4 -5.6 -11.8 -8.8 -10.6M0 -6.4C1.4 -10.4 5.6 -11.8 8.8 -10.6M0 -6.4V-13"/>${dots([-5.4, -1.6], [0, -1.4], [5.4, -1.6], [-2.8, 3], [2.8, 3], [0, 7.6])}`,
  "Red Grape": grapes,
  "Ripe Red Apples": `<path d="M0 -6C-4 -9 -11.6 -7.6 -11.6 1C-11.6 7.4 -7 13 -3.6 13C-1.8 13 -1.4 12 0 12S1.8 13 3.6 13C7 13 11.6 7.4 11.6 1C11.6 -7.6 4 -9 0 -6ZM0 -6C-.4 -8.6 -1 -10.6 -2.4 -12.4M-7.8 1C-7.8 -1.4 -6.8 -3 -5 -3.6"/><path d="M0 -8.6C1.8 -12.6 5.6 -13.4 8 -12C6.4 -9 3 -7.8 0 -8.6"/>`,
  Rose: '<path d="M0 -13.4C5.6 -13.4 8.8 -10.4 8.8 -5.6C8.8 -.4 5 2.6 0 2.6S-8.8 -.4 -8.8 -5.6C-8.8 -10.4 -5.6 -13.4 0 -13.4ZM-8.6 -7.4C-3.6 -8.2 1.4 -5.4 1.6 2.4M8.4 -8.4C4.4 -8.6 1.6 -6.8 .2 -3.6M-3.6 -7.8C-2.4 -10.6 2.4 -10.8 4.4 -8M0 2.6V14M0 10.6C1.4 6.6 5 5.4 8.4 6.4C7.4 9.8 4 11.4 0 10.6M0 8C-1.6 5 -4.6 4.4 -7 5.6C-5.8 8 -3 9 0 8"/>',
  "Toasted Praline":
    '<path d="M0 -12.6C2 -9.6 9.8 -5.6 9.8 2.6C9.8 8.8 5.6 12.8 0 12.8S-9.8 8.8 -9.8 2.6C-9.8 -5.6 -2 -9.6 0 -12.6ZM-9.6 .6C-6.4 -2 -3.2 1.4 0 -.6S6.4 -2 9.6 .6M5.8 4.4C5.6 6.8 4.2 8.4 2.2 9"/>',
  Violet:
    '<path d="M0 -3C-1.6 -7 -5 -12.4 -8.6 -10.6C-12.4 -8.6 -8.4 -3 -1.8 -2.2C-7.8 -2.8 -12.4 -.6 -10.8 2.8C-9.2 6 -3.4 2.8 -1 -.6C-3.6 4 -3.4 8 0 8S3.6 4 1 -.6C3.4 2.8 9.2 6 10.8 2.8C12.4 -.6 7.8 -2.8 1.8 -2.2C8.4 -3 12.4 -8.6 8.6 -10.6C5 -12.4 1.6 -7 0 -3ZM0 8C.6 10 .4 12 -1 14M0 2V4.6"/>',
  Watermelon:
    '<path d="M-13 -6H13A13 13 0 0 1 -13 -6ZM-9.4 -6A9.4 9.4 0 0 0 9.4 -6M-4.6 -3.2v1.6M0 -3.2v1.6M4.6 -3.2v1.6M-2.3 .2v1.6M2.3 .2v1.6"/>',
};

export const noteDrawing = (note: string) => drawings[note];

const field = (name: string) => `var(--field-${name})`;
const mix = (a: string, share: number, b: string) =>
  `color-mix(in srgb, ${a} ${share}%, ${b})`;

/* Each coffee's color comes from how it tastes. */
const colors: Record<number, string> = {
  1: mix("var(--unfurl-red)", 42, field("dev")),
  2: mix(field("product"), 62, "var(--unfurl-red)"),
  3: mix(field("lead"), 46, field("product")),
  4: field("designer"),
  5: mix(field("designer"), 52, field("product")),
  6: field("product"),
  7: field("coffee"),
  8: mix(field("dev"), 58, field("designer")),
  9: mix(field("designer"), 80, "var(--unfurl-red)"),
  10: mix(field("product"), 52, field("coffee")),
  11: mix(field("designer"), 50, field("coffee")),
};

/** The coffee's color and its pattern, as custom properties. */
export const coffeeStyle = ({ id }: Coffee) =>
  `--pour: ${colors[id]}; --notes: url("/coffee/${id}.svg")`;

/** Names for the parts that move between its card and its page (coffee/morph.css). */
export const coffeeMoves = ({ id }: Coffee) =>
  ["card", "flag", "code", "name"]
    .map((part) => `--move-${part}: coffee-${part}-${id}`)
    .join("; ");

/** "Milky Oolong" reads "milky oolong" in a sentence. Haribo is a name. */
export const inSentence = (note: string) =>
  note.toLowerCase().replace("haribo", "Haribo");

/** Two rows of the coffee's notes, made to repeat. */
export function notesPattern({ notes }: Coffee) {
  const width = notes.length * 54;
  const turns = [-12, 10, -8, 14];
  const row = (y: number, start: number, tilt: number) =>
    Array.from({ length: notes.length + 1 }, (_, i) => {
      const note = i % notes.length;
      return `<g transform="translate(${start + i * 54} ${y}) rotate(${turns[note] * tilt}) scale(1.12)">${drawings[notes[note]]}</g>`;
    }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="108" viewBox="0 0 ${width} 108"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${row(27, 27, 1)}${row(81, 0, -1)}</g></svg>`;
}

const missing = coffees
  .flatMap(({ notes }) => notes)
  .filter((note) => !drawings[note]);
if (missing.length) throw new Error(`No drawing for ${missing.join(", ")}`);
