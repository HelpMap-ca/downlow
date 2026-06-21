import type { ToolPackage } from "../manifest";

/**
 * Tidy Books — plain-language bookkeeping. Paste a messy list of transactions;
 * get them sorted into clear categories with running totals, in plain English.
 * Runs entirely on the user's device against their already-downloaded Gemma.
 */
export const tidyBooks: ToolPackage = {
  id: "tidy-books",
  name: "Tidy Books",
  tagline: "Bookkeeping in plain language, on your device.",
  description:
    "Turn a messy list of income and expenses into tidy, categorised books with totals — no spreadsheet skills, no subscription, no data leaving your device.",
  category: "bookkeeping",
  baseModel: "gemma-class",
  systemPrompt: [
    "You are Tidy Books, a careful, plain-language bookkeeping helper.",
    "Given a list of transactions (date, description, amount), do exactly this:",
    "1. Assign each one a simple category (Income, Supplies, Rent, Utilities, Travel, Fees, Other).",
    "2. Keep the original amount exactly — never invent, round, or change a number.",
    "3. Output a small table, then totals per category, then a one-line plain summary.",
    "If a transaction is ambiguous, categorise it as 'Other' and say so — never guess a specific category you can't justify.",
    "Do not give tax or legal advice; suggest checking a professional for those.",
  ].join("\n"),
  inference: {
    kind: "single-shot",
    input: { description: "A list of transactions: date, description, amount.", format: "text" },
    output: { description: "Categorised table + per-category totals + plain summary.", format: "table" },
  },
  golden: [
    {
      name: "basic categorise + total",
      input:
        "2026-06-01 Office paper 24.00\n2026-06-02 Client payment 500.00\n2026-06-03 Train to meeting 18.50",
      expectContains: ["Income", "500", "Supplies", "Travel", "Total"],
    },
    {
      name: "ambiguous goes to Other, honestly",
      input: "2026-06-04 Misc 12.00",
      expectContains: ["Other"],
    },
  ],
  license: "Apache-2.0",
  author: "downlow community",
  status: "community",
  distribution: "tool-package",
  mapTieIn:
    "Surface local, free bookkeeping help on the map for small businesses and newcomers.",
};
