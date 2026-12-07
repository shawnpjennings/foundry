"use client";

// Origin UI (coss ui) particle p-calendar-3 — @coss/p-calendar-3 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCalendar3`: the proof page imports it by
// name); `@daypicker/react` (a re-export) → `react-day-picker`.
import type { DateRange } from "react-day-picker";
import * as React from "react";
import { Calendar } from "@foundry/catalog/components/origin/calendar";

export default function Particle() {
  const [range, setRange] = React.useState<DateRange | undefined>({
    from: new Date(),
    to: new Date(new Date().setDate(new Date().getDate() + 7)),
  });

  return <Calendar mode="range" onSelect={setRange} selected={range} />;
}

export { Particle as PCalendar3 };
