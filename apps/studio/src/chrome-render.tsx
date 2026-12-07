import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ChromeRender, type ChromeMode } from "@foundry/editor";

// G1 static chrome render, served at /chrome-render (vite.config.ts → chrome-render.html):
//   /chrome-render             light chrome
//   /chrome-render?chrome=dark  the same, dark chrome
// Its own page so the preview's stylesheet (the catalog, Tailwind) never reaches it; see ./main.tsx.
const chrome: ChromeMode = new URLSearchParams(window.location.search).get("chrome") === "dark" ? "dark" : "light";
document.title = `Foundry — chrome render (${chrome})`;

function toggleChrome(current: ChromeMode) {
  const url = new URL(window.location.href);
  if (current === "light") url.searchParams.set("chrome", "dark");
  else url.searchParams.delete("chrome");
  window.location.assign(url.toString());
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ChromeRender chrome={chrome} onToggleChrome={() => toggleChrome(chrome)} />
  </StrictMode>,
);
