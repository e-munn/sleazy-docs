"use client";
import {AvatarStack} from "./component";
export default function Demo(){return (<AvatarStack>{["EM","AK","JD"].map((x,i)=><span key={x} className="grid size-10 place-items-center rounded-full border-2 border-background bg-zinc-200 text-xs font-medium text-black" style={{background:["#fde68a","#a7f3d0","#bfdbfe"][i]}}>{x}</span>)}</AvatarStack>);}
