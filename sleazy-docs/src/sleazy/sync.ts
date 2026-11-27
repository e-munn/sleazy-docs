"use client";
import {useEffect,useSyncExternalStore} from 'react';
import {SLEAZY} from './sites';
import {usePathname} from 'next/navigation';
import {storage,readStored} from './storage';
import {copyTraffic} from './traffic';
import {legacyId} from './component-id';

export const PREF_KEYS=['sleazy-theme','sleazy-copy','sleazy-size','sleazy-animation','sleazy-order','sleazy-tastes','sleazy-last-page'];
type User={id:string;email?:string};
type Preference={value:string;revision:number};
type Change={value:string;base:number|null};
type CopyEvent={id:string;componentId:string;mode:string;visitor?:string;trafficKind?:"visitor"|"agent";testRun?:string|null};
type Snapshot={configured:boolean;user:User|null;visitor:string;preferences:Record<string,Preference>;history:Record<string,number>;conflicts:string[]};
let account:{loading:boolean;configured:boolean;user:User|null;visitor?:string}={loading:true,configured:false,user:null};
const initial=account;
const listeners=new Set<()=>void>();
const subscribe=(fn:()=>void)=>(listeners.add(fn),()=>listeners.delete(fn));
export const useAccount=()=>useSyncExternalStore(subscribe,()=>account,()=>initial);
function announce(){listeners.forEach(fn=>fn());}
let running:Promise<void>|null=null;
let timer:ReturnType<typeof setTimeout>|undefined;
let mounted=0;

function migrateHistory() {
  if(storage.getItem('sleazy-history-v2')) return;
  const history:Record<string,number>={};
  const legacy=readStored<Record<string,Record<string,number>>>('sleazy-copied',{});
  for(const [path,counts] of Object.entries(legacy)) for(const [name,count] of Object.entries(counts)) {
    const id=legacyId(path,name,location.origin);
    if(id && Number.isSafeInteger(count) && count>0) history[id]=Math.min(count,100000);
  }
  storage.setItem('sleazy-history-v2',JSON.stringify(history),true);
  storage.setItem('sleazy-legacy-baseline',JSON.stringify(history),true);
}
export function personalHistory():Record<string,number> {migrateHistory();return readStored('sleazy-history-v2',{});}
export function recordPersonalCopy(id:string,mode:string) {
  const history=personalHistory();history[id]=(history[id]||0)+1;
  storage.setItem('sleazy-history-v2',JSON.stringify(history),true);
  const queue=readStored<CopyEvent[]>('sleazy-copy-outbox',[]);
  queue.push({...copyTraffic(),id:crypto.randomUUID(),componentId:id,mode,visitor:account.visitor});
  storage.setItem('sleazy-copy-outbox',JSON.stringify(queue.slice(-1000)),true);
  schedule();
  window.dispatchEvent(new CustomEvent('sleazy-copy-queued',{detail:{componentId:id}}));
}
function dirty(){return readStored<Record<string,Change>>('sleazy-sync-dirty',{});}
function revisions(){return readStored<Record<string,Preference>>('sleazy-sync-revisions',{});}
function schedule(){clearTimeout(timer);timer=setTimeout(()=>void synchronize(),500);}
async function api(path:string,body?:unknown) {
  return fetch(`${SLEAZY}${path}`,{credentials:'include',cache:'no-store',signal:AbortSignal.timeout(10000),...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
}
function apply(snapshot:Snapshot) {
  const old=readStored<{userId:string|null;visitor:string}>('sleazy-sync-owner',{userId:null,visitor:''});
  const switched=Boolean(old.userId && old.userId!==snapshot.user?.id);
  if(switched) {
    // Do not carry one account's private library groups/history into another account.
    for(const key of [...PREF_KEYS.filter(key=>!['sleazy-theme','sleazy-size'].includes(key)),'sleazy-sync-dirty','sleazy-sync-revisions','sleazy-history-v2','sleazy-legacy-baseline','sleazy-copy-outbox']) storage.removeItem(key);
  }
  const changes=dirty();
  for(const [key,entry] of Object.entries(snapshot.preferences)) {
    if(!PREF_KEYS.includes(key))continue;
    // A newer cloud revision wins a conflict; don't let an old/offline tab overwrite it.
    if(changes[key] && changes[key].base!==entry.revision) delete changes[key];
    if(!changes[key]) storage.setItem(key,entry.value,true);
  }
  storage.setItem('sleazy-sync-dirty',JSON.stringify(changes),true);
  storage.setItem('sleazy-sync-revisions',JSON.stringify(snapshot.preferences),true);
  storage.setItem('sleazy-sync-owner',JSON.stringify({userId:snapshot.user?.id??null,visitor:snapshot.visitor}),true);
  account={loading:false,configured:true,user:snapshot.user,visitor:snapshot.visitor};announce();
  window.dispatchEvent(new Event('sleazy-synced'));
}
export async function synchronize() {
  if(running) return running;
  running=(async()=>{
    try {
      migrateHistory();
      const response=await api('/api/state');
      if(!response.ok) {account={...account,loading:false,configured:response.status!==503?account.configured:false};announce();return;}
      const snapshot:Snapshot=await response.json();apply(snapshot);
      const changes=dirty();
      // First visit/account: seed missing fields only. Existing cloud values win.
      for(const key of PREF_KEYS) {const value=storage.getItem(key);if(value!==null && !snapshot.preferences[key] && !changes[key])changes[key]={value,base:null};}
      const legacy=readStored<Record<string,number>>('sleazy-legacy-baseline',{});
      if(Object.keys(changes).length || Object.keys(legacy).length) {
        const saved=await api('/api/state',{changes,legacy});
        if(!saved.ok)return;
        const result:Snapshot=await saved.json();
        const current=dirty();
        for(const [key,value] of Object.entries(changes)) {
          if(current[key]?.value===value.value && current[key]?.base===value.base) delete current[key];
          else if(current[key] && !result.conflicts.includes(key)) current[key].base=result.preferences[key]?.revision??null;
        }
        storage.setItem('sleazy-sync-dirty',JSON.stringify(current),true);
        storage.removeItem('sleazy-legacy-baseline');
        apply(result);
        if(Object.keys(current).length) schedule();
      }
      // Keep unacknowledged events until success; event UUIDs make retries safe.
      for(const event of [...readStored<CopyEvent[]>('sleazy-copy-outbox',[])]) {
        if(event.visitor && event.visitor!==account.visitor) continue;
        const sent=await api('/api/copies',{id:event.id,componentId:event.componentId,mode:event.mode,trafficKind:event.trafficKind||"visitor",testRun:event.testRun||null});
        if(!sent.ok && sent.status!==404)break;
        const latest=readStored<CopyEvent[]>('sleazy-copy-outbox',[]).filter(item=>item.id!==event.id);
        storage.setItem('sleazy-copy-outbox',JSON.stringify(latest),true);
        if(sent.ok){
          const result=await sent.json();
          if(typeof result.copies==='number') window.dispatchEvent(new CustomEvent('sleazy-copy-confirmed',{detail:{componentId:event.componentId,copies:result.copies,pending:latest.filter(item=>item.componentId===event.componentId).length}}));
        }
      }
      const pending=readStored<CopyEvent[]>('sleazy-copy-outbox',[]).filter(event=>!event.visitor||event.visitor===account.visitor);
      if(!pending.length) {
        const fresh=await api('/api/state');
        if(fresh.ok) {
          const state:Snapshot=await fresh.json();
          // A copy may have happened while the refresh was in flight. Preserve its optimistic count.
          const history={...state.history};
          for(const event of readStored<CopyEvent[]>('sleazy-copy-outbox',[])) if(!event.visitor || event.visitor===state.visitor) history[event.componentId]=Math.max(history[event.componentId]||0,personalHistory()[event.componentId]||0);
          storage.setItem('sleazy-history-v2',JSON.stringify(history),true);
          apply(state);window.dispatchEvent(new Event('sleazy-counts-updated'));
        }
      }
    } catch {account={...account,loading:false};announce();}
  })().finally(()=>{running=null;});
  return running;
}
export function Sync() {
  const pathname=usePathname();
  useEffect(()=>{
    let active=true;
    copyTraffic();
    void synchronize().then(()=>{if(active && !["/account","/about","/resume"].includes(pathname)) storage.setItem("sleazy-last-page",location.origin+pathname);});
    return()=>{active=false;};
  },[pathname]);
  useEffect(()=>{
    if(mounted++)return()=>{mounted--;};
    migrateHistory();
    const changed=(event:globalThis.Event)=>{
      const detail=(event as CustomEvent<{key:string;value:string}>).detail;
      if(!detail || !PREF_KEYS.includes(detail.key))return;
      const changes=dirty();changes[detail.key]={value:detail.value,base:revisions()[detail.key]?.revision??null};
      storage.setItem('sleazy-sync-dirty',JSON.stringify(changes),true);schedule();
    };
    const visible=()=>{if(document.visibilityState==='visible')void synchronize();};
    const stored=(event:StorageEvent)=>{if(event.key){storage.invalidate(event.key);window.dispatchEvent(new Event('sleazy-synced'));}};
    window.addEventListener('sleazy-local-change',changed as EventListener);
    window.addEventListener('online',visible);window.addEventListener('storage',stored);
    document.addEventListener('visibilitychange',visible);
    // Keep a last-gallery record; an explicit /resume route restores it without hijacking links.
    void synchronize();
    const retry=setInterval(visible,60000);
    return()=>{mounted--;clearInterval(retry);clearTimeout(timer);window.removeEventListener('sleazy-local-change',changed as EventListener);window.removeEventListener('online',visible);window.removeEventListener('storage',stored);document.removeEventListener('visibilitychange',visible);};
  },[]);
  return null;
}
