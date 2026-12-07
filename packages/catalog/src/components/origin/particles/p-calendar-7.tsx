"use client";

// Origin UI (coss ui) particle p-calendar-7 — @coss/p-calendar-7 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCalendar7`: the proof page imports it by
// name) only.
import { addDays } from "date-fns";
import { Calendar } from "@foundry/catalog/components/origin/calendar";

export default function Particle() {
  const today = new Date();

  return (
    <Calendar
      disabled={[
        { before: new Date() },
        new Date(),
        { dayOfWeek: [0, 6] },
        {
          from: addDays(today, 14),
          to: addDays(today, 16),
        },
        {
          from: addDays(today, 23),
          to: addDays(today, 24),
        },
      ]}
      excludeDisabled
      mode="range"
    />
  );
}

export { Particle as PCalendar7 };
