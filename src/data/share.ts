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
  /** What a pasted link says under the title, where the two lines would repeat. */
  link?: string;
  /** What the drawing shows. */
  alt: string;
  /** Where the short address sends you. */
  to: string;
};

export const name = "John McGuinness";
/* The two titles under his name. Cards and link pictures only: this is the one place
   they are written. */
export const roles = ["Technical Lead", "Product Engineer"] as const;

const cards: readonly ShareCard[] = [
  {
    id: "dev",
    lead: "John the",
    words: [["dev", "dev"]],
    field: "#a9c6ee",
    claim: "Full stack, shipped daily.",
    proof:
      "I design the system, build it front to back, and ship a little more of it every day.",
    alt: "John at a desk, smiling, typing on a blue laptop.",
    to: "/",
  },
  {
    id: "lead",
    lead: "John the",
    words: [["lead", "lead"]],
    field: "#62b88f",
    claim: "I get everyone pointed the same way.",
    proof:
      "I plan and launch major products with design, legal & compliance, and business leaders.",
    alt: "John mid-sentence, both hands open.",
    to: "/?t=lead",
  },
  {
    id: "product",
    lead: "John the",
    words: [["product mind", "product"]],
    field: "#f4cf5b",
    claim: "I tie the work to the goal.",
    proof:
      "I learn the business, agree on what counts as a win, and connect what engineering measures to what the company needs.",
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
    proof: "A daily puzzle with 3.83 quadrillion different boards.",
    link: "I made unfurl, a daily puzzle with 3.83 quadrillion different boards.",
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
    alt: "John in headphones, eyes closed, smelling a cup of coffee, beside a shelf with five coffees on it.",
    to: "/?t=coffee",
  },
  {
    id: "resume",
    lead: "The",
    words: [["résumé", "none"]],
    field: "#d9d2c4",
    claim: "From music tech to Technical Lead.",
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
    claim: "I plan the work, then conduct the agents.",
    proof:
      "I write custom skills and invent collaborative workflows for people and agents. I\u00a0wrote my department's Human in the Loop standard.",
    alt: "John conducting with a baton, eyes closed and smiling, with the marks of Claude, OpenAI, and Gemini on a music staff.",
    to: "/#ai",
  },
];

export const isShareId = (value: unknown): value is ShareId =>
  shareIds.includes(value as ShareId);

export const shareCard = (id: ShareId): ShareCard =>
  cards.find((card) => card.id === id)!;

/** "John the dev", "The résumé". */
export const shareTitle = (card: ShareCard) =>
  `${card.lead} ${card.words.map(([word]) => word).join(" ")}`;

/** What Share says to a screen reader: "Share the résumé". */
export const shareLabel = (card: ShareCard) =>
  `Share ${shareTitle(card).replace(/^The /, "the ")}`;

/* The short address. A card prints it without the www, which is easier to read and sends
   on to the same page. The code and Copy link carry the whole address, the site's own
   (`site` in astro.config.mjs), so nothing has to be sent on before the picture shows. */
export const sharePath = (id: ShareId) => `/the/${id}`;
export const shareAddress = (id: ShareId) => `johnthedev.com${sharePath(id)}`;
export const shareUrl = (id: ShareId) => `https://www.${shareAddress(id)}`;
/** The link picture, 1200 by 630 at twice the pixels. */
export const sharePicture = (id: ShareId) => `/the/${id}.png`;
