import coffees from "./coffee";

/* The flags of the countries the coffees grew in, drawn like the tasting notes: flat
   color inside one line. Each fills a 30 by 22 box, and Drawings.astro rounds its corners
   and puts the line on. */

const red = "#d9434e";
const yellow = "#f6d05b";
const blue = "#3c68b0";
const sky = "#8cc4ec";
const green = "#3f9a5f";
const black = "#1c1814";
const white = "#fffdf8";

const shape = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`;
const box = (x: number, y: number, w: number, h: number, fill: string) =>
  shape(`M${x} ${y}h${w}v${h}h${-w}z`, fill);
const dot = (x: number, y: number, r: number, fill: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const line = (d: string, color: string, width: number) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;

function star(x: number, y: number, r: number, fill: string) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const far = i % 2 ? r * 0.42 : r;
    const turn = (i * Math.PI) / 5;
    return `${(x + far * Math.sin(turn)).toFixed(2)} ${(y - far * Math.cos(turn)).toFixed(2)}`;
  });
  return shape(`M${points.join("L")}z`, fill);
}

/** Stripes from the top or from the left, each with its share of the flag. */
const stripes = (way: "down" | "across", ...all: [string, number][]) => {
  const total = all.reduce((sum, [, share]) => sum + share, 0);
  const length = way === "down" ? 22 : 30;
  let at = 0;
  return all
    .map(([color, share]) => {
      const start = (at / total) * length;
      at += share;
      const size = (share / total) * length;
      return way === "down"
        ? box(0, start, 30, size, color)
        : box(start, 0, size, 22, color);
    })
    .join("");
};

const gran = stripes("down", [yellow, 2], [blue, 1], [red, 1]);

const flags: Record<string, string> = {
  Burundi:
    box(0, 0, 30, 22, red) +
    shape("M0 0L15 11L0 22zM30 0L15 11L30 22z", green) +
    line("M0 0L30 22M30 0L0 22", white, 3.5) +
    dot(15, 11, 5.5, white) +
    star(15, 8.6, 1.9, red) +
    star(12.8, 12.6, 1.9, red) +
    star(17.2, 12.6, 1.9, red),
  Colombia: gran,
  Ecuador:
    gran +
    line("M10.5 7.5Q13 5.5 15 7.5Q17 5.5 19.5 7.5", black, 1.6) +
    `<ellipse cx="15" cy="12" rx="2.9" ry="3.7" fill="${sky}" stroke="${black}" stroke-width="1.2"/>`,
  Ethiopia:
    stripes("down", [green, 1], [yellow, 1], [red, 1]) +
    dot(15, 11, 5.8, blue) +
    star(15, 11.3, 4.4, yellow),
  Guatemala:
    stripes("across", [sky, 1], [white, 1], [sky, 1]) +
    line("M12.6 8.5A3.5 3.5 0 1 0 17.4 8.5", green, 1.7) +
    dot(15, 10.5, 1.3, red),
  Honduras:
    stripes("down", [blue, 1], [white, 1], [blue, 1]) +
    [
      [15, 11],
      [10, 9.3],
      [10, 12.9],
      [20, 9.3],
      [20, 12.9],
    ]
      .map(([x, y]) => star(x, y, 1.7, blue))
      .join(""),
  Kenya:
    stripes("down", [black, 6], [white, 1], [red, 6], [white, 1], [green, 6]) +
    line("M10.5 4L19.5 18M19.5 4L10.5 18", white, 1.2) +
    shape("M15 3.5Q21 11 15 18.5Q9 11 15 3.5z", red) +
    shape("M15 7Q16.8 11 15 15Q13.2 11 15 7z", white),
  Mexico:
    stripes("across", [green, 1], [white, 1], [red, 1]) +
    dot(15, 10, 2.2, "#a9622f") +
    line("M12 11.5A3.2 3.2 0 0 0 18 11.5", green, 1.5),
  Myanmar:
    stripes("down", [yellow, 1], [green, 1], [red, 1]) +
    star(15, 11.8, 8, white),
  Panama:
    box(0, 0, 30, 22, white) +
    box(15, 0, 15, 11, red) +
    box(0, 11, 15, 11, blue) +
    star(8, 6.3, 3.2, blue) +
    star(22, 16, 3.2, red),
  Rwanda:
    stripes("down", [sky, 2], [yellow, 1], [green, 1]) +
    Array.from({ length: 8 }, (_, i) => {
      const turn = (i * Math.PI) / 4;
      const at = (r: number) =>
        `${(23 + r * Math.sin(turn)).toFixed(2)} ${(5.8 - r * Math.cos(turn)).toFixed(2)}`;
      return line(`M${at(2.9)}L${at(4)}`, yellow, 1.2);
    }).join("") +
    dot(23, 5.8, 2.2, yellow),
  Tanzania:
    box(0, 0, 30, 22, green) +
    shape("M30 0V22H0z", blue) +
    line("M-3 24.2L33 -2.2", yellow, 9) +
    line("M-3 24.2L33 -2.2", black, 5.5),
  Thailand: stripes(
    "down",
    [red, 1],
    [white, 1],
    [blue, 2],
    [white, 1],
    [red, 1],
  ),
};
export default flags;

export const flagId = (country: string) =>
  `flag-${country.toLowerCase().replaceAll(" ", "-")}`;

const missing = coffees.filter(({ country }) => !(country in flags));
if (missing.length) {
  throw new Error(
    `No flag for ${missing.map(({ country }) => country).join(", ")}`,
  );
}
