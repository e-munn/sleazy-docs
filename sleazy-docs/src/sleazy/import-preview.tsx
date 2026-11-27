"use client";
import {useEffect,useState} from 'react';
import {setting} from './settings';
export function ImportPreview({html,name}:{html:string;name:string}){
 const [staticPreview,setStatic]=useState(false);
 useEffect(()=>{const update=()=>setStatic(setting('animation')==='static');update();window.addEventListener('sleazy-local-change',update);return()=>window.removeEventListener('sleazy-local-change',update);},[]);
 const policy="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src 'none'; connect-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'";
 const document=`<!doctype html><html><head><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;min-height:100%;font-family:system-ui}body{display:grid;place-items:center} @media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}} ${staticPreview?'*,*::before,*::after{animation:none!important;transition:none!important}':''}</style></head><body>${html}</body></html>`;
 return <iframe title={`${name} recreated preview`} sandbox="allow-scripts" referrerPolicy="no-referrer" srcDoc={document} style={{width:420,height:260,border:0,pointerEvents:'none'}} tabIndex={-1}/>;
}
