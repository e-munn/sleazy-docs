"use client";
import {Component,useEffect,useRef,useState,type ReactNode} from 'react';
import {MotionConfig} from 'motion/react';
import {galleryDemos} from './gallery-demos';
import {storage} from './storage';

export function usePreviewMotion(){
 const [animated,setAnimated]=useState(false);
 useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)');const read=()=>setAnimated(storage.getItem('sleazy-animation')!=='static'&&!media.matches);read();window.addEventListener('sleazy-local-change',read);window.addEventListener('sleazy-synced',read);media.addEventListener('change',read);return()=>{window.removeEventListener('sleazy-local-change',read);window.removeEventListener('sleazy-synced',read);media.removeEventListener('change',read);};},[]);
 return animated;
}
class Boundary extends Component<{children:ReactNode},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return{failed:true};}render(){return this.state.failed?<p className="text-xs opacity-60">Preview unavailable. Source is still available to copy.</p>:this.props.children;}}
export function GalleryPreview({id,svg}:{id:string;svg?:string}){
 const animated=usePreviewMotion();const [replay,setReplay]=useState(0);const root=useRef<HTMLDivElement>(null);
 const [visible,setVisible]=useState(false);
 useEffect(()=>{const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{rootMargin:'150px'});if(root.current)observer.observe(root.current);return()=>observer.disconnect();},[]);
 const playing=animated&&visible;
 const Demo=galleryDemos[id as keyof typeof galleryDemos];
 // SVGs render in an isolated image, so their IDs/styles cannot affect sibling cards.
 const markup=svg?.replace('</style>',`${playing?'':'* { animation-play-state: paused !important; }'} @media (prefers-reduced-motion: reduce) { * { animation-play-state: paused !important; } }</style>`);
 return <div ref={root} className="sleazy-gallery-preview" data-animated={playing} onPointerEnter={()=>{if(playing)setReplay(n=>n+1);}}
  onClick={event=>{if((event.target as Element).closest("button,input,label,[role=slider],[role=switch],[role=checkbox],[cmdk-item]"))event.stopPropagation();}}
  onKeyDown={event=>{if(event.target!==event.currentTarget)event.stopPropagation();}}>
  <Boundary><MotionConfig reducedMotion={playing?'never':'always'}>
   {markup?<img src={'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(markup)} width={96} height={96} alt={id.split('/')[1]+' loader'}/>:Demo && visible?<Demo key={replay}/>:<span className="text-xs opacity-40">Preview</span>}
  </MotionConfig></Boundary>
 </div>;
}
