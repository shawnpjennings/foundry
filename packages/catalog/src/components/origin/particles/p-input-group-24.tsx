"use client";

// Origin UI (coss ui) particle p-input-group-24 — @coss/p-input-group-24 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PInputGroup24`: the proof page imports it by
// name) only.
import { useState } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@foundry/catalog/components/origin/input-group";

export default function Particle() {
  const maxLength = 14;
  const [value, setValue] = useState("");

  return (
    <InputGroup>
      <InputGroupInput
        aria-label="Username"
        maxLength={maxLength}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Enter username"
        type="text"
        value={value}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupText
          aria-live="polite"
          className="text-xs tabular-nums"
          role="status"
        >
          {value.length}/{maxLength}
        </InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  );
}

export { Particle as PInputGroup24 };
