"use client";
import {useEffect,useMemo,useState} from 'react';
import {Grid,type Item} from './grid';
import {ImportPreview} from './import-preview';
import {TextLoader} from '../../../text-loaders/src/components/text-loader';
import {SLEAZY} from './sites';
type Data={job:{status:string;message:string;total:number;imported:number;skipped:number;retry_at:string|null};library:{name:string;origin:string};items:{id:string;source_url:string;preview_html:string;description:string;components:{name:string;registry_url:string|null}}[]};
export function ImportGallery({id}:{id:string}){
 const [data,setData]=useState<Data|null>(null);const [error,setError]=useState('');const [retrying,setRetrying]=useState(false);
 useEffect(()=>{let stopped=false;let timer:ReturnType<typeof setTimeout>;
  const load=async()=>{try{const response=await fetch(`${SLEAZY}/api/imports/${encodeURIComponent(id)}`,{cache:'no-store',credentials:'include'});if(!response.ok)throw new Error('Import status unavailable. Please refresh to retry.');const next=await response.json();if(!stopped){setData(next);setError('');if(['queued','running'].includes(next.job.status))timer=setTimeout(load,4000);}}catch(error){if(!stopped){setError(error instanceof Error?error.message:'Import unavailable');timer=setTimeout(load,15000);}}};void load();return()=>{stopped=true;clearTimeout(timer);};
 },[id,retrying]);
 const items=useMemo<Item[]>(()=>data?.items.map(row=>({id:row.id,name:row.components.name,file:row.components.name+'.tsx',deps:[],source:'',documentationUrl:row.source_url,registryUrl:row.components.registry_url??undefined,installCommand:row.components.registry_url?`npx shadcn@latest add ${row.components.registry_url}`:undefined,preview:<ImportPreview html={row.preview_html} name={row.components.name}/>}))??[],[data]);
 const busy=!error&&(!data||['queued','running'].includes(data.job.status));
 async function retry(){setRetrying(true);try{const response=await fetch(`${SLEAZY}/api/imports/${encodeURIComponent(id)}`,{method:'POST',credentials:'include'});const body=await response.json();if(!response.ok)setError(body.error??'Retry unavailable');}catch{setError('Could not retry. Please check your connection.');}finally{setRetrying(false);}}
 return <><section className="sleazy-import-status" aria-label="Library import">
  <h1>{data?.library.name??'Your new library'}</h1>
  <div role="status" aria-live="polite">{busy?<TextLoader text={data?.job.message||'Preparing your library…'} loading variant="drop"/>:<p>{error||data?.job.message}</p>}</div>
  {busy?<p>You can keep browsing. This import continues in the background.</p>:null}
  {data?.job.total?<p>{data.job.imported} ready · {data.job.total} discovered{data.job.skipped?` · ${data.job.skipped} unavailable`:''}</p>:null}
  {data&&['failed','paused'].includes(data.job.status)?<button className="sleazy-btn" disabled={retrying||Boolean(data.job.retry_at&&Date.parse(data.job.retry_at)>Date.now())} onClick={retry}>Retry import</button>:null}
 </section>{items.length?<><Grid libraryId={id} libraryName={data?.library.name} items={items}/><p className="sleazy-credit">Recreated previews based on public documentation. Copy prompts refer to the author’s source.</p></>:null}</>;
}
