"use client";

// Origin UI (coss ui) particle p-field-14 — @coss/p-field-14 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PField14`: the proof page imports it by name)
// only.
import {
  Field,
  FieldDescription,
  FieldItem,
  FieldLabel,
} from "@foundry/catalog/components/origin/field";
import { Fieldset, FieldsetLegend } from "@foundry/catalog/components/origin/fieldset";
import { Radio, RadioGroup } from "@foundry/catalog/components/origin/radio-group";

export default function Particle() {
  return (
    <Field
      className="gap-2"
      name="plan"
      render={(props) => <Fieldset {...props} />}
    >
      <FieldsetLegend className="font-medium text-sm">
        Choose Plan
      </FieldsetLegend>
      <RadioGroup defaultValue="free">
        <FieldItem>
          <FieldLabel>
            <Radio value="free" /> Free
          </FieldLabel>
        </FieldItem>
        <FieldItem>
          <FieldLabel>
            <Radio value="pro" /> Pro
          </FieldLabel>
        </FieldItem>
        <FieldItem>
          <FieldLabel>
            <Radio value="enterprise" /> Enterprise
          </FieldLabel>
        </FieldItem>
      </RadioGroup>
      <FieldDescription>Select the plan that fits your needs.</FieldDescription>
    </Field>
  );
}

export { Particle as PField14 };
