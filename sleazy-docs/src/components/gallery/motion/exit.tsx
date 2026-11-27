"use client";
import {motion,AnimatePresence} from "motion/react";
import {useState} from "react";
export default function Demo() {
const [show,setShow]=useState(true);return <div className="flex h-32 flex-col items-center gap-4"><button onClick={()=>setShow(!show)} className="text-sm">Toggle card</button><AnimatePresence>{show && <motion.div key="card" initial={{opacity:0,scale:.95}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:.95}} className="rounded-xl bg-amber-400 px-8 py-4 text-black">Hello</motion.div>}</AnimatePresence></div>;
}
