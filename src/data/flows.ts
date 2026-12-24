import type { TitleId } from "./site";

/* The dev demo: four made-up ways to enroll, each with its own copy of every step. */
export const flowSteps = { you: "You", unit: "Unit", plan: "Plan", pay: "Pay" };
export type FlowStep = keyof typeof flowSteps;

/** `tone` is the title whose accent color the flow is drawn in. */
export const flows: { name: string; tone: TitleId; steps: FlowStep[] }[] = [
  { name: "Email", tone: "dev", steps: ["you", "unit", "plan", "pay"] },
  { name: "Partner", tone: "designer", steps: ["unit", "plan", "you", "pay"] },
  { name: "Website", tone: "product", steps: ["plan", "you", "pay", "unit"] },
  { name: "Leasing", tone: "lead", steps: ["unit", "you", "pay", "plan"] },
];
