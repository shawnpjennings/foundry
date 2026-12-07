"use client";

// Origin UI (coss ui) particle p-input-group-17 — @coss/p-input-group-17 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PInputGroup17`: the proof page imports it by
// name); lucide icons → the catalog's Icon; `rounded-full` pills and dots → `rounded-4xl` (the radius ladder's top
// step: square in a square theme).
import { Icon } from "@foundry/catalog/components/icon";
import { Button } from "@foundry/catalog/components/origin/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from "@foundry/catalog/components/origin/input-group";
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuTrigger,
} from "@foundry/catalog/components/origin/menu";
import {
  Tooltip,
  TooltipPopup,
  TooltipTrigger,
} from "@foundry/catalog/components/origin/tooltip";

export default function Particle() {
  return (
    <InputGroup>
      <InputGroupTextarea placeholder="Ask, Search or Chat…" />
      <InputGroupAddon align="block-end">
        <Menu>
          <Tooltip>
            <TooltipTrigger
              render={
                <MenuTrigger
                  render={
                    <Button
                      aria-label="Add files"
                      className="rounded-4xl"
                      size="icon-sm"
                      variant="ghost"
                    />
                  }
                >
                  <Icon name="plus" data-foundry-icon="functional" />
                </MenuTrigger>
              }
            />
            <TooltipPopup>Add files and more</TooltipPopup>
          </Tooltip>
          <MenuPopup align="start">
            <MenuItem>Add photos &amp; files</MenuItem>
            <MenuItem>Create image</MenuItem>
            <MenuItem>Thinking</MenuItem>
            <MenuItem>Deep research</MenuItem>
          </MenuPopup>
        </Menu>
        <InputGroupText className="ml-auto">78% used</InputGroupText>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                aria-label="Send"
                className="rounded-4xl"
                size="icon-sm"
                variant="default"
              >
                <Icon name="arrow-up" data-foundry-icon="functional" />
              </Button>
            }
          />
          <TooltipPopup>Send</TooltipPopup>
        </Tooltip>
      </InputGroupAddon>
    </InputGroup>
  );
}

export { Particle as PInputGroup17 };
