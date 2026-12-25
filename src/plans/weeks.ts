import { week } from "../data/week";

/* The three parts of John's week that say the most about him, with the symbol and the
   color each has in data/week.ts. */
const lines: Record<string, string> = {
  "1:1s":
    "Each engineer and I talk through their work, their goals, and where they want their career to go.",
  "Cross-team syncs":
    "I loop in attorneys, underwriters, compliance, and customer support early. They teach me a lot.",
  "All hands and tech demos":
    "I show off my team's work, hand out kudos, and share the AI tools I nerd out on.",
};

export const weeks = week
  .filter(({ title }) => title in lines)
  .map((part) => ({ ...part, line: lines[part.title] }));
