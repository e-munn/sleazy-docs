"use client";
import FadeContent from "./FadeContent";

export default function Demo() {
  return (<FadeContent blur duration={900} trigger="mount"><span className="text-3xl font-semibold">Something appears.</span></FadeContent>);
}
