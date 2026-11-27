"use client";
import {motion,AnimatePresence} from "motion/react";
import {useState} from "react";
export default function Demo() {
const [right,setRight]=useState(false);return <button aria-label="Toggle layout" onClick={()=>setRight(!right)} className="flex w-40 rounded-full bg-current/10 p-2" style={{justifyContent:right?"flex-end":"flex-start"}}><motion.span layout className="block size-10 rounded-full bg-amber-400" transition={{type:"spring",stiffness:350,damping:25}} /></button>;
}
