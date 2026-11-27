import {admin,backendReady} from '@/lib/backend/server';
import {ImportPreview} from './import-preview';
import 'server-only';
import {readFile} from 'node:fs/promises';
import {aiItems} from './ai-items';
import {shadcnItems} from './shadcn-items';
import {galleryItems} from './gallery';
import {importedItems} from './imported';
import {hatchItems} from '../../../hatch/src/app/items';
import {inklingItems} from '../../../text-loaders/src/app/items';
import {searchLibraries} from './search-libraries';
import type {Item} from './grid';
export async function allItems(ids:string[]):Promise<Item[]> {
 const groups=await Promise.all(ids.map(async id=>{
  let items:Item[]=[];
  if(id==='ai-elements')items=await aiItems();
  else if(id==='shadcn')items=await shadcnItems();
  else if(id==='inkling')items=await inklingItems('../text-loaders/src');
  else if(id==='hatch'){
   const css=(await Promise.all(['tile','svg','soft','funky','hatch-ui'].map(name=>readFile(`../hatch/src/app/${name}.css`,'utf8')))).join('\n');
   items=(await hatchItems('../hatch/src')).map(item=>({...item,preview:<div className="sleazy-hatch-preview"><style>{`@scope (.sleazy-hatch-preview) { ${css} }`}</style>{item.preview}</div>}));
  } else if(searchLibraries[id]) {
   const host=new URL(searchLibraries[id].url).pathname.split('/lib/')[1];
   if(host)items=await galleryItems(host)||await importedItems(host)||[];
  }
  if(!items.length&&backendReady()) {
    const {data}=await admin().from('imported_components').select('id,source_url,preview_html,components(name,registry_url)').eq('library_id',id).limit(1000);
    items=(data??[]).map(row=>{const component=(Array.isArray(row.components)?row.components[0]:row.components) as {name:string;registry_url:string|null};return {id:row.id,name:component.name,file:component.name+'.tsx',deps:[],source:'',documentationUrl:row.source_url,registryUrl:component.registry_url??undefined,installCommand:component.registry_url?`npx shadcn@latest add ${component.registry_url}`:undefined,preview:<ImportPreview html={row.preview_html} name={component.name}/>};});
  }
  return items.map(item=>({...item,id:item.id||`${id}/${item.name}`}));
 }));
 return groups.flat();
}
