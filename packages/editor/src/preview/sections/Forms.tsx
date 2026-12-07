// Forms (K3 AC 6): fields with label, helper and error text, the choice controls, then the states
// rows for inputs, checkboxes and radios. The live controls carry the K1 ids. shadcn core's other fields (foundry-77j):
// input group, input OTP, native select, combobox, calendar, questionnaire and attachment, with states rows for the
// native select and the input group (family `input`). Those fields sit in parts of their own (LaterPart: they mount
// after the first paint, foundry-6as).
import { useId } from "react";
import {
  Checkbox, Field, FieldDescription, FieldError, FieldLabel, Input, Label, RadioGroup, RadioGroupItem, Select, SelectContent,
  SelectItem, SelectTrigger, SelectValue, Slider, Switch, Textarea,
} from "@foundry/catalog";
import { stateRow } from "../states";
import { LaterPart, Part, Row, SinkSection, StatesMatrix, StatesRow, Sub } from "./parts";
import {
  AttachmentSpecimen, CalendarSpecimen, ComboboxSpecimen, InputGroupSpecimen, InputGroupStates, InputOtpSpecimen, NativeSelectSpecimen,
  NativeSelectStates, QuestionnaireSpecimen,
} from "./shadcn-core";

const cmp = (name: string) => ({ "data-testid": `foundry-cmp-${name}` });

const FRUIT = [
  { label: "Apple", value: "apple" },
  { label: "Pear", value: "pear" },
  { label: "Quince", value: "quince" },
];

export function Forms() {
  const id = useId();
  return (
    <SinkSection id="forms" title="Forms" lede="Text fields, choices and ranges, with the label, helper and error text they come with.">
      <Sub title="Fields">
        <div className="fks-grid-2">
          <Field>
            <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
            <Input id={`${id}-email`} type="email" placeholder="you@example.com" {...cmp("input")} />
            <FieldDescription>We only use it for receipts.</FieldDescription>
          </Field>
          <Field data-invalid="true">
            <FieldLabel htmlFor={`${id}-handle`}>Handle</FieldLabel>
            <Input id={`${id}-handle`} defaultValue="@" aria-invalid="true" />
            <FieldError>Use letters, numbers and dashes.</FieldError>
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-notes`}>Notes</FieldLabel>
            <Textarea id={`${id}-notes`} placeholder="Anything we should know?" {...cmp("textarea")} />
          </Field>
          <Field>
            <FieldLabel>Fruit</FieldLabel>
            <Select items={FRUIT} defaultValue="pear">
              <SelectTrigger className="w-full" {...cmp("select")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FRUIT.map((f) => (
                  <SelectItem key={f.value} value={f.value}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-locked`}>Plan</FieldLabel>
            <Input id={`${id}-locked`} defaultValue="Team (locked)" disabled />
            <FieldDescription>Disabled: set by your organisation.</FieldDescription>
          </Field>
        </div>
      </Sub>

      {/* Below Fields, every group sits in a part that skips rendering while off screen (Part): with the sink at the
          top, Forms is within the browser's render margin, and its choices and states rows were re-styled on every
          typed key though nobody could see them (foundry-4ot). */}
      <Part>
        <Sub title="Choices">
          <Row>
            <Label>
              <Checkbox {...cmp("checkbox")} /> Remember me
            </Label>
            <Label>
              <Checkbox defaultChecked data-testid="foundry-cmp-checkbox-checked" /> Subscribed
            </Label>
            <Label>
              <Checkbox indeterminate /> Some
            </Label>
          </Row>
          <RadioGroup defaultValue="weekly" className="flex flex-wrap gap-4" aria-label="Digest">
            <Label>
              <RadioGroupItem value="daily" {...cmp("radio")} /> Daily
            </Label>
            <Label>
              <RadioGroupItem value="weekly" /> Weekly
            </Label>
            <Label>
              <RadioGroupItem value="never" /> Never
            </Label>
          </RadioGroup>
          <Row>
            <Label>
              <Switch {...cmp("switch")} /> Alerts
            </Label>
            <Label>
              <Switch defaultChecked /> Sync
            </Label>
          </Row>
        </Sub>

        <Sub title="Range">
          <div className="flex max-w-80 flex-col gap-2">
            <Label>Volume</Label>
            <Slider defaultValue={[40]} aria-label="Volume" {...cmp("slider")} />
          </div>
        </Sub>
      </Part>

      {/* The states rows, in a part of their own: off screen it holds no transitions (Part, data-offscreen), so after a
          bundle switch they show the new bundle at once when they come back (the walk reads them after one, W-DoD
          step 13, foundry-x63). shadcn core's other fields mount after the first paint (./later.tsx), in parts of their
          own: their mounts move nothing below them until they are seen. */}
      <Part>
        <Sub title="States">
          <StatesMatrix>
            <StatesRow row={stateRow("input")} render={(s, p) => <Input aria-label={`Input, ${s}`} placeholder="Text" {...p} />} />
            <StatesRow row={stateRow("checkbox")} render={(s, p) => <Checkbox aria-label={`Checkbox, ${s}`} defaultChecked={s === "selected"} {...p} />} />
            <StatesRow
              row={stateRow("radio")}
              render={(s, p) => (
                <RadioGroup defaultValue={s === "selected" ? "on" : undefined} aria-label={`Radio, ${s}`} className="w-auto">
                  <RadioGroupItem value="on" {...p} />
                </RadioGroup>
              )}
            />
            <NativeSelectStates />
            <InputGroupStates />
          </StatesMatrix>
        </Sub>
      </Part>

      <LaterPart>
        <Sub title="Input group">
          <InputGroupSpecimen />
        </Sub>

        <Sub title="Input OTP">
          <InputOtpSpecimen />
        </Sub>

        <Sub title="Native select">
          <NativeSelectSpecimen />
        </Sub>
      </LaterPart>

      <LaterPart>
        <Sub title="Combobox">
          <ComboboxSpecimen />
        </Sub>
      </LaterPart>

      <LaterPart>
        <Sub title="Calendar">
          <CalendarSpecimen />
        </Sub>
      </LaterPart>

      <LaterPart>
        <Sub title="Questionnaire">
          <QuestionnaireSpecimen />
        </Sub>

        <Sub title="Attachment">
          <AttachmentSpecimen />
        </Sub>
      </LaterPart>
    </SinkSection>
  );
}
