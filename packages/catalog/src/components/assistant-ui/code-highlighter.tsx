"use client"

// The code theme (K4, foundry-mwz; roles R9): a small syntax highlighter for assistant-ui's markdown code
// blocks that colours tokens with the bundle's code roles — keyword, string, comment, function, number
// on code-background / code-foreground — so a preset's code theme is what the chat shows. Foundry's own
// (not a registry item): assistant-ui's registry highlighters (react-syntax-highlighter, shiki) bring
// their own palettes, which would put literal colours back in the catalog.
//
// It is a tokenizer, not a parser: comments, strings, numbers, keywords and `name(` calls, which is what
// the preview's snippets need.
import type { ComponentPropsWithoutRef, ReactNode } from "react"
import type { SyntaxHighlighterProps } from "@assistant-ui/react-markdown"
import { cn } from "@foundry/catalog/lib/utils"

const KEYWORDS = new Set([
  "as", "async", "await", "break", "case", "catch", "class", "const", "continue", "default", "do", "else", "export",
  "extends", "false", "finally", "for", "from", "function", "if", "import", "in", "instanceof", "interface", "let", "new",
  "null", "of", "return", "switch", "this", "throw", "true", "try", "type", "typeof", "undefined", "var", "void", "while",
])

const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(\d[\d_]*(?:\.\d+)?)\b|\b([A-Za-z_$][\w$]*)\b(?=\s*\()|\b([A-Za-z_$][\w$]*)\b/g

export type CodeTokenKind = "keyword" | "string" | "comment" | "function" | "number"

const TOKEN_CLASS: Record<CodeTokenKind, string> = {
  keyword: "text-code-keyword",
  string: "text-code-string",
  comment: "text-code-comment",
  function: "text-code-function",
  number: "text-code-number",
}

/** Split source into plain text and role-coloured tokens. */
export function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  let i = 0
  const push = (kind: CodeTokenKind, text: string) => {
    out.push(
      <span key={i++} className={TOKEN_CLASS[kind]} data-token={kind}>
        {text}
      </span>
    )
  }
  for (const m of code.matchAll(TOKEN)) {
    const at = m.index ?? 0
    const [whole, comment, string, number, call, word] = m
    let kind: CodeTokenKind | null = null
    if (comment) kind = "comment"
    else if (string) kind = "string"
    else if (number) kind = "number"
    else if (call) kind = KEYWORDS.has(call) ? "keyword" : "function"
    else if (word && KEYWORDS.has(word)) kind = "keyword"
    if (!kind) continue
    if (at > last) out.push(code.slice(last, at))
    push(kind, whole)
    last = at + whole.length
  }
  if (last < code.length) out.push(code.slice(last))
  return out
}

/** A `pre > code` block in the code roles. */
export function CodeBlock({ code, className, ...props }: ComponentPropsWithoutRef<"pre"> & { code: string }) {
  return (
    <pre className={cn("bg-code-background text-code-foreground font-mono", className)} {...props}>
      <code>{highlight(code)}</code>
    </pre>
  )
}

/** assistant-ui's SyntaxHighlighter slot: the markdown code fence's Pre, with highlighted tokens inside. */
export function makeSyntaxHighlighter(preProps: ComponentPropsWithoutRef<"pre"> = {}) {
  return function FoundrySyntaxHighlighter({ components: { Pre }, code }: SyntaxHighlighterProps) {
    return (
      <Pre {...preProps}>
        <code>{highlight(code.replace(/\n$/, ""))}</code>
      </Pre>
    )
  }
}
