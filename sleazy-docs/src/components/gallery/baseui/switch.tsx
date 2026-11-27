"use client";
import { Switch } from "@base-ui/react/switch";
export default function Demo() {
return (<label className="flex items-center gap-3 text-sm"><Switch.Root defaultChecked className="inline-flex h-6 w-11 shrink-0 items-center p-0.5 rounded-full bg-zinc-300 data-checked:bg-emerald-500"><Switch.Thumb className="block size-5 shrink-0 translate-x-0 rounded-full bg-white shadow transition-transform data-checked:translate-x-5" /></Switch.Root>Notifications</label>);
}
