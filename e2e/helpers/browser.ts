// A browser for bun tests (E7 AC 2, E10). Lives here so @playwright/test resolves from e2e/node_modules.
// T0, foundry-c7u, the locked tag.
import { chromium, type Browser, type Page } from "@playwright/test";

export async function withPage<T>(fn: (page: Page, browser: Browser) => Promise<T>, viewport = { width: 1440, height: 900 }): Promise<T> {
  const browser = await chromium.launch({ headless: true });
  try {
    const ctx = await browser.newContext({ viewport });
    const page = await ctx.newPage();
    return await fn(page, browser);
  } finally {
    await browser.close();
  }
}
