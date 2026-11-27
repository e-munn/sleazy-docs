"use client";
import TiltedCard from "./TiltedCard";

export default function Demo() {
  return (<TiltedCard containerWidth={260} containerHeight={160} floating glare={0.4}><div className="flex h-40 w-64 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-950 text-2xl text-white">A new perspective</div></TiltedCard>);
}
