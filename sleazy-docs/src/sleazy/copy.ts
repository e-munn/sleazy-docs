export type CopyItem = {
  file: string;
  deps: string[];
  source: string;
  installCommand?: string;
  registryUrl?: string;
  documentationUrl?: string;
  usage?: string;
};

export function copyPayload(item: CopyItem, mode: string) {
  const install = item.installCommand ?? (item.deps.length ? `npm i ${item.deps.join(" ")}` : "");
  if (item.registryUrl) {
    const command = item.installCommand!;
    if (mode !== "prompt") return { text: command, label: "Copied install command" };
    return {
      text: [
        `Install and integrate this component from its official registry: ${item.registryUrl}`,
        "Use the registry implementation and preserve its styling and animations.",
        "```sh", command, "```",
        "Adapt imports and usage to this project; do not save the command as a component file.",
      ].join("\n\n"),
      label: "Copied prompt",
    };
  }
  if (item.documentationUrl) return {
    text: `Use the component documented at ${item.documentationUrl}. Read its official source and installation instructions, then integrate the actual implementation into my project. Preserve its styling, animation and accessibility. The Sleazy preview is a recreation; do not treat it as upstream source. If the implementation is unavailable or paid, tell me instead of inventing it.`,
    label: "Copied source prompt",
  };
  if (mode === "install" && install) return { text: install, label: "Copied install command" };
  if (mode !== "prompt") return { text: item.source, label: "Copied code" };
  const multiple = item.file.includes(",");
  const language = multiple ? "text" : item.file.endsWith(".css") ? "css" : item.file.endsWith(".svg") ? "svg" : "tsx";
  // A longer fence also safely contains markdown fences embedded in component source.
  const fence = "`".repeat(Math.max(3, ...[...item.source.matchAll(/`+/g)].map(m => m[0].length + 1)));
  return {
    text: [
      multiple
        ? `Add these files to my project: ${item.file}. Split the source at the file headers and preserve the relative imports.`
        : `Add this component to my project as ${item.file}.`,
      install ? `Install dependencies: ${install}` : "",
      "Preserve the supplied styling and animation behavior. Resolve local imports using this project's components and utilities; include any required stylesheets.",
      item.usage ?? "",
      `${fence}${language}\n${item.source.trimEnd()}\n${fence}`,
    ].filter(Boolean).join("\n\n"),
    label: "Copied prompt",
  };
}
