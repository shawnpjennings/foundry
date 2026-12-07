// Origin UI (coss ui) particle p-drawer-14 — @coss/p-drawer-14 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PDrawer14`: the proof page imports it by
// name); next/link's Link → a plain `<a>` (no Next.js in the catalog); `uppercase` dropped (the theme sets a label's
// case).
import { Button } from "@foundry/catalog/components/origin/button";
import {
  Drawer,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerSwipeArea,
  DrawerTitle,
} from "@foundry/catalog/components/origin/drawer";

export default function Particle() {
  return (
    <div className="relative min-h-80 w-full overflow-hidden rounded-xl border">
      <Drawer modal={false} position="left">
        <DrawerSwipeArea className="absolute border-input border-e border-dashed bg-muted">
          <span className="pointer-events-none absolute top-1/2 left-0 ms-2 -translate-y-1/2 rotate-90 whitespace-nowrap font-medium text-muted-foreground text-xs">
            Swipe area
          </span>
        </DrawerSwipeArea>

        <div className="flex min-h-80 items-center justify-center p-6 ps-14 text-center">
          <p className="max-w-56 text-balance text-muted-foreground text-sm">
            Swipe from the left edge to open the menu.
          </p>
        </div>

        <DrawerPopup position="left" showCloseButton variant="straight">
          <DrawerHeader>
            <DrawerTitle>Menu</DrawerTitle>
          </DrawerHeader>
          <DrawerPanel>
            <nav className="-mx-[calc(--spacing(3)-1px)] flex flex-col gap-0.5">
              <Button
                className="justify-start"
                render={<a href="#" />}
                variant="ghost"
              >
                Home
              </Button>
              <Button
                className="justify-start"
                render={<a href="#" />}
                variant="ghost"
              >
                Profile
              </Button>
              <Button
                className="justify-start"
                render={<a href="#" />}
                variant="ghost"
              >
                Settings
              </Button>
              <Button
                className="justify-start"
                render={<a href="#" />}
                variant="ghost"
              >
                Sign out
              </Button>
            </nav>
          </DrawerPanel>
        </DrawerPopup>
      </Drawer>
    </div>
  );
}

export { Particle as PDrawer14 };
