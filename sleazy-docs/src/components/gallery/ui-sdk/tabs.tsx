"use client";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";

export default function Demo() {
  return <Tabs defaultValue="preview" className="w-full max-w-xs text-sm">
    <TabsList aria-label="Component view" className="flex gap-1 rounded-lg border border-neutral-700 p-1">
      {["preview", "code"].map(value => <TabsTab key={value} value={value}
        className="flex-1 rounded-md px-4 py-2 capitalize aria-selected:bg-white aria-selected:text-black focus-visible:outline-2">{value}</TabsTab>)}
    </TabsList>
    <TabsPanel value="preview" className="p-4">Build your own interface.</TabsPanel>
    <TabsPanel value="code" className="p-4 font-mono">@ui-sdk/react/tabs</TabsPanel>
  </Tabs>;
}
