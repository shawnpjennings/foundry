// Origin UI (coss ui) particle p-breadcrumb-4 — @coss/p-breadcrumb-4 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PBreadcrumb4`: the proof page imports it by
// name); lucide icons → the catalog's Icon; next/link's Link → a plain `<a>` (no Next.js in the catalog).
import { Icon } from "@foundry/catalog/components/icon";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@foundry/catalog/components/origin/breadcrumb";
import { Button } from "@foundry/catalog/components/origin/button";
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuTrigger,
} from "@foundry/catalog/components/origin/menu";

export default function Particle() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink render={<a href="/" />}>Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <Menu>
            <MenuTrigger
              aria-label="More pages"
              render={
                <Button
                  className="-m-1.5 text-muted-foreground"
                  size="icon-sm"
                  variant="ghost"
                />
              }
            >
              <Icon name="folders" data-foundry-icon="functional" aria-hidden="true" />
            </MenuTrigger>
            <MenuPopup align="start">
              <MenuItem render={<a href="/docs" />}>Docs</MenuItem>
              <MenuItem render={<a href="/particles" />}>Particles</MenuItem>
            </MenuPopup>
          </Menu>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink render={<a href="/docs/" />}>
            Components
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export { Particle as PBreadcrumb4 };
