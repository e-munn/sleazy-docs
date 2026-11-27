"use client";
import { Marquee } from "./marquee";

export default function Demo() {
  return (<Marquee className="w-full [--duration:12s]">{["Build", "Ship", "Repeat"].map(word => <span key={word} className="rounded-xl border border-white/10 px-5 py-3 text-xl">{word}</span>)}</Marquee>);
}
