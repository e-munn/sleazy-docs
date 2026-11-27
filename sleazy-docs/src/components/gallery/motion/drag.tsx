"use client";
import {motion,AnimatePresence} from "motion/react";
import {useState} from "react";
import {usePreviewPlaying} from "@/sleazy/gallery-preview";
export default function Demo() {
const playing=usePreviewPlaying();
return <div className="flex h-32 w-56 items-center justify-center rounded-xl border border-dashed border-current/20"><motion.div drag={playing} animate={{x:playing?[0,50,-30,0]:0}} transition={{duration:1.5,ease:"easeInOut"}} dragConstraints={{left:-60,right:60,top:-30,bottom:30}} className="grid size-14 cursor-grab place-items-center rounded-xl bg-amber-400 text-xs text-black" whileDrag={{scale:1.05}}>Drag</motion.div></div>;
}
