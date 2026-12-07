"use client";

// Origin UI (coss ui) particle p-calendar-22 — @coss/p-calendar-22 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCalendar22`: the proof page imports it by
// name); `@daypicker/react` (a re-export) → `react-day-picker`.
import type { DateRange } from "react-day-picker";
import { addDays } from "date-fns";
import { useState } from "react";
import { Calendar } from "@foundry/catalog/components/origin/calendar";

export default function Particle() {
  const today = new Date();
  const [date, setDate] = useState<DateRange | undefined>({
    from: today,
    to: addDays(today, 25),
  });

  return (
    <Calendar
      classNames={{
        month:
          "relative first-of-type:before:hidden before:absolute max-sm:before:inset-x-2 max-sm:before:h-px max-sm:before:-top-2 sm:before:inset-y-2 sm:before:w-px before:bg-border sm:before:-left-4",
        months: "gap-8",
      }}
      mode="range"
      numberOfMonths={2}
      onSelect={setDate}
      pagedNavigation
      selected={date}
      showOutsideDays={false}
    />
  );
}

export { Particle as PCalendar22 };
