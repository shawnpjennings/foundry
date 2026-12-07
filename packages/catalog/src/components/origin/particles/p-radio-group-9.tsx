"use client";

// Origin UI (coss ui) particle p-radio-group-9 — @coss/p-radio-group-9 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PRadioGroup9`: the proof page imports it by
// name) only.
import {
  segmentedControlItemVariants,
  segmentedControlRootClassName,
} from "@foundry/catalog/lib/origin/segmented-control";
import {
  RadioGroupPrimitive,
  RadioPrimitive,
} from "@foundry/catalog/components/origin/radio-group";

const itemClassName = segmentedControlItemVariants({
  className: "grow",
  size: "lg",
  state: "checked",
});

export default function Particle() {
  return (
    <RadioGroupPrimitive
      aria-label="Billing period"
      className={segmentedControlRootClassName}
      defaultValue="monthly"
    >
      <RadioPrimitive.Root className={itemClassName} value="monthly">
        Monthly
      </RadioPrimitive.Root>
      <RadioPrimitive.Root className={itemClassName} value="yearly">
        Yearly
      </RadioPrimitive.Root>
    </RadioGroupPrimitive>
  );
}

export { Particle as PRadioGroup9 };
