import coffees from "../constants/coffees.json";

/* What each process and variety means, in a line or two. The varieties are checked against
   World Coffee Research's catalog (varieties.worldcoffeeresearch.org), the rest against the
   people who grow, process, or roast them. */
export const processes: Record<string, string> = {
  Washed:
    "The fruit is washed off before the beans dry, so you taste the coffee itself. Usually clean and bright.",
  Natural:
    "The whole cherry dries with the bean still inside, so it takes on more of the fruit. Usually sweeter and fruitier.",
  "Natural and Honey":
    "Some of it dried inside the whole cherry, and some with only the sticky layer of fruit left on. Both add sweetness.",
  "White Honey":
    "The skin comes off, and only a thin layer of sticky fruit stays on while it dries. Close to washed, a little sweeter.",
  "Nebula Washed":
    "Pepe Jijón’s own take on washed, named after the crust that formed on top while it fermented.",
  "Anaerobic Slow Dry":
    "The whole cherries ferment in a sealed tank with no air, then dry slowly over several weeks.",
  "Double Fermentation Thermal Shock":
    "Fermented twice, then rinsed with hot water and right after with cold, to lock in the flavor.",
  "Ma Family Special Natural":
    "The Ma family’s own version of a natural, where the whole cherry dries with the bean still inside.",
};

const kenyans =
  "Four kinds from Kenya. SL28 and SL34 go back to the 1930s and are loved for their flavor. Batian and Ruiru 11 were bred later to fight off disease.";
export const varieties: Record<string, string> = {
  Gesha:
    "Collected in Ethiopia in the 1930s and made famous by Panama. Known for smelling like jasmine and peach. Also spelled Geisha.",
  Mejorado:
    "Grown mostly in Ecuador. The name is Spanish for “improved,” and tests point to a cross of Bourbon and an Ethiopian coffee.",
  "Ethiopian Heirloom":
    "A catch-all name for Ethiopia’s many local coffee plants, often several kinds in one harvest.",
  "Ethiopian Landrace":
    "Local plants that have grown in Ethiopia for generations, often several kinds in one harvest.",
  "Kurume, Dega":
    "Two local kinds from around Gedeo, in southern Ethiopia. Dega is named after a tree that grows there.",
  "74110, 74112":
    "The 74 is for 1974, when they were picked out in an Ethiopian forest for standing up to disease.",
  "SL28, SL34, Batian, Ruiru 11": kenyans,
  "SL28, SL34, Ruiru 11, Batian": kenyans,
  SL34: "Picked out in Kenya in the 1930s and loved for its flavor. You rarely see it outside Kenya.",
  "Red Bourbon":
    "An old kind, taken from Yemen to the island of Bourbon, now Réunion, in the 1700s. Red is the color of its ripe fruit.",
  "Red Bourbon, Mibirizi":
    "Bourbon is named after the island it came through from Yemen, now Réunion. Mibirizi is an old kind grown in Rwanda and Burundi.",
  "Bourbon and Typica":
    "The two old kinds that most of Latin America’s coffee comes from.",
  "Bourbon and Caturra":
    "Bourbon is an old kind from Yemen. Caturra is a shorter Bourbon that turned up in Brazil around 1915.",
  "Caturra, Catuai, Bourbon":
    "Bourbon is the old one. Caturra is a shorter Bourbon that turned up in Brazil, and Catuai was bred from Caturra there in 1949.",
  Catimor:
    "A cross of Caturra and the Timor Hybrid, bred to stand up to leaf rust, a disease that can wipe out a farm.",
};

for (const { process, variety } of coffees) {
  if (!processes[process]) throw new Error(`No words for ${process}`);
  if (!varieties[variety]) throw new Error(`No words for ${variety}`);
}
