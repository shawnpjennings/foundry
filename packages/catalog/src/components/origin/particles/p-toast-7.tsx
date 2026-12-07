"use client";

// Origin UI (coss ui) particle p-toast-7 — @coss/p-toast-7 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PToast7`: the proof page imports it by name);
// lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { useRef } from "react";
import { useCopyToClipboard } from "@foundry/catalog/hooks/origin/use-copy-to-clipboard";
import { Button } from "@foundry/catalog/components/origin/button";
import { anchoredToastManager } from "@foundry/catalog/components/origin/toast";
import {
  Tooltip,
  TooltipPopup,
  TooltipTrigger,
} from "@foundry/catalog/components/origin/tooltip";

export default function Particle() {
  const copyButtonRef = useRef<HTMLButtonElement>(null);
  const toastTimeout = 2000;

  const { copyToClipboard, isCopied } = useCopyToClipboard({
    onCopy: () => {
      if (copyButtonRef.current) {
        anchoredToastManager.add({
          data: {
            tooltipStyle: true,
          },
          positionerProps: {
            anchor: copyButtonRef.current,
          },
          timeout: toastTimeout,
          title: "Copied!",
        });
      }
    },
    timeout: toastTimeout,
  });

  function handleCopy() {
    const url = "https://coss.com";
    copyToClipboard(url);
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            aria-label="Copy link"
            disabled={isCopied}
            onClick={handleCopy}
            ref={copyButtonRef}
            size="icon"
            variant="outline"
          />
        }
      >
        {isCopied ? (
          <Icon name="check" data-foundry-icon="functional" className="size-4" />
        ) : (
          <Icon name="copy" data-foundry-icon="functional" className="size-4" />
        )}
      </TooltipTrigger>
      <TooltipPopup>
        <p>Copy to clipboard</p>
      </TooltipPopup>
    </Tooltip>
  );
}

export { Particle as PToast7 };
