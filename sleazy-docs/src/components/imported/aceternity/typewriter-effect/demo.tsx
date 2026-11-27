"use client";
import { TypewriterEffect } from "./typewriter-effect";

export default function Demo() {
  return (<TypewriterEffect words={[{text:"Build"},{text:"something"},{text:"great."}]} className="text-2xl" />);
}
