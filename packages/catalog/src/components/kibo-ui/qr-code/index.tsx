"use client";

// Kibo UI QR Code — installed with shadcn@4.21.0 from @kibo-ui/qr-code (MIT). Foundry patch (foundry-mnp): the code
// is drawn with the theme's roles, live. Upstream read `--foreground` / `--background` from the document root once,
// parsed them as oklch() (falling back to fixed oklch numbers) and baked two hex colours into the SVG, so a theme scope
// below the root (a preview pane) was ignored and a token edit never reached the code. Here qrcode draws the modules
// once per value, and the SVG's background path and module strokes are painted by CSS from `--kibo-qr-light` /
// `--kibo-qr-dark`: the `background` and `foreground` roles by default, or the `background` / `foreground` props
// when given. culori is no longer needed.
import QR from "qrcode";
import {
  type CSSProperties,
  type HTMLAttributes,
  useEffect,
  useState,
} from "react";
import { cn } from "@foundry/catalog/lib/utils";

export type QRCodeProps = HTMLAttributes<HTMLDivElement> & {
  data: string;
  foreground?: string;
  background?: string;
  robustness?: "L" | "M" | "Q" | "H";
};

export const QRCode = ({
  data,
  foreground,
  background,
  robustness = "M",
  className,
  style,
  ...props
}: QRCodeProps) => {
  const [svg, setSVG] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    QR.toString(data, {
      type: "svg",
      width: 200,
      errorCorrectionLevel: robustness,
      margin: 0,
    })
      .then((next) => {
        if (live) setSVG(next);
      })
      .catch((err: unknown) => console.error(err));
    return () => {
      live = false;
    };
  }, [data, robustness]);

  if (!svg) {
    return null;
  }

  const colors = {
    "--kibo-qr-dark": foreground ?? "var(--foreground)",
    "--kibo-qr-light": background ?? "var(--background)",
  } as CSSProperties;

  return (
    <div
      className={cn(
        "size-full",
        "[&_svg]:size-full [&_path[fill]]:fill-(--kibo-qr-light) [&_path[stroke]]:stroke-(--kibo-qr-dark)",
        className
      )}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: "Required for SVG"
      dangerouslySetInnerHTML={{ __html: svg }}
      role="img"
      style={{ ...colors, ...style }}
      {...props}
    />
  );
};
