import { readdir } from "node:fs/promises";
import { ordered, readSource } from "@/sleazy/source";
import { previews } from "../app/previews";

// Read /content on every request so a new file shows up on reload.


export async function shadcnItems() {
  const files = (await readdir("content")).filter(file => !file.startsWith(".")).sort();
  const items = await Promise.all(
    files.map(async file => ({ name: file.replace(/\.[^.]+$/, ""), ...(await readSource(`content/${file}`)), preview: previews[file.replace(/\.[^.]+$/, "")] })),
  );
  return ordered(items, "order/shadcn.txt");
}
