"use client";
import {motion,AnimatePresence} from "motion/react";
import {useState} from "react";
import {usePreviewPlaying} from "@/sleazy/gallery-preview";
export default function Demo() {
const playing=usePreviewPlaying();
return <div className="flex gap-2">{[0,1,2,3,4].map(i=><motion.div key={i} className="h-14 w-6 rounded bg-amber-400" initial={playing?{opacity:0,y:12}:false} animate={{opacity:1,y:0}} transition={{delay:i*.08,duration:.3}} />)}</div>;
}
