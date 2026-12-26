/* The four principles, in the order that spells HOME. The id is the address:
   /principles#honesty. */
export const principles = [
  {
    id: "honesty",
    title: "Honesty",
    field: "lead",
    lines: [
      "I value telling the truth, even when it's hard.",
      "I oppose lying and hiding problems.",
    ],
  },
  {
    id: "ownership",
    title: "Ownership",
    field: "product",
    lines: [
      "I value owning my mistakes and apologizing for them.",
      "I oppose finger-pointing and shifting blame.",
    ],
  },
  {
    id: "mindfulness",
    title: "Mindfulness",
    field: "designer",
    lines: [
      "I value treating everyone with respect and care.",
      "I oppose gossip and putting people down.",
    ],
  },
  {
    id: "eagerness",
    title: "Eagerness",
    field: "dev",
    lines: [
      "I value learning, growing, and changing for the better.",
      "I oppose complacency and refusing to change.",
    ],
  },
] as const;
