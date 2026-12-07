// Kibo UI QR Code, server variant — installed with shadcn@4.21.0 from @kibo-ui/qr-code (MIT). Foundry patch
// (foundry-mnp): painted like ./index (the SVG's background path and module strokes from `--kibo-qr-light` /
// `--kibo-qr-dark`, the background and foreground roles unless the props name colours), so the server-rendered code
// follows the theme too. A React Server Component; the export ships ./index.
import QR from "qrcode";
import type { CSSProperties, HTMLAttributes } from "react";
import { cn } from "@foundry/catalog/lib/utils";

export type QRCodeProps = HTMLAttributes<HTMLDivElement> & {
  data: string;
  foreground?: string;
  background?: string;
  robustness?: "L" | "M" | "Q" | "H";
};

export const QRCode = async ({
  data,
  foreground,
  background,
  robustness = "M",
  className,
  style,
  ...props
}: QRCodeProps) => {
  const svg = await QR.toString(data, {
    type: "svg",
    width: 200,
    errorCorrectionLevel: robustness,
  });

  if (!svg) {
    throw new Error("Failed to generate QR code");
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
