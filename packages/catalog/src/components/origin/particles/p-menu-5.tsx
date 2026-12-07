// Origin UI (coss ui) particle p-menu-5 — @coss/p-menu-5 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PMenu5`: the proof page imports it by name);
// next/link's Link → a plain `<a>` (no Next.js in the catalog).
import { Button } from "@foundry/catalog/components/origin/button";
import {
  Menu,
  MenuLinkItem,
  MenuPopup,
  MenuTrigger,
} from "@foundry/catalog/components/origin/menu";

export default function Particle() {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="outline" />}>Open menu</MenuTrigger>
      <MenuPopup>
        <MenuLinkItem render={<a href="/docs" />}>Docs</MenuLinkItem>
        <MenuLinkItem render={<a href="/particles" />}>
          Particles
        </MenuLinkItem>
      </MenuPopup>
    </Menu>
  );
}

export { Particle as PMenu5 };
