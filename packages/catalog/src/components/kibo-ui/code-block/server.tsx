// Kibo UI Code Block, server variant — installed with shadcn@4.21.0 from @kibo-ui/code-block (MIT). Foundry patch
// (foundry-mnp): highlighted with the bundle's code theme (the code roles as Shiki's CSS variables, read by
// ./index's CodeBlockItem) instead of vitesse-light / vitesse-dark. A React Server Component; the export ships ./index.
import {
  transformerNotationDiff,
  transformerNotationErrorLevel,
  transformerNotationFocus,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from "@shikijs/transformers";
import type { HTMLAttributes } from "react";
import {
  type BundledLanguage,
  type CodeOptionsMultipleThemes,
  codeToHtml,
  createCssVariablesTheme,
} from "shiki";

/** The bundle's code theme (as ./index's codeTheme; a server module cannot import from the client one). */
const codeTheme = createCssVariablesTheme({
  name: "foundry-code",
  variablePrefix: "--shiki-",
  fontStyle: true,
});

export type CodeBlockContentProps = HTMLAttributes<HTMLDivElement> & {
  themes?: CodeOptionsMultipleThemes["themes"];
  language?: BundledLanguage;
  children: string;
  syntaxHighlighting?: boolean;
};

export const CodeBlockContent = async ({
  children,
  themes,
  language,
  syntaxHighlighting = true,
  ...props
}: CodeBlockContentProps) => {
  const html = syntaxHighlighting
    ? await codeToHtml(children as string, {
        lang: language ?? "typescript",
        ...(themes ? { themes } : { theme: codeTheme }),
        transformers: [
          transformerNotationDiff({
            matchAlgorithm: "v3",
          }),
          transformerNotationHighlight({
            matchAlgorithm: "v3",
          }),
          transformerNotationWordHighlight({
            matchAlgorithm: "v3",
          }),
          transformerNotationFocus({
            matchAlgorithm: "v3",
          }),
          transformerNotationErrorLevel({
            matchAlgorithm: "v3",
          }),
        ],
      })
    : children;

  return (
    <div
      // biome-ignore lint/security/noDangerouslySetInnerHtml: "Kinda how Shiki works"
      dangerouslySetInnerHTML={{ __html: html }}
      {...props}
    />
  );
};
