import { shapes } from "../../../../data/mathematics";

/** The outline of each of the game's shapes, in a box 100 wide. */
export const outlines = [
  "M50 4A46 46 0 0 1 50 96A46 46 0 0 1 50 4Z",
  "M90.3 61.4L61.4 90.3Q50 101.7 38.6 90.3L9.7 61.4Q-1.7 50 9.7 38.6L38.6 9.7Q50 -1.7 61.4 9.7L90.3 38.6Q101.7 50 90.3 61.4Z",
  "M91.7 71.7L71.7 91.7Q68.6 94.9 64.1 94.9L35.9 94.9Q31.4 94.9 28.3 91.7L8.3 71.7Q5.2 68.6 5.2 64.1L5.2 35.9Q5.2 31.4 8.3 28.3L28.3 8.3Q31.4 5.2 35.9 5.2L64.1 5.2Q68.6 5.2 71.7 8.3L91.7 28.3Q94.9 31.4 94.9 35.9L94.9 64.1Q94.9 68.6 91.7 71.7Z",
];

const mask = (box: string, path: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${path}</svg>`,
  )}")`;

/** The shapes and the arrow as masks, for the style of whatever holds the cards. */
export const masks = [
  ...outlines.map(
    (d, i) => `--${shapes[i]}: ${mask("0 0 100 100", `<path d="${d}"/>`)}`,
  ),
  `--arrow: ${mask(
    "-7 -7 14 14",
    '<path d="M0 5V-5M-4 -1.2L0 -5 4 -1.2" fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  )}`,
].join("; ");

/** ● and ◆ in a line of text, drawn as the game's shapes. The mark after one, or the
    "k = " before it, stays on its line. */
export const withShapes = (html: string) =>
  html.replace(/((?:k = )?)([●◆])([.,:]?)/g, (_, before, char, mark) => {
    const shape = char === "●" ? 0 : 1;
    return `<span class="whole">${before}<span class="shape" data-shape="${shape}"><span class="sr-only">${shapes[shape]}</span></span>${mark}</span>`;
  });
