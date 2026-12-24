/* "Simplify it": a made-up enrollment. The renter and every detail are invented. */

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
  { name: "Rent", value: "$1,850" },
  { name: "Card", value: "Not added", then: "Added" },
];

export const messages = [
  { by: "Email", text: "We got your form." },
  { by: "Text", text: "Your form is in review." },
  { by: "Email", text: "Upload your lease." },
  { by: "Text", text: "Reminder: upload your lease." },
  { by: "Email", text: "We got your lease." },
  { by: "Text", text: "You're enrolled." },
];

/* The one message that replaces them. */
type Status = { name: string; value: string; then?: string };
export const statuses: Status[] = [
  { name: "Form", value: "We got it" },
  { name: "Lease", value: "Upload it", then: "We got it" },
  { name: "Enrolled", value: "Not yet", then: "All set" },
];

/* The line under the picture, by step. The numbers are how many repeats are left. */
export const says = {
  4: "Four questions are asked twice. Tap each red one to drop it.",
  3: "Three questions are still asked twice.",
  2: "Two questions are still asked twice.",
  1: "One question is still asked twice.",
  0: "Each question is asked once. The property manager already has most of the answers.",
  check:
    "Now the renter just checks the details. The move-in date is wrong, so fix it.",
  card: "Everything is right. The card is the only thing left to ask for.",
  enrolled: "Enrolled in one step instead of five.",
  many: "Six emails and texts for one enrollment. Which one is current?",
  one: "One message now holds the whole story, and it shows what to do next.",
  done: "The same message updated itself. There was nothing new to send.",
};
