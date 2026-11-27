// Storage is an enhancement: blocked cookies, private mode and quota errors must not break UI.
const memory=new Map<string,string>();
export const storage={
  getItem(key:string):string|null {
    if(memory.has(key)) return memory.get(key)!;
    try{return typeof window==='undefined'?null:window.localStorage.getItem(key);}catch{return null;}
  },
  setItem(key:string,value:string,quiet=false) {
    memory.set(key,value);
    try {window.localStorage.setItem(key,value);}catch{}
    if(!quiet && typeof window!=='undefined') window.dispatchEvent(new CustomEvent('sleazy-local-change',{detail:{key,value}}));
  },
  removeItem(key:string) {memory.delete(key);try{window.localStorage.removeItem(key);}catch{}},
  invalidate(key:string) {memory.delete(key);},
};
export function readStored<T>(key:string,fallback:T):T {try{return JSON.parse(storage.getItem(key)||'null')??fallback;}catch{return fallback;}}
