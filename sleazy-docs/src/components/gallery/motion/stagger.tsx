"use client";
import {motion,AnimatePresence} from "motion/react";
import {useState} from "react";
export default function Demo() {
return <div className="flex gap-2">{[0,1,2,3,4].map(i=><motion.div key={i} className="h-14 w-6 rounded bg-amber-400" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:i*.08,duration:.3}} />)}</div>;
}
