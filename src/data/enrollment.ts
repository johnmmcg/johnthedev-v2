/* "Simplify it": a made-up enrollment. The renter and every detail are invented, and a price is only ever dollar signs. */

/* The questions on each screen. One that was on an earlier screen is a repeat. */
const screenQuestions = [
  ["Full name", "Email"],
  ["Phone", "Email"],
  ["Address", "Move-in"],
  ["Address", "Move-in", "Rent"],
  ["Full name", "Card"],
];
export const screens = screenQuestions.map((questions, i) => {
  const earlier = screenQuestions.slice(0, i).flat();
  return questions.map((name) => ({ name, repeat: earlier.includes(name) }));
});

/* The one screen that is left. `then` is the value after the renter's change. */
type Detail = { name: string; value: string; then?: string };
export const details: Detail[] = [
  { name: "Full name", value: "Sam Rivera" },
  { name: "Email", value: "sam@example.com" },
  { name: "Phone", value: "303 555 0134" },
  { name: "Address", value: "12 Elm St, Apt 4" },
  { name: "Move-in", value: "March 1", then: "March 15" },
  { name: "Rent", value: "$$" },
  { name: "Card", value: "Not added", then: "Added" },
];

/* \u2060 keeps "move-in" on one line. */
/* The line under the picture, by step. The numbers are how many repeats are left. */
export const says = {
  4: "Four questions are asked twice. Drop them all, or tap one at a time.",
  3: "Three questions are still asked twice.",
  2: "Two questions are still asked twice.",
  1: "One question is still asked twice.",
  0: "Each question is asked once. The property manager already has most of the answers.",
  check:
    "Now the renter just checks the details. The move-\u2060in date is wrong, so fix it.",
  card: "Everything is right. The card is the only thing left to ask for.",
  enrolled: "Enrolled in one step instead of five.",
};
