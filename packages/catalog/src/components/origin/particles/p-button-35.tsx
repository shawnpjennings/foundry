"use client";

// Origin UI (coss ui) particle p-button-35 — @coss/p-button-35 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton35`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { useState } from "react";
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText("Text copied!");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button
      aria-label={copied ? "Copied" : "Copy to clipboard"}
      onClick={handleCopy}
      size="icon"
      variant="outline"
    >
      {copied ? (
        <Icon name="check" data-foundry-icon="functional" aria-hidden="true" />
      ) : (
        <Icon name="copy" data-foundry-icon="functional" aria-hidden="true" />
      )}
    </Button>
  );
}

export { Particle as PButton35 };
