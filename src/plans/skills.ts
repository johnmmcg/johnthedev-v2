import { skillTypes } from "../data/ai";

/* The skills John wrote that are worth a stranger's time, and what each one does. */
const does: Record<string, string> = {
  "john-mode":
    "My working rules for every chat: short replies, a loud warning before anything live, and proof before “done”.",
  conductor:
    "Runs one main thread that plans with me, tracks every agent, and checks each pull request before it merges.",
  gavel:
    "Ends a piece of work with the decisions only I can make, numbered, each with a recommendation.",
  "design-agency":
    "Draws three directions, runs a critic, takes my pick, then refines it.",
  backburner:
    "Lets any engineer hand a clear task to background agents, with a spending cap.",
  "character-art":
    "Every drawing of me on this site came from it, picked and corrected over many rounds, with Google AI Studio.",
  dream:
    "Reads back over old chats, finds corrections that repeat, and proposes edits to my notes.",
};

/** By type, in the site's own order. */
export const skillGroups = skillTypes.map(({ type, skills }) => ({
  type,
  skills: skills
    .filter(({ name }) => name in does)
    .map(({ name, credit }) => ({ name, credit, does: does[name] })),
}));
