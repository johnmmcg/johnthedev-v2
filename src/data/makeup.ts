import coffees from "./coffee";

/* What each process and variety means, in a line or two. The credit goes to the people and
   places a coffee comes from, not to whoever sold it or carried it off. The varieties are
   checked against World Coffee Research's catalog (varieties.worldcoffeeresearch.org), the
   rest against the people who grow and process them. */
export const processes: Record<string, string> = {
  Washed:
    "The producer takes the fruit off first, then ferments, rinses, and dries the beans. Often bright, like tea or citrus.",
  Natural:
    "The oldest way, used in Ethiopia and Yemen for centuries. The producer dries the whole cherry, turning it for weeks. Often sweet and fruity.",
  "Natural and Honey":
    "Celia and Carlos dried some of it inside the whole cherry, and some with just the sticky layer of fruit left on. Both add sweetness.",
  "Hybrid Washed":
    "Granja La Esperanza ferments the whole cherries first, then takes the skins off and ferments the beans again before washing and drying them.",
  "Washed with Yeast":
    "Washed, with a yeast picked ahead of time stirred in to ferment it. It helps the producer steer which flavors come through.",
  Culturing:
    "Rodrigo grows a culture from the yeast and bacteria that live on his own coffee cherries, then uses it to ferment the next batch.",
  "White Honey":
    "Sebastián takes the skin off and leaves a thin layer of sticky fruit on while it dries. Close to washed, a little sweeter.",
  "Nebula Washed":
    "Pepe Jijón’s own take on washed, named after the crust that forms on top while it ferments.",
  "Anaerobic Slow Dry":
    "The Lamastus family ferments the whole cherries in a sealed tank with no air, then dries them slowly over several weeks.",
  "Double Fermentation Thermal Shock":
    "Diego and the team at Finca El Paraíso worked this one out. They ferment it twice, then rinse it with hot water and right after with cold.",
  "Ma Family Special Natural":
    "The Ma family’s own version of a natural. They dry the whole cherry with the bean still inside.",
};

const kenyans =
  "SL28 and SL34 were picked in the 1930s, under British rule, from trees already growing in East Africa. Ruiru 11 and Batian came later, from Kenya’s own coffee researchers, to stand up to disease.";
export const varieties: Record<string, string> = {
  Gesha:
    "From the forests around Gesha, in southwest Ethiopia, home of the Meanit people. Often smells like jasmine and peach. Also spelled Geisha.",
  Mejorado:
    "Farmers in Ecuador made its name. It’s Spanish for “improved,” and tests point to Ethiopian roots, crossed with Bourbon.",
  "Ethiopian Landrace":
    "Local varieties that farmers in Ethiopia have picked, named, and passed down for generations. Bags often say “heirloom,” a buyers’ word that skips those names.",
  "Kurume, Dega":
    "Two local varieties that farmers around Gedeo, in southern Ethiopia, have grown for generations. Dega shares its name with a tree there.",
  "74110, 74112":
    "Ethiopia’s own coffee researchers in Jimma picked these from forest trees in 1974, for standing up to disease. That’s the 74.",
  "SL28, SL34, Batian, Ruiru 11": kenyans,
  "SL28, SL34, Ruiru 11, Batian": kenyans,
  SL34: "Picked in Kenya in the 1930s, under British rule, from a tree already growing there. It’s rare outside Kenya, and U Kway Sein grows it in Myanmar.",
  "Ruiru 11":
    "Kenya’s own coffee researchers bred it in the town of Ruiru and released it in 1985, to stand up to disease.",
  "74158":
    "Ethiopia’s own coffee researchers in Jimma picked it from a forest tree in 1974, for standing up to disease. That’s the 74.",
  "Purple Caturra":
    "A Caturra with fruit that ripens to purple, and more sugar in it than the red kind. Caturra was first found in Minas Gerais, Brazil, around 1915.",
  "Red Bourbon":
    "Farmers in Yemen grew it first. In the 1700s the French took it to Bourbon, an island they had colonized, now Réunion. Red is the color of its ripe fruit.",
  "Red Bourbon, Mibirizi":
    "Bourbon goes back to farmers in Yemen, and is named after the island the French took it to. Mibirizi is an old variety kept going by small farms in Burundi and Rwanda.",
  "Bourbon and Typica":
    "Both go back to farmers in Yemen, and before them to Ethiopia, where coffee comes from.",
  "Bourbon and Caturra":
    "Bourbon goes back to farmers in Yemen. Caturra is a shorter Bourbon, first found in Minas Gerais, Brazil, around 1915.",
  "Caturra, Catuai, Bourbon":
    "Bourbon goes back to farmers in Yemen. Caturra is a shorter Bourbon first found in Brazil, where the country’s own researchers crossed it with Mundo Novo in 1949 to make Catuai.",
  "Field Blend":
    "The bag doesn’t name a variety, so I call it a field blend: coffee from many small farms, mixed together.",
  Catimor:
    "Caturra, from Brazil, crossed with a hardy coffee from the island of Timor. It stands up to leaf rust, a disease that can wipe out a farm.",
};

/** Other words people know a variety by, so a search for them finds it. */
export const alsoCalled: Record<string, string> = {
  Gesha: "Geisha",
  "Ethiopian Landrace": "heirloom",
};

/* What a tasting note is, with someone who says it well for each part of it. */
export const tasted = {
  words:
    "These are flavors the coffee reminded me of, not ingredients. They come from the coffee’s variety, its processing, and the local microbes that ferment it. Taste is always personal, shaped by where you’re from and what you’ve eaten, so you might find something else.",
  microbes:
    "https://www.baristamagazine.com/the-surprising-factor-behind-coffee-flavor-microbes/",
  memory: "https://braydenarmes.substack.com/p/tasting-notes",
  culture:
    "https://perfectdailygrind.com/2021/06/experiments-with-localised-coffee-flavour-wheels-in-taiwan-indonesia/",
};

for (const { process, variety } of coffees) {
  if (!processes[process]) throw new Error(`No words for ${process}`);
  if (!varieties[variety]) throw new Error(`No words for ${variety}`);
}
