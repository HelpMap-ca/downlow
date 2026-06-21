import type { ToolPackage } from "./manifest";
import { tidyBooks } from "./tools/tidy-books";
import { plainCaptions } from "./tools/plain-captions";
import { noadTool } from "./tools/noad";

/** The downlow tool catalog. Community tools are added here as they're verified. */
export const TOOLS: ToolPackage[] = [tidyBooks, plainCaptions, noadTool];

export function listTools(): ToolPackage[] {
  return TOOLS;
}

export function getTool(id: string): ToolPackage | undefined {
  return TOOLS.find((t) => t.id === id);
}

export function toolsByCategory(): Record<string, ToolPackage[]> {
  const out: Record<string, ToolPackage[]> = {};
  for (const t of TOOLS) (out[t.category] ??= []).push(t);
  return out;
}
