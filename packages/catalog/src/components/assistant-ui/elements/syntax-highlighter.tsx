// assistant-ui SyntaxHighlighter — installed with shadcn@4.21.0 from https://r.assistant-ui.com/styles/base-vega/syntax-highlighter.json
// (MIT; Base UI flavor). Foundry patch (foundry-d16): the code roles instead of the coldark palettes (below); Prism's
// light build with the languages registered up front (PrismLight) instead of its async build, whose loader never
// highlighted in the studio's pre-bundled dev server (blocks stayed plain).
import { PrismLight } from "react-syntax-highlighter";
import { makePrismLightSyntaxHighlighter } from "@assistant-ui/react-syntax-highlighter";
import type { SyntaxHighlighterProps } from "@assistant-ui/react-markdown";

import tsx from "react-syntax-highlighter/dist/esm/languages/prism/tsx";
import python from "react-syntax-highlighter/dist/esm/languages/prism/python";


PrismLight.registerLanguage("js", tsx);
PrismLight.registerLanguage("jsx", tsx);
PrismLight.registerLanguage("ts", tsx);
PrismLight.registerLanguage("tsx", tsx);
PrismLight.registerLanguage("python", python);

const syntaxHighlighterCustomStyle = {
  margin: 0,
  width: "100%",
  padding: "1.5rem 1rem",
};

/**
 * Foundry (foundry-d16): one Prism style read from the theme's code roles (PRD R9) instead of coldark's light and dark
 * palettes (literal colours, swapped with `dark:`): the roles carry each mode's value, so one highlighter serves both.
 */
const role = (name: string) => ({ color: `var(--code-${name})` });
const codeRolesStyle: Record<string, React.CSSProperties> = {
  'code[class*="language-"]': { color: "var(--code-foreground)", background: "none", fontFamily: "var(--font-mono)", textAlign: "left", whiteSpace: "pre", wordSpacing: "normal", wordBreak: "normal", lineHeight: 1.5, tabSize: 2, hyphens: "none" },
  'pre[class*="language-"]': { color: "var(--code-foreground)", background: "var(--code-background)", fontFamily: "var(--font-mono)", overflow: "auto", borderRadius: "var(--radius)" },
  comment: role("comment"),
  prolog: role("comment"),
  doctype: role("comment"),
  cdata: role("comment"),
  punctuation: role("foreground"),
  keyword: role("keyword"),
  operator: role("keyword"),
  "class-name": role("function"),
  function: role("function"),
  "function-variable": role("function"),
  string: role("string"),
  char: role("string"),
  "attr-value": role("string"),
  "template-string": role("string"),
  regex: role("string"),
  number: role("number"),
  boolean: role("number"),
  constant: role("number"),
  property: role("function"),
  "attr-name": role("function"),
  tag: role("keyword"),
  builtin: role("function"),
  variable: role("foreground"),
};

export const SyntaxHighlighter = makePrismLightSyntaxHighlighter({
  style: codeRolesStyle,
  customStyle: syntaxHighlighterCustomStyle,
});
