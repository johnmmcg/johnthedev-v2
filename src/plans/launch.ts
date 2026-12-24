/* How a launch goes, in six steps. `sees` is how many of ten people get it by then. */
export const launch = [
  {
    who: "Nobody sees it",
    sees: 0,
    how: "Decide what has to ship, what can wait, and who needs to say yes. I posted the plan, and what was still missing.",
    line: "I post the plan, and what's still missing.",
  },
  {
    who: "Built, and switched off",
    sees: 0,
    how: "Merge small pieces behind a switch. The code is live, and nothing changes for anyone.",
    line: "The code is live, and nothing changes for anyone.",
  },
  {
    who: "Just the testers",
    sees: 1,
    how: "Walk the whole flow with design, engineering, and partner success. The first round missed a case, so I set up a second.",
    line: "The first round missed a case, so I set up a second.",
  },
  {
    who: "A small group first",
    sees: 2,
    how: "Flip the switch off, and people get what they had.",
    line: "Flip the switch off, and people get what they had.",
  },
  {
    who: "Half see it, half don't",
    sees: 5,
    how: "Agree first on the number to move, and the ones that can't get worse.",
    line: "Agree first on the number to move, and the ones that can't get worse.",
  },
  {
    who: "Everyone sees it",
    sees: 10,
    how: "Watch payments, errors, and where people drop off, then fix what real use turns up.",
    line: "Watch payments, errors, and where people drop off.",
  },
];
