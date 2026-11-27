"use client";
import ClickSpark from "./ClickSpark";

export default function Demo() {
  return (<ClickSpark sparkColor="#fbbf24" sparkCount={12}><div className="flex h-36 w-64 items-center justify-center text-xl">Click for a spark</div></ClickSpark>);
}
