/* John's team on a video call, by role and without names. The drawings go in
   components/title/scenes/TeamAvatar.astro. */
export const team = [
  {
    role: "Staff engineer",
    avatar: {
      field: "#8db0e0",
      shirt: "#c82f41",
      hair: `<path fill="#e8bd1c" d="M14.5 18c-.5-8 4-11.5 9.5-11.5S34 10 33.5 18z"/><path fill="#e8bd1c" d="M13.5 15.5h21v5h-21z"/>`,
    },
  },
  {
    role: "Designer",
    avatar: {
      field: "#62b88f",
      shirt: "#231b14",
      back: `<circle fill="#1c1814" cx="24" cy="6.5" r="4.5"/>`,
      hair: `<path fill="#1c1814" d="M15.3 23C13.5 13 18 9.5 24 9.5S34.5 13 32.7 23c-.5-4-2.5-7-8.7-8.5-6.2 1.5-8.2 4.5-8.7 8.5z"/>`,
    },
  },
  {
    role: "Senior engineer",
    avatar: {
      field: "#f4cf5b",
      shirt: "#30527d",
      back: `<path fill="#1c1814" d="M24 5c-3-1.5-6 0-7 2-3 0-5 2.5-4.5 5-2.5 1.5-3 5-1 7-1 3 .5 6 3 6.5h19c2.5-.5 4-3.5 3-6.5 2-2 1.5-5.5-1-7C36 9.5 34 7 31 7c-1-2-4-3.5-7-2z"/>`,
      hair: `<path fill="#1c1814" d="M15.5 20c0-3 1.5-5 3.5-5 1-2 3.5-2 5-.5 1.5-1.5 4-1.5 5 .5 2 0 3.5 2 3.5 5l1.5-6-4-5h-12l-4 5z"/>`,
    },
  },
  {
    role: "Senior engineer",
    avatar: {
      field: "#f4a6a0",
      shirt: "#fffdf8",
      hair: `<path fill="#1c1814" d="M15.5 20c-1.5-8 3-12.5 9-12.5 6.5 0 9.5 5 8 12.5-1-3-3-5-5-5.5-4 1.5-9 1.5-12 5.5z"/><path fill="none" stroke-width="2.4" d="M13.5 21C12 9 17 4.5 24 4.5S36 9 34.5 21"/><rect fill="#62b88f" x="11" y="19" width="5" height="9" rx="2.2"/><rect fill="#62b88f" x="32" y="19" width="5" height="9" rx="2.2"/>`,
    },
  },
];
