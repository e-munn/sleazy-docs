"use client";
import { Slider } from "@base-ui/react/slider";
export default function Demo() {
return (<Slider.Root defaultValue={40} aria-label="Volume" className="w-52"><Slider.Control className="flex h-6 items-center"><Slider.Track className="h-1.5 w-full rounded bg-current/10"><Slider.Indicator className="rounded bg-emerald-500"/><Slider.Thumb className="size-4 rounded-full border bg-white shadow" /></Slider.Track></Slider.Control></Slider.Root>);
}
