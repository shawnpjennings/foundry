"use client";

import { useMemo, type FC } from "react";
import { useShikiHighlighter, type ShikiHighlighterProps } from "react-shiki";
import { createCssVariablesTheme } from "shiki";
import { cn } from "@foundry/catalog/lib/utils";

/**
 * Foundry (foundry-d16): the theme's code roles as Shiki's CSS-variables theme (as Kibo UI's code block): each token
 * colour is a `--shiki-*` variable, set on the container to the code roles (PRD R9), so a highlighted block follows the
 * theme being edited and carries no literal colour. Stock used github-light/dark-default (inline literal colours).
 */
const codeTheme = createCssVariablesTheme({ name: "foundry-code", variablePrefix: "--shiki-", fontStyle: true });
const codeThemeClassName =
  "[--shiki-foreground:var(--code-foreground)] [--shiki-background:transparent] [--shiki-token-constant:var(--code-number)] [--shiki-token-string:var(--code-string)] [--shiki-token-string-expression:var(--code-string)] [--shiki-token-comment:var(--code-comment)] [--shiki-token-keyword:var(--code-keyword)] [--shiki-token-function:var(--code-function)] [--shiki-token-link:var(--code-function)] [--shiki-token-parameter:var(--code-foreground)] [--shiki-token-punctuation:var(--code-foreground)] [&_pre]:bg-code-background! [&_pre]:text-code-foreground";

/**
 * Props for the SyntaxHighlighter component
 */
export type SyntaxHighlighterProps = Omit<
  ShikiHighlighterProps,
  "children" | "theme"
> & {
  theme?: ShikiHighlighterProps["theme"];
  code: string;
  highlightLines?: readonly number[] | undefined;
  /** Skips tokenization and renders the plain code while `true`. */
  streaming?: boolean;
};

const containerClassName =
  "aui-shiki-base [&_pre]:border-border/50 [&_.line]:px-0! [&_pre]:overflow-x-auto [&_pre]:rounded-t-none [&_pre]:rounded-b-xl [&_pre]:border [&_pre]:border-t-0 [&_pre]:p-3.5 [&_pre]:text-[13px] [&_pre]:leading-relaxed";

const PlainCode: FC<{ code: string }> = ({ code }) => (
  <pre>
    <code>{code}</code>
  </pre>
);

const createHighlightedLinesTransformer = (
  highlightLines: readonly number[],
): NonNullable<ShikiHighlighterProps["transformers"]>[number] => {
  const highlightedLines = new Set(highlightLines);

  return {
    name: "assistant-ui:highlight-lines",
    line(node, line) {
      if (highlightedLines.has(line)) {
        this.addClassToHast(node, "highlighted");
      }
      return node;
    },
  };
};

const HighlightedCode: FC<{
  code: string;
  language: SyntaxHighlighterProps["language"];
  theme: NonNullable<SyntaxHighlighterProps["theme"]>;
  options: Omit<ShikiHighlighterProps, "children" | "language" | "theme">;
}> = ({ code, language, theme, options }) => {
  const highlighted = useShikiHighlighter(code, language, theme, options);
  return <>{highlighted ?? <PlainCode code={code} />}</>;
};

/**
 * SyntaxHighlighter component, using react-shiki
 *
 * Skips tokenization while `streaming` and renders the plain code in the
 * same container, so streaming costs no Shiki work and settling is a color
 * change rather than a layout shift.
 */
export const SyntaxHighlighter: FC<SyntaxHighlighterProps> = ({
  code,
  language,
  theme = codeTheme,
  className,
  style,
  // Inert: useShikiHighlighter output has no default styles or language label.
  addDefaultStyles: _addDefaultStyles,
  showLanguage: _showLanguage,
  delay = 150, // the part settles before smooth streaming finishes draining, so code keeps changing for a few frames
  streaming = false,
  highlightLines,
  ...options
}) => {
  const trimmed = code.trim();
  const highlightKey = highlightLines?.join(",") ?? "";
  const callerTransformers = options.transformers;
  const transformers = useMemo(
    () =>
      highlightKey
        ? [
            ...(callerTransformers ?? []),
            createHighlightedLinesTransformer(
              highlightKey.split(",").map(Number),
            ),
          ]
        : callerTransformers,
    [highlightKey, callerTransformers],
  );

  return (
    <div
      className={cn(
        containerClassName,
        codeThemeClassName,
        streaming && "aui-shiki-streaming",
        className,
      )}
      style={style}
    >
      {streaming ? (
        <PlainCode code={trimmed} />
      ) : (
        <HighlightedCode
          code={trimmed}
          language={language}
          theme={theme}
          options={
            transformers
              ? { ...options, delay, transformers }
              : { ...options, delay }
          }
        />
      )}
    </div>
  );
};

SyntaxHighlighter.displayName = "SyntaxHighlighter";

// Foundry (foundry-d16): also exported under a prefixed name, so a page that holds the AUI connected item of the same
// name (the export's proof page) can hold this one too (as Origin's and Kibo's prefixed names, foundry-77j).
export { SyntaxHighlighter as ShikiSyntaxHighlighter };
