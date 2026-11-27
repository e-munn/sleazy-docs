import { readdir } from "node:fs/promises";
import { ordered, readSource } from "@/sleazy/source";
import { categoryOf } from "../app/categories";
import { ElementPreview } from "../app/elements";

// Vercel AI SDK's component library, AI Elements: one card per component, previewed live
// with its official example at a fixed app-like size, then scaled to fit the card.


const DIR = "src/components/ai-elements";
// These draw on a canvas that fills its container, so they need a fixed app-sized frame.
const FRAMED = new Set(["canvas", "connection", "controls", "edge", "node", "panel", "toolbar"]);

export async function aiItems() {
  const files = (await readdir(DIR)).filter(file => file.endsWith(".tsx")).sort();
  const items = await Promise.all(
    files.map(async file => {
      const name = file.replace(/\.tsx$/, "");
      return {
        name,
        category: categoryOf[name],
        ...(await readSource(`${DIR}/${file}`)),
        preview: (
          <div className="sleazy-embed" data-frame={FRAMED.has(name) || undefined}>
            <ElementPreview name={name} />
          </div>
        ),
      };
    }),
  );
  return ordered(items, "order/ai-elements.txt");
}
