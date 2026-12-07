"use client";

// Origin UI (coss ui) Toast — installed with shadcn@4.21.0 from @coss/toast (MIT, Base UI) into components/origin
// (foundry-qwt). Catalog name `origin-toast` (shadcn core has `toast`). Foundry patch: the stack portals into the
// CatalogProvider container (the pane) and sits in the corner of the pane's visible part (its viewport placed on
// hooks/use-container-frame's frame), the anchored toasts fixed with the pane as collision boundary, each in the pane
// its anchor is in; the stack's darkening (a mix of `popover` and palette black) → `popover`; lucide status glyphs →
// the catalog's Icon, memoised (Base UI re-measures a toast on every DOM change in it, as the core toast found); the
// action is a primary button (family `button-primary`); the item's replay keyframes (`animate-toast-*`, its own CSS)
// are not used. Its managers are module-wide: with the studio's two panes each pane's provider shows every toast, each
// inside its own pane.
import { Toast } from "@base-ui/react/toast";
import * as React from "react";
import { useCatalog } from "@foundry/catalog/components/catalog-provider";
import { Icon, type IconGlyph } from "@foundry/catalog/components/icon";
import { useContainerFrame, type Frame } from "@foundry/catalog/hooks/use-container-frame";
import { cn } from "@foundry/catalog/lib/utils";
import { buttonVariants } from "@foundry/catalog/components/origin/button";

const TOAST_ICON_CLASS =
  "in-data-[type=loading]:animate-spin in-data-[type=error]:text-destructive in-data-[type=info]:text-info in-data-[type=success]:text-success in-data-[type=warning]:text-warning in-data-[type=loading]:opacity-80";

const TOAST_ICONS: Record<string, IconGlyph> = {
  error: "circle-alert",
  info: "info",
  loading: "spinner",
  success: "circle-check",
  warning: "triangle-alert",
};

/**
 * A toast's status glyph, memoised: Base UI measures a toast again on every DOM change inside it, and an Iconify icon
 * that re-renders makes one (an unmemoised glyph hung the page, as the core toast found).
 */
const ToastGlyph = React.memo(function ToastGlyph({ type }: { type: string }) {
  const glyph = TOAST_ICONS[type];
  if (!glyph) return null;
  return (
    <div
      className="[&>svg]:h-lh [&>svg]:w-4 [&_svg]:pointer-events-none [&_svg]:shrink-0"
      data-slot="toast-icon"
    >
      {type === "loading" ? (
        <Icon name={glyph} data-foundry-icon="functional" className={TOAST_ICON_CLASS} />
      ) : (
        <Icon name={glyph} data-foundry-icon="decorative" className={TOAST_ICON_CLASS} />
      )}
    </div>
  );
});

const TOAST_INSET = 16;

/** Inside a container (the studio's pane) the stack sits in the corner of the pane's visible part, not the viewport's. */
function viewportBox(frame: Frame | undefined, position: ToastPosition): React.CSSProperties | undefined {
  if (!frame) return undefined;
  const W = document.documentElement.clientWidth;
  const Hh = document.documentElement.clientHeight;
  return {
    width: Math.max(frame.width - TOAST_INSET * 2, 0),
    ...(position.startsWith("top") ? { top: frame.top + TOAST_INSET, bottom: "auto" } : { bottom: Hh - (frame.top + frame.height) + TOAST_INSET, top: "auto" }),
    ...(position.includes("left") && { left: frame.left + TOAST_INSET, right: "auto" }),
    ...(position.includes("right") && { right: W - (frame.left + frame.width) + TOAST_INSET, left: "auto" }),
    ...(position.includes("center") && { left: frame.left + frame.width / 2, right: "auto" }),
  };
}

type SwipeDirection = "up" | "down" | "left" | "right";

type ToastData = {
  rootProps?: Omit<
    React.ComponentProps<typeof Toast.Root>,
    "children" | "className" | "swipeDirection" | "toast"
  >;
  tooltipStyle?: boolean;
};

function getSwipeDirection(position: ToastPosition): SwipeDirection[] {
  const verticalDirection: SwipeDirection = position.startsWith("top")
    ? "up"
    : "down";

  if (position.includes("center")) {
    return [verticalDirection];
  }

  if (position.includes("left")) {
    return ["left", verticalDirection];
  }

  return ["right", verticalDirection];
}

function Toasts({
  position,
  portalProps,
}: {
  position: ToastPosition;
  portalProps?: React.ComponentProps<typeof Toast.Portal>;
}): React.ReactElement {
  const { toasts } = Toast.useToastManager();
  const swipeDirection = getSwipeDirection(position);
  const { portalContainer } = useCatalog();
  const frame = useContainerFrame();

  return (
    <Toast.Portal container={portalContainer ?? undefined} data-slot="toast-portal" {...portalProps}>
      <Toast.Viewport
        style={viewportBox(frame, position)}
        className={cn(
          "fixed z-60 mx-auto flex w-[calc(100%-var(--toast-inset)*2)] max-w-90 [--toast-inset:--spacing(4)] sm:[--toast-inset:--spacing(8)]",
          // Vertical positioning
          "data-[position*=top]:top-(--toast-inset)",
          "data-[position*=bottom]:bottom-(--toast-inset)",
          // Horizontal positioning
          "data-[position*=left]:left-(--toast-inset)",
          "data-[position*=right]:right-(--toast-inset)",
          "data-[position*=center]:left-1/2 data-[position*=center]:-translate-x-1/2",
        )}
        data-position={position}
        data-slot="toast-viewport"
      >
        {toasts.map((toast) => {
          const toastData = toast.data as ToastData | undefined;

          return (
            <Toast.Root
              key={toast.id}
              className={cn(
                "absolute z-[calc(9999-var(--toast-index))] h-(--toast-calc-height) w-full select-none rounded-lg border bg-popover not-dark:bg-clip-padding text-popover-foreground shadow-(--shadow-lg) [transition:transform_.5s_cubic-bezier(.22,1,.36,1),opacity_.5s,height_.15s,background-color_.5s] before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)]",
                // Base positioning using data-position
                "data-[position*=right]:right-0 data-[position*=right]:left-auto",
                "data-[position*=left]:right-auto data-[position*=left]:left-0",
                "data-[position*=center]:right-0 data-[position*=center]:left-0",
                "data-[position*=top]:top-0 data-[position*=top]:bottom-auto data-[position*=top]:origin-[50%_calc(50%-50%*min(var(--toast-index,0),1))]",
                "data-[position*=bottom]:top-auto data-[position*=bottom]:bottom-0 data-[position*=bottom]:origin-[50%_calc(50%+50%*min(var(--toast-index,0),1))]",
                // Gap fill for hover
                "after:absolute after:left-0 after:h-[calc(var(--toast-gap)+1px)] after:w-full",
                "data-[position*=top]:after:top-full",
                "data-[position*=bottom]:after:bottom-full",
                // Define some variables
                "[--toast-calc-height:var(--toast-frontmost-height,var(--toast-height))] [--toast-gap:--spacing(3)] [--toast-peek:--spacing(3)] [--toast-scale:calc(max(0,1-(var(--toast-index)*.1)))] [--toast-shrink:calc(1-var(--toast-scale))]",
                // Define offset-y variable
                "data-[position*=top]:[--toast-calc-offset-y:calc(var(--toast-offset-y)+var(--toast-index)*var(--toast-gap)+var(--toast-swipe-movement-y))]",
                "data-[position*=bottom]:[--toast-calc-offset-y:calc(var(--toast-offset-y)*-1+var(--toast-index)*var(--toast-gap)*-1+var(--toast-swipe-movement-y))]",
                // Default state transform
                "data-[position*=top]:transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)+(var(--toast-index)*var(--toast-peek))+(var(--toast-shrink)*var(--toast-calc-height))))_scale(var(--toast-scale))]",
                "data-[position*=bottom]:transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--toast-peek))-(var(--toast-shrink)*var(--toast-calc-height))))_scale(var(--toast-scale))]",
                // Limited state
                "data-[limited]:opacity-0",
                // Expanded state
                "data-[expanded]:h-(--toast-height)",
                "data-[position]:data-[expanded]:transform-[translateX(var(--toast-swipe-movement-x))_translateY(var(--toast-calc-offset-y))]",
                // Starting and ending animations
                "data-[position*=top]:data-[starting-style]:transform-[translateY(calc(-100%-var(--toast-inset)))]",
                "data-[position*=bottom]:data-[starting-style]:transform-[translateY(calc(100%+var(--toast-inset)))]",
                "data-[ending-style]:opacity-0",
                // Ending animations (direction-aware)
                "data-[position*=top]:data-[ending-style]:not-data-[limited]:not-data-[swipe-direction]:transform-[translateY(calc(-100%-var(--toast-inset)))]",
                "data-[position*=bottom]:data-[ending-style]:not-data-[limited]:not-data-[swipe-direction]:transform-[translateY(calc(100%+var(--toast-inset)))]",
                "data-[ending-style]:data-[swipe-direction=left]:transform-[translateX(calc(var(--toast-swipe-movement-x)-100%-var(--toast-inset)))_translateY(var(--toast-calc-offset-y))]",
                "data-[ending-style]:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-swipe-movement-x)+100%+var(--toast-inset)))_translateY(var(--toast-calc-offset-y))]",
                "data-[ending-style]:data-[swipe-direction=up]:transform-[translateY(calc(var(--toast-swipe-movement-y)-100%-var(--toast-inset)))]",
                "data-[ending-style]:data-[swipe-direction=down]:transform-[translateY(calc(var(--toast-swipe-movement-y)+100%+var(--toast-inset)))]",
                // Ending animations (expanded)
                "data-[expanded]:data-[ending-style]:data-[swipe-direction=left]:transform-[translateX(calc(var(--toast-swipe-movement-x)-100%-var(--toast-inset)))_translateY(var(--toast-calc-offset-y))]",
                "data-[expanded]:data-[ending-style]:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-swipe-movement-x)+100%+var(--toast-inset)))_translateY(var(--toast-calc-offset-y))]",
                "data-[expanded]:data-[ending-style]:data-[swipe-direction=up]:transform-[translateY(calc(var(--toast-swipe-movement-y)-100%-var(--toast-inset)))]",
                "data-[expanded]:data-[ending-style]:data-[swipe-direction=down]:transform-[translateY(calc(var(--toast-swipe-movement-y)+100%+var(--toast-inset)))]",
              )}
              {...toastData?.rootProps}
              data-position={position}
              swipeDirection={swipeDirection}
              toast={toast}
            >
              <Toast.Content className="pointer-events-auto flex items-center justify-between gap-1.5 overflow-hidden px-3.5 py-3 text-sm transition-opacity duration-250 data-[behind]:not-data-[expanded]:pointer-events-none data-[behind]:opacity-0 data-[expanded]:opacity-100">
                <div className="flex gap-2">
                  {toast.type && <ToastGlyph type={toast.type} />}

                  <div className="flex flex-col gap-0.5">
                    <Toast.Title
                      className="font-medium"
                      data-slot="toast-title"
                    />
                    <Toast.Description
                      className="text-muted-foreground"
                      data-slot="toast-description"
                    />
                  </div>
                </div>
                {toast.actionProps && (
                  <Toast.Action
                    className={buttonVariants({ size: "xs" })}
                    data-family="button-primary"
                    data-slot="toast-action"
                  >
                    {toast.actionProps.children}
                  </Toast.Action>
                )}
              </Toast.Content>
            </Toast.Root>
          );
        })}
      </Toast.Viewport>
    </Toast.Portal>
  );
}

function AnchoredToasts({
  portalProps,
}: {
  portalProps?: React.ComponentProps<typeof Toast.Portal>;
}): React.ReactElement {
  const { toasts } = Toast.useToastManager();
  const { portalContainer } = useCatalog();

  return (
    <Toast.Portal container={portalContainer ?? undefined} data-slot="toast-portal-anchored" {...portalProps}>
      <Toast.Viewport
        className="outline-none"
        data-slot="toast-viewport-anchored"
      >
        {toasts.map((toast) => {
          const toastData = toast.data as ToastData | undefined;
          const tooltipStyle = toastData?.tooltipStyle ?? false;
          const positionerProps = toast.positionerProps;

          if (!positionerProps?.anchor) {
            return null;
          }
          // Inside a container (the studio's pane), an anchored toast shows in the pane its anchor is in: the
          // managers are module-wide, so every pane's provider sees it.
          if (
            portalContainer &&
            positionerProps.anchor instanceof Element &&
            !portalContainer.contains(positionerProps.anchor)
          ) {
            return null;
          }

          return (
            <Toast.Positioner
              collisionBoundary={portalContainer ?? undefined}
              positionMethod={portalContainer ? "fixed" : undefined}
              key={toast.id}
              className="z-60 max-w-[min(--spacing(64),var(--available-width))]"
              data-slot="toast-positioner"
              sideOffset={positionerProps.sideOffset ?? 4}
              toast={toast}
            >
              <Toast.Root
                className={cn(
                  "relative text-balance border bg-popover not-dark:bg-clip-padding text-popover-foreground text-xs transition-[scale,opacity] before:pointer-events-none before:absolute before:inset-0 data-[ending-style]:scale-98 data-[starting-style]:scale-98 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0",
                  tooltipStyle
                    ? "rounded-md shadow-(--shadow-md) before:rounded-[calc(var(--radius-md)-1px)]"
                    : "rounded-lg shadow-(--shadow-lg) before:rounded-[calc(var(--radius-lg)-1px)]",
                )}
                {...toastData?.rootProps}
                data-slot="toast-popup"
                toast={toast}
              >
                {tooltipStyle ? (
                  <Toast.Content className="pointer-events-auto px-2 py-1">
                    <Toast.Title data-slot="toast-title" />
                  </Toast.Content>
                ) : (
                  <Toast.Content className="pointer-events-auto flex items-center justify-between gap-1.5 overflow-hidden px-3.5 py-3 text-sm">
                    <div className="flex gap-2">
                      {toast.type && <ToastGlyph type={toast.type} />}

                      <div className="flex flex-col gap-0.5">
                        <Toast.Title
                          className="font-medium"
                          data-slot="toast-title"
                        />
                        <Toast.Description
                          className="text-muted-foreground"
                          data-slot="toast-description"
                        />
                      </div>
                    </div>
                    {toast.actionProps && (
                      <Toast.Action
                        className={buttonVariants({ size: "xs" })}
                        data-family="button-primary"
                        data-slot="toast-action"
                      >
                        {toast.actionProps.children}
                      </Toast.Action>
                    )}
                  </Toast.Content>
                )}
              </Toast.Root>
            </Toast.Positioner>
          );
        })}
      </Toast.Viewport>
    </Toast.Portal>
  );
}

export const toastManager: ReturnType<typeof Toast.createToastManager> =
  Toast.createToastManager();

export const anchoredToastManager: ReturnType<typeof Toast.createToastManager> =
  Toast.createToastManager();

export type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export interface ToastProviderProps extends Toast.Provider.Props {
  position?: ToastPosition;
  portalProps?: React.ComponentProps<typeof Toast.Portal>;
}

export function ToastProvider({
  children,
  position = "bottom-right",
  portalProps,
  ...props
}: ToastProviderProps): React.ReactElement {
  return (
    <Toast.Provider toastManager={toastManager} {...props}>
      {children}
      <Toasts portalProps={portalProps} position={position} />
    </Toast.Provider>
  );
}

export interface AnchoredToastProviderProps extends Toast.Provider.Props {
  portalProps?: React.ComponentProps<typeof Toast.Portal>;
}

export function AnchoredToastProvider({
  children,
  portalProps,
  ...props
}: AnchoredToastProviderProps): React.ReactElement {
  return (
    <Toast.Provider toastManager={anchoredToastManager} {...props}>
      {children}
      <AnchoredToasts portalProps={portalProps} />
    </Toast.Provider>
  );
}

export { Toast as ToastPrimitive };

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  ToastProvider as OriginToastProvider,
  AnchoredToastProvider as OriginAnchoredToastProvider,
};
