"use client";

// Origin UI (coss ui) particle p-calendar-17 — @coss/p-calendar-17 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCalendar17`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { format, isValid, parse } from "date-fns";
import { Icon } from "@foundry/catalog/components/icon";
import { useState } from "react";
import { Calendar } from "@foundry/catalog/components/origin/calendar";
import { Field, FieldLabel } from "@foundry/catalog/components/origin/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@foundry/catalog/components/origin/input-group";

export default function Particle() {
  const [date, setDate] = useState<Date | undefined>(() => new Date());
  const [month, setMonth] = useState<Date>(() => new Date());
  const [inputValue, setInputValue] = useState(() =>
    format(new Date(), "yyyy-MM-dd"),
  );

  const handleDayPickerSelect = (selectedDate: Date | undefined) => {
    if (!selectedDate) {
      setInputValue("");
      setDate(undefined);
    } else {
      setDate(selectedDate);
      setMonth(selectedDate);
      setInputValue(format(selectedDate, "yyyy-MM-dd"));
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);

    if (value) {
      const parsedDate = parse(value, "yyyy-MM-dd", new Date());
      if (isValid(parsedDate)) {
        setDate(parsedDate);
        setMonth(parsedDate);
      }
    } else {
      setDate(undefined);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <Calendar
        mode="single"
        month={month}
        onMonthChange={setMonth}
        onSelect={handleDayPickerSelect}
        selected={date}
      />
      <Field className="flex-row items-center gap-4">
        <FieldLabel className="whitespace-nowrap">Enter date</FieldLabel>
        <InputGroup>
          <InputGroupInput
            aria-label="Select date"
            className="*:[input]:[&::-webkit-calendar-picker-indicator]:hidden *:[input]:[&::-webkit-calendar-picker-indicator]:appearance-none"
            onChange={handleInputChange}
            type="date"
            value={inputValue}
          />
          <InputGroupAddon>
            <Icon name="calendar" data-foundry-icon="functional" aria-hidden="true" />
          </InputGroupAddon>
        </InputGroup>
      </Field>
    </div>
  );
}

export { Particle as PCalendar17 };
