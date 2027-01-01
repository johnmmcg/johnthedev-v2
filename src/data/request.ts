/* "Find the real problem": a request, then the reason under each answer. `build` is what
   you would build if you stopped asking there, and `end` is how that turns out. All of it
   is made up. */
export const steps = [
  {
    // The hidden mark keeps the hyphen from ending a line.
    reason: '"Can we add a help chat to sign-\u2060up?"',
    build: "A help chat.",
    end: "People use the chat to say they’re stuck. They’re still stuck.",
  },
  {
    reason: "People give up halfway through.",
    build: "A reminder email.",
    end: "People come back, and stop at the same spot.",
  },
  {
    reason: "That page asks for a pay stub, and they don’t have it with them.",
    build: "A list of what to bring.",
    end: "It helps some people. The rest still leave to go and find it.",
  },
  {
    reason: "It’s asked for there out of habit. Nobody needs it until the end.",
    build: "Move that question to the end.",
    end: "Now people get through, and there’s no chat to build or look after.",
  },
];

/* What to do next, while nothing is built yet. */
export const prompts = {
  start: "A request comes in. Ask why, or build it as asked.",
  closer: "Closer. Ask again, or build for this reason.",
  found: "That’s the real problem, and the fix is smaller than the request.",
};
