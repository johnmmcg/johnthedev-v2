import elBurro from "../assets/drawings/coffee/notes-el-burro.svg?url";
import danche from "../assets/drawings/coffee/notes-danche.svg?url";
import letty from "../assets/drawings/coffee/notes-letty-bermudez.svg?url";
import coffees from "./coffee";

/* His three favorites. The facts come from the coffee list. Here each one gets a color
   for the cup and a line pattern of its three notes. */
const picks = [
  {
    id: 5,
    color:
      "color-mix(in srgb, var(--field-designer) 52%, var(--field-product))",
    pattern: letty,
  },
  {
    id: 8,
    color: "color-mix(in srgb, var(--field-dev) 58%, var(--field-designer))",
    pattern: elBurro,
  },
  {
    id: 9,
    color: "color-mix(in srgb, var(--field-designer) 80%, var(--unfurl-red))",
    pattern: danche,
  },
];

/** "Milky Oolong" reads "milky oolong" in a sentence. Haribo is a name. */
const inSentence = (note: string) =>
  note.toLowerCase().replace("haribo", "Haribo");

export const favorites = picks.map(({ id, color, pattern }) => {
  const { name, country, notes } = coffees.find((coffee) => coffee.id === id)!;
  const words = notes.map(inSentence);
  const list = words.join(", ");
  return {
    id: String(id),
    name,
    country,
    words,
    line: list[0].toUpperCase() + list.slice(1),
    style: `--pour: ${color}; --notes: url("${pattern}")`,
  };
});

export const coffeeCount = coffees.length;
