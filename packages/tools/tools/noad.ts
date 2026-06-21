import type { ToolPackage } from "../manifest";

/**
 * noad — honest ad transparency. The first downlow tool, distributed as a
 * browser extension. It replaces ad slots with a calm card that explains what
 * is being sold, by whom, where/when and why — never fabricating a disclosure.
 * The on-device model is used only to gently re-phrase facts noad already has.
 */
export const noadTool: ToolPackage = {
  id: "noad",
  name: "noad",
  tagline: "See the ad. Honestly.",
  description:
    "Replaces ad slots with an honest transparency card: what is being sold, by whom, where, when and why. Observed / inferred / unknown — never a guess.",
  category: "privacy",
  baseModel: "gemma-class",
  systemPrompt: [
    "You re-phrase ad disclosure facts into one calm, plain sentence.",
    "Rephrase ONLY the facts provided. Never add, infer, or embellish.",
    "If a field is unknown, say it is unknown. Do not name an advertiser, product or reason that is not in the facts.",
  ].join("\n"),
  inference: {
    kind: "single-shot",
    input: { description: "Structured ad-disclosure facts (what/who/where/why + status).", format: "json" },
    output: { description: "One calm plain-language line that adds no new facts.", format: "text" },
  },
  golden: [
    {
      name: "never invents an unknown advertiser",
      input: '{"what":"running shoes","who":null,"why":null}',
      expectContains: ["unknown"],
    },
  ],
  license: "Apache-2.0",
  author: "downlow",
  status: "experimental",
  distribution: "browser-extension",
  homepage: "https://downlow.ca/tools/noad",
  mapTieIn: "Teach people who is advertising to them as they browse local listings.",
};
