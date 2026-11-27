"use client";
import { BlurFade } from "./blur-fade";

export default function Demo() {
  return (<BlurFade duration={0.8}><span className="text-4xl font-semibold">Into focus.</span></BlurFade>);
}
