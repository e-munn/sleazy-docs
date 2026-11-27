import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import manifest from "./imported-manifest.json";
import { ImportedPreview } from "./imported-preview";
import { depsOf } from "./source";
import type { Item } from "./grid";

export const importedLibraries: Record<string, string> = {
  "magicui.design": "Magic UI",
  "ui.aceternity.com": "Aceternity UI",
  "reactbits.dev": "React Bits",
};

// Stable identity is independent of display names, gallery ordering and upstream URLs.
export async function importedItems(host: string): Promise<Item[] | null> {
  const entries = manifest.filter(entry => entry.host === host);
  if (!entries.length) return null;
  return Promise.all(entries.map(async entry => {
    const id = `${entry.library}/${entry.name}`;
    const installCommand = `npx shadcn@latest add ${entry.url}`;
    const common = {
      id,
      name: entry.name.replace(/-TS-TW$/, ""),
      file: entry.files.map(path => path.split("/").pop()).join(", "),
      installCommand,
      preview: <ImportedPreview id={id} />,
    };
    // These demos are used in the UI, but the source is not offered for redistribution.
    // Send the agent to the author's registry, never serialize the local source into the page.
    if (entry.library !== "magicui") {
      return { ...common, deps: [], source: installCommand, registryUrl: entry.url };
    }
    const files = [...entry.files, entry.demo, "src/lib/utils.ts"];
    const texts = await Promise.all(files.map(path => readFile(join(/*turbopackIgnore: true*/ process.cwd(), path), "utf8")));
    const license = await readFile(join(process.cwd(), "src/components/imported/magicui/LICENSE.md"), "utf8");
    const source = `/* ${license.trim()}\nSource: ${entry.url}\n*/\n\n` + texts.map((text, i) => `/* ===== ${files[i]} ===== */\n${text}`).join("\n\n");
    return {
      ...common,
      file: files.join(", "),
      source,
      deps: depsOf(source),
      usage: "Use the included demo.tsx for the previewed composition. This component uses Tailwind CSS v4; merge any animation.css @theme and keyframes into your global stylesheet. Preserve the Magic UI license notice.",
    };
  }));
}
