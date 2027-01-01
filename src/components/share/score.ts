/* Two lines of music, engraved. The back of the AI card has one of unfurl's own: "refract",
   a melody a player unlocks, note for note as the game plays it. The AI section has a tune
   made for it, which plays there and comes home to C. In both, every third note is one of
   the agents he works with.

   The clef and the heads are outlines from Bravura, Steinberg's music font
   (OFL), 10 to a staff space. The rest follows its engraving defaults. */
import { agentHead, blacked, INK, n, type AgentKey } from "./art";

const GLYPHS = {
  clef: "M15.04 -16.6C14.96 -17.08 15.04 -17.12 15.28 -17.36C15.92 -17.96 16.76 -18.8 17.52 -19.64C20.88 -23.32 22.88 -28.08 22.88 -32.6C22.88 -36.08 21.92 -39.52 20.28 -41.92C19.68 -42.8 18.64 -43.92 18.2 -43.92C17.64 -43.92 16.4 -42.88 15.6 -42C12.64 -38.72 11.68 -33.72 11.68 -29.56C11.68 -27.24 11.96 -24.64 12.24 -23C12.32 -22.52 12.36 -22.44 11.88 -22.04C9.32 -19.92 6.56 -17.48 4.48 -14.92C1.72 -11.48 0 -7.76 0 -3.48C0 3.48 4.76 10.08 14.56 10.08C15.48 10.08 16.52 10 17.32 9.84C17.76 9.76 17.84 9.72 17.92 10.2C18.4 12.88 19 16.36 19 18.24C19 24.16 15 24.88 12.64 24.88C10.48 24.88 9.44 24.24 9.44 23.72C9.44 23.44 9.8 23.32 10.72 23.04C11.96 22.68 13.4 21.6 13.4 19.28C13.4 17.08 12 15.2 9.56 15.2C6.88 15.2 5.28 17.32 5.28 19.8C5.28 22.4 6.84 26.32 12.88 26.32C15.56 26.32 20.76 25.12 20.76 18.32C20.76 16.04 20.04 12.24 19.6 9.76C19.52 9.28 19.56 9.32 20.12 9.08C24.16 7.48 26.84 4.08 26.84 -0.44C26.84 -5.56 23.08 -10.08 17.2 -10.08C16.16 -10.08 16.16 -10.08 16.04 -10.8ZM18.8 -37.72C20.12 -37.72 21.2 -36.64 21.2 -34.44C21.2 -31.68 19.88 -29.12 16.76 -26C16.12 -25.36 15.16 -24.44 14.24 -23.64C13.96 -23.4 13.8 -23.44 13.72 -23.96C13.56 -25 13.48 -26.36 13.48 -27.64C13.48 -33.88 16.36 -37.72 18.8 -37.72ZM14.44 -10.48C14.56 -9.72 14.56 -9.76 13.84 -9.52C10.32 -8.32 8.04 -5.16 8.04 -1.76C8.04 1.84 9.92 4.4 12.64 5.32C12.96 5.44 13.44 5.56 13.72 5.56C14.04 5.56 14.2 5.36 14.2 5.12C14.2 4.84 13.88 4.72 13.6 4.6C11.92 3.88 10.72 2.16 10.72 0.32C10.72 -1.96 12.28 -3.68 14.72 -4.36C15.36 -4.52 15.44 -4.48 15.52 -4.04L17.52 7.88C17.6 8.32 17.56 8.32 16.96 8.44C16.32 8.56 15.52 8.64 14.72 8.64C7.72 8.64 3.2 4.76 3.2 -0.8C3.2 -3.16 3.6 -6.32 6.92 -10.08C9.32 -12.76 11.16 -14.24 13.04 -15.76C13.44 -16.08 13.52 -16.04 13.6 -15.6ZM17.2 -4.12C17.12 -4.6 17.16 -4.72 17.64 -4.68C20.88 -4.4 23.56 -1.68 23.56 1.84C23.56 4.36 22.04 6.4 19.8 7.52C19.32 7.76 19.24 7.76 19.16 7.28Z",
  black:
    "M3.88 5C7.44 5 11.8 1.72 11.8 -1.68C11.8 -3.72 10.2 -5 7.92 -5C3.52 -5 0 -1.76 0 1.68C0 3.76 1.72 5 3.88 5Z",
};
type Glyph = keyof typeof GLYPHS;

/** A note: how high (0 is the bottom line, E), an agent if its mark is the head, and
    whether it is held for two beats. */
type Note = { at: number; by?: AgentKey; held?: boolean };
/** One quarter note, or two eighths under a beam. */
type Beat = Note[];
type Bar = Beat[];
/** The card's: a chain of eight in the game, which is the chord of C. */
const REFRACT: Bar[] = [
  [[{ at: 0 }], [{ at: 5, by: "claude" }], [{ at: 9 }], [{ at: 7 }]],
  [
    [{ at: 2, by: "gemini" }],
    [{ at: 5 }, { at: 2 }],
    [{ at: 0, by: "openai" }],
    [{ at: 5 }],
  ],
];
/** The section's: it climbs from do to the mi above the next one, then falls to that do. */
const TUNE: Bar[] = [
  [[{ at: -2 }], [{ at: 0, by: "claude" }], [{ at: 2 }], [{ at: 5 }]],
  [
    [{ at: 3, by: "gemini" }],
    [{ at: 2 }, { at: 3 }],
    [{ at: 2, by: "openai" }],
    [{ at: 0 }],
  ],
  [
    [{ at: 1 }],
    [{ at: 3, by: "claude" }],
    [{ at: 5 }, { at: 6 }],
    [{ at: 7, by: "gemini" }],
  ],
  [[{ at: 6 }], [{ at: 4 }], [{ at: 5, by: "openai", held: true }]],
];

/* How far apart the staff's lines are. Everything else is counted in these. */
const GAP = 28;
const HEAD = 1.18;
const STEM = 3.5;
const THIN = 0.13;
/** Half of how wide an agent's mark is. */
const MARK = 1.08;
/** How far out on a mark its stem stands, as a part of that half. Each one's edge is at
    its own height there, and the stem runs on behind the mark. */
const SIDE: Record<AgentKey, number> = {
  claude: 0.78,
  openai: 0.86,
  gemini: 0.5,
};

type Layout = {
  /** The clef and the notes alone, in white, with the agents cut out of them. */
  foil?: boolean;
  bars: Bar[];
  /** The staff's top line, and how far it runs. */
  top: number;
  wide: number;
  clef: number;
  /** The middle of the first note, and from one to the next. */
  first: number;
  step: number;
  /** The extra room a bar line gets, if there are bar lines. */
  barRoom?: number;
  /** The music is over: a thin line and a thick one, and the staff stops with them. */
  ends?: boolean;
  /** Each note is its own group that says what to play (sections/ai/conducting.ts). */
  plays?: boolean;
};

/* It leans on the first beat of a bar, and goes easy on the second of a pair. */
const loud = (beat: number, second: boolean) =>
  second ? 0.6 : beat % 4 === 0 ? 1 : 0.8;
/** Half steps above middle C, on the white keys. */
const WHITE = [0, 2, 4, 5, 7, 9, 11];
const pitch = (at: number) =>
  WHITE[(at + 2) % 7] + 12 * Math.floor((at + 2) / 7);

function engrave(layout: Layout) {
  const { bars, top, wide, clef, first, step, barRoom, foil, plays, ends } =
    layout;
  const ink = foil ? "#fff" : INK;
  const y = (at: number) => top + (4 - at / 2) * GAP;
  const glyph = (name: Glyph, x: number, at: number) =>
    `<path transform="translate(${n(x)} ${n(y(at))}) scale(${GAP / 10})" d="${GLYPHS[name]}"/>`;
  const bold = (d: string, width: number) =>
    `<path fill="none" stroke="${ink}" stroke-width="${n(width * GAP)}" d="${d}"/>`;
  let out = glyph("clef", clef, 2);
  let marks = "";
  let count = 0;
  let beats = 0;

  /* The notes stand evenly, so there is air around each mark. */
  let middle = first;
  function beam(beat: Beat) {
    const notes = beat.map((note, k) => ({ ...note, x: middle + k * step }));
    const beatsLong = beat[0].held ? 2 : 1;
    middle += Math.max(beat.length, beatsLong) * step;
    /* Middle C stands on a short line of its own, under the staff. */
    const ledgers = notes.map(({ at, by, x }) => {
      if (at !== -2) return "";
      const reach = ((by ? MARK : HEAD / 2) + 0.4) * GAP;
      return bold(`M${n(x - reach)} ${n(y(at))}H${n(x + reach)}`, 0.16);
    });
    const heads = notes.map(({ at, by, x }) =>
      by
        ? agentHead(by, x, y(at), 2 * MARK * GAP, `r${count++}${by}`)
        : glyph("black", x - (HEAD / 2) * GAP, at),
    );
    /* The note farthest from the middle line says which way the stems go. */
    const far = notes.reduce((a, b) =>
      Math.abs(b.at - 4) > Math.abs(a.at - 4) ? b : a,
    );
    const rises = far.at < 4;
    const way = rises ? -1 : 1;
    const ends = notes.map((note) => y(note.at) + way * STEM * GAP);
    /* The beam is flat, as close as the nearest head allows. */
    const end = rises ? Math.min(...ends) : Math.max(...ends);
    /* A stem that rises stands at the right side of its head, and one that falls at the
       left. An agent's mark is no different. */
    const stems = notes.map(({ x, by }) => {
      const side = by ? SIDE[by] * MARK : (HEAD - THIN) / 2;
      return x - way * side * GAP;
    });
    const half = (THIN / 2) * GAP;
    const joined =
      stems.length > 1
        ? `<path d="M${n(stems[0] - half)} ${n(end)}H${n(stems[1] + half)}v${n(-way * 0.5 * GAP)}H${n(stems[0] - half)}z"/>`
        : "";
    const whole = notes.map(({ at, by }, k) => {
      const stem = bold(
        `M${n(stems[k])} ${n(y(at) + way * (by ? 0 : 0.17) * GAP)}V${n(end)}`,
        THIN,
      );
      return { behind: ledgers[k] + stem, head: heads[k], by };
    });
    if (plays) {
      /* The whole note bounces, with its stem and its short line. Two under a beam bounce
         one at a time, and the beam tips up at that one's end, from the other's stem. */
      const from = (x: number, y: number) =>
        `transform-origin:${n(x)}px ${n(y)}px`;
      const pair = joined && " data-pair";
      const parts = notes.map((note, k) => {
        const middle = from(note.x, y(note.at));
        return `<g${pair} style="${middle}" data-note="${pitch(note.at)}" data-beat="${beats + k / notes.length}" data-loud="${loud(beats, k > 0)}">${whole[k].behind}<g style="${middle}">${heads[k]}</g></g>`;
      });
      const tips =
        joined &&
        `<g data-tip="0" style="${from(stems[1], end)}"><g data-tip="1" style="${from(stems[0], end)}">${joined}</g></g>`;
      marks += `<g fill="${INK}">${parts.join("")}${tips}</g>`;
    } else {
      for (const { behind, head, by } of whole) {
        out += behind;
        if (by) marks += head;
        else out += head;
      }
      out += joined;
    }
    beats += beatsLong;
  }
  for (const [i, bar] of bars.entries()) {
    bar.forEach(beam);
    if (barRoom === undefined || (ends && i === bars.length - 1)) continue;
    const x = middle - step / 2 + barRoom / 2;
    out += bold(`M${n(x)} ${n(y(8))}V${n(y(0))}`, 0.16);
    middle += barRoom;
  }

  if (ends) {
    const line = (right: number, width: number) =>
      bold(
        `M${n(wide - (right + width / 2) * GAP)} ${n(y(8))}V${n(y(0))}`,
        width,
      );
    out += line(0, 0.5) + line(0.9, 0.16);
  }

  if (foil) return `<g fill="${ink}">${out}</g>${blacked(marks)}`;
  const lines = [0, 1, 2, 3, 4]
    .map((i) => `M-10 ${top + i * GAP}H${ends ? wide : wide + 10}`)
    .join("");
  return `<path fill="none" stroke="${INK}" stroke-opacity=".42" stroke-width="${n(THIN * GAP)}" d="${lines}"/><g fill="${INK}">${out}</g>${marks}`;
}

/** The back of the AI card, 840 by 386. The staff crosses it from edge to edge. */
export const sheetMusic = (foil = false) =>
  engrave({
    foil,
    bars: REFRACT,
    top: 140,
    wide: 840,
    clef: 40,
    first: 168,
    step: 76.75,
  });

/** The AI section's: four bars. */
export const SCORE = { wide: 1564, tall: 250 };
export const longScore = () =>
  engrave({
    bars: TUNE,
    top: 66,
    wide: SCORE.wide,
    clef: 40,
    first: 168,
    step: 71,
    barRoom: 38,
    ends: true,
    plays: true,
  });
