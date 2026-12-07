"use client";

// assistant-ui GenerativeUI — installed with shadcn@4.21.0 from https://r.assistant-ui.com/styles/base-vega/generative-ui.json
// (MIT; Base UI flavor). Foundry patch (foundry-d16): the item's registry style (`generative-ui-style`: the vocabulary's
// CSS) is carried beside it as ./generative-ui.css, adapted to the theme, and imported here, so the item brings its own
// look; `GenerativeUI` renders a spec with the styled library, as the element pages do
// (`renderGenerativeUI(spec, library, { status: "done" })` inside `data-aui-theme="elements"`).
import "./generative-ui.css";

import type { ComponentProps } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { GenerativeUILibrary } from "@assistant-ui/react-generative-ui";
import { defaultGenerativeUILibrary, renderGenerativeUI } from "@assistant-ui/react-generative-ui";

const markdownBase = defaultGenerativeUILibrary.Markdown!;

/** `MarkdownTextPrimitive` cannot be reused here: it reads from message-part context, not a prop string. */
export const styledGenerativeUILibrary: GenerativeUILibrary = {
  ...defaultGenerativeUILibrary,
  Markdown: {
    properties: markdownBase.properties,
    streamProperties: markdownBase.streamProperties,
    description: "A markdown string, rendered with GitHub-flavored markdown.",
    render: ({ value, children }) => (
      <div data-aui="markdown">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{value ?? ""}</ReactMarkdown>
        {children}
      </div>
    ),
  },
};

/** A generative-ui spec (the model's `{ $type, … }` tree), rendered with the styled library. */
export function GenerativeUI({ spec, ...props }: { spec: unknown } & Omit<ComponentProps<"div">, "children">) {
  return (
    <div data-aui-theme="elements" {...props}>
      {renderGenerativeUI(spec, styledGenerativeUILibrary, { status: "done" })}
    </div>
  );
}
