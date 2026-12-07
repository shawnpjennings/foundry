// Chrome icons: 24px grid, 2px strokes, square caps and mitred joins to match the 0px-radius chrome.
// Every paint is currentColor, so an icon always takes the colour of the text around it.
import type { ReactNode, SVGProps } from "react";

export type IconName =
  | "color"
  | "type"
  | "shape"
  | "space"
  | "elevation"
  | "behavior"
  | "icons"
  | "sidebar"
  | "header"
  | "custom"
  | "rules"
  | "chevron-down"
  | "reset"
  | "close"
  | "copy"
  | "download"
  | "import"
  | "save"
  | "code"
  | "contrast"
  | "warning"
  | "pencil"
  | "trash"
  | "search";

const PATHS: Record<IconName, ReactNode> = {
  color: <path d="M12 3 C12 3 5.5 10.5 5.5 14.5 A6.5 6.5 0 0 0 18.5 14.5 C18.5 10.5 12 3 12 3 Z" />,
  type: <path d="M5 6 V4 H19 V6 M12 4 V20 M9 20 H15" />,
  shape: (
    <>
      <path d="M4 20 V10 A6 6 0 0 1 10 4 H20" />
      <path d="M14 20 H20 V14" />
    </>
  ),
  space: <path d="M3 12 H21 M7 8 L3 12 L7 16 M17 8 L21 12 L17 16" />,
  elevation: <path d="M12 3 L21 8 L12 13 L3 8 Z M3 12.5 L12 17.5 L21 12.5 M3 17 L12 22 L21 17" />,
  behavior: <path d="M5 3 L19 11.5 L12.5 13 L9.5 20 Z" />,
  icons: <path d="M4 4 H10 V10 H4 Z M14 4 H20 V10 H14 Z M4 14 H10 V20 H4 Z M14 14 H20 V20 H14 Z" />,
  sidebar: <path d="M3 4 H21 V20 H3 Z M9 4 V20" />,
  header: <path d="M3 4 H21 V20 H3 Z M3 9 H21" />,
  custom: <path d="M12 5 V19 M5 12 H19" />,
  rules: <path d="M9 6 H21 M9 12 H21 M9 18 H21 M3 6 H5 M3 12 H5 M3 18 H5" />,
  "chevron-down": <path d="M6 9 L12 15 L18 9" />,
  reset: <path d="M4 12 A8 8 0 1 0 6.3 6.3 M4 3 V8 H9" />,
  close: <path d="M6 6 L18 18 M18 6 L6 18" />,
  copy: <path d="M9 9 H20 V20 H9 Z M5 15 H4 V4 H15 V5" />,
  download: <path d="M12 3 V15 M7 10 L12 15 L17 10 M4 20 H20" />,
  import: <path d="M12 15 V3 M7 8 L12 3 L17 8 M4 14 V20 H20 V14" />,
  save: <path d="M4 4 H17 L20 7 V20 H4 Z M8 4 V9 H15 V4 M8 20 V14 H16 V20" />,
  code: <path d="M8 7 L3 12 L8 17 M16 7 L21 12 L16 17 M14 4 L10 20" />,
  contrast: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5 A8.5 8.5 0 0 1 12 20.5 Z" fill="currentColor" stroke="none" />
    </>
  ),
  warning: <path d="M12 3 L22 20 H2 Z M12 9 V14 M12 16.5 V18" />,
  pencil: <path d="M4 20 V16 L16 4 L20 8 L8 20 Z M13 7 L17 11" />,
  trash: <path d="M4 7 H20 M9 7 V4 H15 V7 M6 7 L7 20 H17 L18 7 M10 11 V16 M14 11 V16" />,
  search: <path d="M4 4 H15 V15 H4 Z M15 15 L20 20" />,
};

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 20, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {PATHS[name]}
    </svg>
  );
}
