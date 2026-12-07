// The component catalog as data, for the exporters: HANDOFF.md and LICENSES.md list every entry (E4), the
// registry export writes one item per entry (E7). Read straight from @foundry/catalog's data module
// (packages/catalog/src/catalog.ts), which imports nothing: the engine stays free of React, and there is no
// module cycle (the catalog's index imports the engine, never the other way round). The package does not
// export that file by name, hence the relative path; this is the only module that reaches into the catalog.
// Also from there: componentVars (lib/settings.ts, whose only import is a type), the `--cmp-*` custom
// properties the registry items carry for the bundle's component settings (E7).
export { catalog as CATALOG } from "../../catalog/src/catalog.ts";
export type { CatalogEntry, CatalogSource } from "../../catalog/src/catalog.ts";
export { componentVars } from "../../catalog/src/lib/settings.ts";
