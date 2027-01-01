import coffees from "../constants/coffees.json";

export type Coffee = {
  id: number;
  country: string;
  /** What the bag calls it, when that isn't the producer or the farm. */
  name?: string;
  notes: string[];
  /** What John said about it, word for word. */
  said?: string;
  process: string;
  producer: string;
  farm?: string;
  region: string;
  /** No url while a roaster's site is closed to visitors. */
  roaster: { location: string; name: string; url?: string };
  variety: string;
  elevation?: string;
  /** Where it grew, to its town or its region. */
  lat: number;
  lon: number;
};

/* When a bag doesn't name a variety, this is what the site calls it. */
const all: Coffee[] = coffees.map((coffee) => ({
  variety: "Field Blend",
  ...coffee,
}));
export default all;

/** "Finca Soledad, Intag" */
export const placeOf = ({ farm, region }: Coffee) =>
  [farm, region].filter(Boolean).join(", ");

/** The way the globe goes round: west to east. */
export const route = all.toSorted((a, b) => a.lon - b.lon || b.lat - a.lat);

/** The index: every country, A to Z, with its coffees by who grew them. */
export const countries = [
  ...Map.groupBy(
    all.toSorted(
      (a, b) =>
        a.country.localeCompare(b.country, "en") ||
        a.producer.localeCompare(b.producer, "en"),
    ),
    ({ country }) => country,
  ),
];
