// README.md checks shared by foundry-wwa's test and foundry-ec3's (2026-10-10).
// foundry-wwa CODE PASS: "every 'bun run <script>' in README.md is a root package.json script, every 'foundry <command>'
// it shows is a command the CLI's --help lists, and the README no longer says 'Nothing is built yet'". foundry-ec3's
// CODE PASS includes "README passes foundry-wwa's checks", so both tests call `readmeChecks`.
//
// What the README "shows" is its code: fenced blocks and inline code spans. Shell comments (`# …`) inside a fenced
// block are prose, not commands ("cd cli && bun link  # links foundry into Bun's global bin"), so they are dropped.
// `bun run <script>`: the word after `bun run` (a form starting with a flag, `bun run --cwd …`, names no root script and
// is not counted). `foundry <command>`: the word after `foundry` (flags such as `foundry --help` and the
// `bun run foundry -- …` passthrough are not commands). The CLI's commands are the `foundry <command>` lines of its
// own `--help` (cli/src/index.ts), run from this checkout.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { foundry, root } from "./cli.ts";

export const README = join(root, "README.md");

/** The README's code: each fenced block (shell comments dropped) and each inline code span outside them. */
export function codeOf(markdown: string): string[] {
  const out: string[] = [];
  const fence = /^```[^\n]*\n([\s\S]*?)^```/gm;
  for (const m of markdown.matchAll(fence)) {
    out.push(m[1]!.split("\n").map((l) => l.replace(/(^|\s)#.*$/, "")).join("\n"));
  }
  const prose = markdown.replace(fence, "");
  for (const m of prose.matchAll(/`([^`\n]+)`/g)) out.push(m[1]!);
  return out;
}

/** Every `bun run <script>` the README shows (script names, in order of appearance, with repeats). */
export function bunRunScripts(markdown: string): string[] {
  return codeOf(markdown).flatMap((c) => [...c.matchAll(/(?:^|[\s;&|(])bun run\s+([^\s-][^\s]*)/gm)].map((m) => m[1]!));
}

/** Every `foundry <command>` the README shows (command words, in order of appearance, with repeats). */
export function foundryCommands(markdown: string): string[] {
  return codeOf(markdown).flatMap((c) => [...c.matchAll(/(?:^|[\s;&|($])foundry\s+([a-z][\w-]*)/gm)].map((m) => m[1]!));
}

/** The commands `foundry --help` lists (its `foundry <command>` lines). */
export function cliCommands(): { commands: Set<string>; help: string } {
  const r = foundry(["--help"]);
  const help = r.out;
  return { commands: new Set([...help.matchAll(/^\s*foundry\s+([a-z][\w-]*)/gm)].map((m) => m[1]!)), help };
}

/** The root package.json's script names. */
export const rootScripts = () => new Set(Object.keys((JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { scripts?: Record<string, string> }).scripts ?? {}));

export interface ReadmeReport {
  scripts: string[];
  commands: string[];
  problems: string[];
}

/** foundry-wwa's CODE PASS checks on README.md. `problems` is empty when the README passes. */
export function readmeChecks(markdown = readFileSync(README, "utf8")): ReadmeReport {
  const problems: string[] = [];
  const scripts = bunRunScripts(markdown);
  const known = rootScripts();
  for (const s of new Set(scripts)) if (!known.has(s)) problems.push(`README shows \`bun run ${s}\`, but the root package.json has no "${s}" script (it has: ${[...known].join(", ")})`);
  const commands = foundryCommands(markdown);
  const { commands: listed, help } = cliCommands();
  if (!listed.size) problems.push(`foundry --help lists no commands:\n${help.slice(0, 600)}`);
  for (const c of new Set(commands)) if (!listed.has(c)) problems.push(`README shows \`foundry ${c}\`, but foundry --help lists no such command (it lists: ${[...listed].join(", ")})`);
  if (/nothing is built yet/i.test(markdown)) problems.push(`README still says "Nothing is built yet"`);
  return { scripts, commands, problems };
}
