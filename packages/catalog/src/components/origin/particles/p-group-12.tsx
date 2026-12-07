// Origin UI (coss ui) particle p-group-12 — @coss/p-group-12 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PGroup12`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { Button } from "@foundry/catalog/components/origin/button";
import { Group } from "@foundry/catalog/components/origin/group";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@foundry/catalog/components/origin/input-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@foundry/catalog/components/origin/tooltip";

export default function Particle() {
  return (
    <Group
      aria-label="Message composer"
      className="[--radius-lg:9999px] [--radius:9999rem]"
    >
      <Group aria-label="Attachments">
        <Button aria-label="Attach file" size="icon" variant="outline">
          <Icon name="paperclip" data-foundry-icon="functional" aria-hidden="true" />
        </Button>
      </Group>
      <Group aria-label="Message input">
        <InputGroup>
          <InputGroupInput placeholder="Send a message" />
          <InputGroupAddon align="inline-end">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    aria-label="Voice Mode"
                    size="icon-xs"
                    variant="ghost"
                  />
                }
              >
                <Icon name="mic" data-foundry-icon="functional" aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent>Voice Mode</TooltipContent>
            </Tooltip>
          </InputGroupAddon>
        </InputGroup>
      </Group>
    </Group>
  );
}

export { Particle as PGroup12 };
