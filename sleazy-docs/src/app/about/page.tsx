"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { About } from "@/sleazy/about";
import { aboutEntry } from "@/sleazy/curated-kit";
import { searchLibraries } from "@/sleazy/search-libraries";
import { applyTheme, setting } from "@/sleazy/settings";

export default function AboutPage() {
  const [entry, setEntry] = useState({href:'/',preview:'/',kitName:null as string|null});
  useEffect(() => {
    setEntry(aboutEntry(new URLSearchParams(location.search),searchLibraries));
    const root=document.documentElement;
    root.dataset.aboutIntro='true';root.classList.remove('dark');root.classList.add('light');
    let cancelled=false;
    const timer=window.setTimeout(async()=>{
      const preferred=setting('theme');
      const dark=preferred==='dark'||(preferred==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);
      const update=()=>{delete root.dataset.aboutIntro;applyTheme();};
      if(!dark || matchMedia('(prefers-reduced-motion: reduce)').matches || !document.startViewTransition){update();return;}
      root.dataset.aboutReveal='true';
      const transition=document.startViewTransition(()=>{
        if(cancelled)return;
        flushSync(()=>{update();window.dispatchEvent(new Event('sleazy-theme-applied'));});
      });
      void transition.ready.catch(()=>{});
      try {await transition.finished;} catch {} finally {delete root.dataset.aboutReveal;}
    },650);
    return()=>{cancelled=true;clearTimeout(timer);delete root.dataset.aboutIntro;delete root.dataset.aboutReveal;applyTheme();};
  },[]);
  return <About from={entry.href} previewHref={entry.preview} kitName={entry.kitName} landing onClose={()=>{delete document.documentElement.dataset.aboutIntro;location.href=entry.href;}}/>;
}
