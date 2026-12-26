/* Six facts about unfurl's boards, in the words of unfurl's own cards, with a board to play
   on most of them. ● and ◆ in a line are drawn as the game's circle and diamond. The math is
   written the way hood/math/notation.ts reads it. */

export const cardIds = [
  "chain",
  "spread",
  "detour",
  "loop",
  "hardest",
  "count",
] as const;
export type CardId = (typeof cardIds)[number];

/** Lines of math, and what their letters mean. */
interface Notation {
  math: string[];
  key: string;
}
export interface MathCard {
  name: string;
  /** What kind of claim it is: true of every board, true of one, counted, or a bound. */
  mark: "every" | "exists" | "count" | "bound";
  hero: string;
  unit?: string;
  caption: string;
  known: string;
  front: Notation;
  back: Notation;
  title: string;
  why: string;
  /** Sixteen nodes, a character each. See hood/math/board.ts. */
  board?: string;
}

export const cards: Record<CardId, MathCard> = {
  chain: {
    name: "every chain stops",
    mark: "every",
    hero: "54",
    unit: "turns",
    caption: "the longest chain one tap sets off",
    known: "proof · every board, every tap",
    front: {
      math: ["∀s ∈ 𝓑, m ∈ M : L(s, m) ≤ 54", "∃s ∈ 𝓑, m ∈ M : L(s, m) = 54"],
      key: "the board here is one such <i>s</i>",
    },
    back: {
      math: [
        "∀s ∉ T, ∀m ∈ M : L(s, m) < ∞",
        "L(s, m) ≤ 4·3 + 8·4 + 4·9 = 80",
        "max_[s ∈ 𝓑, m ∈ M] L(s, m) = 54",
      ],
      key: "80 by hand, from corner, edge, and middle visits. 54 by computer",
    },
    title: "no chain runs forever",
    why: "a corner points off the board two ways in four, so every chain stops. a computer search found the longest: 54 turns.",
    board: "4c4x405xbzaxbyay",
  },
  spread: {
    name: "every color solves",
    mark: "every",
    hero: "always",
    caption: "keep tapping any node and its color covers the board",
    known: "proof · every board, every color",
    front: {
      math: [
        "∀s ∈ 𝓑, k ∈ C : opt(s, k) < ∞",
        "c(v) = k ⟹ c^−1(k) ⊆ c^[′ −1](k)",
      ],
      key: "c′ the colors after tapping v",
    },
    back: {
      math: [
        "opt(s, k) < ∞ ⟺ k ∈ c(V)",
        "c(v) = k ⟹ ∃n : (v, ε)^n (s) ∈ T_k",
        "c(v) = k ⟹ c^−1(k) ⊆ c^[′ −1](k)",
      ],
      key: "c(V) the colors on s, T<sub>k</sub> the boards all k, (v, ε)<sup>n</sup> one tap n times",
    },
    title: "every color can be won",
    why: "a tap only spreads the tapped color, so the color you keep tapping only grows. each node it reaches turns until it passes the color on.",
    board: "ayxa4y0cz2y1y5x3",
  },
  detour: {
    name: "the other color",
    mark: "exists",
    hero: "3, not 5",
    caption: "moves to win ● here, and the optimal taps a ◆ on the way",
    known: "find · checked by computer",
    front: {
      math: [
        "∃s ∈ 𝓑, k ∈ C : opt(s, k) < opt_own (s, k)",
        "opt(s_7, k) = 3 < 5 = opt_own (s_7, k)",
      ],
      key: "s<sub>7</sub> this board, k = ●, opt<sub>own</sub> tapping only k",
    },
    back: {
      math: [
        "opt(s_7, k) = 3 < 5 = opt_own (s_7, k)",
        'm_1 m_2 m_3 ∈ {"rA4 lB2 lB2", "lB2 rA4 lB2"}',
      ],
      key: "the only two optimal lines. both tap the ◆ at A4 (r right, l left)",
    },
    title: "the optimal taps another color",
    why: "tapping only ●, the best is 5. a computer checked every line of 3: both wins tap the ◆ at A4.",
    board: "bz5ab33434cc5355",
  },
  loop: {
    name: "right turns win",
    mark: "exists",
    hero: "16 of 16",
    caption: "nodes where a right turn wins the board",
    known: "find · built and checked",
    front: {
      math: ["∃r^∘ ∀c ∀v ∈ V : (v, +1)(c, r^∘) ∈ T", "W(c, r^∘) ≥ 16"],
      key: "r° these arrows, c any colors not all one. here W = 16 of 32",
    },
    back: {
      math: [
        "r^∘ (h_i) = d_i − 1",
        "(h_i, +1)(c, r^∘) ∈ T_[c(h_i)]",
        "∀s ∉ T : W(s) ≤ 28",
      ],
      key: "h<sub>0</sub> … h<sub>15</sub> one loop through all 16 nodes, d<sub>i</sub> the step to the next",
    },
    title: "one loop through all 16 nodes",
    why: "each arrow points a quarter turn short of the next node on the loop, so a right turn anywhere sets off a chain all the way round.",
    board: "04c1by25c0bx3ay2",
  },
  hardest: {
    name: "closing in",
    mark: "bound",
    hero: "6 to 45",
    caption: "moves the hardest board needs. the answer is in this range.",
    known: "open · 6 found, 45 proven",
    front: {
      math: ["6 ≤ N_[4×4] ≤ 45", "opt(s, k) ≤ 3(16 − |c^−1(k)|)"],
      key: "N<sub>4×4</sub> the most moves any board needs",
    },
    back: {
      math: [
        "N_[4×4] = max {opt(s, k) : s ∈ 𝓑, k ∈ C}",
        "opt(s_0, k) = 6",
        "opt(s, k) ≤ 3(16 − |c^−1(k)|) ≤ 45",
      ],
      key: "s<sub>0</sub> this board, k = ●",
    },
    title: "between 6 and 45",
    why: "a computer found a board that needs 6. a proof shows no board needs more than 45. the true number is in between.",
    board: "244444444444444c",
  },
  count: {
    name: "every board counted",
    mark: "count",
    hero: "3.83 quadrillion",
    caption: "truly different boards",
    known: "fact · counted exactly",
    front: {
      math: ["|𝓑/H| = 3,834,163,577,244,032", "|H| = 8·6 = 48"],
      key: "H the 48 turns, flips, and color swaps",
    },
    back: {
      math: [
        "|X/G| = [1]/[|G|] ∑_[g ∈ G] |Fix(g)|",
        "|𝓑/H| = [1]/[48] (|𝓑| + 2·9,216",
        "+ 6·16,384 + 3·379,846,656",
        "+ 9·413,138,944)",
        "= 3,834,163,577,244,032",
      ],
      key: "|𝓑| = 184,039,846,849,806,336. the other 27 of the 48 fix no board",
    },
    title: "burnside's lemma",
    why: "count the boards each of the 48 turns, flips, and color swaps leaves as it is, then average.",
  },
};

/* ---------- the controls beside the cards ---------- */

export type Shape = 0 | 1 | 2;
/** The game's three colors, by the shape each one has. */
export const shapes = ["circle", "diamond", "octagon"] as const;
const all = (shape: number) => `All ${shapes[shape]}s`;
const times = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Moves the buttons play: which way to turn, and which node, by row and column. */
export const lines = {
  chain: "rB2",
  short: "rA4 lB2 lB2",
  long: "lB2 lB3 lB4 lC2 rA3",
  hardest: "lA1 lA1 lA4 lA1 rD1 lA1",
};
/** The fewest moves that win each color on the spread card's board. */
const fewest = [4, 3, 4];

export const says = {
  chain: {
    start: "Tap the red circle. One tap sets off a chain of 54 turns.",
    running: "Each node it reaches turns, and points to the next one.",
    done: "54 turns. The last arrow points off the board, so the chain stops.",
  },
  spread: {
    start:
      "Tap any node. That one gets tapped again and again until its color covers the board.",
    running: (shape: number) =>
      `Tapping the same ${shapes[shape]}, over and over.`,
    done: (shape: number, taps: number) =>
      `${all(shape)} in ${times(taps, "tap")} of one node. The shortest way takes ${fewest[shape]} moves.`,
  },
  detour: {
    start: "Two ways to turn every node into a circle.",
    short: "Turns a diamond first, then the same circle twice.",
    long: "Only ever taps circles, so it takes 5.",
  },
  loop: {
    start: "Tap any node. It turns right, and wins the board in one move.",
    done: (shape: number) => `One move, 16 turns. ${all(shape)}.`,
  },
  hardest: {
    start: "Try to turn every node into a circle in 6 moves.",
    running: "Every node turns into a circle in 6 moves.",
    done: (shape: number, moves: number, fast: boolean) =>
      shape > 0
        ? `${all(shape)}. Start over, and try for circles.`
        : `${all(0)} in ${times(moves, "move")}. ${fast ? "Nothing shorter exists." : "It can be done in 6."}`,
  },
  count: {
    start:
      "Turn a board, flip it, or swap its colors, and it still counts as the same board.",
  },
};
