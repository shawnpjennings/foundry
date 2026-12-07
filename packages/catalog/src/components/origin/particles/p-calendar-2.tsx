"use client";

// Origin UI (coss ui) particle p-calendar-2 — @coss/p-calendar-2 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCalendar2`: the proof page imports it by
// name) only.
import * as React from "react";
import { Calendar } from "@foundry/catalog/components/origin/calendar";

export default function Particle() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  return (
    <Calendar
      className="[--cell-size:--spacing(11)] sm:[--cell-size:--spacing(10)]"
      mode="single"
      onSelect={setDate}
      selected={date}
    />
  );
}

export { Particle as PCalendar2 };
