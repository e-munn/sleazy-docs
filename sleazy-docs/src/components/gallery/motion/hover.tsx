"use client";
import {motion,AnimatePresence} from "motion/react";
import {useState} from "react";
export default function Demo() {
return <motion.button className="rounded-xl bg-amber-400 px-5 py-3 text-black" whileHover={{scale:1.04}} whileTap={{scale:.97}}>Try me</motion.button>;
}
