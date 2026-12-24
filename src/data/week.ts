/* The six cards in "What my weeks look like". Keep the lines about the same length, so no
   card is taller than its neighbors. `icon` is a path in a 40 by 30 box. */
import type { TitleId } from "./site";

type Card = { title: string; line: string; field: TitleId; icon: string };

export const week: Card[] = [
  {
    title: "Leading standup",
    line: "I open with some friendly banter, then ease my team into the work. Everyone leaves knowing what's next and who needs a hand.",
    field: "dev",
    icon: "M15 15a5 5 0 1 0 10 0a5 5 0 1 0-10 0M20 2v4M20 24v4M7 15h4M29 15h4M10.8 5.8l2.8 2.8M29.2 5.8l-2.8 2.8M10.8 24.2l2.8-2.8M29.2 24.2l-2.8-2.8",
  },
  {
    title: "1:1s",
    line: "I coach each engineer on my team on their current work, their goals for the next few months, and where they want their career to go.",
    field: "designer",
    icon: "M8 9a4 4 0 1 0 8 0a4 4 0 1 0-8 0M24 9a4 4 0 1 0 8 0a4 4 0 1 0-8 0M5 25c0-5 3-8 7-8s7 3 7 8M21 25c0-5 3-8 7-8s7 3 7 8",
  },
  {
    title: "Cross-team syncs",
    line: "I learn a lot from the attorneys, underwriters, compliance experts, and customer support teams I work with, so I loop them in early.",
    field: "product",
    icon: "M4 15a4 4 0 1 0 8 0a4 4 0 1 0-8 0M27 6a4 4 0 1 0 8 0a4 4 0 1 0-8 0M27 24a4 4 0 1 0 8 0a4 4 0 1 0-8 0M12 13.5L27 7.5M12 16.5l15 6",
  },
  {
    title: "Product planning",
    line: "I plan what to build next with product managers, designers, VPs, and the C-suite, then confirm the requirements with stakeholders.",
    field: "coffee",
    icon: "M7 7l2.5 2.5L14 4M7 23l2.5 2.5L14 20M20 7h14M20 23h14M20 15h14M8 15h5",
  },
  {
    title: "Technical scoping",
    line: "I split big work into small pieces that ship safely and roll back easily, and I plan for every user type, role, and permission.",
    field: "puzzle",
    icon: "M5 6h30v7H5zM5 18h8v7H5zM17 18h7v7h-7zM28 18h7v7h-7z",
  },
  {
    title: "All hands and tech demos",
    line: "I show off my team's work, hand out kudos, and share the new tech, workflows, and AI tools I nerd out on, to help all of engineering.",
    field: "lead",
    icon: "M6 4h28v16H6zM20 20v6M14 27h12M13 15l5-5 4 3 6-5",
  },
];
