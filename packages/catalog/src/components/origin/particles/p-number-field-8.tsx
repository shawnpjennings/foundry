// Origin UI (coss ui) particle p-number-field-8 — @coss/p-number-field-8 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PNumberField8`: the proof page imports it by
// name) only.
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@foundry/catalog/components/origin/number-field";

export default function Particle() {
  return (
    <NumberField
      defaultValue={0}
      format={{ currency: "USD", style: "currency" }}
    >
      <NumberFieldGroup>
        <NumberFieldDecrement />
        <NumberFieldInput />
        <NumberFieldIncrement />
      </NumberFieldGroup>
    </NumberField>
  );
}

export { Particle as PNumberField8 };
