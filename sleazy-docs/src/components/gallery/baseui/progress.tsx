"use client";
import { Progress } from "@base-ui/react/progress";
export default function Demo() {
return (<Progress.Root value={64} className="w-52"><Progress.Label className="text-sm">Uploading files</Progress.Label><Progress.Track className="mt-3 h-2 rounded bg-current/10"><Progress.Indicator className="h-full rounded bg-emerald-500" /></Progress.Track></Progress.Root>);
}
