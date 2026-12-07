// shadcn core, the whole set (foundry-77j): what ./shadcn-core.tsx (the sink's first screen) and
// ./shadcn-core-specimens.tsx (the rest, loaded on scroll) share: test ids, the states rows these items' families take,
// and a specimen with a line of guidance beside it.
import type { ReactNode } from "react";
import { FIVE_STATES, SIX_STATES, type StatesRowSpec } from "../states";
import { Row } from "./parts";

export const cmp = (name: string) => ({ "data-testid": `foundry-cmp-${name}` });
export const noNav = (e: { preventDefault: () => void }) => e.preventDefault();

/** The states rows of the families these items take (their own variants: the contract's rows stay as they are). */
export const CORE_STATE_ROWS = {
  toggleGroupItem: { variant: "toggle-group-item", label: "Toggle group item", family: "chip-filter", states: SIX_STATES },
  nativeSelect: { variant: "native-select", label: "Native select", family: "input", states: ["default", "hover", "focus", "disabled"] },
  inputGroup: { variant: "input-group", label: "Input group", family: "input", states: ["default", "hover", "focus", "disabled"] },
  paginationLink: { variant: "pagination-link", label: "Pagination link", family: "button-ghost", states: FIVE_STATES },
  sidebarMenuButton: { variant: "sidebar-menu-button", label: "Sidebar menu button", family: "nav-item", states: ["default", "hover", "active", "focus", "selected"] },
} as const satisfies Record<string, StatesRowSpec>;

/** A specimen with a line of guidance beside it, like the Overlays section's rows. */
export function Hinted({ hint, children }: { hint: string; children: ReactNode }) {
  return (
    <Row>
      {children}
      <span className="fks-hint">{hint}</span>
    </Row>
  );
}
