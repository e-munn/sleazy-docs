"use client";
import {motion,AnimatePresence} from "motion/react";
import {useEffect,useState} from "react";
import {usePreviewPlaying} from "@/sleazy/gallery-preview";
export default function Demo() {
const playing=usePreviewPlaying();
const [right,setRight]=useState(false);useEffect(()=>{if(!playing)return;const start=setTimeout(()=>setRight(true),350);const end=setTimeout(()=>setRight(false),1100);return()=>{clearTimeout(start);clearTimeout(end);};},[playing]);return <button aria-label="Toggle layout" onClick={()=>setRight(!right)} className="flex w-40 rounded-full bg-current/10 p-2" style={{justifyContent:right?"flex-end":"flex-start"}}><motion.span layout={playing} className="block size-10 rounded-full bg-amber-400" transition={{type:"spring",stiffness:350,damping:25}} /></button>;
}
