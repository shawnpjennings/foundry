"use client";

// Kibo UI Color Picker — installed with shadcn@4.21.0 from @kibo-ui/color-picker (MIT). Foundry port (foundry-mnp):
//   - Radix Slider → Base UI Slider (Root / Control / Track / Indicator / Thumb) for the hue and alpha sliders; the
//     thumbs take the radio family's focus cells (`radio@focus`), as the catalog's core slider does.
//   - A picker's colours are its content, not the theme's: the saturation field, the hue rainbow, the alpha ramp and
//     the picked colour are computed at run time with the `color` package and handed to the page as custom properties
//     (`--kibo-picker-*` on the element's style), which the classes read through var(). No colour is written in this
//     source, and no stylesheet rule holds a literal one (stock: rgba() / hsl() / #FF0000… strings and
//     `border-white`, `to-black/50`, `dark:to-white/50`). The field's thumb rings on `background` and `foreground`;
//     the alpha ramp runs from transparent to the picked colour (stock: to black, or white in dark mode).
//   - Corners: `rounded-full` on the tracks and thumbs → `rounded-4xl` (the ladder's top step), the field's `rounded`
//     → `rounded-md`; stock `shadow` / `shadow-sm` → the theme's `--shadow-sm`.
//   - Button, Input and Select re-pointed at the catalog's core files (J12; Base UI's Select hands onValueChange the
//     value and its event details; the format list opens below its trigger, as Kibo's Radix select did); the eyedropper
//     glyph → the catalog Icon.
//   - The format row's outputs never clip (foundry-i4u): the Hex box keeps room for #RRGGBB in every preset's input
//     font (`min-w-24`), and the alpha box is wide enough that a wide font's "100" stays clear of its % (`w-16`, stock
//     3.25rem).
//   - A controlled `value` now sets hue, saturation and lightness from the colour's HSL (upstream assigned its RGB
//     channels to them).
import { Slider } from "@base-ui/react/slider";
import Color from "color";
import {
  type ComponentProps,
  type CSSProperties,
  createContext,
  type HTMLAttributes,
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Icon } from "@foundry/catalog/components/icon";
import { Button } from "@foundry/catalog/components/ui/button";
import { Input } from "@foundry/catalog/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@foundry/catalog/components/ui/select";
import { cn } from "@foundry/catalog/lib/utils";

type ColorPickerContextValue = {
  hue: number;
  saturation: number;
  lightness: number;
  alpha: number;
  mode: string;
  setHue: (hue: number) => void;
  setSaturation: (saturation: number) => void;
  setLightness: (lightness: number) => void;
  setAlpha: (alpha: number) => void;
  setMode: (mode: string) => void;
};

const ColorPickerContext = createContext<ColorPickerContextValue | undefined>(
  undefined
);

export const useColorPicker = () => {
  const context = useContext(ColorPickerContext);

  if (!context) {
    throw new Error("useColorPicker must be used within a ColorPickerProvider");
  }

  return context;
};

/** Opaque black and white, built from channels (the field's two ramps). */
const BLACK = Color.rgb(0, 0, 0);
const WHITE = Color.rgb(255, 255, 255);

/** The hue rainbow, every 60°, as one gradient (computed once). */
const HUE_RAMP = `linear-gradient(90deg, ${[0, 60, 120, 180, 240, 300, 360]
  .map((h) => Color.hsl(h, 100, 50).hex())
  .join(", ")})`;

/** A colour value for the picker's custom properties. */
type PickerStyle = CSSProperties & Record<`--kibo-picker-${string}`, string>;

export type ColorPickerProps = HTMLAttributes<HTMLDivElement> & {
  value?: Parameters<typeof Color>[0];
  defaultValue?: Parameters<typeof Color>[0];
  onChange?: (value: Parameters<typeof Color.rgb>[0]) => void;
};

export const ColorPicker = ({
  value,
  defaultValue = Color.rgb(0, 0, 0).hex(),
  onChange,
  className,
  ...props
}: ColorPickerProps) => {
  const selectedColor = Color(value);
  const defaultColor = Color(defaultValue);

  const [hue, setHue] = useState(
    selectedColor.hue() || defaultColor.hue() || 0
  );
  const [saturation, setSaturation] = useState(
    selectedColor.saturationl() || defaultColor.saturationl() || 100
  );
  const [lightness, setLightness] = useState(
    selectedColor.lightness() || defaultColor.lightness() || 50
  );
  const [alpha, setAlpha] = useState(
    selectedColor.alpha() * 100 || defaultColor.alpha() * 100
  );
  const [mode, setMode] = useState("hex");

  // Update color when controlled value changes
  useEffect(() => {
    if (value) {
      const color = Color(value).hsl().object();

      setHue(color.h);
      setSaturation(color.s);
      setLightness(color.l);
      setAlpha((color.alpha ?? 1) * 100);
    }
  }, [value]);

  // Notify parent of changes
  useEffect(() => {
    if (onChange) {
      const color = Color.hsl(hue, saturation, lightness).alpha(alpha / 100);
      const rgba = color.rgb().array();

      onChange([rgba[0], rgba[1], rgba[2], alpha / 100]);
    }
  }, [hue, saturation, lightness, alpha, onChange]);

  return (
    <ColorPickerContext.Provider
      value={{
        hue,
        saturation,
        lightness,
        alpha,
        mode,
        setHue,
        setSaturation,
        setLightness,
        setAlpha,
        setMode,
      }}
    >
      <div
        className={cn("flex size-full flex-col gap-4", className)}
        {...props}
      />
    </ColorPickerContext.Provider>
  );
};

export type ColorPickerSelectionProps = HTMLAttributes<HTMLDivElement>;

export const ColorPickerSelection = memo(
  ({ className, style, ...props }: ColorPickerSelectionProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [positionX, setPositionX] = useState(0);
    const [positionY, setPositionY] = useState(0);
    const { hue, setSaturation, setLightness } = useColorPicker();

    const field = useMemo(() => {
      const pure = Color.hsl(hue, 100, 50).hex();
      return `linear-gradient(0deg, ${BLACK.string()}, ${BLACK.alpha(0).string()}), linear-gradient(90deg, ${WHITE.string()}, ${WHITE.alpha(0).string()}), linear-gradient(${pure}, ${pure})`;
    }, [hue]);

    const handlePointerMove = useCallback(
      (event: PointerEvent) => {
        if (!(isDragging && containerRef.current)) {
          return;
        }
        const rect = containerRef.current.getBoundingClientRect();
        const x = Math.max(
          0,
          Math.min(1, (event.clientX - rect.left) / rect.width)
        );
        const y = Math.max(
          0,
          Math.min(1, (event.clientY - rect.top) / rect.height)
        );
        setPositionX(x);
        setPositionY(y);
        setSaturation(x * 100);
        const topLightness = x < 0.01 ? 100 : 50 + 50 * (1 - x);
        const lightness = topLightness * (1 - y);

        setLightness(lightness);
      },
      [isDragging, setSaturation, setLightness]
    );

    useEffect(() => {
      const handlePointerUp = () => setIsDragging(false);

      if (isDragging) {
        window.addEventListener("pointermove", handlePointerMove);
        window.addEventListener("pointerup", handlePointerUp);
      }

      return () => {
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerup", handlePointerUp);
      };
    }, [isDragging, handlePointerMove]);

    return (
      <div
        className={cn(
          "relative size-full cursor-crosshair rounded-md bg-(image:--kibo-picker-field)",
          className
        )}
        onPointerDown={(e) => {
          e.preventDefault();
          setIsDragging(true);
          handlePointerMove(e.nativeEvent);
        }}
        ref={containerRef}
        style={{ ...style, "--kibo-picker-field": field } as PickerStyle}
        {...props}
      >
        <div
          className="-translate-x-1/2 -translate-y-1/2 pointer-events-none absolute h-4 w-4 rounded-4xl border-2 border-background ring-1 ring-foreground/50"
          style={{
            left: `${positionX * 100}%`,
            top: `${positionY * 100}%`,
          }}
        />
      </div>
    );
  }
);

ColorPickerSelection.displayName = "ColorPickerSelection";

const thumbClassName =
  "block h-4 w-4 rounded-4xl border border-primary/50 bg-background shadow-(--shadow-sm) transition-colors focus-visible:outline-none data-disabled:pointer-events-none data-disabled:opacity-50";

export type ColorPickerHueProps = Omit<
  ComponentProps<typeof Slider.Root>,
  "value" | "onValueChange"
>;

export const ColorPickerHue = ({
  className,
  ...props
}: ColorPickerHueProps) => {
  const { hue, setHue } = useColorPicker();

  return (
    <Slider.Root
      aria-label="Hue"
      className={cn("relative flex h-4 w-full touch-none", className)}
      max={360}
      onValueChange={(next) => setHue(Array.isArray(next) ? next[0]! : next)}
      step={1}
      thumbAlignment="edge"
      value={hue}
      {...props}
    >
      <Slider.Control className="relative flex h-4 w-full items-center">
        <Slider.Track
          className="relative my-0.5 h-3 w-full grow rounded-4xl bg-(image:--kibo-picker-hues)"
          style={{ "--kibo-picker-hues": HUE_RAMP } as PickerStyle}
        >
          <Slider.Indicator className="absolute h-full" />
        </Slider.Track>
        <Slider.Thumb className={thumbClassName} data-family="radio@focus" />
      </Slider.Control>
    </Slider.Root>
  );
};

export type ColorPickerAlphaProps = Omit<
  ComponentProps<typeof Slider.Root>,
  "value" | "onValueChange"
>;

export const ColorPickerAlpha = ({
  className,
  ...props
}: ColorPickerAlphaProps) => {
  const { alpha, setAlpha, hue, saturation, lightness } = useColorPicker();
  const opaque = Color.hsl(hue, saturation, lightness).hex();

  return (
    <Slider.Root
      aria-label="Alpha"
      className={cn("relative flex h-4 w-full touch-none", className)}
      max={100}
      onValueChange={(next) =>
        setAlpha(Array.isArray(next) ? next[0]! : next)
      }
      step={1}
      thumbAlignment="edge"
      value={alpha}
      {...props}
    >
      <Slider.Control className="relative flex h-4 w-full items-center">
        <Slider.Track className="relative my-0.5 h-3 w-full grow rounded-4xl bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAMUlEQVQ4T2NkYGAQYcAP3uCTZhw1gGGYhAGBZIA/nYDCgBDAm9BGDWAAJyRCgLaBCAAgXwixzAS0pgAAAABJRU5ErkJggg==')] bg-center bg-repeat-x dark:bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAALklEQVR4nGP8+vWrCAMewM3N/QafPBM+SWLAqAGDwQBGQgoIpZOB98KoAVQwAADxzQcSVIRCfQAAAABJRU5ErkJggg==')]">
          <div
            className="absolute inset-0 rounded-4xl bg-linear-to-r from-transparent to-(--kibo-picker-color)"
            style={{ "--kibo-picker-color": opaque } as PickerStyle}
          />
          <Slider.Indicator className="absolute h-full rounded-4xl bg-transparent" />
        </Slider.Track>
        <Slider.Thumb className={thumbClassName} data-family="radio@focus" />
      </Slider.Control>
    </Slider.Root>
  );
};

export type ColorPickerEyeDropperProps = ComponentProps<typeof Button>;

export const ColorPickerEyeDropper = ({
  className,
  ...props
}: ColorPickerEyeDropperProps) => {
  const { setHue, setSaturation, setLightness, setAlpha } = useColorPicker();

  const handleEyeDropper = async () => {
    try {
      // @ts-expect-error - EyeDropper API is experimental
      const eyeDropper = new EyeDropper();
      const result = await eyeDropper.open();
      const color = Color(result.sRGBHex);
      const [h, s, l] = color.hsl().array();

      setHue(h);
      setSaturation(s);
      setLightness(l);
      setAlpha(100);
    } catch (error) {
      console.error("EyeDropper failed:", error);
    }
  };

  return (
    <Button
      aria-label="Pick a colour from the screen"
      className={cn("shrink-0 text-muted-foreground", className)}
      onClick={handleEyeDropper}
      size="icon"
      type="button"
      variant="outline"
      {...props}
    >
      <Icon name="pipette" size={16} data-foundry-icon="functional" />
    </Button>
  );
};

export type ColorPickerOutputProps = ComponentProps<typeof SelectTrigger>;

const formats = ["hex", "rgb", "css", "hsl"];

export const ColorPickerOutput = ({
  className,
  ...props
}: ColorPickerOutputProps) => {
  const { mode, setMode } = useColorPicker();

  return (
    <Select onValueChange={(next) => setMode(String(next))} value={mode}>
      <SelectTrigger
        aria-label="Colour format"
        className={cn("h-8 w-20 shrink-0 text-xs", className)}
        {...props}
      >
        <SelectValue placeholder="Mode" />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {formats.map((format) => (
          <SelectItem className="text-xs" key={format} value={format}>
            {format.toUpperCase()}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

type PercentageInputProps = ComponentProps<typeof Input>;

const PercentageInput = ({ className, ...props }: PercentageInputProps) => {
  return (
    <div className="relative">
      <Input
        readOnly
        type="text"
        {...props}
        className={cn(
          "h-8 w-16 rounded-l-none bg-secondary px-2 text-xs shadow-none",
          className
        )}
      />
      <span className="-translate-y-1/2 absolute top-1/2 right-2 text-muted-foreground text-xs">
        %
      </span>
    </div>
  );
};

export type ColorPickerFormatProps = HTMLAttributes<HTMLDivElement>;

export const ColorPickerFormat = ({
  className,
  ...props
}: ColorPickerFormatProps) => {
  const { hue, saturation, lightness, alpha, mode } = useColorPicker();
  const color = Color.hsl(hue, saturation, lightness, alpha / 100);

  if (mode === "hex") {
    const hex = color.hex();

    return (
      <div
        className={cn(
          "-space-x-px relative flex w-full items-center rounded-md shadow-(--shadow-sm)",
          className
        )}
        {...props}
      >
        <Input
          aria-label="Hex"
          className="h-8 min-w-24 rounded-r-none bg-secondary px-2 text-xs shadow-none"
          readOnly
          type="text"
          value={hex}
        />
        <PercentageInput aria-label="Alpha" value={alpha} />
      </div>
    );
  }

  if (mode === "rgb") {
    const rgb = color
      .rgb()
      .array()
      .map((value) => Math.round(value));

    return (
      <div
        className={cn(
          "-space-x-px flex items-center rounded-md shadow-(--shadow-sm)",
          className
        )}
        {...props}
      >
        {rgb.map((value, index) => (
          <Input
            aria-label={["Red", "Green", "Blue"][index]}
            className={cn(
              "h-8 rounded-r-none bg-secondary px-2 text-xs shadow-none",
              index && "rounded-l-none",
              className
            )}
            key={index}
            readOnly
            type="text"
            value={value}
          />
        ))}
        <PercentageInput aria-label="Alpha" value={alpha} />
      </div>
    );
  }

  if (mode === "css") {
    return (
      <div
        className={cn("w-full rounded-md shadow-(--shadow-sm)", className)}
        {...props}
      >
        <Input
          aria-label="CSS"
          className="h-8 w-full bg-secondary px-2 text-xs shadow-none"
          readOnly
          type="text"
          value={color.rgb().string(0)}
        />
      </div>
    );
  }

  if (mode === "hsl") {
    const hsl = color
      .hsl()
      .array()
      .map((value) => Math.round(value));

    return (
      <div
        className={cn(
          "-space-x-px flex items-center rounded-md shadow-(--shadow-sm)",
          className
        )}
        {...props}
      >
        {hsl.map((value, index) => (
          <Input
            aria-label={["Hue", "Saturation", "Lightness"][index]}
            className={cn(
              "h-8 rounded-r-none bg-secondary px-2 text-xs shadow-none",
              index && "rounded-l-none",
              className
            )}
            key={index}
            readOnly
            type="text"
            value={value}
          />
        ))}
        <PercentageInput aria-label="Alpha" value={alpha} />
      </div>
    );
  }

  return null;
};
