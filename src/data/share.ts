/* The share cards: one for each John but the coffee nerd, one for the résumé, and one
   for the AI section. A card opens from a Share button, and each has its own short
   address, /the/<id>, with its own link picture. The coffee nerd has the address and the
   picture without the card.

   Every line on a card has to be true. */

export const shareIds = [
  "dev",
  "lead",
  "product",
  "designer",
  "puzzle",
  "coffee",
  "resume",
  "ai",
] as const;
export type ShareId = (typeof shareIds)[number];

/** The ones with a card. The coffee nerd has no card: only a short address and a link
    picture. */
export const cardIds = shareIds.filter((id) => id !== "coffee");

/* What is still being chosen. Each is one letter here, and a card or a link picture can be
   handed another to try it (see pages/share/mock).
   dev, leadBack, product, ai: the words on that card's back, and for dev and leadBack the
     picture with them (`said`, below, and components/share/back.ts).
   lead: what is behind him on that front (components/share/front.ts).
   devFront: what is behind him on the dev card (dev.ts has D1 to D3). lead's F1 to F3 and
     leadBack's A1 to B3, with the words of A and of B, are in lead.ts.
   resume, puzzle, designer: what is behind him on theirs, and resumeBack, puzzleBack, aiBack, and
     designerBack are the pictures on those backs (resume.ts, unfurl.ts, designer.ts, and
     score.ts, beside front.ts).
   phone: what is on his phone's screen (components/share/unfurl.ts).
   coffee: the names on the coffees, real ones (A) or squiggles (B). */
export type Letter = "A" | "B" | "C";
export type Picks = Record<
  | "dev"
  | "product"
  | "ai"
  | "aiBack"
  | "puzzle"
  | "puzzleBack"
  | "resume"
  | "resumeBack"
  | "designer"
  | "designerBack"
  | "phone"
  | "coffee",
  Letter
> & {
  devFront: "A" | "D1" | "D2" | "D3";
  lead: Letter | "F1" | "F2" | "F3";
  leadBack: Letter | "A1" | "A2" | "A3" | "B1" | "B2" | "B3";
};
export const picks: Picks = {
  dev: "C",
  devFront: "D1",
  lead: "F2",
  leadBack: "B1",
  product: "A",
  ai: "C",
  aiBack: "A",
  puzzle: "A",
  puzzleBack: "A",
  resume: "A",
  resumeBack: "A",
  designer: "B",
  designerBack: "A",
  phone: "B",
  coffee: "A",
};

/** How a word of the title is marked. The six are the first screen's own marks. */
export type Mark =
  "dev" | "lead" | "product" | "designer" | "puzzle" | "coffee" | "none";

export type ShareCard = {
  id: ShareId;
  /** "John the", or "The" for the résumé. */
  lead: string;
  words: readonly (readonly [string, Mark])[];
  /** The card's color. Cards stay light in both themes. */
  field: string;
  /** The two lines on the back. */
  claim: string;
  proof: string;
  /** What the drawing shows. */
  alt: string;
  /** Where the short address sends you. */
  to: string;
};

export const name = "John McGuinness";
/* The two titles under his name. Cards and link pictures only: this is the one place
   they are written. */
export const roles = ["Tech Lead Manager", "Staff Product Engineer"] as const;

/* The two lines on a back that is still being chosen: the claim, then the proof. */
type Said = readonly [claim: string, proof: string];
const said: Partial<
  Record<ShareId, { by: keyof Picks; says: Partial<Record<Letter, Said>> }>
> = {
  dev: {
    by: "dev",
    says: {
      A: [
        "I work across the whole stack.",
        "Interfaces, APIs, databases, background jobs, and the alerts that watch them, from the design to production.",
      ],
      B: [
        "From the database to the button.",
        "I design the system, write the API, build the interface, and keep an eye on it in production.",
      ],
      C: [
        "Big systems, small details.",
        "I helped build a design system, designed a shared set of funnel events, and made a daily game with its own solver.",
      ],
    },
  },
  lead: {
    by: "leadBack",
    says: {
      A: [
        "I turn goals into plans people can build.",
        "I've led projects at every company since 2018, from the first scope to the staged rollout.",
      ],
      B: [
        "I get everyone pointed the same way.",
        "I plan and launch major products with design, legal, compliance, and underwriting.",
      ],
      C: [
        "I set direction, coach, and build.",
        "I lead the work, mentor the people doing it, and still ship every day.",
      ],
    },
  },
  product: {
    by: "product",
    says: {
      A: [
        "I tie the work to the goal.",
        "I learn the business, agree on what counts as a win, and connect what engineering measures to what the company needs.",
      ],
      B: [
        "I ask why before anything gets built.",
        "I know the industry, and I link engineering metrics to the product and the company's goals.",
      ],
    },
  },
  ai: {
    by: "ai",
    says: {
      A: [
        "I plan the work, then conduct the agents.",
        "I write my own skills and invent ways for people and agents to work together. I led and wrote my department's Human in the Loop standard.",
      ],
      B: [
        "I plan the work, then conduct the agents.",
        "I've written skills my agents run on and workflows people share. I\u00a0led and wrote my department's Human in the Loop standard.",
      ],
      C: [
        "I plan the work, then conduct the agents.",
        "I author skills and invent workflows for people and agents. I\u00a0led and wrote my department's Human in the Loop standard.",
      ],
    },
  },
};

const cards: readonly (Omit<ShareCard, "claim" | "proof"> &
  Partial<Pick<ShareCard, "claim" | "proof">>)[] = [
  {
    id: "dev",
    lead: "John the",
    words: [["dev", "dev"]],
    field: "#a9c6ee",
    alt: "John at a desk, smiling, typing on a blue laptop.",
    to: "/",
  },
  {
    id: "lead",
    lead: "John the",
    words: [["lead", "lead"]],
    field: "#62b88f",
    alt: "John mid-sentence, both hands open.",
    to: "/?t=lead",
  },
  {
    id: "product",
    lead: "John the",
    words: [["product mind", "product"]],
    field: "#f4cf5b",
    alt: "John with a hand on his chin, smiling.",
    to: "/?t=product",
  },
  {
    id: "designer",
    lead: "John the",
    words: [["UX designer", "designer"]],
    field: "#f4a6a0",
    claim: "The best form is already filled in.",
    proof: "I help optimize customer flows to boost conversions.",
    alt: "John at a standing desk, a hand on the mouse, smiling.",
    to: "/?t=designer",
  },
  {
    id: "puzzle",
    lead: "John the",
    words: [["puzzle maker", "puzzle"]],
    field: "#f1e7d0",
    claim: "I made unfurl. There's a new puzzle every day.",
    proof: "A daily puzzle with 3.83 quadrillion possible boards.",
    alt: "John laughing, holding out his phone with unfurl on it.",
    to: "/?t=puzzle",
  },
  {
    id: "coffee",
    lead: "John the",
    words: [["coffee nerd", "coffee"]],
    field: "#cc8f58",
    claim: "I brew by hand, and I take notes.",
    proof: "One cup in 2014 and I was hooked.",
    alt: "John in headphones, eyes closed, smelling a cup of coffee, beside a shelf with four coffees on it.",
    to: "/?t=coffee",
  },
  {
    id: "resume",
    lead: "The",
    words: [["résumé", "none"]],
    field: "#d9d2c4",
    claim: "From music tech to Tech Lead Manager.",
    proof:
      "Now at Greenlight Rent. Before that, Spotify, Music Choice, and Comcast.",
    alt: "John today, smiling, under a line with nine stops from 2013 to now.",
    to: "/resume",
  },
  {
    id: "ai",
    lead: "John the",
    words: [
      ["AI", "none"],
      ["dev", "dev"],
    ],
    field: "#f1e7d0",
    alt: "John conducting with a baton, eyes closed and smiling, beside three small agents standing in a row on a music staff.",
    to: "/#ai",
  },
];

export const isShareId = (value: unknown): value is ShareId =>
  shareIds.includes(value as ShareId);

export function shareCard(id: ShareId, look: Picks = picks): ShareCard {
  const card = cards.find((card) => card.id === id)!;
  const options = said[id];
  const [claim, proof] = options?.says[look[options.by][0] as Letter] ?? [
    card.claim!,
    card.proof!,
  ];
  return { ...card, claim, proof };
}

/** "John the dev", "The résumé". */
export const shareTitle = (card: ShareCard) =>
  `${card.lead} ${card.words.map(([word]) => word).join(" ")}`;

/* The short address. A card prints it without the www, which is easier to read and sends
   on to the same page. The code and Copy link carry the whole address, the site's own
   (`site` in astro.config.mjs), so nothing has to be sent on before the picture shows. */
export const sharePath = (id: ShareId) => `/the/${id}`;
export const shareAddress = (id: ShareId) => `johnthedev.com${sharePath(id)}`;
export const shareUrl = (id: ShareId) => `https://www.${shareAddress(id)}`;
/** The link picture, 1200 by 630. */
export const sharePicture = (id: ShareId) => `/the/${id}.png`;
