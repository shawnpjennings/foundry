"use client";

// Kibo UI Dialog Stack — installed with shadcn@4.21.0 from @kibo-ui/dialog-stack (MIT). Foundry port (foundry-mnp):
//   - Radix Portal (and the hand-rolled open state) → Base UI Dialog: DialogStack is a Dialog.Root (open /
//     defaultOpen / onOpenChange through the catalog's hooks/use-controllable-state), the trigger is Dialog.Trigger,
//     the overlay a Dialog.Backdrop and the body a Dialog.Popup, each portaled into the CatalogProvider container (the
//     pane's theme scope). So the stack traps focus, closes on Escape and on a press outside it, and opens inside its
//     own pane, themed like it. Without a container (an exported component) it portals to the page as upstream.
//   - Inside a container the backdrop covers only the pane's visible part and the stack centres on it (as K2's
//     dialog: hooks/use-container-frame).
//   - `asChild` (Radix Slot by hand) → Base UI's useRender, which merges the item's props into the child element.
//   - Look: the stock `bg-black/80` backdrop → `foreground` at 10% (the catalog's overlays); each card on Surface Lift
//     (popover fill and text) with the theme's `--shadow-lg`; the trigger and step buttons are the catalog Button
//     (primary, and outline / ghost for Previous and Next) instead of hand-written button classes.
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { useRender } from "@base-ui/react/use-render";
import type {
  ButtonHTMLAttributes,
  Dispatch,
  HTMLAttributes,
  ReactElement,
  SetStateAction,
} from "react";
import {
  Children,
  cloneElement,
  createContext,
  useContext,
  useState,
} from "react";
import { useCatalog } from "@foundry/catalog/components/catalog-provider";
import { Button } from "@foundry/catalog/components/ui/button";
import { useControllableState } from "@foundry/catalog/hooks/use-controllable-state";
import { frameBox, useContainerFrame } from "@foundry/catalog/hooks/use-container-frame";
import { cn } from "@foundry/catalog/lib/utils";

type DialogStackContextType = {
  activeIndex: number;
  setActiveIndex: Dispatch<SetStateAction<number>>;
  totalDialogs: number;
  setTotalDialogs: Dispatch<SetStateAction<number>>;
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  clickable: boolean;
};

const DialogStackContext = createContext<DialogStackContextType>({
  activeIndex: 0,
  setActiveIndex: () => {},
  totalDialogs: 0,
  setTotalDialogs: () => {},
  isOpen: false,
  setIsOpen: () => {},
  clickable: false,
});

type DialogStackChildProps = {
  index?: number;
};

export type DialogStackProps = HTMLAttributes<HTMLDivElement> & {
  open?: boolean;
  clickable?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
};

export const DialogStack = ({
  children,
  className,
  open,
  defaultOpen = false,
  onOpenChange,
  clickable = false,
  ...props
}: DialogStackProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isOpen, setIsOpen] = useControllableState({
    defaultProp: defaultOpen,
    prop: open,
    onChange: onOpenChange,
  });

  return (
    <DialogStackContext.Provider
      value={{
        activeIndex,
        setActiveIndex,
        totalDialogs: 0,
        setTotalDialogs: () => {},
        isOpen,
        setIsOpen,
        clickable,
      }}
    >
      <DialogPrimitive.Root
        onOpenChange={(next) => {
          setIsOpen(next);
          if (!next) setActiveIndex(0);
        }}
        open={isOpen}
      >
        <div className={className} {...props}>
          {children}
        </div>
      </DialogPrimitive.Root>
    </DialogStackContext.Provider>
  );
};

export type DialogStackTriggerProps =
  ButtonHTMLAttributes<HTMLButtonElement> & {
    asChild?: boolean;
  };

export const DialogStackTrigger = ({
  children,
  className,
  asChild,
  ...props
}: DialogStackTriggerProps) => {
  if (asChild && children) {
    return (
      <DialogPrimitive.Trigger
        className={className}
        render={children as ReactElement}
        {...props}
      />
    );
  }

  return (
    <DialogPrimitive.Trigger
      className={className}
      render={<Button />}
      {...props}
    >
      {children}
    </DialogPrimitive.Trigger>
  );
};

export type DialogStackOverlayProps = HTMLAttributes<HTMLDivElement>;

export const DialogStackOverlay = ({
  className,
  style,
  ...props
}: DialogStackOverlayProps) => {
  const { portalContainer } = useCatalog();
  const frame = useContainerFrame();

  return (
    <DialogPrimitive.Portal container={portalContainer ?? undefined}>
      <DialogPrimitive.Backdrop
        className={cn(
          "fixed inset-0 z-50 bg-foreground/10",
          "data-closed:animate-out data-open:animate-in",
          "data-closed:fade-out-0 data-open:fade-in-0",
          className
        )}
        style={{ ...frameBox(frame), ...style }}
        {...props}
      />
    </DialogPrimitive.Portal>
  );
};

export type DialogStackBodyProps = HTMLAttributes<HTMLDivElement> & {
  children:
    | ReactElement<DialogStackChildProps>[]
    | ReactElement<DialogStackChildProps>;
};

export const DialogStackBody = ({
  children,
  className,
  style,
  ...props
}: DialogStackBodyProps) => {
  const context = useContext(DialogStackContext);
  const [totalDialogs, setTotalDialogs] = useState(Children.count(children));
  const { portalContainer } = useCatalog();
  const frame = useContainerFrame();

  if (!context) {
    throw new Error("DialogStackBody must be used within a DialogStack");
  }

  return (
    <DialogStackContext.Provider
      value={{
        ...context,
        totalDialogs,
        setTotalDialogs,
      }}
    >
      <DialogPrimitive.Portal container={portalContainer ?? undefined}>
        <div
          className={cn(
            "pointer-events-none fixed inset-0 z-50 flex items-center justify-center",
            className
          )}
          style={{ ...frameBox(frame), ...style }}
        >
          <DialogPrimitive.Popup
            className="pointer-events-auto relative mx-auto flex w-full max-w-lg flex-col items-center justify-center px-4 outline-none"
            {...props}
          >
            {Children.map(children, (child, index) => {
              const childElement = child as ReactElement<{
                index: number;
                className?: string;
              }>;

              return cloneElement(childElement, {
                ...childElement.props,
                index,
              });
            })}
          </DialogPrimitive.Popup>
        </div>
      </DialogPrimitive.Portal>
    </DialogStackContext.Provider>
  );
};

export type DialogStackContentProps = HTMLAttributes<HTMLDivElement> & {
  index?: number;
  offset?: number;
};

export const DialogStackContent = ({
  children,
  className,
  index = 0,
  offset = 10,
  ...props
}: DialogStackContentProps) => {
  const context = useContext(DialogStackContext);

  if (!context) {
    throw new Error("DialogStackContent must be used within a DialogStack");
  }

  if (!context.isOpen) {
    return null;
  }

  const handleClick = () => {
    if (context.clickable && context.activeIndex > index) {
      context.setActiveIndex(index ?? 0);
    }
  };

  const distanceFromActive = index - context.activeIndex;
  const translateY =
    distanceFromActive < 0
      ? `-${Math.abs(distanceFromActive) * offset}px`
      : `${Math.abs(distanceFromActive) * offset}px`;

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: "This is a clickable dialog"
    // biome-ignore lint/a11y/useKeyWithClickEvents: "This is a clickable dialog"
    <div
      aria-hidden={context.activeIndex !== index || undefined}
      className={cn(
        "h-auto w-full rounded-lg border bg-popover p-6 text-popover-foreground shadow-(--shadow-lg) transition-all duration-300",
        className
      )}
      onClick={handleClick}
      style={{
        top: 0,
        transform: `translateY(${translateY})`,
        width: `calc(100% - ${Math.abs(distanceFromActive) * 10}px)`,
        zIndex: 50 - Math.abs(context.activeIndex - (index ?? 0)),
        position: distanceFromActive ? "absolute" : "relative",
        opacity: distanceFromActive > 0 ? 0 : 1,
        cursor:
          context.clickable && context.activeIndex > index
            ? "pointer"
            : "default",
      }}
      {...props}
    >
      <div
        className={cn(
          "h-full w-full transition-all duration-300",
          context.activeIndex !== index &&
            "pointer-events-none select-none opacity-0"
        )}
        inert={context.activeIndex !== index || undefined}
      >
        {children}
      </div>
    </div>
  );
};

export type DialogStackTitleProps = HTMLAttributes<HTMLHeadingElement>;

export const DialogStackTitle = ({
  children,
  className,
  ...props
}: DialogStackTitleProps) => (
  <h2
    className={cn(
      "font-heading font-semibold text-lg leading-none tracking-tight",
      className
    )}
    {...props}
  >
    {children}
  </h2>
);

export type DialogStackDescriptionProps = HTMLAttributes<HTMLParagraphElement>;

export const DialogStackDescription = ({
  children,
  className,
  ...props
}: DialogStackDescriptionProps) => (
  <p className={cn("text-muted-foreground text-sm", className)} {...props}>
    {children}
  </p>
);

export type DialogStackHeaderProps = HTMLAttributes<HTMLDivElement>;

export const DialogStackHeader = ({
  className,
  ...props
}: DialogStackHeaderProps) => (
  <div
    className={cn(
      "flex flex-col space-y-1.5 text-center sm:text-left",
      className
    )}
    {...props}
  />
);

export type DialogStackFooterProps = HTMLAttributes<HTMLDivElement>;

export const DialogStackFooter = ({
  children,
  className,
  ...props
}: DialogStackFooterProps) => (
  <div
    className={cn("flex items-center justify-end space-x-2 pt-4", className)}
    {...props}
  >
    {children}
  </div>
);

type StepButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  asChild?: boolean;
};

/** A step button: the catalog Button, or (asChild) the caller's element with the step's click merged in. */
function StepButton({
  asChild,
  children,
  className,
  disabled,
  label,
  onStep,
  variant,
  ...props
}: StepButtonProps & {
  label: string;
  onStep: () => void;
  variant: "outline" | "default";
}) {
  const own = asChild && children;
  return useRender({
    render: own ? (children as ReactElement) : <Button variant={variant} />,
    props: {
      className,
      disabled,
      onClick: onStep,
      type: "button",
      ...(own ? {} : { children: children ?? label }),
      ...props,
    },
  });
}

export type DialogStackNextProps = StepButtonProps;

export const DialogStackNext = (props: DialogStackNextProps) => {
  const context = useContext(DialogStackContext);

  if (!context) {
    throw new Error("DialogStackNext must be used within a DialogStack");
  }

  const handleNext = () => {
    if (context.activeIndex < context.totalDialogs - 1) {
      context.setActiveIndex(context.activeIndex + 1);
    }
  };

  return (
    <StepButton
      disabled={context.activeIndex >= context.totalDialogs - 1}
      label="Next"
      onStep={handleNext}
      variant="default"
      {...props}
    />
  );
};

export type DialogStackPreviousProps = StepButtonProps;

export const DialogStackPrevious = (props: DialogStackPreviousProps) => {
  const context = useContext(DialogStackContext);

  if (!context) {
    throw new Error("DialogStackPrevious must be used within a DialogStack");
  }

  const handlePrevious = () => {
    if (context.activeIndex > 0) {
      context.setActiveIndex(context.activeIndex - 1);
    }
  };

  return (
    <StepButton
      disabled={context.activeIndex <= 0}
      label="Previous"
      onStep={handlePrevious}
      variant="outline"
      {...props}
    />
  );
};
