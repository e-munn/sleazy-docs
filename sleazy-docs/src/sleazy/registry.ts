import "server-only";

// Finds and reads a library's shadcn registry from just its site address.
// The shadcn standard puts a list of components at a few well-known paths; each component's
// own file sits beside it (…/r/registry.json → …/r/<name>.json).

// [where the list lives, where each component's file lives]
const PLACES: [string, string][] = [
  ["/r/registry.json", "/r/"],
  ["/registry.json", "/registry/"],
  ["/api/registry/registry.json", "/api/registry/"],
  ["/r/index.json", "/r/"],
];

// Components and blocks get cards; styles, themes, helpers and examples don't.
const SHOWN = new Set(["registry:ui", "registry:component", "registry:block"]);

export type RegistryItem = { name: string; title?: string; description?: string; type?: string; categories?: string[]; dependencies?: string[] };
export type Registry = { index: string; items: (RegistryItem & { url: string })[] };

async function tryList(url: string): Promise<RegistryItem[] | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(6000), headers: { "user-agent": "Mozilla/5.0 (Sleazy Docs)" }, next: { revalidate: 3600 } });
    if (!res.ok) return null;
    const data = await res.json();
    const items = Array.isArray(data) ? data : data?.items;
    return Array.isArray(items) && items.length && items.every(i => typeof i?.name === "string") ? items : null;
  } catch {
    return null;
  }
}

export async function findRegistry(host: string): Promise<Registry | null> {
  const base = `https://${host}`;
  const found = await Promise.all(PLACES.map(async ([list, files]) => ({ list, files, items: await tryList(base + list) })));
  const hit = found.find(f => f.items);
  if (!hit?.items) return null;
  return {
    index: base + hit.list,
    items: hit.items
      .filter(item => !item.type || SHOWN.has(item.type))
      .map(item => ({ ...item, url: `${base}${hit.files}${item.name}.json` })),
  };
}
