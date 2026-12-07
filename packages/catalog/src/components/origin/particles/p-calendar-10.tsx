"use client";

// Origin UI (coss ui) particle p-calendar-10 — @coss/p-calendar-10 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCalendar10`: the proof page imports it by
// name); `@daypicker/react` (a re-export) → `react-day-picker`; `rounded-full` pills and dots → `rounded-4xl` (the
// radius ladder's top step: square in a square theme).
import type { DateRange } from "react-day-picker";
import { addDays } from "date-fns";
import { useState } from "react";
import { Calendar } from "@foundry/catalog/components/origin/calendar";

export default function Particle() {
  const today = new Date();
  const [date, setDate] = useState<DateRange | undefined>({
    from: today,
    to: addDays(today, 3),
  });

  return (
    <Calendar
      classNames={{
        day: "relative before:absolute before:inset-y-px before:inset-x-0 [&.range-start:not(.range-end):before]:bg-linear-to-end before:from-transparent before:from-50% before:to-accent before:to-50% [&.range-end:not(.range-start):before]:bg-linear-to-start",
        day_button:
          "rounded-4xl group-[.range-start:not(.range-end)]:rounded-e-4xl group-[.range-end:not(.range-start)]:rounded-s-4xl",
      }}
      mode="range"
      onSelect={setDate}
      selected={date}
    />
  );
}

export { Particle as PCalendar10 };
