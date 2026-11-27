"use client";
import { Checkbox } from "@base-ui/react/checkbox";
export default function Demo() {
return (<label className="flex items-center gap-3 text-sm"><Checkbox.Root defaultChecked className="flex size-5 items-center justify-center rounded border border-current/30 data-checked:bg-current"><Checkbox.Indicator className="text-[var(--bg)]">✓</Checkbox.Indicator></Checkbox.Root>Keep me updated</label>);
}
