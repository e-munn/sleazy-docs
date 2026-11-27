"use client";
import {Toaster,toast} from "sonner";
import {useEffect,useId} from "react";
export default function Demo() {
const id=useId();
 useEffect(()=>{const toastId=toast.info("A new version is available",{toasterId:id,duration:Infinity});return()=>{toast.dismiss(toastId);};},[id]);
 return <div className="relative h-32 w-72"><Toaster id={id} position="bottom-center" theme="system" richColors style={{position:'absolute',width:260,'--width':'260px'} as React.CSSProperties} /></div>;
}
