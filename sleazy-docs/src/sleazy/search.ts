export function searchItems<T extends {name:string}>(items:T[], query:string):T[] {
  const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if(!words.length)return [];
  return items.map(item=>{
    const name=item.name.toLowerCase();
    const parts=name.split(/[-\s_/]+/);
    const scores=words.map(word=>name.startsWith(word)?0:parts.some(part=>part.startsWith(word))?1:name.includes(word)?2:-1);
    return {item,rank:scores.includes(-1)?-1:scores.reduce<number>((a,b)=>a+b,0)};
  }).filter(match=>match.rank>=0).sort((a,b)=>a.rank-b.rank).map(match=>match.item);
}
