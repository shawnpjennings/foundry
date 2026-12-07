"use client";

// Origin UI (coss ui) particle p-input-group-29 — @coss/p-input-group-29 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PInputGroup29`: the proof page imports it by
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
  Tooltip,
  TooltipPopup,
  TooltipTrigger,
} from "@foundry/catalog/components/origin/tooltip";

export default function Particle() {
  return (
    <InputGroup>
      <InputGroupTextarea placeholder="Type a message…" />
      <InputGroupAddon align="block-end">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                aria-label="Voice message"
                className="rounded-4xl"
                size="icon-sm"
                variant="ghost"
              />
            }
          >
            <Icon name="mic" data-foundry-icon="functional" />
          </TooltipTrigger>
          <TooltipPopup>Record voice message</TooltipPopup>
        </Tooltip>
        <InputGroupText className="ml-auto text-muted-foreground text-xs">
          Press Enter to send
        </InputGroupText>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                aria-label="Send message"
                className="rounded-4xl"
                size="icon-sm"
              />
            }
          >
            <Icon name="arrow-right" data-foundry-icon="functional" />
          </TooltipTrigger>
          <TooltipPopup>Send</TooltipPopup>
        </Tooltip>
      </InputGroupAddon>
    </InputGroup>
  );
}

export { Particle as PInputGroup29 };
