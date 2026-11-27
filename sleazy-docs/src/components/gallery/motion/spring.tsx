"use client";
import {motion,AnimatePresence} from "motion/react";
import {useState} from "react";
export default function Demo() {
return <motion.div className="size-16 rounded-2xl bg-amber-400" initial={{scale:.8,rotate:-15}} animate={{scale:1,rotate:0}} transition={{type:"spring",stiffness:180,damping:12}} />;
}
