"use client"

// The MCP manager for the sink's MCP config dialog (foundry-d16): assistant-ui's McpManagerResource with connectors that
// never connect on their own (autoConnect off), held in memory (no localStorage), each pointing at a path on the page's
// own origin that answers nothing, so pressing Connect shows the dialog's failure state and no request leaves the
// host. Foundry's own fixture, beside ./static-runtime (pass the result as its `config`). Kept out of static-runtime so
// the MCP client loads only with the specimen that uses it.
import { useMemo } from "react"
import { AuiConfig } from "@assistant-ui/react"
import { McpManagerResource, McpMemoryStorage } from "@assistant-ui/react-mcp"

export function useStaticMcpConfig(connectors: readonly { id: string; name: string }[]) {
  return useMemo(
    () =>
      AuiConfig({
        mcp: McpManagerResource({
          connectors: connectors.map((c) => ({
            ...c,
            url: `${typeof location === "undefined" ? "" : location.origin}/__foundry/no-mcp/${c.id}`,
            auth: { type: "none" as const },
          })),
          storage: McpMemoryStorage(),
          autoConnect: false,
        }),
      }),
    [connectors],
  )
}
