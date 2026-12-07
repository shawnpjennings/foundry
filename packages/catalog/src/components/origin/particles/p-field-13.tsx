"use client";

// Origin UI (coss ui) particle p-field-13 — @coss/p-field-13 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PField13`: the proof page imports it by name)
// only.
import { Checkbox } from "@foundry/catalog/components/origin/checkbox";
import { CheckboxGroup } from "@foundry/catalog/components/origin/checkbox-group";
import { Field, FieldItem, FieldLabel } from "@foundry/catalog/components/origin/field";
import { Fieldset, FieldsetLegend } from "@foundry/catalog/components/origin/fieldset";

export default function Particle() {
  return (
    <Field
      className="gap-2"
      name="frameworks"
      render={(props) => <Fieldset {...props} />}
    >
      <FieldsetLegend className="font-medium text-sm">
        Frameworks
      </FieldsetLegend>
      <CheckboxGroup defaultValue={["react"]}>
        <FieldItem>
          <FieldLabel>
            <Checkbox value="react" /> React
          </FieldLabel>
        </FieldItem>
        <FieldItem>
          <FieldLabel>
            <Checkbox value="vue" /> Vue
          </FieldLabel>
        </FieldItem>
        <FieldItem>
          <FieldLabel>
            <Checkbox value="svelte" /> Svelte
          </FieldLabel>
        </FieldItem>
      </CheckboxGroup>
    </Field>
  );
}

export { Particle as PField13 };
