import coffees from "./coffee";
import { coffeeStyle, inSentence } from "./notes";

/* His three favorites: Letty Bermudez, El Burro and Danche. */
export const favorites = [5, 8, 9].map((id) => {
  const coffee = coffees.find((coffee) => coffee.id === id)!;
  const words = coffee.notes.map(inSentence);
  const list = words.join(", ");
  return {
    id: String(id),
    name: coffee.name!,
    country: coffee.country,
    words,
    line: list[0].toUpperCase() + list.slice(1),
    style: coffeeStyle(coffee),
  };
});

export const coffeeCount = coffees.length;
