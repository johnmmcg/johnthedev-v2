import type { TitleId } from "./site";

/* The dev demo: two ways to get a renter their enrollment link, each with its own copy of
   every step. The real project had these two. The steps are simplified. */
export const flowSteps = {
  who: "Who",
  unit: "Unit",
  rules: "Rules",
  link: "Link",
};
export type FlowStep = keyof typeof flowSteps;

/** `tone` is the title whose accent color the flow is drawn in. */
export const flows: { name: string; tone: TitleId; steps: FlowStep[] }[] = [
  {
    name: "Invited",
    tone: "designer",
    steps: ["who", "unit", "rules", "link"],
  },
  { name: "Synced", tone: "product", steps: ["unit", "who", "rules", "link"] },
];
