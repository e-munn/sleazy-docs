import { readFile } from "node:fs/promises";
import { SHADCN } from "./shadcn";

// Batches: the same patterns drawn three ways. The class prefix names the batch.
const BATCHES = ["tile", "svg", "soft"];
// One card per style; direction is not a variant.
const PATTERNS = ["lines", "cross", "dots", "steel"];
const FUNKY = ["zigzag", "waves", "wavy", "retro", "brick", "plus", "rings", "staggered", "checker"];

// Each card copies one pattern on its own: its batch's shared setup plus that pattern's rule.
function snippet(css: string, name: string) {
  const [setup, rules] = css.split("/* patterns */\n");
  const lines = rules.split("\n");
  const start = lines.findIndex(line => line.startsWith(`.${name} {`));
  let depth = 0;
  let end = start;
  for (; end < lines.length; end++) {
    depth += (lines[end].match(/{/g) ?? []).length - (lines[end].match(/}/g) ?? []).length;
    if (depth === 0) break;
  }
  return `${setup}${lines.slice(start, end + 1).join("\n")}\n`;
}

// Top-level statements of a stylesheet, each with the comment above it.
function statements(css: string) {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) {
      out.push(css.slice(start, i + 1).trim());
      start = i + 1;
    }
  }
  return out;
}

const tile = (name: string) => <div className={name} style={{ width: "100%", aspectRatio: "2" }} />;

export async function hatchItems(base="src") {
  const read = (path: string) => readFile(`${base}/${path}`, "utf8");

  // shadcn cards copy: the component source, the hatch rules it relies on, and the patterns it uses.
  const hatchUi = statements(await read("app/hatch-ui.css"));
  const shadcn = await Promise.all(
    SHADCN.map(async ({ name, files, preview }) => {
      const sources = await Promise.all(files.map(file => read(`components/ui/${file}.tsx`)));
      const tsx = sources.join("\n");
      const slots = [...tsx.matchAll(/data-slot="([\w-]+)"/g)].map(m => m[1]);
      // The hatch rules it relies on: those naming its slots or its hatch- classes.
      const tokens = [...new Set(tsx.match(/hatch-[a-z]+/g) ?? [])];
      const picked = hatchUi.filter(s => slots.some(slot => s.includes(`data-slot="${slot}"`)) || tokens.some(t => s.includes(`.${t}`)));
      const rules = picked;
      const patterns = [...new Set([...tsx.matchAll(/\b(tile|soft|svg|funky)-[a-z]+\b/g)].map(m => m[0]))];
      const css = await Promise.all(patterns.map(async p => snippet(await read(`app/${p.split("-")[0]}.css`), p)));
      return {
        name,
        file: [...files.map(file => `${file}.tsx`), "hatch-ui.css", ...patterns.map(p => `${p}.css`)].join(", "),
        deps: ["@base-ui/react", "class-variance-authority", "cn"],
        source: [...sources.map((s, i) => `/* ===== components/ui/${files[i]}.tsx ===== */\n${s}`), "/* ===== hatch-ui.css ===== */", ...rules, ...css.map((s, i) => `/* ===== ${patterns[i]}.css ===== */\n${s}`)].join("\n"),
        usage: "Import the included hatch styles and pattern styles globally. Use the hatch variants defined in the component; preserve the hatching treatments.",
        preview,
      };
    }),
  );

  const funkyCss = await read("app/funky.css");
  const funky = FUNKY.map(pattern => {
    const name = `funky-${pattern}`;
    return { name, file: "funky.css", deps: [], source: snippet(funkyCss, name), usage: `Apply className="${name}" to the background element and import funky.css.`, preview: tile(name) };
  });

  const batches = await Promise.all(
    BATCHES.map(async batch => {
      const css = await read(`app/${batch}.css`);
      return PATTERNS.map(pattern => {
        const name = `${batch}-${pattern}`;
        // Fills the card at a shape that always fits, so the grid never scales it (scaling would resample the lines).
        return { name, file: `${batch}.css`, deps: [], source: snippet(css, name), usage: `Apply className="${name}" to the background element and import ${batch}.css.`, preview: tile(name) };
      });
    }),
  );

  return [...shadcn, ...funky, ...batches.flat()];
}
