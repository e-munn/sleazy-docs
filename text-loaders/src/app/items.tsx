import { readSource } from "sleazy-docs/source";
import { TextLoader, type Variant } from "../components/text-loader";

const VARIANTS: Variant[] = [
  "dot", "goo", "scramble", "block", "underline",
  "drop", "typewriter", "fill",
  "shimmer", "breathe", "ripple",
];

export async function inklingItems(base="src") {
  const source = await readSource(`${base}/components/text-loader.tsx`, `${base}/components/text-loader.css`);
  const items = VARIANTS.map(variant => ({
    name: variant,
    ...source,
    usage: `Render <TextLoader text="Loading" loading variant="${variant}" /> and import text-loader.css. Use this exact variant.`,
    preview: <span style={{ fontSize: 20 }}><TextLoader text="Loading" loading variant={variant} /></span>,
  }));

  return items;
}
