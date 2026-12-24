/* The four principles, in the order that spells HOME. The id is the address:
   /principles#honesty. */
export const principles = [
  {
    id: "honesty",
    title: "Honesty",
    field: "lead",
    lines: [
      "I value facts and the truth.",
      "I oppose lying and keeping secrets.",
    ],
  },
  {
    id: "ownership",
    title: "Ownership",
    field: "product",
    lines: [
      "I value taking responsibility and fully understanding & apologizing for any short-comings.",
      "I oppose finger-pointing and blame-shifting.",
    ],
  },
  {
    id: "mindfulness",
    title: "Mindfulness",
    field: "designer",
    lines: [
      "I value treating everyone with respect, care, and understanding.",
      "I oppose any form of slander and belittlement.",
    ],
  },
  {
    id: "eagerness",
    title: "Eagerness",
    field: "dev",
    lines: [
      "I value moving forward with willingness to grow, learn, and change behavior for the better.",
      "I oppose complacency and unrepentance.",
    ],
  },
] as const;
