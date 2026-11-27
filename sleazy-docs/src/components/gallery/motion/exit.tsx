"use client";
import {motion,AnimatePresence} from "motion/react";
import {useEffect,useState} from "react";
import {usePreviewPlaying} from "@/sleazy/gallery-preview";
export default function Demo() {
const playing=usePreviewPlaying();
const [show,setShow]=useState(true);useEffect(()=>{if(!playing)return;const start=setTimeout(()=>setShow(false),350);const end=setTimeout(()=>setShow(true),1100);return()=>{clearTimeout(start);clearTimeout(end);};},[playing]);return <div className="flex h-32 flex-col items-center gap-4"><button onClick={()=>setShow(!show)} className="text-sm">Toggle card</button><AnimatePresence>{show && <motion.div key="card" initial={playing?{opacity:0,scale:.95}:false} animate={{opacity:1,scale:1}} exit={playing?{opacity:0,scale:.95}:undefined} className="rounded-xl bg-amber-400 px-8 py-4 text-black">Hello</motion.div>}</AnimatePresence></div>;
}
