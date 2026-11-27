type TasteKit={name:string;libraries:{name:string;href:string;role?:string}[]};
function source(href:string){
 try {
  const url=new URL(href);
  if(url.pathname.startsWith('/lib/'))return 'https://'+decodeURIComponent(url.pathname.slice(5));
  const internal=['sleazydocs.com','127.0.0.1','localhost'].includes(url.hostname);
  if(internal&&url.pathname==='/shadcn')return 'https://ui.shadcn.com/docs';
  if(internal&&url.pathname==='/ai'&&(url.port===''||url.port==='5174'))return 'https://ai-sdk.dev/elements';
  return href;
 }catch{return href;}
}
export function tasteKitPrompt(kit:TasteKit){
 return [
  `Use this taste kit: ${kit.name}.`,
  'Build with the following component libraries. Read their official documentation and reuse their actual implementations. Match the supplied styling, interactions, and animations.',
  ...kit.libraries.map((lib,index)=>`${index+1}. ${lib.name}${lib.role?` — ${lib.role}`:''}\n   Docs/source: ${source(lib.href)}\n   Sleazy gallery: ${lib.href}`),
  'Prefer these libraries when choosing components. Do not substitute a different library or invent a lookalike without explaining the need. Respect accessibility, reduced motion, dependencies, and licenses. If source or access is unavailable, say so before proceeding.',
 ].join('\n\n');
}
