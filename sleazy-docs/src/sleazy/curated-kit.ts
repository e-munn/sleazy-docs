export const DEFAULT_LIBRARY_IDS=['shadcn','ai-elements','ui-sdk','inkling','motion'];
export function parseCuratedKit(params:URLSearchParams,known:Record<string,{name:string;url:string}>) {
 const raw=params.get('preset');if(!raw)return null;
 const ids=[...new Set(raw.split(','))].filter(id=>Object.hasOwn(known,id)).slice(0,20);
 if(!ids.length)return null;
 return {ids,name:(params.get('name')||'Shared kit').trim().slice(0,60)||'Shared kit'};
}

// Shared About links preview a kit without importing it until the visitor enters.
export function aboutEntry(params: URLSearchParams, known: Record<string,{name:string;url:string}>) {
  const kit = parseCuratedKit(params, known);
  if (kit) {
    const entry = new URLSearchParams({preset:kit.ids.join(','),name:kit.name});
    const preview = new URLSearchParams({libraries:kit.ids.join(','),kit:kit.name});
    return {href:`/?${entry}`,preview:`/?${preview}`,kitName:kit.name};
  }
  const from = params.get('from');
  // Never turn a shared marketing link into an external redirect or an About loop.
  const safe = from?.startsWith('/') && !from.startsWith('//') && !from.includes('\\') && !/^\/about(?:[/?#]|$)/.test(from);
  return {href:safe&&from?from:'/',preview:safe&&from?from:'/',kitName:null};
}

export function curatedKitTarget(ids:string[], mineHrefs:string[]|undefined, known:Record<string,{url:string}>, fresh:boolean) {
  const matchesMine=mineHrefs?.length===ids.length && ids.every((id,index)=>mineHrefs[index]===known[id].url);
  return fresh||matchesMine?'mine':`shared-${ids.join('-')}`;
}
