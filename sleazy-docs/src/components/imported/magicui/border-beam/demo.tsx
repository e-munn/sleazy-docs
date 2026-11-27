"use client";
import { BorderBeam } from "./border-beam";

export default function Demo() {
  return (<div className="relative flex h-36 w-64 items-center justify-center overflow-hidden rounded-xl border border-white/10"><span className="text-xl">Follow the light</span><BorderBeam duration={5} size={60} /></div>);
}
