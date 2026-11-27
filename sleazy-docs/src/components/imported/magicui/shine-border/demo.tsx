"use client";
import { ShineBorder } from "./shine-border";

export default function Demo() {
  return (<div className="relative flex h-36 w-64 items-center justify-center overflow-hidden rounded-xl"><ShineBorder shineColor={["#A07CFE", "#FE8FB5", "#FFBE7B"]} /><span className="text-xl">A little shine</span></div>);
}
