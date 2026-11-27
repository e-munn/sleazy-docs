"use client";
import { BentoGridItem } from "./bento-grid";

export default function Demo() {
  return (<BentoGridItem className="w-64" title="Everything in its place" description="Small blocks. Big possibilities." header={<div className="h-16 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-300" />} />);
}
