import coffees from "./coffee";

/* The three the home page features, in John's order: Acacia Hills, Diego Samuel
   Bermúdez, and Pepe Jijón. */
export const favorites = [17, 5, 16].map((id) =>
  coffees.find((coffee) => coffee.id === id)!,
);

export const coffeeCount = coffees.length;
