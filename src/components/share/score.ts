/* A few bars of unfurl's own music, engraved for the back of the AI card: two of the
   melodies a player unlocks, note for note as the game plays them. Each link of a chain is
   a beat, and the end is the one it plays for a perfect solve.

   The clef, the heads, the rest, and the four are outlines from Bravura, Steinberg's music
   font (OFL), 10 to a staff space. The rest follows its engraving defaults. */
import type { Letter } from "../../data/share";
import { agentHead, INK, n, type AgentKey } from "./art";

const GLYPHS = {
  clef: "M15.04 -16.6C14.96 -17.08 15.04 -17.12 15.28 -17.36C15.92 -17.96 16.76 -18.8 17.52 -19.64C20.88 -23.32 22.88 -28.08 22.88 -32.6C22.88 -36.08 21.92 -39.52 20.28 -41.92C19.68 -42.8 18.64 -43.92 18.2 -43.92C17.64 -43.92 16.4 -42.88 15.6 -42C12.64 -38.72 11.68 -33.72 11.68 -29.56C11.68 -27.24 11.96 -24.64 12.24 -23C12.32 -22.52 12.36 -22.44 11.88 -22.04C9.32 -19.92 6.56 -17.48 4.48 -14.92C1.72 -11.48 0 -7.76 0 -3.48C0 3.48 4.76 10.08 14.56 10.08C15.48 10.08 16.52 10 17.32 9.84C17.76 9.76 17.84 9.72 17.92 10.2C18.4 12.88 19 16.36 19 18.24C19 24.16 15 24.88 12.64 24.88C10.48 24.88 9.44 24.24 9.44 23.72C9.44 23.44 9.8 23.32 10.72 23.04C11.96 22.68 13.4 21.6 13.4 19.28C13.4 17.08 12 15.2 9.56 15.2C6.88 15.2 5.28 17.32 5.28 19.8C5.28 22.4 6.84 26.32 12.88 26.32C15.56 26.32 20.76 25.12 20.76 18.32C20.76 16.04 20.04 12.24 19.6 9.76C19.52 9.28 19.56 9.32 20.12 9.08C24.16 7.48 26.84 4.08 26.84 -0.44C26.84 -5.56 23.08 -10.08 17.2 -10.08C16.16 -10.08 16.16 -10.08 16.04 -10.8ZM18.8 -37.72C20.12 -37.72 21.2 -36.64 21.2 -34.44C21.2 -31.68 19.88 -29.12 16.76 -26C16.12 -25.36 15.16 -24.44 14.24 -23.64C13.96 -23.4 13.8 -23.44 13.72 -23.96C13.56 -25 13.48 -26.36 13.48 -27.64C13.48 -33.88 16.36 -37.72 18.8 -37.72ZM14.44 -10.48C14.56 -9.72 14.56 -9.76 13.84 -9.52C10.32 -8.32 8.04 -5.16 8.04 -1.76C8.04 1.84 9.92 4.4 12.64 5.32C12.96 5.44 13.44 5.56 13.72 5.56C14.04 5.56 14.2 5.36 14.2 5.12C14.2 4.84 13.88 4.72 13.6 4.6C11.92 3.88 10.72 2.16 10.72 0.32C10.72 -1.96 12.28 -3.68 14.72 -4.36C15.36 -4.52 15.44 -4.48 15.52 -4.04L17.52 7.88C17.6 8.32 17.56 8.32 16.96 8.44C16.32 8.56 15.52 8.64 14.72 8.64C7.72 8.64 3.2 4.76 3.2 -0.8C3.2 -3.16 3.6 -6.32 6.92 -10.08C9.32 -12.76 11.16 -14.24 13.04 -15.76C13.44 -16.08 13.52 -16.04 13.6 -15.6ZM17.2 -4.12C17.12 -4.6 17.16 -4.72 17.64 -4.68C20.88 -4.4 23.56 -1.68 23.56 1.84C23.56 4.36 22.04 6.4 19.8 7.52C19.32 7.76 19.24 7.76 19.16 7.28Z",
  black:
    "M3.88 5C7.44 5 11.8 1.72 11.8 -1.68C11.8 -3.72 10.2 -5 7.92 -5C3.52 -5 0 -1.76 0 1.68C0 3.76 1.72 5 3.88 5Z",
  eighthRest:
    "M5.36 -4.28C5.36 -5.76 4.16 -6.96 2.68 -6.96C1.2 -6.96 0 -5.76 0 -4.28C0 -3.44 0.48 -2.72 1.08 -2.24C1.44 -2 1.8 -1.8 2.2 -1.72C2.52 -1.64 2.88 -1.56 3.24 -1.56C3.8 -1.56 4.36 -1.68 4.8 -1.84C5.36 -2 5.72 -2.16 6.24 -2.44C6.32 -2.48 6.4 -2.48 6.44 -2.48C6.6 -2.48 6.64 -2.32 6.64 -2.12C6.64 -2 6.64 -1.84 6.6 -1.68C6.48 -1.08 3.6 6.88 2.88 9.52C2.88 10 3.8 10.04 4.04 10.04C4.48 10.04 5.04 9.96 5.44 9.64C5.56 9.56 9.48 -4.48 9.48 -4.48C9.64 -5.2 9.84 -5.84 9.88 -6.04C9.88 -6.44 9.48 -6.64 9.4 -6.68C9.32 -6.68 9.2 -6.68 8.96 -6.52C8.68 -6.28 6.68 -3.88 5.36 -3.88Z",
  four: "M14.48 2.96L14.48 -5.6C14.48 -5.92 14.44 -6.28 14 -6.28C13.64 -6.28 13.44 -6.2 13.2 -5.92L9.4 -1.32C9.24 -1.12 9.04 -0.88 9.04 -0.4L9.04 2.96L3.64 2.96C6.84 0.24 13.24 -8.84 13.36 -9.28C13.36 -9.36 13.4 -9.4 13.4 -9.48C13.4 -9.8 13.12 -10.04 12.8 -10.04C12.44 -10.04 10.8 -9.96 10.08 -9.96C9.36 -9.96 7.56 -10.04 7.24 -10.04C6.88 -10.04 6.32 -9.92 6.32 -9.28C6.32 -4.32 2.4 1.24 1.2 2.92L0.96 3.24C0.96 3.28 0.92 3.32 0.92 3.36C0.84 3.52 0.8 3.68 0.8 3.8C0.8 4.2 1.12 4.48 1.6 4.48L9.04 4.48L9.04 7C9.04 8.08 8.16 8.4 7.44 8.4C6.8 8.4 6.52 8.76 6.52 9.16C6.52 9.56 6.68 10 7.28 10L15.8 10C16.2 10 16.6 9.72 16.6 9.16C16.6 8.6 16.12 8.36 15.72 8.36C15.32 8.36 14.48 8.12 14.48 6.84L14.48 4.48L17.4 4.48C17.8 4.48 18 4.2 18 3.72C18 3.24 17.84 2.96 17.4 2.96Z",
};
type Glyph = keyof typeof GLYPHS;

/** A note: how high (0 is the bottom line, E), how long, and what is odd about it. */
type Note = {
  /** null is a rest. */
  at: number | null;
  long: 1 | 0.5 | 0.25 | 1.5;
  /** Held into the next one. */
  tie?: true;
  /** An agent's mark for its head. */
  by?: AgentKey;
};
/** What is under one beam or stands alone, and then what is between two bar lines. */
type Group = Note[];
type Bar = Group[];
const q = (at: number, by?: AgentKey): Group => [{ at, long: 1, by }];
const eighths = (...notes: [at: number, by?: AgentKey][]): Group =>
  notes.map(([at, by]) => ({ at, long: 0.5, by }));

/* "refract": twelve links, then a perfect solve. */
const REFRACT: Bar[] = [
  [q(0), q(5, "claude"), q(9), q(7)],
  [q(2), eighths([5], [2]), q(0), q(5, "openai")],
  [q(9), q(7, "gemini"), q(2), eighths([5], [2])],
  [
    [
      { at: -2, long: 0.25 },
      { at: 2, long: 0.25 },
      { at: 7, long: 0.25 },
      { at: 9, long: 0.25, tie: true },
    ],
    [
      { at: 9, long: 0.5 },
      { at: 5, long: 0.5, tie: true },
    ],
    [{ at: 5, long: 1.5, by: "claude" }],
    [{ at: null, long: 0.5 }],
  ],
];
/* "depths": links five to eight, then a perfect solve. */
const DEPTHS: Bar[] = [
  [q(7, "claude"), eighths([4], [-3]), q(6), q(3, "openai")],
  [
    eighths([9], [7]),
    [
      { at: 5, long: 0.5, by: "gemini" },
      { at: -5, long: 0.5, tie: true },
    ],
    [{ at: -5, long: 1.5 }],
    [{ at: null, long: 0.5 }],
  ],
];

/* In staff spaces. */
const HEAD = 1.18;
const STEM = 3.5;
const THIN = 0.13;
/** Half of how wide an agent's mark is. */
const MARK = 1.12;
/** How much room a note takes after it, by how long it is. */
const ROOM = { 0.25: 2.2, 0.5: 2.7, 1: 3.4, 1.5: 3.9 };
/* A mark is wider than a plain head, and so are the short lines under a low note. */
const room = (note: Note) =>
  ROOM[note.long] +
  (note.by ? 0.6 : 0) +
  (note.at !== null && note.at <= -3 ? 1 : 0);

type System = {
  bars: Bar[];
  /** Where the top line is, how far apart the lines are, and where the notes end. */
  top: number;
  gap: number;
  /** The space before the first note, after the clef. */
  lead: number;
  meter?: true;
  end?: true;
};
const LEFT = 60;
const RIGHT = 780;

function system({ bars, top, gap, lead, meter, end }: System, uid: string) {
  const y = (at: number) => top + (4 - at / 2) * gap;
  const glyph = (name: Glyph, x: number, at: number) =>
    `<path transform="translate(${n(x)} ${n(y(at))}) scale(${+(gap / 10).toFixed(3)})" d="${GLYPHS[name]}"/>`;
  const bold = (d: string, width: number) =>
    `<path fill="none" stroke="${INK}" stroke-width="${n(width * gap)}" d="${d}"/>`;

  /* Every note's place: the room each one takes, stretched to fill the line. */
  const notes = bars.flat(2);
  const from = LEFT + lead * gap;
  const afterBar = 1.5;
  const total =
    notes.reduce((sum, note) => sum + room(note), 0) +
    (bars.length - 1) * afterBar;
  const unit = (RIGHT - from) / total;
  const places = new Map<Note, number>();
  let x = from;
  let out = "";
  let marks = "";
  bars.forEach((bar, b) => {
    for (const note of bar.flat()) {
      places.set(note, x);
      x += room(note) * unit;
    }
    const line = x + 0.25 * unit;
    if (b < bars.length - 1) {
      out += bold(`M${n(line)} ${n(y(8))}V${n(y(0))}`, 0.16);
      x += afterBar * unit;
    }
  });
  if (end)
    out +=
      bold(`M${n(RIGHT - 0.9 * gap)} ${n(y(8))}V${n(y(0))}`, 0.16) +
      bold(`M${n(RIGHT - 0.25 * gap)} ${n(y(8))}V${n(y(0))}`, 0.5);

  out += glyph("clef", LEFT, 2);
  if (meter)
    out +=
      glyph("four", LEFT + 3.3 * gap, 6) + glyph("four", LEFT + 3.3 * gap, 2);

  const up = new Map<Note, boolean>();
  for (const group of bars.flat()) {
    const high = group.filter((note) => note.at !== null) as (Note & {
      at: number;
    })[];
    if (!high.length) {
      out += glyph("eighthRest", places.get(group[0])!, 4);
      continue;
    }
    /* The note farthest from the middle line says which way the stems go. */
    const far = high.reduce((a, b) =>
      Math.abs(b.at - 4) > Math.abs(a.at - 4) ? b : a,
    );
    const rises = far.at < 4;
    const way = rises ? -1 : 1;
    const stemX = (note: Note) =>
      places.get(note)! + (rises ? HEAD - THIN / 2 : THIN / 2) * gap;
    const stem = (note: Note & { at: number }, to: number) =>
      bold(
        `M${n(stemX(note))} ${n(y(note.at) + way * 0.17 * gap)}V${n(to)}`,
        THIN,
      );
    for (const note of high) {
      up.set(note, rises);
      const at = places.get(note)!;
      for (let line = -2; line >= note.at; line -= 2)
        out += bold(
          `M${n(at - 0.42 * gap)} ${n(y(line))}h${n((HEAD + 0.84) * gap)}`,
          0.17,
        );
      if (note.by)
        marks += agentHead(
          note.by,
          at + (HEAD / 2) * gap,
          y(note.at),
          2 * MARK * gap,
          uid + note.at + n(at),
        );
      else out += glyph("black", at, note.at);
      if (note.long === 1.5) {
        const dotY = y(note.at + (note.at % 2 ? 0 : 1));
        out += `<circle cx="${n(at + (note.by ? HEAD / 2 + MARK + 0.42 : HEAD + 0.55) * gap)}" cy="${n(dotY)}" r="${n(0.21 * gap)}"/>`;
      }
    }
    /* A stem is an octave long, and reaches the middle line from off the staff. */
    const reach = (note: Note & { at: number }) => {
      const tip = y(note.at) + way * STEM * gap;
      return rises ? Math.min(tip, y(4)) : Math.max(tip, y(4));
    };
    if (high.length === 1) {
      out += stem(high[0], reach(high[0]));
      continue;
    }
    /* The beam leans the way the notes go, but never by more than a space. */
    const [first, last] = [high[0], high[high.length - 1]];
    const lean = Math.max(-1, Math.min(1, (last.at - first.at) / 5)) * gap;
    const slope = -lean / (stemX(last) - stemX(first));
    const beams = first.long === 0.25 ? 2 : 1;
    const long = beams === 2 ? 3.25 : 3;
    /* As close as the nearest head allows. */
    const offset = high
      .map(
        (note) =>
          y(note.at) + way * long * gap - slope * (stemX(note) - stemX(first)),
      )
      .reduce((a, b) => (rises ? Math.min(a, b) : Math.max(a, b)));
    const beamY = (note: Note) => offset + slope * (stemX(note) - stemX(first));
    for (const note of high) out += stem(note, beamY(note));
    const [x0, x1] = [
      stemX(first) - (THIN / 2) * gap,
      stemX(last) + (THIN / 2) * gap,
    ];
    for (let i = 0; i < beams; i++) {
      const [y0, y1] = [beamY(first), beamY(last)].map(
        (v) => v - way * i * 0.75 * gap,
      );
      const thick = -way * 0.5 * gap;
      out += `<path d="M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}v${n(thick)}L${n(x0)} ${n(y0 + thick)}z"/>`;
    }
  }

  /* A tie sits on the side away from the stem, from one head to the next. */
  notes.forEach((note, i) => {
    if (!note.tie || note.at === null) return;
    const next = notes[i + 1];
    const side = up.get(note) ? 1 : -1;
    const x0 = places.get(note)! + HEAD * 0.75 * gap;
    const x1 =
      places.get(next)! +
      (next.by ? HEAD / 2 - MARK * 0.72 : HEAD * 0.25) * gap;
    const y0 = y(note.at) + side * 0.78 * gap;
    const bow = (deep: number) => n(y0 + side * deep * gap);
    const [a, b] = [x0 + (x1 - x0) * 0.25, x0 + (x1 - x0) * 0.75];
    out += `<path d="M${n(x0)} ${n(y0)}C${n(a)} ${bow(0.62)} ${n(b)} ${bow(0.62)} ${n(x1)} ${n(y0)}C${n(b)} ${bow(0.9)} ${n(a)} ${bow(0.9)} ${n(x0)} ${n(y0)}z"/>`;
  });

  const lines = [0, 1, 2, 3, 4]
    .map((i) => `M-10 ${n(top + i * gap)}H850`)
    .join("");
  return `<path fill="none" stroke="${INK}" stroke-opacity=".42" stroke-width="${n(THIN * gap)}" d="${lines}"/><g fill="${INK}">${out}</g>${marks}`;
}

/** A: all of "refract", on two lines. B: the end of "depths", large. */
export const sheetMusic = (which: Letter) =>
  which === "B"
    ? system({ bars: DEPTHS, top: 126, gap: 26, lead: 3.9 }, "d")
    : system(
        { bars: REFRACT.slice(0, 2), top: 58, gap: 20, lead: 6, meter: true },
        "r",
      ) +
      system(
        { bars: REFRACT.slice(2), top: 242, gap: 20, lead: 4, end: true },
        "s",
      );
