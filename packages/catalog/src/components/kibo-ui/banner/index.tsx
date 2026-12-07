"use client";

// Kibo UI Banner — installed with shadcn@4.21.0 from @kibo-ui/banner (MIT). Foundry port (foundry-mnp):
//   - Radix's useControllableState → the catalog's hooks/use-controllable-state (no Radix in the catalog).
//   - Button re-pointed at the catalog's core button; its look is the button family's, so the stock
//     `bg-transparent hover:bg-background/10` overrides are dropped (the tables set the fills). The bar is an on-primary
//     scope (inside it `background` is `primary` and `foreground` is `primary-foreground`): families that paint with
//     those roles (RawBlock's outline and ghost, VoiceBox's outline and ghost) would otherwise draw the action and the
//     close in the bar's own colour. The icon tile's tint reads `primary-foreground` (stock: `background`).
//   - Icons: lucide → the catalog Icon (`icon` names a glyph; the close glyph is functional). The icon tile's
//     `rounded-full` takes the ladder's top step (`rounded-4xl`) and its stock shadow the theme's `--shadow-sm`.
//   - Inset corner `rounded-lg` reads the radius token (unchanged).
import {
  type ComponentProps,
  createContext,
  type HTMLAttributes,
  useContext,
} from "react";
import { Icon, type IconGlyph } from "@foundry/catalog/components/icon";
import { Button } from "@foundry/catalog/components/ui/button";
import { useControllableState } from "@foundry/catalog/hooks/use-controllable-state";
import { cn } from "@foundry/catalog/lib/utils";

type BannerContextProps = {
  show: boolean;
  setShow: (show: boolean) => void;
};

export const BannerContext = createContext<BannerContextProps>({
  show: true,
  setShow: () => {},
});

export type BannerProps = HTMLAttributes<HTMLDivElement> & {
  visible?: boolean;
  defaultVisible?: boolean;
  onClose?: () => void;
  inset?: boolean;
};

export const Banner = ({
  children,
  visible,
  defaultVisible = true,
  onClose,
  className,
  inset = false,
  ...props
}: BannerProps) => {
  const [show, setShow] = useControllableState({
    defaultProp: defaultVisible,
    prop: visible,
    onChange: (next) => {
      if (!next) onClose?.();
    },
  });

  if (!show) {
    return null;
  }

  return (
    <BannerContext.Provider value={{ show, setShow }}>
      <div
        className={cn(
          "flex w-full items-center justify-between gap-2 bg-primary px-4 py-2 text-primary-foreground [--background:var(--primary)] [--foreground:var(--primary-foreground)]",
          inset && "rounded-lg",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </BannerContext.Provider>
  );
};

export type BannerIconProps = HTMLAttributes<HTMLDivElement> & {
  icon: IconGlyph;
};

export const BannerIcon = ({
  icon,
  className,
  ...props
}: BannerIconProps) => (
  <div
    className={cn(
      "rounded-4xl border border-primary-foreground/20 bg-primary-foreground/10 p-1 shadow-(--shadow-sm)",
      className
    )}
    {...props}
  >
    <Icon name={icon} size={16} data-foundry-icon="decorative" />
  </div>
);

export type BannerTitleProps = HTMLAttributes<HTMLParagraphElement>;

export const BannerTitle = ({ className, ...props }: BannerTitleProps) => (
  <p className={cn("flex-1 text-sm", className)} {...props} />
);

export type BannerActionProps = ComponentProps<typeof Button>;

export const BannerAction = ({
  variant = "outline",
  size = "sm",
  className,
  ...props
}: BannerActionProps) => (
  <Button
    className={cn("shrink-0", className)}
    size={size}
    variant={variant}
    {...props}
  />
);

export type BannerCloseProps = ComponentProps<typeof Button>;

export const BannerClose = ({
  variant = "ghost",
  size = "icon",
  onClick,
  className,
  ...props
}: BannerCloseProps) => {
  const { setShow } = useContext(BannerContext);

  const handleClick: BannerCloseProps["onClick"] = (e) => {
    setShow(false);
    onClick?.(e);
  };

  return (
    <Button
      aria-label="Close"
      className={cn("shrink-0", className)}
      onClick={handleClick}
      size={size}
      variant={variant}
      {...props}
    >
      <Icon name="x" size={18} data-foundry-icon="functional" />
    </Button>
  );
};
