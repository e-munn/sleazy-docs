"use client";
import {motion,AnimatePresence} from "motion/react";
import {useState} from "react";
import {usePreviewPlaying} from "@/sleazy/gallery-preview";
export default function Demo() {
const playing=usePreviewPlaying();
return <motion.div className="size-16 rounded-2xl bg-amber-400" initial={playing?{scale:.8,rotate:-15}:false} animate={{scale:1,rotate:0}} transition={{type:"spring",stiffness:180,damping:12}} />;
}
