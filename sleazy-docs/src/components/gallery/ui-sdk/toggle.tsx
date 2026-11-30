"use client";
import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle";

export default function Demo() {
  return <ToggleGroup multiple aria-label="Text formatting" className="flex gap-2">
    {["Bold", "Italic", "Underline"].map(label => <Toggle key={label} value={label.toLowerCase()} aria-label={label}
      className="rounded-md border border-neutral-700 px-4 py-2 text-sm aria-pressed:bg-white aria-pressed:text-black focus-visible:outline-2 focus-visible:outline-offset-2">{label}</Toggle>)}
  </ToggleGroup>;
}
