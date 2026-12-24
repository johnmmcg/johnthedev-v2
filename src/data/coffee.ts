import coffees from "../constants/coffees.json";

export type Coffee = {
  id: number;
  country: string;
  flag_emoji: string;
  name: string;
  notes: string[];
  process: string;
  producer: string;
  farm?: string;
  region: string;
  roaster: { location: string; name: string; url: string };
  variety: string;
  harvest_year: string;
  elevation?: string;
};

/** The big letters on its card: "ETH" for Ethiopia. */
export const shortCountry = ({ country }: Coffee) =>
  country.slice(0, 3).toUpperCase();

export default coffees as Coffee[];
