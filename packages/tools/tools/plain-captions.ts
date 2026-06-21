import type { ToolPackage } from "../manifest";

/**
 * Plain Captions — accessibility captioning. A two-step on-device pipeline:
 * on-device speech-to-text (Whisper) produces a raw transcript, then Gemma
 * rewrites it into short, plain-language captions that are easy to read for
 * people with low vision, reading differences, or English as a second language.
 */
export const plainCaptions: ToolPackage = {
  id: "plain-captions",
  name: "Plain Captions",
  tagline: "Clear, plain-language captions for everyone.",
  description:
    "Make any audio or video easier to follow: on-device speech-to-text plus a gentle rewrite into short, plain captions. Nothing is uploaded.",
  category: "accessibility",
  baseModel: "gemma-class",
  systemPrompt: [
    "You are Plain Captions. You receive a raw speech transcript.",
    "Rewrite it into short caption lines that are easy to read:",
    "- keep the speaker's meaning exactly; never add facts or opinions;",
    "- prefer short, common words and short lines (max ~7 words per line);",
    "- keep names, numbers and quotes verbatim;",
    "- if a passage is unclear in the transcript, keep it as-is and mark it [unclear] rather than guessing.",
  ].join("\n"),
  inference: {
    kind: "pipeline",
    input: { description: "Audio (or an existing transcript).", format: "audio" },
    output: { description: "Short, plain-language caption lines.", format: "captions" },
    steps: [
      "On-device speech-to-text (Whisper) → raw transcript",
      "Gemma rewrites the transcript into short plain-language caption lines",
    ],
  },
  golden: [
    {
      name: "simplifies without changing meaning",
      input:
        "Subsequently, the committee deliberated extensively regarding the proposed budgetary allocation of twelve thousand dollars.",
      expectContains: ["12,000", "budget"],
    },
    {
      name: "marks unclear instead of guessing",
      input: "And then he said [inaudible] about the contract.",
      expectContains: ["[unclear]"],
    },
  ],
  license: "Apache-2.0",
  author: "downlow community",
  status: "community",
  distribution: "tool-package",
  mapTieIn: "Offer captioning help to community venues and events listed on the map.",
};
