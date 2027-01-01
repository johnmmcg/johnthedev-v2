import coffees from "./coffee";

/* The three the home page features, in John's order: Letty Bermudez, Danche, and
   El Burro. */
export const favorites = [5, 9, 8].map((id) =>
  coffees.find((coffee) => coffee.id === id)!,
);

export const coffeeCount = coffees.length;
