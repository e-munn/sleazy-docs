import catalog from './library-directory.json';

export type KnownLibrary = {id:string;name:string;origin:string;galleryPath?:string;repo?:string;handle?:string;aliases?:string[]};
export const libraryDirectory: KnownLibrary[] = catalog;
const host = (url:URL) => url.hostname.toLowerCase().replace(/^www\./,'');

// Match exact domains, never lookalike suffixes. Shared documentation hosts are
// resolved by path so React Aria and React Spectrum stay separate libraries.
export function findKnownLibrary(input:string):KnownLibrary|undefined {
  let url:URL;
  try {url=new URL(input);} catch {return;}
  if(!['https:','http:'].includes(url.protocol) || url.username || url.password)return;
  if(host(url)==='github.com'){
    const repo=url.pathname.split('/').filter(Boolean).slice(0,2).join('/').replace(/\.git$/,'').toLowerCase();
    return libraryDirectory.find(library=>library.repo?.toLowerCase()===repo);
  }
  const matches=libraryDirectory.flatMap(library=>[library.origin,...library.aliases??[]].flatMap(address=>{
    const canonical=new URL(address);
    if(host(url)!==host(canonical))return [];
    const path=canonical.pathname.replace(/\/$/,'');
    const exactPath=!path || url.pathname===path || url.pathname.startsWith(path+'/');
    return [{library,score:exactPath?path.length+1:0}];
  }));
  matches.sort((a,b)=>b.score-a.score);
  if(matches[0]?.score)return matches[0].library;
  const ids=new Set(matches.map(match=>match.library.id));
  return ids.size===1?matches[0].library:undefined;
}

export const libraryLabel=(library:KnownLibrary)=>library.handle || library.repo || library.name;

export function libraryForLink(input:string, siteOrigin:string):KnownLibrary|undefined {
  let url:URL;
  try {url=new URL(input);}catch{return;}
  if(url.origin===siteOrigin){
    const local=libraryDirectory.find(library=>library.galleryPath===url.pathname || `/imports/${library.id}`===url.pathname);
    if(local)return local;
  }
  return findKnownLibrary(input);
}

// A remote catalog can lag a bundled gallery. Keep the bundled identity and route.
export function mergeLibraryDirectory(remote: KnownLibrary[]): KnownLibrary[] {
  const merged = new Map(remote.map(library => [library.id, library]));
  for (const library of libraryDirectory) merged.set(library.id, {...merged.get(library.id), ...library});
  return [...merged.values()];
}

export function matchesLibrary(library: KnownLibrary, query: string): boolean {
  if (findKnownLibrary(query)?.id === library.id) return true;
  const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
  const term = normalize(query);
  return [library.name, library.id, library.repo, library.handle, library.origin, ...library.aliases ?? []]
    .some(value => Boolean(value && normalize(value).includes(term)));
}
