"use client";

// Origin UI (coss ui) particle p-radio-group-6 — @coss/p-radio-group-6 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PRadioGroup6`: the proof page imports it by
// name); stock shadows → the theme's shadow tokens; palette hairlines dropped; disabled opacity → `--disabled-opacity`;
// the light / dark / system mock-ups' Tailwind neutral fills → roles (foreground, muted-foreground, muted, background,
// border-strong: they read as the theme's own canvas and ink).
import { Field, FieldItem, FieldLabel } from "@foundry/catalog/components/origin/field";
import { Fieldset, FieldsetLegend } from "@foundry/catalog/components/origin/fieldset";
import { Radio, RadioGroup } from "@foundry/catalog/components/origin/radio-group";

const items = [
  { label: "System", value: "system" },
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
] as const;

export default function Particle() {
  return (
    <Field
      className="gap-4"
      name="theme"
      render={(props) => <Fieldset {...props} />}
    >
      <FieldsetLegend className="font-medium text-sm">
        Choose a theme
      </FieldsetLegend>
      <RadioGroup className="flex-row gap-4" defaultValue="system">
        {items.map((item) => (
          <FieldItem key={item.value}>
            <FieldLabel className="cursor-pointer flex-col">
              <Radio className="peer sr-only absolute" value={item.value} />
              <span className="relative block h-[70px] w-[88px] overflow-hidden rounded-lg not-peer-data-[checked]:opacity-80 shadow-(--shadow-sm) transition-shadow peer-data-[disabled]:cursor-not-allowed peer-data-[disabled]:opacity-(--disabled-opacity) peer-data-[checked]:ring-2 peer-data-[checked]:ring-primary/48 peer-data-[checked]:ring-offset-1 peer-data-[checked]:ring-offset-background">
                {themePreviews[item.value]}
              </span>
              <span className="not-peer-data-[checked]:text-muted-foreground/70">
                {item.label}
              </span>
            </FieldLabel>
          </FieldItem>
        ))}
      </RadioGroup>
    </Field>
  );
}

const themePreviews = {
  dark: (
    <svg
      aria-hidden
      className="size-full"
      fill="none"
      viewBox="0 0 88 70"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path className="fill-foreground" d="M0 0h88v70H0z" />
      <path
        className="fill-foreground/85 shadow-(--shadow-sm)"
        d="M10 12a4 4 0 0 1 4-4h74v62H10V12Z"
      />
      <circle className="fill-muted-foreground/70" cx="28" cy="26" r="8" />
      <rect
        className="fill-muted-foreground"
        height="4"
        rx="2"
        width="58"
        x="20"
        y="42"
      />
      <rect
        className="fill-muted-foreground"
        height="4"
        rx="2"
        width="58"
        x="20"
        y="49"
      />
      <rect
        className="fill-muted-foreground"
        height="4"
        rx="2"
        width="29"
        x="20"
        y="56"
      />
    </svg>
  ),
  light: (
    <svg
      aria-hidden
      className="size-full"
      fill="none"
      viewBox="0 0 88 70"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path className="fill-muted" d="M0 0h88v70H0z" />
      <path
        className="fill-background shadow-(--shadow-sm)"
        d="M10 12a4 4 0 0 1 4-4h74v62H10V12Z"
      />
      <circle className="fill-border-strong" cx="28" cy="26" r="8" />
      <rect
        className="fill-muted"
        height="4"
        rx="2"
        width="58"
        x="20"
        y="42"
      />
      <rect
        className="fill-muted"
        height="4"
        rx="2"
        width="58"
        x="20"
        y="49"
      />
      <rect
        className="fill-muted"
        height="4"
        rx="2"
        width="29"
        x="20"
        y="56"
      />
    </svg>
  ),
  system: (
    <svg
      aria-hidden
      className="size-full"
      fill="none"
      viewBox="0 0 88 70"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path className="fill-muted" d="M0 0h44v70H0z" />
      <path className="fill-foreground" d="M44 0h44v70H44z" />
      <path
        className="fill-background shadow-(--shadow-sm)"
        d="M10 12a4 4 0 0 1 4-4h30v62H10V12Z"
      />
      <circle className="fill-border-strong" cx="28" cy="26" r="8" />
      <path
        className="fill-muted"
        d="M20 44a2 2 0 0 1 2-2h22v4H22a2 2 0 0 1-2-2ZM20 51a2 2 0 0 1 2-2h22v4H22a2 2 0 0 1-2-2ZM20 58a2 2 0 0 1 2-2h22v4H22a2 2 0 0 1-2-2Z"
      />
      <path
        className="fill-foreground/85 shadow-(--shadow-sm)"
        d="M54 12a4 4 0 0 1 4-4h30v62H54V12Z"
      />
      <circle className="fill-muted-foreground/70" cx="72" cy="26" r="8" />
      <path
        className="fill-muted-foreground"
        d="M64 44a2 2 0 0 1 2-2h22v4H66a2 2 0 0 1-2-2ZM64 51a2 2 0 0 1 2-2h22v4H66a2 2 0 0 1-2-2ZM64 58a2 2 0 0 1 2-2h22v4H66a2 2 0 0 1-2-2Z"
      />
    </svg>
  ),
} as const;

export { Particle as PRadioGroup6 };
