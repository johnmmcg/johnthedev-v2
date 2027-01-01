import paint from "../constants/note-paint.json";
import coffees from "./coffee";

/* A line drawing for every tasting note on the coffee list, in the middle of a 32 by 32
   box. Its colors are in constants/note-paint.json, as shapes that go under the lines. */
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

const spot = (x: number, y: number) => dots([x, y]);

const mandarin = `<ellipse cy="2.8" rx="12.2" ry="10.4"/><path d="M0 -7.6V-12M0 -10C-2.8 -13.8 -7 -13.6 -9.2 -11.6C-6.8 -8.8 -3 -8.2 0 -10M-3.2 -4C-1.2 -5 1.2 -5 3.2 -4"/>${dots([-6.4, 2.6], [5, 6], [-1, 9.2])}`;

const lily = `${around(6, '<path d="M0 -2.4C-4.4 -5.8 -3.6 -11 0 -14C3.6 -11 4.4 -5.8 0 -2.4M0 -6V-10"/>')}<circle r="1.3"/>`;

const lemonade = `<path d="M-7.6 -6H7.6L5.8 13.4H-5.8ZM-7.1 -.4H7.1M2 -.4L6 -14M-11.4 -6A4.5 4.5 0 0 1 -2.4 -6M-6.9 -6V-10.5M-6.9 -6L-10.1 -9.2M-6.9 -6L-3.7 -9.2"/>${dots([-2.6, 4.4], [2, 8], [-1.4, 10.6])}`;

const sparkling = `<circle cx="-4.6" cy="6.4" r="5.6"/><circle cx="6" cy="1.4" r="3.6"/><circle cx="-2" cy="-6" r="2.7"/><circle cx="5.4" cy="-10.6" r="1.8"/><path d="M-7.8 5.2C-7.6 3.8 -6.6 2.9 -5.2 2.7"/>`;

const thyme = `<path d="M-2.4 14C-2 5 -.6 -3.4 2.6 -11"/>${[
  [-2.3, 9.6, 1],
  [-1.7, 4.2, 1],
  [-0.7, -1.2, 0.92],
  [0.8, -6.4, 0.82],
]
  .map(([x, y, k]) =>
    [-1, 1]
      .map(
        (side) =>
          `<ellipse cx="${(x + side * 4 * k).toFixed(2)}" cy="${(y - 1.9).toFixed(2)}" rx="${(3.2 * k).toFixed(2)}" ry="${(1.75 * k).toFixed(2)}" transform="rotate(${-28 * side + 8} ${(x + side * 4 * k).toFixed(2)} ${(y - 1.9).toFixed(2)})"/>`,
      )
      .join(""),
  )
  .join(
    "",
  )}<ellipse cx="3.4" cy="-12.6" rx="1.5" ry="2.4" transform="rotate(20 3.4 -12.6)"/>`;

const lime =
  '<g transform="rotate(-18)"><path d="M-12.6 -6H12.6A12.6 12.6 0 0 1 -12.6 -6ZM-10.2 -6A10.2 10.2 0 0 0 10.2 -6M0 -6V4.2M0 -6L-7.2 1.2M0 -6L7.2 1.2"/></g>';

const lilac = `<path d="M0 -14C3 -14 4 -11 3 -9.4C6 -9.4 7 -6 5.4 -4.4C8.6 -4 9.4 -.4 7.4 1.4C9.4 3.4 8 6.6 5 6.4C3.6 8.4 1.4 8.4 0 7C-1.4 8.4 -3.6 8.4 -5 6.4C-8 6.6 -9.4 3.4 -7.4 1.4C-9.4 -.4 -8.6 -4 -5.4 -4.4C-7 -6 -6 -9.4 -3 -9.4C-4 -11 -3 -14 0 -14ZM0 7V14M0 11.8C2.6 8.8 6.4 9.2 8.4 11C6.2 13.4 2.8 13.6 0 11.8"/>${dots([0, -10.2], [-2.4, -6], [2.4, -6], [0, -2], [-4.6, 0.2], [4.6, 0.2], [-2.2, 3.8], [2.2, 3.8])}`;

const cranberry = `${rounds(5, [-6.6, 5.4], [6, 7], [0.6, -3.4])}<path d="M.6 -8.4C.4 -10.4 -.6 -12.2 -2.4 -13.4M-.2 -10.8C2.4 -14.4 6.6 -14 8.6 -12.2C6.6 -9.4 2.8 -9 -.2 -10.8M-9 3.6C-8.6 2.6 -7.8 2 -6.8 1.8M3.6 5.2C4 4.2 4.8 3.6 5.8 3.4"/>`;

const sugarcane =
  '<g transform="rotate(14)"><rect x="-3.5" y="-6.6" width="7" height="20.6" rx="1.4"/><path d="M-3.5 .2H3.5M-3.5 7H3.5M0 -6.6C-1 -10.4 -4.6 -13.2 -9.4 -12.8C-7.6 -9 -4.2 -7 0 -6.6C1 -10.4 4.6 -13.2 9.4 -12.8C7.6 -9 4.2 -7 0 -6.6"/></g>';

const jasmine = `${around(5, '<path d="M0 -2.6C-4.8 -4.8 -5.6 -10.6 -1.8 -13.6C2.6 -12 4 -7 0 -2.6"/>')}<circle r="1.5"/>`;

const orangeBlossom = `${around(5, '<path d="M-1.6 -4.2C-5.6 -6.6 -5 -12.4 0 -13.6C5 -12.4 5.6 -6.6 1.6 -4.2"/>')}<g transform="rotate(36)">${around(5, spot(0, -3))}</g>${spot(0, 0)}`;

const honey =
  '<g transform="translate(1.6 -2.4) rotate(32)"><ellipse cy="5.6" rx="5" ry="6.4"/><path d="M-4.7 3.4H4.7M-5 5.8H5M-4.6 8.2H4.6M0 -.8V-13"/></g><path d="M-6.4 9C-5.3 10.7 -4.6 11.6 -4.6 12.6A1.8 1.8 0 0 1 -8.2 12.6C-8.2 11.6 -7.5 10.7 -6.4 9Z"/>';

const chamomileTea = `<path d="M-11 -2.4H8C8 6.2 4.4 10.6 -1.5 10.6S-11 6.2 -11 -2.4ZM8 -.4C13.6 -1.8 14 5.6 6.6 5.4M-7.5 13.8H4.5"/><g transform="translate(-1.5 -9)">${around(8, '<path d="M0 -2.3V-4.6"/>')}<circle r="1.3"/></g>`;

const yuzu = `<path d="M0 -7.6C3 -8.8 7 -7.8 9.6 -5.2C12.6 -2.2 12.8 3.2 10.6 7.2C8.4 11.4 4 13.4 0 13.2C-4 13.4 -8.4 11.4 -10.6 7.2C-12.8 3.2 -12.6 -2.2 -9.6 -5.2C-7 -7.8 -3 -8.8 0 -7.6ZM0 -7.6V-11.6M0 -10C2.6 -14 6.8 -13.8 9 -12.2C7 -9.4 3.2 -8.6 0 -10"/>${dots([-6, -1], [-1, -3.4], [4.6, -1.6], [-7.4, 4.4], [-2, 2], [3, 3.4], [8, 3.8], [-3.6, 7.6], [1.6, 8.6], [6, 8.2])}`;

const melon =
  '<circle cy="2" r="11.4"/><path d="M0 -9.4C-6.4 -4.6 -6.4 8.6 0 13.4M0 -9.4C6.4 -4.6 6.4 8.6 0 13.4M0 -9.4V-13.2M-2.6 -13.6C-1 -12.8 1 -12.8 2.6 -13.6"/>';

const lemongrass =
  '<path d="M-.6 14C-1 5 -4.8 -5 -10.4 -12M.2 14C.2 4 -.4 -6 -2.2 -14M1 14C1.6 5 4.2 -5 8.2 -13M1.8 14C3.4 8.6 8 3 13 -.4M-2.8 9H4.6"/>';

const honeysuckle = `<path d="M-1.4 14C-1.4 8.6 -2.4 5 -4.6 2C-9 1.6 -12.8 -2.4 -12.6 -7.4C-8.4 -7.6 -4.8 -4.6 -3.4 -.6C-1.6 .8 1.6 .8 3.4 -.6C4.8 -4.6 8.4 -7.6 12.6 -7.4C12.8 -2.4 9 1.6 4.6 2C2.4 5 1.4 8.6 1.4 14ZM0 .4V-11M-1.6 .2L-4.6 -9.6M1.6 .2L4.6 -9.6"/>${dots([0, -13.2], [-5.2, -11.6], [5.2, -11.6])}`;

const hibiscus = `${around(5, '<path d="M-1.8 -3.4C-6.2 -5.4 -6.4 -11 -3 -13C-1 -14 1 -14 3 -13C6.4 -11 6.2 -5.4 1.8 -3.4"/>')}<circle r="1.7"/><g transform="rotate(36)"><path d="M0 -1.7V-9.4"/>${spot(0, -11.6)}${spot(-2.3, -10.4)}${spot(2.3, -10.4)}</g>`;

const dandelion = `<g transform="translate(0 -3.8) rotate(15)">${around(12, `<path d="M0 -2.6V-8"/>${spot(0, -9.8)}`)}<circle r="1.2"/></g><path d="M0 -2.4C0 4 -.6 9.4 -2 14"/>`;

const cereal = `<path d="M-12.6 -.6H12.6C12.6 7 7.4 12.8 0 12.8S-12.6 7 -12.6 -.6Z"/>${rounds(2.8, [-6.8, -4.6], [0, -5.2], [6.8, -4.6], [-3.4, -10], [3.4, -10])}${dots([-6.8, -4.6], [0, -5.2], [6.8, -4.6], [-3.4, -10], [3.4, -10])}`;

const bottle =
  '<path d="M-3.2 -13.6H3.2V-10.2H-3.2ZM-3.2 -10.2C-3.2 -7.8 -7 -7 -7 -3V.6C-7 2.2 -5.6 2.8 -5.6 4.4S-7 6.4 -7 8V10.6C-7 12.4 -6 13.6 -4 13.6H4C6 13.6 7 12.4 7 10.6V8C7 6.4 5.6 6 5.6 4.4S7 2.2 7 .6V-3C7 -7 3.2 -7.8 3.2 -10.2M-7 -2.6C-4.6 -4.2 -2.4 -1.2 0 -2.6S4.6 -4.2 7 -2.6"/>';

const juniper = `<g transform="rotate(26)"><path d="M0 14V-13M0 -8.4L-4.6 -12.4M0 -8.4L4.6 -12.4M0 -3.4L-5.2 -7.8M0 -3.4L5.2 -7.8M0 1.6L-5.2 -2.8M0 1.6L5.2 -2.8M0 6.6L-5.2 2.2"/>${rounds(3.1, [4.7, 7.8], [-4.7, 11.2])}</g>`;

const kumquat = `<ellipse cx="-6.2" cy="4.4" rx="5.4" ry="7.4" transform="rotate(12 -6.2 4.4)"/><ellipse cx="6.4" cy="5.6" rx="5.4" ry="7.4" transform="rotate(-12 6.4 5.6)"/><path d="M-3.800 -2.800C-3.400 -6 -1.400 -8.400 1.600 -9.400M4.800 -1.600C4.400 -5 3.400 -7.600 1.600 -9.400C4.6 -13.6 9 -13.6 11.4 -11.6C9 -8.6 5 -7.800 1.6 -9.4"/>${dots([-7.4, 3.4], [-4, 7.6], [5, 3], [8, 8])}`;

const coconut =
  '<path d="M-12.6 -3C-12.6 6.6 -7.4 12.4 0 12.4S12.6 6.6 12.6 -3"/><ellipse cy="-3" rx="12.6" ry="6.4"/><ellipse cy="-2.4" rx="8.4" ry="3.6"/><path d="M-6.6 6.4L-5.2 8.4M-.4 6.800V9.4M6.4 5.800L5 7.800"/>';

const whiteChocolate =
  '<g transform="rotate(-14)"><rect x="-8.600" y="-12" width="17.200" height="24" rx="2"/><path d="M0 -12V12M-8.600 -4H8.600M-8.600 4H8.600"/></g>';

const vanilla = `<path d="M5.600 .8C10.400 4.400 12.600 8.600 12 13.600C8.200 11.800 5 8 3.200 3.800"/><g transform="translate(-2.400 -3)">${around(5, '<path d="M0 -2C-4 -4 -4 -8.400 0 -10.800C4 -8.400 4 -4 0 -2"/>')}<circle r="2.200"/></g>`;

const fingerLime = `<g transform="rotate(40) translate(-.6 2.2)"><path d="M7.2 -4.7C2 -5.3 -5 -5 -9.6 -3.4C-12 -2.6 -13.4 -1.4 -14.8 0C-13.4 1.4 -12 2.6 -9.6 3.4C-5 5 2 5.3 7.2 4.7C5 3 5 -3 7.2 -4.7Z"/><ellipse cx="7.2" rx="2.9" ry="4.7"/><path d="M-9 -.6C-6 -1.6 -3 -1.9 0 -1.9"/></g>${rounds(1.9, [12.2, 2.4], [7.8, 12.6], [12.6, 8.4])}`;

const jamJar =
  '<path d="M-7.4 -9C-9.8 -8 -11.4 -6.4 -11.4 -4V10C-11.4 12.4 -10 13.8 -7.6 13.8H7.6C10 13.8 11.4 12.4 11.4 10V-4C11.4 -6.4 9.8 -8 7.4 -9"/><rect x="-8.8" y="-14" width="17.6" height="5" rx="1.5"/><path stroke-width="1.25" d="M0 .8C-2.4 -1 -6.4 .2 -6.4 4.4C-6.4 8.4 -3 10.4 0 11.2C3 10.4 6.4 8.4 6.4 4.4C6.4 .2 2.4 -1 0 .8C-1.2 2.8 -1.2 5 -.4 6.8M0 .8C.4 -2.6 3.4 -4 6.4 -3C5.6 -.2 3 1 0 .8"/>';

const teapot =
  '<path d="M-7.4 -4.4H5.4C8.2 -2.2 9 .6 9 3.2C9 8.6 5 11.8 -1 11.8S-11 8.6 -11 3.2C-11 .6 -10.2 -2.2 -7.4 -4.4ZM-6.6 -4.4C-6 -7.4 4 -7.4 4.6 -4.4M8.8 1.4C11.4 1 11.4 -3.6 14.2 -4.2M8.4 6.8C12.6 6 12.6 .4 14.2 -4.2M-10.6 0C-15.6 -2.2 -15.6 8.4 -9.8 7.6M-1 8.6V3.4M-1 6C-5 6 -6.6 3.6 -6.6 1C-3.4 1 -1.2 3 -1 6C-.8 3 1.4 1 4.6 1C4.6 3.6 3 6 -1 6M-1 3.4C-2.4 1.6 -2.2 -.6 -1 -2C.2 -.6 .4 1.6 -1 3.4"/><circle cx="-1" cy="-8.8" r="1.7"/>';

const sugarScoop =
  '<path d="M-13.4 3L-12 -1.4L-9.4 -2.4L-8.6 -6.4L-5.4 -7.2L-3.6 -10.8L-.2 -9.2L.6 -5.6L3.4 -4.6L4 -.8L6 .2V3ZM-15 3H7.4C7.4 9 2.6 12.6 -3.8 12.6S-15 9 -15 3ZM7.4 3L12 -1.8A1.7 1.7 0 0 1 14 .8L6.8 6.4"/>';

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
  Violet:
    '<path d="M0 -3C-1.6 -7 -5 -12.4 -8.6 -10.6C-12.4 -8.6 -8.4 -3 -1.8 -2.2C-7.8 -2.8 -12.4 -.6 -10.8 2.8C-9.2 6 -3.4 2.8 -1 -.6C-3.6 4 -3.4 8 0 8S3.6 4 1 -.6C3.4 2.8 9.2 6 10.8 2.8C12.4 -.6 7.8 -2.8 1.8 -2.2C8.4 -3 12.4 -8.6 8.6 -10.6C5 -12.4 1.6 -7 0 -3ZM0 8C.6 10 .4 12 -1 14M0 2V4.6"/>',
  Watermelon:
    '<path d="M-13 -6H13A13 13 0 0 1 -13 -6ZM-9.4 -6A9.4 9.4 0 0 0 9.4 -6M-4.6 -3.2v1.6M0 -3.2v1.6M4.6 -3.2v1.6M-2.3 .2v1.6M2.3 .2v1.6"/>',

  "Mandarin Orange": mandarin,
  Clementine: mandarin,
  Tangerine: mandarin,
  Lilies: lily,
  Nectarine: peach,
  Lemonade: lemonade,
  "Pink Lemonade": lemonade,
  "White Tea": teacup,
  "Sugary Black Tea": teacup,
  Sparkling: sparkling,
  Thyme: thyme,
  Lime: lime,
  "Lime Juice": lime,
  "Sweet Lime Juice": lime,
  Lilac: lilac,
  Cranberry: cranberry,
  Sugarcane: sugarcane,
  Jasmine: jasmine,
  "Orange Blossom": orangeBlossom,
  Honey: honey,
  "Sweet Chamomile Tea": chamomileTea,
  Yuzu: yuzu,
  Melon: melon,
  Honeydew: melon,
  Lemongrass: lemongrass,
  Honeysuckle: honeysuckle,
  Hibiscus: hibiscus,
  Dandelion: dandelion,
  "Sugary Fruity Cereal": cereal,
  "Lemon-Lime Gatorade": bottle,
  Juniper: juniper,
  Kumquat: kumquat,
  Coconut: coconut,
  "White Chocolate": whiteChocolate,
  Vanilla: vanilla,
  Cantaloupe: melon,
  "Fingerling Lime": fingerLime,
  "Peach Jam": jamJar,
  Darjeeling: teapot,
  "Demerara Sugar": sugarScoop,
};
/* Close relatives share a drawing, each in its own colors. */
drawings["Blood Orange"] = drawings.Orange;
drawings["Oolong"] = drawings["Milky Oolong"];
drawings["Sweet Blackberry"] = drawings.Raspberry;
drawings.Blackberry = drawings.Raspberry;
drawings.Strawberry = drawings["Red Fruits"];
drawings.Caramel = drawings["Dark Caramel"];
drawings["Peach Candy"] = drawings["Haribo Peach"];
drawings["Apple Juice"] = drawings["Ripe Red Apples"];

/** The drawing with its colors laid in under the lines. */
export const noteArt = (note: string) =>
  `<g stroke="none">${(paint as Record<string, string>)[note]}</g>${drawings[note]}`;

const field = (name: string) => `var(--field-${name})`;
const mix = (a: string, share: number, b: string) =>
  `color-mix(in srgb, ${a} ${share}%, ${b})`;
const RED = "var(--unfurl-red)";

/** One color for each country, on the globe, the dial and the index. Neighbors on the globe
    and the dial also look different to someone who can't tell red from green. */
export const countryColors: Record<string, string> = {
  Ethiopia: field("product"),
  Kenya: field("designer"),
  Tanzania: mix(field("dev"), 62, field("lead")),
  Burundi: mix(field("designer"), 50, field("product")),
  Rwanda: mix(field("coffee"), 78, RED),
  Colombia: field("lead"),
  Ecuador: field("dev"),
  Panama: mix(field("product"), 55, field("coffee")),
  Mexico: field("coffee"),
  Guatemala: mix(field("lead"), 28, field("puzzle")),
  Honduras: mix(field("dev"), 55, field("designer")),
  Thailand: mix(field("designer"), 78, RED),
  Myanmar: field("puzzle"),
};

/** The country's color, as a custom property. */
export const homeStyle = (country: string) =>
  `--home: ${countryColors[country]}`;

/** Every note once, A to Z. */
export const allNotes = [
  ...new Set(coffees.flatMap(({ notes }) => notes)),
].sort();
/** Its id in the sprite (components/coffee/Drawings.astro). */
export const noteId = (note: string) =>
  `note-${note.toLowerCase().replaceAll(" ", "-")}`;

/** "Milky Oolong" reads "milky oolong" in a sentence. The names of a brand or a place keep
    their capitals. */
export const inSentence = (note: string) =>
  note.replace(/\b(?!Haribo|Darjeeling|Demerara)\w+/g, (word) =>
    word.toLowerCase(),
  );

const missing = allNotes.filter((note) => !drawings[note] || !(note in paint));
if (missing.length) throw new Error(`No drawing for ${missing.join(", ")}`);
