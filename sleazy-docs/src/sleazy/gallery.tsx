import 'server-only';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import manifest from './gallery-manifest.json';
import {GalleryPreview} from './gallery-preview';
import {depsOf} from './source';
import type {Item} from './grid';
export const galleryLibraries:Record<string,string>={
 'ui-sdk.dev':'Vercel UI SDK',
 'base-ui.com':'Base UI','sonner.emilkowal.ski':'Sonner','vaul.emilkowal.ski':'Vaul','cmdk.paco.me':'cmdk','motion.dev':'Motion','circleloaders.dominikakissi.com':'Circle Loaders','www.kibo-ui.com':'Kibo UI',
};
export async function galleryItems(host:string):Promise<Item[]|null>{
 const rows=manifest.filter(row=>row.host===host);if(!rows.length)return null;
 return Promise.all(rows.map(async row=>{
  const entry=row as typeof row & {svg?:string;installCommand?:string};
  const files=[...row.files];
  // Bundle local support files recursively so copied demos reproduce the live card.
  const sources=new Map<string,string>();
  async function include(file:string){
   if(sources.has(file))return;
   const text=await readFile(join(/*turbopackIgnore: true*/process.cwd(),file),'utf8');sources.set(file,text);
   if(file.endsWith('.svg'))return;
   for(const match of text.matchAll(/from\s+["'](@\/[^"']+)["']/g)){
    const base=match[1].replace('@/','src/');
    for(const extension of ['.tsx','.ts']) {try{await include(base+extension);break;}catch(error){if((error as NodeJS.ErrnoException).code!=='ENOENT')throw error;}}
   }
  }
  for(const file of files)await include(file);
  let notice=`Source: ${row.sourceUrl}\nLicense: ${row.license}`;
  if(row.library==='kibo')notice+='\n'+await readFile(join(process.cwd(),'src/components/gallery/kibo/LICENSE.md'),'utf8');
  const source=entry.svg ? sources.get(entry.svg)! : `/* ${notice} */\n\n`+[...sources].map(([file,text])=>`/* ===== ${file} ===== */\n${text}`).join('\n\n');
  return {id:row.id,name:row.name,file:[...sources.keys()].join(', '),source,deps:[...new Set([...row.dependencies,...depsOf(source)])],installCommand:entry.installCommand,usage:row.usage,preview:<GalleryPreview id={row.id} svg={entry.svg?sources.get(entry.svg):undefined}/>};
 }));
}
