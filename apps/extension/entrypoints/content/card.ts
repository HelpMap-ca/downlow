import type { Disclosure, DisclosureField } from "@downlow/disclosure";
import { STATUS_LABEL } from "@downlow/disclosure";

/**
 * Build the calm transparency card as a detached DOM node. Placeholder for
 * build PR-33 (the full styled card). It is intentionally NOT injected into the
 * page in the scaffold — Phase 2 is detect-and-log only. It exists so the
 * disclosure → card path is real and the workspace wiring is exercised.
 *
 * Every field is rendered with its status (observed / inferred / unknown) so an
 * unknown value can never be mistaken for a fact.
 */
export function buildCard(d: Disclosure): HTMLElement {
  const root = document.createElement("div");
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", "Ad transparency card");
  root.className = "noad-card";

  root.appendChild(field("What", d.what));
  root.appendChild(field("Who", d.who));
  root.appendChild(field("Where / when", d.whereWhen));
  root.appendChild(field("Why", d.why));

  return root;
}

function field(label: string, f: DisclosureField): HTMLElement {
  const row = document.createElement("div");
  row.className = "noad-row";

  const k = document.createElement("span");
  k.className = "noad-k";
  k.textContent = label;

  const v = document.createElement("span");
  v.className = `noad-v noad-${f.status}`;
  // Unknown shows an honest message, never a blank that reads as a fact.
  v.textContent = f.status === "unknown" ? "not disclosed" : f.value;

  const tag = document.createElement("span");
  tag.className = `noad-tag noad-${f.status}`;
  tag.textContent = STATUS_LABEL[f.status];

  v.appendChild(document.createTextNode(" "));
  v.appendChild(tag);
  row.append(k, v);
  return row;
}
