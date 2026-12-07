// Origin UI (coss ui) particle p-context-menu-2 — @coss/p-context-menu-2 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PContextMenu2`: the proof page imports it by
// name); next/link's Link → a plain `<a>` (no Next.js in the catalog).
import {
  ContextMenu,
  ContextMenuLinkItem,
  ContextMenuPopup,
  ContextMenuTrigger,
} from "@foundry/catalog/components/origin/context-menu";

export default function Particle() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-32 w-full max-w-sm items-center justify-center rounded-lg border border-dashed text-muted-foreground text-sm">
        Right click here
      </ContextMenuTrigger>
      <ContextMenuPopup>
        <ContextMenuLinkItem render={<a href="/docs" />}>
          Docs
        </ContextMenuLinkItem>
        <ContextMenuLinkItem render={<a href="/particles" />}>
          Particles
        </ContextMenuLinkItem>
      </ContextMenuPopup>
    </ContextMenu>
  );
}

export { Particle as PContextMenu2 };
