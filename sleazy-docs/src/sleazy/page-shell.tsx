"use client";

import * as React from "react";
import {createContext, startTransition, useContext, useEffect, useRef, useState, type ComponentType, type ReactNode} from "react";
import {About} from "./about";

// Next's App Router supplies React 19.3; the workspace's React 19.2 types
// don't yet declare ViewTransition. Keep a no-animation fallback for other renderers.
const ViewTransition = (React as typeof React & {
  ViewTransition?: ComponentType<{name:string;default?:string;update?:string;children:ReactNode}>;
}).ViewTransition ?? (({children}:{children:ReactNode})=><>{children}</>);
const Context=createContext<{openAbout:()=>void;portal:HTMLElement|null}>({openAbout:()=>{},portal:null});
export const usePageShell=()=>useContext(Context);

export function PageShell({children}:{children:ReactNode}) {
  const [about,setAbout]=useState(false);
  const [portal,setPortal]=useState<HTMLDivElement|null>(null);
  const [view,setView]=useState({width:1440,height:900});
  const from=useRef('');
  const trigger=useRef<HTMLElement|null>(null);
  const closeButton=useRef<HTMLButtonElement|null>(null);
  const openAbout=()=>{
    if(about || location.pathname==='/about')return;
    from.current=location.pathname+location.search+location.hash;
    trigger.current=document.activeElement as HTMLElement;
    setView({width:innerWidth,height:innerHeight});
    // Native history keeps the gallery mounted; Back reverses the same transition.
    history.pushState({...history.state,sleazyAbout:true},'', '/about');
    startTransition(()=>setAbout(true));
  };
  const close=()=>history.back();
  const trapFocus=(event:React.KeyboardEvent<HTMLDivElement>)=>{
    if(event.key!=="Tab")return;
    const buttons=event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not([disabled])');
    const first=buttons[0],last=buttons[buttons.length-1];
    if(event.shiftKey && document.activeElement===first){event.preventDefault();last?.focus();}
    else if(!event.shiftKey && document.activeElement===last){event.preventDefault();first?.focus();}
  };
  useEffect(()=>{
    const back=()=>startTransition(()=>setAbout(Boolean(history.state?.sleazyAbout && location.pathname==='/about')));
    window.addEventListener('popstate',back);
    return()=>window.removeEventListener('popstate',back);
  },[]);
  useEffect(()=>{
    if(about)(closeButton.current ?? document.querySelector<HTMLButtonElement>(".sleazy-about-close"))?.focus({preventScroll:true});
    else trigger.current?.focus({preventScroll:true});
  },[about]);
  const width=Math.min(640,view.width*.42);
  const scale=width/view.width;
  const right=Math.min(96,Math.max(32,view.width*.06));
  const small=view.width<=700;
  return <Context.Provider value={{openAbout,portal}}>
    <ViewTransition name="sleazy-screen" default="none" update="sleazy-page-morph">
      <div className="sleazy-page-screen" inert={about || undefined} data-about={about || undefined} style={about?{
        width:view.width,height:view.height,
        transform:small?'translateX(100vw)':`translate(${view.width-right-width}px, ${(view.height-view.height*scale)/2}px) scale(${scale})`,
      }:undefined}>
        <div className="sleazy-page-scroll">{children}</div>
        <div ref={setPortal} />
      </div>
    </ViewTransition>
    {about ? <div role="dialog" aria-modal="true" aria-label="About Sleazy Docs" onKeyDown={trapFocus}>
      <About from={from.current} onClose={close} embedded />
      {!small ? <button ref={closeButton} type="button" className="sleazy-about-frame sleazy-about-live-frame" style={{width,height:view.height*scale}} onClick={close} aria-label="Return to page">
        <span className="sleazy-about-return" aria-hidden="true">Return to page</span>
      </button>:null}
    </div>:null}
  </Context.Provider>;
}
