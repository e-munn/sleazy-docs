"use client";
import {motion,AnimatePresence} from "motion/react";
import {useState} from "react";
import {usePreviewPlaying} from "@/sleazy/gallery-preview";
export default function Demo() {
const playing=usePreviewPlaying();
return <motion.button className="rounded-xl bg-amber-400 px-5 py-3 text-black" animate={{scale:playing?[1,1.04,1]:1}} transition={{duration:.5}} whileHover={playing?{scale:1.04}:undefined} whileTap={playing?{scale:.97}:undefined}>Try me</motion.button>;
}
