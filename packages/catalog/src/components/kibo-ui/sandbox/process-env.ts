// Kibo UI Sandbox (foundry-mnp): Sandpack's ESM build reads `process.env.SANDPACK_CLIENT_VERSION` when it is imported,
// which a bundler that defines no `process` for the browser (Vite) turns into "process is not defined" before any
// component renders. This module, imported by ./index ahead of Sandpack, gives the page an empty `process.env` only
// when there is no `process` at all, so that read is undefined (Sandpack's own fallback) instead of a crash.
const scope = globalThis as { process?: { env?: Record<string, string | undefined> } }
if (typeof scope.process === "undefined") scope.process = { env: {} }
else scope.process.env ??= {}

export {}
