// Shapes and names shared by the registry export (E7, foundry-g3a): shadcn's registry-item.json, as Foundry writes it.
import type { CssObject } from "./css.ts";

export const REGISTRY_DIR = "design/registry/";
export const REGISTRY_ITEM_SCHEMA = "https://ui.shadcn.com/schema/registry-item.json";
export const REGISTRY_SCHEMA = "https://ui.shadcn.com/schema/registry.json";
/** The theme item's name (its file is design/registry/theme.json). */
export const THEME_ITEM = "theme";
/** The proof block's name (design/registry/foundry-proof.json, CONTRACT § E10). */
export const PROOF_ITEM = "foundry-proof";
/** Every item needs Iconify's React component (#5): icons render from the bundle's Iconify prefix. */
export const ICONIFY = "@iconify/react";

export type RegistryFileType = "registry:ui" | "registry:component" | "registry:lib" | "registry:hook" | "registry:file";

export interface RegistryFile {
  path: string;
  type: RegistryFileType;
  target: string;
  content: string;
}

export interface RegistryItem {
  $schema: string;
  name: string;
  type: "registry:ui" | "registry:theme" | "registry:block";
  title: string;
  description: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: RegistryFile[];
  cssVars?: { light?: Record<string, string>; dark?: Record<string, string> };
  css?: CssObject;
  docs?: string;
  meta?: Record<string, unknown>;
}
