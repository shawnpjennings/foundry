"use client"

// Controlled-or-uncontrolled state for the Kibo UI items (foundry-mnp), in place of Radix's
// `@radix-ui/react-use-controllable-state`, which ten Kibo items imported: the same call shape
// (`{ prop, defaultProp, onChange }` → `[value, setValue]`), so the items read as upstream, and no Radix in the
// catalog. A `prop` that is not undefined is the value (controlled) and setValue only reports through
// `onChange`; otherwise the hook keeps the value itself, starting at `defaultProp`. This is the controlled
// pattern Base UI's own components follow (`value` / `defaultValue` / `onValueChange`).
import * as React from "react"

type SetStateFn<T> = (prev: T) => T

export interface UseControllableStateParams<T> {
  prop?: T | undefined
  defaultProp: T
  onChange?: ((value: T) => void) | undefined
}

export function useControllableState<T>({
  prop,
  defaultProp,
  onChange,
}: UseControllableStateParams<T>): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [inner, setInner] = React.useState<T>(defaultProp)
  const controlled = prop !== undefined
  const value = controlled ? (prop as T) : inner
  const valueRef = React.useRef(value)
  valueRef.current = value
  const onChangeRef = React.useRef(onChange)
  onChangeRef.current = onChange

  const setValue = React.useCallback<React.Dispatch<React.SetStateAction<T>>>(
    (next) => {
      const resolved = typeof next === "function" ? (next as SetStateFn<T>)(valueRef.current) : next
      if (Object.is(resolved, valueRef.current)) return
      valueRef.current = resolved
      if (!controlled) setInner(resolved)
      onChangeRef.current?.(resolved)
    },
    [controlled]
  )

  return [value, setValue]
}
