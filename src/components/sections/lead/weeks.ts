import { week } from "../../../data/week";

/* The three parts of John's week that say the most about him, with the symbol and the
   color each has in data/week.ts. */
const lines: Record<string, string> = {
  "1:1s":
    "Each engineer and I talk through their work, their goals, and where they want their career to go.",
  "Cross-team syncs":
    "I set the agenda and lead these weekly. I loop in who needs to know, delegate, and flag blockers early.",
  "All hands and tech demos":
    "I show off my team's work, hand out kudos, and share the AI tools I nerd out on.",
};

export const weeks = week
  .filter(({ title }) => title in lines)
  .map((part) => ({ ...part, line: lines[part.title] }));
