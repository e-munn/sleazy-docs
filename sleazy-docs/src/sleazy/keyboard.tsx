"use client";
import {useSyncExternalStore} from 'react';
import {HugeiconsIcon} from '@hugeicons/react';
import {CommandIcon} from '@hugeicons-pro/core-stroke-rounded';
const subscribe=()=>()=>{};
export const useMacKeyboard=()=>useSyncExternalStore(subscribe,()=>/Mac|iPhone|iPad/.test(navigator.userAgent),()=>false);
export function ModifierKey({size=12}:{size?:number}){return useMacKeyboard()?<HugeiconsIcon icon={CommandIcon} size={size} strokeWidth={2}/>:<span style={{fontSize:10}}>Ctrl</span>;}
