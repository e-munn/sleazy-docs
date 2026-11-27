import "server-only";
import { readFile } from "node:fs/promises";
import { basename, join } from "node:path";

// Reads files (relative to the app's folder) into one copyable source.
// Several files are joined, each under a header naming it.
export async function readSource(...paths: string[]) {
  const texts = await Promise.all(paths.map(path => readFile(join(/*turbopackIgnore: true*/ process.cwd(), path), "utf8")));
  const source =
    texts.length === 1 ? texts[0] : texts.map((text, i) => `/* ===== ${basename(paths[i])} ===== */\n${text}`).join("\n");

  return { file: paths.map(path => basename(path)).join(", "), deps: depsOf(source), source };
}

// Packages to install: bare imports, minus React itself.
export function depsOf(source: string) {
  const deps = [...source.matchAll(/from\s+["']([^"'.@][^"']*|@[^/"']+\/[^"']+)["']/g)]
    .map(m => m[1].split("/").slice(0, m[1].startsWith("@") ? 2 : 1).join("/"))
    .filter(dep => !dep.startsWith("@/") && dep !== "react" && dep !== "react-dom");
  return [...new Set(deps)];
}

// Hand ordering until real popularity takes over: a text file with one component name per line,
// most popular first. Listed names lead in that order; the rest follow in their usual order.
// A missing file changes nothing.
export async function ordered<T extends { name: string }>(items: T[], path: string) {
  const text = await readFile(join(/*turbopackIgnore: true*/ process.cwd(), path), "utf8").catch(() => "");
  const rank = new Map(text.split("\n").map(line => line.trim()).filter(Boolean).map((name, i) => [name, i]));
  const at = (item: T) => rank.get(item.name) ?? Infinity;
  return [...items].sort((a, b) => at(a) - at(b));
}
