/* Two bars of unfurl's own music, engraved for the back of the AI card: the start of
   "refract", a melody a player unlocks, note for note as the game plays it. Each link of a
   chain is a beat. Three of the notes are the agents he works with.

   The clef, the heads, and the four are outlines from Bravura, Steinberg's music font
   (OFL), 10 to a staff space. The rest follows its engraving defaults. */
import { agentHead, INK, n, type AgentKey } from "./art";

const GLYPHS = {
  clef: "M15.04 -16.6C14.96 -17.08 15.04 -17.12 15.28 -17.36C15.92 -17.96 16.76 -18.8 17.52 -19.64C20.88 -23.32 22.88 -28.08 22.88 -32.6C22.88 -36.08 21.92 -39.52 20.28 -41.92C19.68 -42.8 18.64 -43.92 18.2 -43.92C17.64 -43.92 16.4 -42.88 15.6 -42C12.64 -38.72 11.68 -33.72 11.68 -29.56C11.68 -27.24 11.96 -24.64 12.24 -23C12.32 -22.52 12.36 -22.44 11.88 -22.04C9.32 -19.92 6.56 -17.48 4.48 -14.92C1.72 -11.48 0 -7.76 0 -3.48C0 3.48 4.76 10.08 14.56 10.08C15.48 10.08 16.52 10 17.32 9.84C17.76 9.76 17.84 9.72 17.92 10.2C18.4 12.88 19 16.36 19 18.24C19 24.16 15 24.88 12.64 24.88C10.48 24.88 9.44 24.24 9.44 23.72C9.44 23.44 9.8 23.32 10.72 23.04C11.96 22.68 13.4 21.6 13.4 19.28C13.4 17.08 12 15.2 9.56 15.2C6.88 15.2 5.28 17.32 5.28 19.8C5.28 22.4 6.84 26.32 12.88 26.32C15.56 26.32 20.76 25.12 20.76 18.32C20.76 16.04 20.04 12.24 19.6 9.76C19.52 9.28 19.56 9.32 20.12 9.08C24.16 7.48 26.84 4.08 26.84 -0.44C26.84 -5.56 23.08 -10.08 17.2 -10.08C16.16 -10.08 16.16 -10.08 16.04 -10.8ZM18.8 -37.72C20.12 -37.72 21.2 -36.64 21.2 -34.44C21.2 -31.68 19.88 -29.12 16.76 -26C16.12 -25.36 15.16 -24.44 14.24 -23.64C13.96 -23.4 13.8 -23.44 13.72 -23.96C13.56 -25 13.48 -26.36 13.48 -27.64C13.48 -33.88 16.36 -37.72 18.8 -37.72ZM14.44 -10.48C14.56 -9.72 14.56 -9.76 13.84 -9.52C10.32 -8.32 8.04 -5.16 8.04 -1.76C8.04 1.84 9.92 4.4 12.64 5.32C12.96 5.44 13.44 5.56 13.72 5.56C14.04 5.56 14.2 5.36 14.2 5.12C14.2 4.84 13.88 4.72 13.6 4.6C11.92 3.88 10.72 2.16 10.72 0.32C10.72 -1.96 12.28 -3.68 14.72 -4.36C15.36 -4.52 15.44 -4.48 15.52 -4.04L17.52 7.88C17.6 8.32 17.56 8.32 16.96 8.44C16.32 8.56 15.52 8.64 14.72 8.64C7.72 8.64 3.2 4.76 3.2 -0.8C3.2 -3.16 3.6 -6.32 6.92 -10.08C9.32 -12.76 11.16 -14.24 13.04 -15.76C13.44 -16.08 13.52 -16.04 13.6 -15.6ZM17.2 -4.12C17.12 -4.6 17.16 -4.72 17.64 -4.68C20.88 -4.4 23.56 -1.68 23.56 1.84C23.56 4.36 22.04 6.4 19.8 7.52C19.32 7.76 19.24 7.76 19.16 7.28Z",
  black:
    "M3.88 5C7.44 5 11.8 1.72 11.8 -1.68C11.8 -3.72 10.2 -5 7.92 -5C3.52 -5 0 -1.76 0 1.68C0 3.76 1.72 5 3.88 5Z",
  four: "M14.48 2.96L14.48 -5.6C14.48 -5.92 14.44 -6.28 14 -6.28C13.64 -6.28 13.44 -6.2 13.2 -5.92L9.4 -1.32C9.24 -1.12 9.04 -0.88 9.04 -0.4L9.04 2.96L3.64 2.96C6.84 0.24 13.24 -8.84 13.36 -9.28C13.36 -9.36 13.4 -9.4 13.4 -9.48C13.4 -9.8 13.12 -10.04 12.8 -10.04C12.44 -10.04 10.8 -9.96 10.08 -9.96C9.36 -9.96 7.56 -10.04 7.24 -10.04C6.88 -10.04 6.32 -9.92 6.32 -9.28C6.32 -4.32 2.4 1.24 1.2 2.92L0.96 3.24C0.96 3.28 0.92 3.32 0.92 3.36C0.84 3.52 0.8 3.68 0.8 3.8C0.8 4.2 1.12 4.48 1.6 4.48L9.04 4.48L9.04 7C9.04 8.08 8.16 8.4 7.44 8.4C6.8 8.4 6.52 8.76 6.52 9.16C6.52 9.56 6.68 10 7.28 10L15.8 10C16.2 10 16.6 9.72 16.6 9.16C16.6 8.6 16.12 8.36 15.72 8.36C15.32 8.36 14.48 8.12 14.48 6.84L14.48 4.48L17.4 4.48C17.8 4.48 18 4.2 18 3.72C18 3.24 17.84 2.96 17.4 2.96Z",
};
type Glyph = keyof typeof GLYPHS;

/** A note: how high (0 is the bottom line, E), and an agent if its mark is the head. */
type Note = { at: number; by?: AgentKey };
/** One quarter note, or two eighths under a beam. */
type Beat = Note[];
const REFRACT: Beat[][] = [
  [
    [{ at: 0 }],
    [{ at: 5, by: "claude" }],
    [{ at: 9 }],
    [{ at: 7, by: "gemini" }],
  ],
  [[{ at: 2 }], [{ at: 5 }, { at: 2 }], [{ at: 0 }], [{ at: 5, by: "openai" }]],
];

/* The band is 840 by 386. The top line of the staff, how far apart the lines are, and
   where the music starts and ends. */
const [TOP, GAP, LEFT, RIGHT] = [134, 30, 46, 794];
/* In staff spaces. */
const HEAD = 1.18;
const STEM = 3.5;
const THIN = 0.13;
/** Half of how wide an agent's mark is. */
const MARK = 1.12;

export function sheetMusic() {
  const y = (at: number) => TOP + (4 - at / 2) * GAP;
  const glyph = (name: Glyph, x: number, at: number) =>
    `<path transform="translate(${n(x)} ${n(y(at))}) scale(${GAP / 10})" d="${GLYPHS[name]}"/>`;
  const bold = (d: string, width: number) =>
    `<path fill="none" stroke="${INK}" stroke-width="${n(width * GAP)}" d="${d}"/>`;
  const barLine = (x: number, width = 0.16) =>
    bold(`M${n(x)} ${n(y(8))}V${n(y(0))}`, width);
  let out =
    glyph("clef", LEFT, 2) +
    glyph("four", LEFT + 3.3 * GAP, 6) +
    glyph("four", LEFT + 3.3 * GAP, 2) +
    barLine(RIGHT - 0.9 * GAP) +
    barLine(RIGHT - 0.25 * GAP, 0.5);
  let marks = "";

  /* A quarter takes one step and an eighth takes most of one. */
  const room = (beat: Beat) => (beat.length > 1 ? 1.7 : 1);
  const from = LEFT + 5.7 * GAP;
  const between = 0.5;
  const step =
    (RIGHT - from - 1.7 * GAP) /
    (REFRACT.flat().reduce((sum, beat) => sum + room(beat), 0) + between);
  let x = from;
  REFRACT.forEach((beats, i) => {
    if (i) {
      out += barLine(x + 0.12 * step);
      x += between * step;
    }
    for (const beat of beats) {
      const each = (room(beat) * step) / beat.length;
      /* A mark is wider than a plain head, so it sits a little further on. */
      const notes = beat.map((note, k) => ({
        ...note,
        x: x + k * each + (note.by ? 0.25 * GAP : 0),
      }));
      x += room(beat) * step;
      for (const { at, by, x } of notes) {
        if (by)
          marks += agentHead(
            by,
            x + (HEAD / 2) * GAP,
            y(at),
            2 * MARK * GAP,
            `r${by}`,
          );
        else out += glyph("black", x, at);
      }
      /* The note farthest from the middle line says which way the stems go. */
      const far = notes.reduce((a, b) =>
        Math.abs(b.at - 4) > Math.abs(a.at - 4) ? b : a,
      );
      const rises = far.at < 4;
      const way = rises ? -1 : 1;
      const ends = notes.map((note) => y(note.at) + way * STEM * GAP);
      /* The beam is flat, as close as the nearest head allows. */
      const end = rises ? Math.min(...ends) : Math.max(...ends);
      const stems = notes.map(
        (note) => note.x + (rises ? HEAD - THIN / 2 : THIN / 2) * GAP,
      );
      notes.forEach((note, k) => {
        out += bold(
          `M${n(stems[k])} ${n(y(note.at) + way * 0.17 * GAP)}V${n(end)}`,
          THIN,
        );
      });
      if (stems.length > 1) {
        const half = (THIN / 2) * GAP;
        out += `<path d="M${n(stems[0] - half)} ${n(end)}H${n(stems[1] + half)}v${n(-way * 0.5 * GAP)}H${n(stems[0] - half)}z"/>`;
      }
    }
  });

  const lines = [0, 1, 2, 3, 4]
    .map((i) => `M-10 ${TOP + i * GAP}H${RIGHT}`)
    .join("");
  return `<path fill="none" stroke="${INK}" stroke-opacity=".42" stroke-width="${n(THIN * GAP)}" d="${lines}"/><g fill="${INK}">${out}</g>${marks}`;
}
