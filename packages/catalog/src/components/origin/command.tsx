"use client";

// Origin UI (coss ui) Command — installed with shadcn@4.21.0 from @coss/command (MIT, Base UI) into components/origin
// (foundry-qwt). Catalog name `origin-command` (shadcn core has `command`). Foundry patch: the dialog is in the
// pane (as ./dialog), its list is ./autocomplete's; the backdrop's `bg-foreground/10` → the `foreground` role at 10 %
// (the core dialog's scrim); the search glyph → the catalog's Icon (decorative: the field's placeholder says it).
import { Dialog as CommandDialogPrimitive } from "@base-ui/react/dialog";
import { Icon } from "@foundry/catalog/components/icon";
import type * as React from "react";
import { cn } from "@foundry/catalog/lib/utils";
import { useCatalog } from "@foundry/catalog/components/catalog-provider";
import { frameBox, useContainerFrame, withStyle } from "@foundry/catalog/hooks/use-container-frame";
import {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteSeparator,
} from "@foundry/catalog/components/origin/autocomplete";

export const CommandDialog: typeof CommandDialogPrimitive.Root =
  CommandDialogPrimitive.Root;

export const CommandDialogPortal: typeof CommandDialogPrimitive.Portal =
  CommandDialogPrimitive.Portal;

export const CommandCreateHandle: typeof CommandDialogPrimitive.createHandle =
  CommandDialogPrimitive.createHandle;

export function CommandDialogTrigger(
  props: CommandDialogPrimitive.Trigger.Props,
): React.ReactElement {
  return (
    <CommandDialogPrimitive.Trigger
      data-slot="command-dialog-trigger"
      {...props}
    />
  );
}

export function CommandDialogBackdrop({
  className,
  style,
  ...props
}: CommandDialogPrimitive.Backdrop.Props): React.ReactElement {
  const frame = useContainerFrame();
  return (
    <CommandDialogPrimitive.Backdrop
      style={withStyle(frameBox(frame), style)}
      className={cn(
        "fixed inset-0 z-50 bg-foreground/10 backdrop-blur-sm transition-all duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
        className,
      )}
      data-slot="command-dialog-backdrop"
      {...props}
    />
  );
}

export function CommandDialogViewport({
  className,
  style,
  ...props
}: CommandDialogPrimitive.Viewport.Props): React.ReactElement {
  const frame = useContainerFrame();
  return (
    <CommandDialogPrimitive.Viewport
      style={withStyle(frameBox(frame), style)}
      className={cn(
        "fixed inset-0 z-50 flex flex-col items-center px-4 py-[max(--spacing(4),4vh)] sm:py-[10vh]",
        className,
      )}
      data-slot="command-dialog-viewport"
      {...props}
    />
  );
}

export function CommandDialogPopup({
  className,
  children,
  portalProps,
  ...props
}: CommandDialogPrimitive.Popup.Props & {
  portalProps?: CommandDialogPrimitive.Portal.Props;
}): React.ReactElement {
  const { portalContainer } = useCatalog();
  return (
    <CommandDialogPortal container={portalContainer ?? undefined} {...portalProps}>
      <CommandDialogBackdrop />
      <CommandDialogViewport>
        <CommandDialogPrimitive.Popup
          className={cn(
            "relative row-start-2 flex max-h-105 min-h-0 w-full min-w-0 max-w-xl -translate-y-[calc(1.25rem*var(--nested-dialogs))] scale-[calc(1-0.1*var(--nested-dialogs))] flex-col rounded-2xl border bg-popover not-dark:bg-clip-padding text-popover-foreground opacity-[calc(1-0.1*var(--nested-dialogs))] shadow-(--shadow-lg) outline-none transition-[scale,opacity,translate] duration-200 ease-in-out will-change-transform before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-2xl)-1px)] before:bg-muted/72 data-[nested]:data-[ending-style]:translate-y-8 data-[nested]:data-[starting-style]:translate-y-8 data-[nested-dialog-open]:origin-top data-[ending-style]:scale-98 data-[starting-style]:scale-98 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 **:data-[slot=scroll-area-viewport]:data-[has-overflow-y]:pe-1",
            className,
          )}
          data-slot="command-dialog-popup"
          {...props}
        >
          {children}
        </CommandDialogPrimitive.Popup>
      </CommandDialogViewport>
    </CommandDialogPortal>
  );
}

export function Command({
  autoHighlight = "always",
  keepHighlight = true,
  ...props
}: React.ComponentProps<typeof Autocomplete>): React.ReactElement {
  return (
    <Autocomplete
      autoHighlight={autoHighlight}
      inline
      keepHighlight={keepHighlight}
      open
      {...props}
    />
  );
}

export function CommandInput({
  className,
  placeholder = undefined,
  ...props
}: React.ComponentProps<typeof AutocompleteInput>): React.ReactElement {
  return (
    <div className="px-2.5 py-1.5">
      <AutocompleteInput
        autoFocus
        className={cn("relative inline-flex w-full", className)}
        unstyled
        placeholder={placeholder}
        size="lg"
        startAddon={<Icon name="search" data-foundry-icon="decorative" />}
        {...props}
      />
    </div>
  );
}

export function CommandList({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteList>): React.ReactElement {
  return (
    <AutocompleteList
      className={cn("not-empty:scroll-py-2 not-empty:p-2", className)}
      data-slot="command-list"
      {...props}
    />
  );
}

export function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteEmpty>): React.ReactElement {
  return (
    <AutocompleteEmpty
      className={cn("not-empty:py-6", className)}
      data-slot="command-empty"
      {...props}
    />
  );
}

export function CommandPanel({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "relative -mx-px not-has-[+[data-slot=command-footer]]:-mb-px min-h-0 rounded-t-xl not-has-[+[data-slot=command-footer]]:rounded-b-2xl border border-b-0 bg-popover bg-clip-padding shadow-(--shadow-sm) [clip-path:inset(0_1px)] not-has-[+[data-slot=command-footer]]:[clip-path:inset(0_1px_1px_1px_round_0_0_calc(var(--radius-2xl)-1px)_calc(var(--radius-2xl)-1px))] before:pointer-events-none before:absolute before:inset-0 before:rounded-t-[calc(var(--radius-xl)-1px)] **:data-[slot=scroll-area-scrollbar]:mt-2",
        className,
      )}
      {...props}
    />
  );
}

export function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteGroup>): React.ReactElement {
  return (
    <AutocompleteGroup
      className={className}
      data-slot="command-group"
      {...props}
    />
  );
}

export function CommandGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteGroupLabel>): React.ReactElement {
  return (
    <AutocompleteGroupLabel
      className={className}
      data-slot="command-group-label"
      {...props}
    />
  );
}

export const CommandCollection = AutocompleteCollection;

export function CommandItem({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteItem>): React.ReactElement {
  return (
    <AutocompleteItem
      className={cn("py-1.5", className)}
      data-slot="command-item"
      {...props}
    />
  );
}

export function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteSeparator>): React.ReactElement {
  return (
    <AutocompleteSeparator
      className={cn("my-2", className)}
      data-slot="command-separator"
      {...props}
    />
  );
}

export function CommandShortcut({
  className,
  ...props
}: React.ComponentProps<"kbd">): React.ReactElement {
  return (
    <kbd
      className={cn(
        "ms-auto font-medium font-sans text-muted-foreground/72 text-xs tracking-widest",
        className,
      )}
      data-slot="command-shortcut"
      {...props}
    />
  );
}

export function CommandFooter({
  className,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2 rounded-b-[calc(var(--radius-2xl)-1px)] border-t px-5 py-3 text-muted-foreground text-xs",
        className,
      )}
      data-slot="command-footer"
      {...props}
    />
  );
}

export { CommandDialogPrimitive };

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  CommandDialog as OriginCommandDialog,
  CommandDialogPortal as OriginCommandDialogPortal,
  CommandCreateHandle as OriginCommandCreateHandle,
  CommandDialogTrigger as OriginCommandDialogTrigger,
  CommandDialogBackdrop as OriginCommandDialogBackdrop,
  CommandDialogViewport as OriginCommandDialogViewport,
  CommandDialogPopup as OriginCommandDialogPopup,
  Command as OriginCommand,
  CommandInput as OriginCommandInput,
  CommandList as OriginCommandList,
  CommandEmpty as OriginCommandEmpty,
  CommandPanel as OriginCommandPanel,
  CommandGroup as OriginCommandGroup,
  CommandGroupLabel as OriginCommandGroupLabel,
  CommandCollection as OriginCommandCollection,
  CommandItem as OriginCommandItem,
  CommandSeparator as OriginCommandSeparator,
  CommandShortcut as OriginCommandShortcut,
  CommandFooter as OriginCommandFooter,
};
