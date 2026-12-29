/* How unfurl works, then six facts about its boards, with a board to play on most of them.
   The facts are the ones on unfurl's own cards, in words for someone who hasn't played.
   One word for each idea, and the first card shows what it means: a node, a tap, a turn, a
   chain, a win. ● and ◆ in a line are drawn as the game's circle and diamond. The math is
   written the way hood/math/notation.ts reads it. */

export const cardIds = [
  "how",
  "count",
  "chain",
  "spread",
  "detour",
  "loop",
  "hardest",
] as const;
export type CardId = (typeof cardIds)[number];

interface Front {
  name: string;
  /** What kind of card it is: how to play, or a claim that is true of every board, true of
      one, counted, or a bound. */
  mark: "how" | "every" | "exists" | "count" | "bound";
  hero: string;
  unit?: string;
  caption: string;
  /** Sixteen nodes, a character each. See hood/math/board.ts. */
  board?: string;
}
/** The first card. Its steps light up as they happen on the board. */
export interface HowCard extends Front {
  steps: string[];
}
/** A claim, with the reason on the back: in words, then in math. */
export interface MathCard extends Front {
  known: string;
  title: string;
  why: string;
  math: string[];
  /** What the letters in the math mean. */
  key: string;
}

export const cards: { how: HowCard } & Record<
  Exclude<CardId, "how">,
  MathCard
> = {
  how: {
    name: "how the game works",
    mark: "how",
    hero: "16",
    unit: "nodes",
    caption: "make them all one color, in the fewest taps",
    steps: [
      "tap a node and it turns",
      "now it points at the next one",
      "that one turns too, and takes the same color",
      "and so on. that’s a chain",
    ],
    board: "1203204x1bya3021",
  },
  chain: {
    name: "every chain stops",
    mark: "every",
    hero: "54",
    unit: "turns",
    caption: "the longest chain one tap can start. none goes on forever.",
    known: "proved · 54 by computer search",
    title: "no chain runs forever",
    why: "a chain that never stopped would keep coming back to a corner, and a corner soon points off the board. that ends it. a computer covered every layout of arrows, and the longest chain is 54 turns.",
    math: [
      "∀s ∉ T, ∀m ∈ M : L(s, m) < ∞",
      "L(s, m) ≤ 4·3 + 8·4 + 4·9 = 80",
      "max_[s ∈ 𝓑, m ∈ M] L(s, m) = 54",
    ],
    key: "L the turns in a chain. 80 by hand, 54 by computer",
    board: "4c4x405xbzaxbyay",
  },
  spread: {
    name: "you can’t get stuck",
    mark: "every",
    hero: "always",
    unit: "winnable",
    caption:
      "pick any node, keep turning it the same way, and its color covers the board",
    known: "proved · any board, any color",
    title: "every color can win",
    why: "a chain only spreads the color you tapped, so that color never shrinks. keep going, and the chains reach every node.",
    math: [
      "opt(s, k) < ∞ ⟺ k ∈ c(V)",
      "c(v) = k ⟹ ∃n : (v, ε)^n (s) ∈ T_k",
      "c(v) = k ⟹ c^−1(k) ⊆ c^[′ −1](k)",
    ],
    key: "c(V) the colors on s, c′ the colors after a tap, T<sub>k</sub> the boards all k, (v, ε)<sup>n</sup> one tap n times",
    board: "ayxa4y0cz2y1y5x3",
  },
  detour: {
    name: "tap blue to win red",
    mark: "exists",
    hero: "3 taps, not 5",
    caption:
      "on this board, the fastest way to all ● taps a ◆ too. only tapping ● takes 5.",
    known: "found · checked by computer",
    title: "the fastest win taps another color",
    why: "a computer tried all 32,768 ways to tap three times. only two of them make every node a ●, and both tap the ◆ in the top right corner.",
    math: [
      "opt(s_7, k) = 3 < 5 = opt_own (s_7, k)",
      'm_1 m_2 m_3 ∈ {"rA4 lB2 lB2", "lB2 rA4 lB2"}',
    ],
    key: "s<sub>7</sub> this board, k = ●, opt<sub>own</sub> tapping only k. rA4 turns row A, column 4 to the right",
    board: "bz5ab33434cc5355",
  },
  loop: {
    name: "every node wins",
    mark: "exists",
    hero: "16 of 16",
    unit: "nodes",
    caption: "turn any one to the right, and you win this board in one tap",
    known: "built · checked by computer",
    title: "one loop through all 16 nodes",
    why: "each arrow is a quarter turn short of the next node on one big loop. turn any of them to the right, and the chain runs all the way around, whatever the colors are.",
    math: [
      "r^∘ (h_i) = d_i − 1",
      "(h_i, +1)(c, r^∘) ∈ T_[c(h_i)]",
      "∀s ∉ T : W(s) ≤ 28",
    ],
    key: "h<sub>0</sub> … h<sub>15</sub> the loop, d<sub>i</sub> the step to the next, W the first taps that win, of 32",
    board: "04c1by25c0bx3ay2",
  },
  hardest: {
    name: "still a mystery",
    mark: "bound",
    hero: "6 to 45",
    caption:
      "the fewest taps that can win the hardest board. nobody knows the exact number.",
    known: "open · at least 6, at most 45",
    title: "somewhere from 6 to 45",
    why: "a computer checked that this board takes 6 taps to make every node a ●. a proof shows that no board needs more than 45. the hardest one is somewhere in that range.",
    math: [
      "N_[4×4] = max {opt(s, k) : s ∈ 𝓑, k ∈ C}",
      "opt(s_0, k) = 6",
      "opt(s, k) ≤ 3(16 − |c^−1(k)|) ≤ 45",
    ],
    key: "N<sub>4×4</sub> the most taps any board needs, s<sub>0</sub> this board, k = ●",
    board: "244444444444444c",
  },
  count: {
    name: "every board counted",
    mark: "count",
    hero: "3.83 quadrillion",
    caption: "truly different boards",
    known: "counted · exact, not an estimate",
    title: "counted without a list",
    why: "there are 48 ways to turn, flip, and swap the colors of a board. count the boards each one leaves unchanged, then average. that’s burnside’s lemma.",
    math: [
      "|X/G| = [1]/[|G|] ∑_[g ∈ G] |Fix(g)|",
      "|𝓑/H| = [1]/[48] (|𝓑| + 2·9,216",
      "+ 6·16,384 + 3·379,846,656",
      "+ 9·413,138,944)",
      "= 3,834,163,577,244,032",
    ],
    key: "|𝓑| = 184,039,846,849,806,336. the other 27 of the 48 fix no board",
  },
};

/* ---------- the controls beside the cards ---------- */

export type Shape = 0 | 1 | 2;
/** The game's three colors, by the shape each one has. */
export const shapes = ["circle", "diamond", "octagon"] as const;
const all = (shape: number) => `All ${shapes[shape]}s`;
const times = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Taps the buttons play: which way to turn, and which node, by row and column. */
export const lines = {
  how: "rB2",
  chain: "rB2",
  short: "rA4 lB2 lB2",
  long: "lB2 lB3 lB4 lC2 rA3",
  hardest: "lA1 lA1 lA4 lA1 rD1 lA1",
};
/** The fewest taps that win each color on the spread card's board. */
const fewest = [4, 3, 4];

export const says = {
  how: {
    start: "Tap the lit circle to see what one tap does.",
    running: "Watch where the arrows point.",
    done: "All 16 match, in 1 tap. That’s a win.",
  },
  chain: {
    start: "Tap the red circle. One tap sets off a chain of 54 turns.",
    running: "A chain can come back to a node, and turn it again.",
    done: "54 turns. The last arrow points off the board, so the chain stops.",
  },
  spread: {
    start: "Pick a node. It gets tapped until its color covers the board.",
    running: (shape: number) =>
      `Tapping the same ${shapes[shape]}, over and over.`,
    done: (shape: number, taps: number) =>
      `${all(shape)} in ${times(taps, "tap")} of one node. The fewest possible is ${fewest[shape]}.`,
  },
  detour: {
    start: "Two ways to make every node a circle.",
    short: "Taps a diamond first, then the same circle twice.",
    long: "Only ever taps circles, so it takes 5.",
  },
  loop: {
    start: "Tap any node. It turns to the right, and wins in one tap.",
    done: (shape: number) => `${all(shape)}, in 1 tap and 16 turns.`,
  },
  hardest: {
    start: "Make every node a circle. It takes at least 6 taps.",
    running: "One way to make every node a circle in 6 taps.",
    done: (shape: number, taps: number, fast: boolean) =>
      shape > 0
        ? `${all(shape)}. Start over, and try for circles.`
        : `${all(0)} in ${times(taps, "tap")}. ${fast ? "Nothing shorter exists." : "It can be done in 6."}`,
  },
  count: {
    start:
      "Turn a board, flip it, or swap its colors, and it still counts as the same board.",
  },
};
