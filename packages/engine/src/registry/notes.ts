// Studio notes out of exported comments (foundry-bwr): the catalog's comments cite the build's bead ids
// (`foundry-77j`, `foundry-d16`) beside the reason for a change. The reason helps the user of an exported project;
// the id means nothing there and leaks the build's process into their codebase. Only comments are touched: the
// text is scanned for comment spans (`//…`, `/*…*/`, outside string literals) and each id is taken out with the
// punctuation that held it, so "Foundry (foundry-d16): …" reads "Foundry: …" and "(…, foundry-77j)" reads "(…)".

const ID = String.raw`foundry-[a-z0-9]{3}\b`;
const RULES: [RegExp, string][] = [
  [new RegExp(String.raw`\s*\((?:T\d+,\s*)?${ID}\)`, "g"), ""], // "(foundry-77j)", "(foundry-qwt)"
  [new RegExp(String.raw`\(${ID}:\s*`, "g"), "("], // "(foundry-sak: the proof page's"
  [new RegExp(String.raw`;\s*${ID}'s[^)]*\)`, "g"), ")"], // "…; foundry-sak's run)"
  [new RegExp(String.raw`,\s*${ID}(?=\s*[):])`, "g"), ""], // "(…, foundry-77j)", "(Foundry, foundry-p8c: …"
  [new RegExp(String.raw`[,;]?\s*${ID}(?:'s)?`, "g"), ""], // anything left
];

const scrub = (comment: string) => RULES.reduce((s, [re, to]) => s.replace(re, to), comment);

const HAS_ID = new RegExp(ID);
/** One shared file (icons, surfaces, the core button) ships in many items: each distinct text is scrubbed once. */
const scrubbed = new Map<string, string>();

/** `content` with every bead id taken out of its comments (TS/TSX/JS and CSS). Code and strings are left as they are. */
export function stripBeadIds(content: string): string {
  if (!HAS_ID.test(content)) return content;
  let done = scrubbed.get(content);
  if (done === undefined) {
    if (scrubbed.size >= 2_000) scrubbed.clear(); // each theme edit compiles new texts: keep the cache bounded
    scrubbed.set(content, (done = scrubComments(content)));
  }
  return done;
}

function scrubComments(content: string): string {
  let out = "";
  let i = 0;
  let from = 0; // start of the code run not yet copied
  const n = content.length;
  while (i < n) {
    const c = content[i]!;
    const next = content[i + 1];
    if (c === "/" && (next === "/" || next === "*")) {
      const end = next === "/" ? (content.indexOf("\n", i) === -1 ? n : content.indexOf("\n", i)) : content.indexOf("*/", i + 2) === -1 ? n : content.indexOf("*/", i + 2) + 2;
      out += content.slice(from, i) + scrub(content.slice(i, end));
      i = from = end;
      continue;
    }
    if (c === '"' || c === "'") {
      // a quoted string ends at its quote or the line's end (an apostrophe in JSX text never swallows a later line)
      let j = i + 1;
      while (j < n && content[j] !== c && content[j] !== "\n") j += content[j] === "\\" ? 2 : 1;
      i = j + 1;
      continue;
    }
    if (c === "`") {
      let j = i + 1;
      while (j < n && content[j] !== "`") j += content[j] === "\\" ? 2 : 1;
      i = j + 1;
      continue;
    }
    i++;
  }
  return out + content.slice(from);
}
