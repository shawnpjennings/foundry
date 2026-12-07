import { readdirSync, readFileSync, statSync } from "node:fs";
import { isAbsolute, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Connect, type DevEnvironment, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const root = fileURLToPath(new URL("./", import.meta.url));
const repo = join(root, "../../");

// The catalog imports itself by package name (`@foundry/catalog/components/ui/…`, the shadcn CLI's
// alias from packages/catalog/components.json). Bun and TypeScript resolve that self-reference through
// the package's exports; Vite does not, so point it at the source.
const catalogSrc = join(repo, "packages/catalog/src/");

// ---------- Routes: one page per route ----------
// `/chrome-render` (G1) is its own page so the preview's stylesheet never reaches it, and `/` (every
// other path, SPA fallback) imports the preview statically: no lazy import, so a cold start loads one
// module graph instead of two in a row (foundry-5mz).
const PAGES = { "/chrome-render": "/chrome-render.html" } as const;
const ENTRY = "/src/main.tsx";
const WARM_TIMEOUT_MS = 15_000;

const pathOf = (url: string) => url.split("?")[0].replace(/\/+$/, "") || "/";
/** A request the server answers with a page (index.html, chrome-render.html or the SPA fallback). */
const isPage = (method: string | undefined, path: string) =>
  (method === "GET" || method === "HEAD") && !path.startsWith("/@") && !path.startsWith("/__") && (path.endsWith(".html") || !/\.[\w]+$/.test(path));

/** The URLs a transformed module imports with `import("…")` (Vite has rewritten them to the module's own URL). */
const DYNAMIC_URL = /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g;
/** The URLs it imports statically (`import … from "…"`, `import "…"`, `export … from "…"`). */
const STATIC_URL = /(?:^|[;\n}])\s*(?:import|export)\s*(?:[\w*{}\s,$]*?\s*from\s*)?["']([^"']+)["']/g;
const bare = (url: string) => url.replace(/[?&](t|v|import)=[^&]*/g, "").replace(/\?$/, "");

/**
 * Transform the whole static module graph of "/" (the warmup's files and everything they import) and
 * resolve when it is done. Deduplicated with the warmup and the browser's own requests (same URLs).
 * CSS dependencies (the files a stylesheet @imports) are not followed: they compile inside their parent.
 * Dynamic imports are not followed either (foundry-p8c): the kitchen sink's specimen modules (and the
 * libraries they bring) load after the first paint, so the server answers its first page without
 * transforming them; it does that when the page asks for them.
 */
async function warmGraph(env: DevEnvironment, entry: string): Promise<number> {
  const seen = new Set<string>();
  const visit = async (url: string, followImports: boolean): Promise<void> => {
    if (seen.has(url)) return;
    seen.add(url);
    let code = "";
    try {
      code = (await env.transformRequest(url))?.code ?? "";
    } catch {
      return; // the page shows the error overlay when it asks for this module; never block on it
    }
    const mod = await env.moduleGraph.getModuleByUrl(url);
    if (!followImports || !mod) return;
    const lazy = new Set([...code.matchAll(DYNAMIC_URL)].map((m) => bare(m[1]!)));
    const eager = new Set([...code.matchAll(STATIC_URL)].map((m) => bare(m[1]!)));
    const next = [...mod.importedModules].filter((m) => !lazy.has(bare(m.url)) || eager.has(bare(m.url)));
    await Promise.all(next.map((m) => visit(m.url, !/\.css($|\?)/.test(m.url))));
  };
  await visit(entry, true);
  return seen.size;
}

// ---------- `?bundle=/abs/path/x.foundry.json` (U1 AC 9) ----------
// The browser cannot read the disk, so the studio asks this server: GET /__foundry/bundle?path=<abs>
// answers `{ bundle }` with the file's JSON, or `{ error }` with a sentence the studio shows as its
// notice (always 200, so a missing file is a notice, not a console error). Only absolute paths to
// `*.foundry.json` regular files under 5 MB are read. The studio validates the bundle itself.
const BUNDLE_ENDPOINT = "/__foundry/bundle";
const MAX_BUNDLE_BYTES = 5 * 1024 * 1024;

const bundleFiles: Connect.NextHandleFunction = (req, res, next) => {
  const url = new URL(req.url ?? "/", "http://studio.local");
  if (url.pathname !== BUNDLE_ENDPOINT) return next();
  const reply = (body: object) => {
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(body));
  };
  const raw = url.searchParams.get("path") ?? "";
  if (!raw || !isAbsolute(raw) || !raw.endsWith(".foundry.json")) return reply({ error: `"${raw}" is not an absolute path to a *.foundry.json file. Showing Neutral.` });
  const path = normalize(raw);
  try {
    const st = statSync(path);
    if (!st.isFile()) return reply({ error: `${path} is not a file. Showing Neutral.` });
    if (st.size > MAX_BUNDLE_BYTES) return reply({ error: `${path} is larger than 5 MB. Showing Neutral.` });
    const text = readFileSync(path, "utf8");
    try {
      return reply({ bundle: JSON.parse(text) });
    } catch {
      return reply({ error: `${path} is not JSON. Showing Neutral.` });
    }
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code;
    return reply({ error: code === "ENOENT" ? `No file at ${path}. Showing Neutral.` : `Could not read ${path} (${code ?? "error"}). Showing Neutral.` });
  }
};

// ---------- `/r/<bundle>/<item>.json`: the registry, served (E7 AC 3, #15) ----------
// The same items `foundry export` writes to design/registry/, answered live so a project can run
// `npx shadcn add http://localhost:5190/r/rawblock/button.json` while the studio runs (HANDOFF.md § 3).
// <bundle> is a preset key (neutral, rawblock, voicebox) or the bundle's slug (bundleSlug(name), what
// HANDOFF.md prints); <item> is any file exportRegistry writes: a catalog component, `theme`,
// `foundry-proof` or `registry`. The engine is loaded on the first request through Vite's SSR loader (it is
// TypeScript source), never at startup, so the studio's cold start does not pay for it; its output is kept
// per engine module instance, so an edit to the engine is served on the next request. Bundles saved in the
// browser's library (U5) live client-side and are not served here.
const REGISTRY_ROUTE = /^\/r\/([^/]+)\/([^/]+)\.json$/;
type EngineModule = Record<string, any>;

function registryRoute(load: () => Promise<EngineModule>): Connect.NextHandleFunction {
  const cache = new WeakMap<EngineModule, Map<string, Record<string, string>>>();
  return (req, res, next) => {
    const url = new URL(req.url ?? "/", "http://studio.local");
    const m = REGISTRY_ROUTE.exec(url.pathname);
    if (!m || (req.method !== "GET" && req.method !== "HEAD")) return next();
    const reply = (status: number, body: string) => {
      res.statusCode = status;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.end(req.method === "HEAD" ? undefined : body);
    };
    const [, rawBundle, rawItem] = m as unknown as [string, string, string];
    let key: string, item: string;
    try {
      key = decodeURIComponent(rawBundle).toLowerCase();
      item = decodeURIComponent(rawItem);
    } catch {
      return reply(400, `${JSON.stringify({ error: `Malformed registry path ${url.pathname}.` })}\n`);
    }
    void load().then(
      (engine) => {
        const names: string[] = engine.PRESET_NAMES;
        const preset = names.find((p) => p === key || engine.bundleSlug(engine.presets[p].name) === key);
        if (!preset) return reply(404, `${JSON.stringify({ error: `No bundle "${key}". The studio serves the presets: ${names.join(", ")}.` })}\n`);
        let byPreset = cache.get(engine);
        if (!byPreset) cache.set(engine, (byPreset = new Map()));
        let files = byPreset.get(preset);
        if (!files) byPreset.set(preset, (files = engine.exportRegistry(engine.presets[preset]) as Record<string, string>));
        const body = files[`${engine.REGISTRY_DIR}${item}.json`];
        if (body === undefined) return reply(404, `${JSON.stringify({ error: `No registry item "${item}" in ${preset}. See /r/${key}/registry.json.` })}\n`);
        return reply(200, body);
      },
      (e: unknown) => reply(500, `${JSON.stringify({ error: `The engine failed to load: ${(e as Error)?.message ?? String(e)}` })}\n`),
    );
  };
}

// ---------- Catalog and generated data: no inline source map (decision 21, foundry-p8c) ----------
// The dev server inlines a source map into every module it serves, built again for each request. Two kinds of module do
// without one here; the editor's own code (packages/editor, apps/studio) keeps its maps:
//   - packages/engine/src/registry/sources.gen.ts, the catalog's sources as strings (about 2 MB, for the registry
//     export), on "/"'s module graph through @foundry/engine: with its map inlined it went out as 4.7 MB and every
//     other module of a cold page waited behind it (≈ 0.5 s). A table of strings has nothing to step through.
//   - packages/catalog/src: the catalog and every registry's components (shadcn core, Origin UI, Kibo UI, Tremor,
//     assistant-ui; coss ui's 564 next), hundreds of modules a page of the sink and the Registries gallery loads.
const NO_INLINE_MAP = /\/packages\/(engine\/src\/registry\/sources\.gen\.ts|catalog\/src\/.*\.(tsx?|jsx?))$/;

function noInlineSourcemap(): Plugin {
  return {
    name: "foundry-no-inline-sourcemap",
    apply: "serve",
    enforce: "post",
    transform(code, id) {
      if (NO_INLINE_MAP.test(id.split("?")[0]!)) return { code, map: { mappings: "" } };
    },
  };
}

// ---------- Registry pictures from the studio's own files (foundry-qff) ----------
// coss ui's particles show coss's demo portraits from images.unsplash.com (twenty particles, eight photos; their source
// keeps the addresses: a registry item ships code, not pictures, and the export's items are coss's as installed). The
// preview is offline (K4 AC 3: no request leaves for a host other than the studio, Google Fonts and Iconify), so in the
// studio each of those addresses is one of the preview's own pictures (packages/editor/src/preview/assets/kibo, as
// assistant-ui's generative pictures): the same photo always the same file, the eight spread over the six. The rewrite
// is the catalog's source as the studio serves it, nothing on disk (docs/registries.md § Origin UI).
const PICTURES = ["portrait-1.jpg", "portrait-2.jpg", "portrait-3.jpg", "landscape-1.jpg", "landscape-2.jpg", "landscape-3.jpg"].map((f) =>
  join(repo, "packages/editor/src/preview/assets/kibo", f),
);
const REMOTE_PICTURE = /(=\s*)?(["'`])https:\/\/images\.unsplash\.com\/photo-([0-9a-f]+-[0-9a-f]+)(?:\?[^"'`\s]*)?\2/g;
const CATALOG_SOURCE = /\/packages\/catalog\/src\/.*\.(tsx?|jsx?)$/;

/** The same photo, the same picture, on every run (a hash of the photo's id). */
const pick = (photo: string) => PICTURES[[...photo].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % PICTURES.length]!;

function localPictures(): Plugin {
  return {
    name: "foundry-local-pictures",
    enforce: "pre",
    transform(code, id) {
      const path = id.split("?")[0]!;
      if (!CATALOG_SOURCE.test(path) || !code.includes("images.unsplash.com")) return;
      const imports = new Map<string, string>();
      const out = code.replace(REMOTE_PICTURE, (_m, attr: string | undefined, _q: string, photo: string) => {
        const file = pick(photo);
        if (!imports.has(file)) imports.set(file, `__fdyPicture${imports.size}`);
        const name = imports.get(file)!;
        return attr ? `${attr}{${name}}` : name;
      });
      const head = [...imports].map(([file, name]) => `import ${name} from ${JSON.stringify(file)};`).join("\n");
      // after a leading "use client" directive, if any
      const directive = /^\s*(["'])use client\1;?\s*\n/.exec(out);
      return { code: directive ? `${directive[0]}${head}\n${out.slice(directive[0].length)}` : `${head}\n${out}`, map: null };
    },
  };
}

function studioRoutes(): Plugin {
  const rewrite: Connect.NextHandleFunction = (req, _res, next) => {
    const url = req.url ?? "/";
    const q = url.indexOf("?");
    const page = PAGES[pathOf(url) as keyof typeof PAGES];
    if (page) req.url = page + (q < 0 ? "" : url.slice(q));
    next();
  };
  return {
    name: "foundry-studio-routes",
    configureServer(server) {
      // Cold start: the server listens before it has transformed anything, and a page requested right
      // away (the e2e webServer's first test) raced the warmup for the CPU: every module waited behind
      // Babel and the Tailwind build. Pages are answered once "/"'s module graph is transformed, so the
      // first page load is served from the transform cache (foundry-5mz). Never longer than 15s.
      let warm: Promise<unknown> = Promise.resolve();
      server.httpServer?.once("listening", () => {
        const t0 = performance.now();
        warm = Promise.race([
          warmGraph(server.environments.client, ENTRY).then(
            (n) => server.config.logger.info(`studio: "/" warm, ${n} modules in ${Math.round(performance.now() - t0)}ms`, { timestamp: true }),
            () => undefined, // a failed warm never holds a page
          ),
          new Promise((r) => setTimeout(r, WARM_TIMEOUT_MS).unref()),
        ]);
      });
      server.middlewares.use(bundleFiles);
      server.middlewares.use(registryRoute(() => server.ssrLoadModule("@foundry/engine")));
      server.middlewares.use((req, res, next) => {
        if (!isPage(req.method, pathOf(req.url ?? "/"))) return next();
        void warm.then(() => rewrite(req, res, next));
      });
    },
    configurePreviewServer: (server) => {
      server.middlewares.use(bundleFiles);
      server.middlewares.use(rewrite);
    },
  };
}

// ---------- Dependencies: pre-bundled up front, never discovered mid-page ----------
// With discovery on, a cold start (no node_modules/.vite) first scans every source file, then bundles,
// and any dependency the scan missed re-optimizes and full-reloads the page mid-load. Discovery is off
// (noDiscovery), so the include list must name every dependency the studio's pages import: it is read
// from the sources below at config time (bare JS imports; CSS, type-only and workspace imports skipped),
// so a component added later with a new dependency is covered without editing this file. Each package's
// imports are nested under it (`@foundry/catalog > cn`), resolved from that package.
const SOURCES: [dir: string, owner: string | null][] = [
  ["apps/studio/src", null],
  ["packages/editor/src", "@foundry/editor"],
  ["packages/catalog/src", "@foundry/catalog"],
  ["packages/engine/src", "@foundry/engine"],
];
const REACT = ["react", "react-dom", "react-dom/client", "react/jsx-runtime", "react/jsx-dev-runtime"];
const STATIC_IMPORT = /(?:^|[\s;])(?:import|export)\s+(type\s+)?(?:[^;"'()]*?\s+from\s*)?["']([^"'\s]+)["']/gm;
const DYNAMIC_IMPORT = /\bimport\s*\(\s*["']([^"'\s]+)["']\s*\)/g;
const ASSET = /\.(css|svg|png|jpe?g|gif|webp|avif|woff2?|ttf|otf)$/;
/**
 * Served as their own ES modules, not pre-bundled (foundry-p8c): Shiki's entry reaches every grammar and theme it
 * ships through a dynamic import, so pre-bundling it wrote ~23 MB of chunks (about 1,300 files) of which the sink loads
 * three grammars (tsx, typescript, css). Unbundled, the page fetches the grammars it highlights and nothing else. Shiki
 * and its packages are plain ES modules; react-shiki (which has CommonJS dependencies) stays pre-bundled, with Shiki
 * left external.
 */
const UNBUNDLED = ["shiki", "@shikijs/transformers"];

/**
 * The studio's lowlight carries only the grammar the sink shows (foundry-p8c, decision 27: "load" means downloaded).
 * lowlight 3 exposes one entry, and it re-exports `all` (every highlight.js grammar), so its pre-bundle was 1.37 MB
 * whatever the catalog imports. Kibo's editor (the one lowlight user) shows one TypeScript block, so the studio's
 * pre-bundle builds lowlight from `createLowlight` with `common` = TypeScript alone. Studio only: the catalog's editor
 * keeps lowlight's real `common` in an exported project, whose own build drops what it does not use. No `all` here,
 * so anything in the studio that asks for it fails loudly. lowlight 1.x (react-syntax-highlighter's) is left alone.
 */
const lowlightTypeScriptOnly = {
  name: "lowlight-typescript-only",
  setup(build: { onLoad: (o: { filter: RegExp }, cb: (a: { path: string }) => { contents: string; loader: "js"; resolveDir: string } | undefined) => void }) {
    build.onLoad({ filter: /[\\/]lowlight[\\/]index\.js$/ }, ({ path }) => {
      const dir = path.replace(/[\\/]index\.js$/, "");
      const { version } = JSON.parse(readFileSync(join(dir, "package.json"), "utf8")) as { version: string };
      if (!version.startsWith("3.")) return undefined;
      return {
        contents: `export {createLowlight} from './lib/index.js'\nimport typescript from 'highlight.js/lib/languages/typescript'\nexport const common = {typescript}\n`,
        loader: "js",
        resolveDir: dir,
      };
    });
  },
};

/**
 * The same rule for react-syntax-highlighter (foundry-p8c, decision 32: every highlighter, not only lowlight 3).
 * Its one entry re-exports every build: Light and the default (lowlight 1 with all of highlight.js, ~190 grammars),
 * Prism (refractor with all ~300 grammars) and the async variants, so its pre-bundle downloaded ~2.2 MB of grammars for
 * the sink's two Prism blocks (tsx, python). The catalog's assistant-ui highlighter uses PrismLight with those two
 * registered; @assistant-ui/react-syntax-highlighter imports every variant by name for its factories. The studio's
 * pre-bundle keeps PrismLight real and makes every other variant a component that throws when rendered, so a future
 * use fails loudly instead of pulling the grammars back. Studio only: exported projects keep the real package.
 */
const syntaxHighlighterPrismLightOnly = {
  name: "react-syntax-highlighter-prism-light-only",
  setup(build: { onLoad: (o: { filter: RegExp }, cb: (a: { path: string }) => { contents: string; loader: "js"; resolveDir: string } | undefined) => void }) {
    build.onLoad({ filter: /[\\/]react-syntax-highlighter[\\/]dist[\\/]esm[\\/]index\.js$/ }, ({ path }) => {
      const dir = path.replace(/[\\/]index\.js$/, "");
      const unused = ["default", "Light", "LightAsync", "Prism", "PrismAsync", "PrismAsyncLight"];
      const stub = (n: string) =>
        `const ${n === "default" ? "DefaultHighlight" : n} = Object.assign(() => { throw new Error("react-syntax-highlighter ${n} is not in the studio's pre-bundle (foundry-p8c, decision 32): register languages on PrismLight instead") }, { registerLanguage() {}, supportedLanguages: [] });`;
      return {
        contents: [
          `export { default as PrismLight } from './prism-light.js'`,
          `export { default as createElement } from './create-element.js'`,
          ...unused.map(stub),
          `export default DefaultHighlight`,
          `export { ${unused.filter((n) => n !== "default").join(", ")} }`,
        ].join("\n"),
        loader: "js",
        resolveDir: dir,
      };
    });
  },
};
const unbundled = (spec: string) => UNBUNDLED.some((u) => spec === u || spec.startsWith(`${u}/`));

function sourceDeps(): string[] {
  const deps = new Set<string>();
  for (const [dir, owner] of SOURCES) {
    const abs = join(repo, dir);
    const files = (readdirSync(abs, { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f) && !/\.(test|d)\.tsx?$/.test(f));
    for (const f of files) {
      const code = readFileSync(join(abs, f), "utf8");
      const specs = [
        ...[...code.matchAll(STATIC_IMPORT)].filter((m) => !m[1]).map((m) => m[2]),
        ...[...code.matchAll(DYNAMIC_IMPORT)].map((m) => m[1]),
      ];
      for (const s of specs) {
        if (/^[./]/.test(s) || s.includes(":") || s.startsWith("@foundry/") || ASSET.test(s)) continue;
        if (/^react(-dom)?(\/|$)/.test(s)) continue; // REACT, deduped to the studio's copy
        if (unbundled(s)) continue;
        deps.add(owner ? `${owner} > ${s}` : s);
      }
    }
  }
  return [...deps].sort();
}

export default defineConfig({
  plugins: [studioRoutes(), localPictures(), react(), tailwindcss(), noInlineSourcemap()],
  server: {
    port: 5190,
    strictPort: true,
    // Transform "/" (main.tsx and, through its static imports, the preview, the catalog and its Tailwind
    // stylesheet) while the server starts; studioRoutes holds pages until that is done.
    warmup: { clientFiles: [`.${ENTRY}`] },
  },
  resolve: {
    // One React for the studio and the workspace packages it renders (@foundry/editor, @foundry/catalog).
    dedupe: ["react", "react-dom"],
    alias: [{ find: /^@foundry\/catalog\/(components|lib|hooks)\/(.*)$/, replacement: `${catalogSrc}$1/$2` }],
  },
  optimizeDeps: { noDiscovery: true, include: [...REACT, ...sourceDeps()], exclude: UNBUNDLED, esbuildOptions: { plugins: [lowlightTypeScriptOnly, syntaxHighlighterPrismLightOnly] } },
  build: { rollupOptions: { input: { main: join(root, "index.html"), "chrome-render": join(root, "chrome-render.html") } } },
});
