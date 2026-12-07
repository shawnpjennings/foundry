"use client";

// Origin UI (coss ui) particle p-calendar-12 — @coss/p-calendar-12 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCalendar12`: the proof page imports it by
// name); `@daypicker/react` (a re-export) → `react-day-picker`.
import type { WeekNumberProps } from "react-day-picker";
import { useState } from "react";
import { Calendar } from "@foundry/catalog/components/origin/calendar";

export default function Particle() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <Calendar
      components={{
        WeekNumber: ({ week, ...props }: WeekNumberProps) => {
          return (
            <th {...props}>
              <span className="inline-flex size-(--cell-size) items-center justify-center">
                {week.weekNumber}
              </span>
            </th>
          );
        },
      }}
      fixedWeeks
      mode="single"
      onSelect={setDate}
      selected={date}
      showWeekNumber
    />
  );
}

export { Particle as PCalendar12 };
