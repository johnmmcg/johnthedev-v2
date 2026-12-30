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
  roaster: { location: string; name: string; url: string };
  variety: string;
  elevation?: string;
  /** Where it grew, to its town or its region. */
  lat: number;
  lon: number;
};

const all = coffees as Coffee[];
export default all;

/** "Finca Soledad, Intag, Ecuador" */
export const placeOf = ({ farm, region, country }: Coffee) =>
  [farm, region, country].filter(Boolean).join(", ");

/** The way the globe goes round: west to east. */
export const route = all.toSorted((a, b) => a.lon - b.lon || b.lat - a.lat);

const byWords = (words: (coffee: Coffee) => string) => (a: Coffee, b: Coffee) =>
  words(a).localeCompare(words(b), "en", { numeric: true });

/** The ways to sort the index. */
export const sorts = {
  country: "Country",
  producer: "Producer",
  variety: "Variety",
  process: "Process",
} as const;
type Sort = keyof typeof sorts;

/** Each coffee's place in each of them, by its id. Ties go by producer. */
export const places = Object.fromEntries(
  (Object.keys(sorts) as Sort[]).map((way) => [
    way,
    new Map(
      all
        .toSorted(byWords(({ producer }) => producer))
        .toSorted(byWords((coffee) => coffee[way]))
        .map(({ id }, i) => [id, i]),
    ),
  ]),
) as Record<Sort, Map<number, number>>;
