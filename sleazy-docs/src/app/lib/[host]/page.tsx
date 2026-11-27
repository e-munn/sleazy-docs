import { galleryItems, galleryLibraries } from "@/sleazy/gallery";
import { Grid } from "@/sleazy/grid";
import { findRegistry } from "@/sleazy/registry";
import { importedItems, importedLibraries } from "@/sleazy/imported";

// A gallery for any library that publishes a shadcn registry, found from its address alone:
// /lib/magicui.design. Its code can't run here, so each card shows the component's title and
// description, and copies the command that installs it.
export function generateStaticParams() {
  return [...new Set([...Object.keys(galleryLibraries), ...Object.keys(importedLibraries)])].map(host => ({host}));
}

export default async function Library({ params }: { params: Promise<{ host: string }> }) {
  const { host } = await params;
  if (["www.aisdkagents.com","aisdkagents.com"].includes(host)) return <main className="sleazy-account"><h1>AI SDK Agents</h1><p>The author marks a free collection as MIT, but the available registry currently identifies its downloads as Pro. These components need a confirmed public source before they can be offered here.</p><p>Your other libraries are ready in the sidebar.</p></main>;
  const packaged = await galleryItems(decodeURIComponent(host));
  if(packaged) return <>
    <Grid libraryId={packaged[0].id!.split("/")[0]} items={packaged}/>
    <p className="sleazy-credit">{galleryLibraries[host]} · Source, demo, and copy instructions included.</p>
  </>;
  const local = await importedItems(decodeURIComponent(host));
  if (local) return <>
    <Grid libraryId={local[0]?.id?.split("/")[0] || host} items={local} />
    <p className="sleazy-credit">Components by <a href={`https://${host}`}>{importedLibraries[host]}</a>. {host === "magicui.design" ? "MIT licensed. Source and demo included." : "Copy installs from the author’s registry."}</p>
  </>;
  const registry = await findRegistry(decodeURIComponent(host));
  if (!registry) return <p className="sleazy-empty">No component registry found at {host}.</p>;

  const items = registry.items.map(item => ({
    name: item.name,
    file: `${item.name}.tsx`,
    deps: item.dependencies ?? [],
    source: `npx shadcn@latest add ${item.url}`,
    installCommand: `npx shadcn@latest add ${item.url}`,
    registryUrl: item.url,
    category: item.categories?.[0],
    preview: (
      <div className="sleazy-text-card">
        <strong>{item.title ?? item.name}</strong>
        {item.description ? <p>{item.description}</p> : null}
        <small>Install from registry · Live preview unavailable</small>
      </div>
    ),
  }));
  return <Grid libraryId={`registry.${host}`} items={items} />;
}
