/* The share cards: one for each John but the coffee nerd, one for the résumé, and one
   for the AI section. A card opens from a Share button, and each has its own short
   address, /the/<id>, with its own link picture. The coffee nerd has the address and the
   picture without the card.

   Every line on a card is one the site already says. */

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

/* What is still being chosen. Each is one word here, and a card or a link picture can be
   handed another to try it (see pages/share/mock).
   agents: how the three agents are drawn (components/share/art.ts, AgentLook).
   back: how a card's back is laid out. "open" has the words on the left and the picture
     straight on the card's color, "band" has the picture filling a band across the top,
     and "framed" has everything in the middle with paper that hugs the picture.
   coffee: what Share does on the first screen while the coffee nerd is picked. "picture"
     opens the dialog with his link picture where a card would be, and "none" takes the
     button away. */
export const picks = {
  agents: "inked",
  back: "band",
  coffee: "picture",
} as {
  agents: "icons" | "inked" | "characters";
  back: "open" | "band" | "framed";
  coffee: "picture" | "none";
};
export type Picks = typeof picks;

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

export const shareCards: readonly ShareCard[] = [
  {
    id: "dev",
    lead: "John the",
    words: [["dev", "dev"]],
    field: "#a9c6ee",
    claim: "I build products end to end.",
    proof: "I simplify how renters enroll, and I ship every day.",
    alt: "John at a desk, smiling, typing on a blue laptop.",
    to: "/",
  },
  {
    id: "lead",
    lead: "John the",
    words: [["lead", "lead"]],
    field: "#62b88f",
    claim: "I set direction, coach, and build.",
    proof:
      "I've led projects at every company since 2018. Now I lead a team of three engineers and a designer.",
    alt: "John mid-sentence, both hands open.",
    to: "/?t=lead",
  },
  {
    id: "product",
    lead: "John the",
    words: [["product mind", "product"]],
    field: "#f4cf5b",
    claim: "I ask why before anything gets built.",
    proof: "Before anything ships, I get agreement on what counts as a win.",
    alt: "John with a hand on his chin, smiling.",
    to: "/?t=product",
  },
  {
    id: "designer",
    lead: "John the",
    words: [["UX designer", "designer"]],
    field: "#f4a6a0",
    claim: "The best form is already filled in.",
    proof: "With product and design, I cut steps from enrollment.",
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
    proof: "Previously Spotify, Music Choice, and Comcast.",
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
      "I led my department's Human in the Loop standard for AI. A person owns what ships, and the CTO signed off.",
    alt: "John conducting with a baton, eyes closed and smiling, beside three small agents standing in a row on a music staff.",
    to: "/#ai",
  },
];

export const isShareId = (value: unknown): value is ShareId =>
  shareIds.includes(value as ShareId);

export function shareCard(id: ShareId): ShareCard {
  return shareCards.find((card) => card.id === id)!;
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
