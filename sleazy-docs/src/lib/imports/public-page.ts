import 'server-only';
import {lookup} from 'node:dns/promises';
import {isIP} from 'node:net';
import {Agent,fetch as request} from 'undici';
import {parse} from 'parse5';

export function publicAddress(address:string) {
 if(isIP(address)===6)return /^[23][0-9a-f]{3}:/i.test(address) && !/^2001:db8:/i.test(address);
 const [a,b]=address.split('.').map(Number);
 return isIP(address)===4 && a!==0 && a!==10 && a!==127 && a!==169 && a!==192 && a<224 && !(a===172&&b>=16&&b<=31) && !(a===100&&b>=64&&b<=127) && !(a===198&&(b===18||b===19));
}
export function publicUrl(input:string) {
 const url=new URL(input);
 if(url.protocol!=='https:' || url.username || url.password || (url.port&&url.port!=='443') || !url.hostname.includes('.') || url.href.length>2048)throw new Error('Use a public HTTPS library URL.');
 url.hash='';return url;
}
export async function publicPage(input:string):Promise<{text:string;url:string}> {
 let url=publicUrl(input);
 for(let redirect=0;redirect<4;redirect++){
  const addresses=await lookup(url.hostname,{all:true});
  if(!addresses.length || addresses.some(row=>!publicAddress(row.address)))throw new Error('Public library URLs only.');
  // Pin the checked address so DNS rebinding cannot reach internal services.
  const chosen=addresses[0];
  const agent=new Agent({connect:{lookup:((_host:unknown, options:{all?:boolean},callback:Function)=> options.all?callback(null,[chosen]):callback(null,chosen.address,chosen.family)) as never}});
  try {
   const response=await request(url,{dispatcher:agent,redirect:'manual',signal:AbortSignal.timeout(12000),headers:{'user-agent':'SleazyDocs-Importer/1.0','accept':'text/html,application/json,application/xml,text/plain'}});
   if(response.status>=300&&response.status<400){const location=response.headers.get('location');await response.body?.cancel();if(!location)throw new Error('Invalid redirect');url=publicUrl(new URL(location,url).href);continue;}
   if(!response.ok)throw new Error(`Source returned ${response.status}`);
   const reader=response.body?.getReader();if(!reader)throw new Error('Empty source');
   const chunks:Uint8Array[]=[];let bytes=0;
   while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>2_000_000){await reader.cancel();throw new Error('Source page is too large.');}chunks.push(value);}
   return {text:Buffer.concat(chunks).toString('utf8'),url:url.href};
  } finally {await agent.close();}
 }
 throw new Error('Too many source redirects');
}
type Node={nodeName:string;value?:string;attrs?:{name:string;value:string}[];childNodes?:Node[]};
export function pageEvidence(html:string,base:string){
 const root=parse(html) as Node;const links:{url:string;name:string}[]=[];const snippets:string[]=[];let title='';let description='';
 const content=(node:Node):string=>['script','style','nav','footer'].includes(node.nodeName)?'':node.value??node.childNodes?.map(content).join(' ')??'';
 const walk=(node:Node)=>{
  const attr=(name:string)=>node.attrs?.find(a=>a.name===name)?.value;
  if(node.nodeName==='title')title=content(node).trim();
  if(node.nodeName==='meta'&&attr('name')==='description')description=attr('content')??'';
  if(node.nodeName==='pre')snippets.push(content(node).trim());
  if(node.nodeName==='a'&&attr('href')){try{const url=new URL(attr('href')!,base);if(url.protocol==='https:')links.push({url:url.href,name:content(node).trim()});}catch{}}
  node.childNodes?.forEach(walk);
 };walk(root);
 return {title,description,links,snippets:snippets.join('\n\n').slice(0,14000),text:content(root).replace(/\s+/g,' ').slice(0,12000)};
}
export type Candidate={name:string;url:string;registry?:boolean;rawSource?:boolean;description?:string};
export async function discover(source:string):Promise<Candidate[]> {
 // This library publishes self-contained examples, while its website links use query parameters.
 if(new URL(source).hostname==='transitions.dev'){
  const listing=JSON.parse((await publicPage('https://api.github.com/repos/Jakubantalik/transitions.dev/contents/transitions?ref=main')).text);
  if(!Array.isArray(listing))throw new Error('Public transition index unavailable');
  return listing.filter(row=>row.type==='dir'&&/^[a-z0-9-]+$/.test(row.name)).map(row=>({name:row.name,url:`https://raw.githubusercontent.com/Jakubantalik/transitions.dev/main/transitions/${row.name}/index.html`,rawSource:true}));
 }
 const home=await publicPage(source);const evidence=pageEvidence(home.text,home.url);const origin=new URL(home.url).origin;
 for(const path of ['/r/registry.json','/registry.json','/api/registry/registry.json','/r/index.json']){
  try{
   const {text}=await publicPage(origin+path);const json=JSON.parse(text);const rows=Array.isArray(json)?json:json.items;
   if(!Array.isArray(rows))continue;
   const directory=path==='/registry.json'?'/registry/':path.slice(0,path.lastIndexOf('/')+1);
   const candidates=rows.filter(row=>typeof row.name==='string'&&(!row.type||['registry:ui','registry:component','registry:block'].includes(row.type))).map(row=>({name:row.name,url:origin+directory+encodeURIComponent(row.name)+'.json',registry:true,description:typeof row.description==='string'?row.description:''}));
   if(candidates.length)return candidates.slice(0,1000);
  }catch{}
 }
 const links=[...evidence.links];
 try{const sitemap=await publicPage(origin+'/sitemap.xml');for(const match of sitemap.text.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g))links.push({url:match[1],name:''});}catch{}
 const result=new Map<string,Candidate>();
 for(const link of links){
  try {const url=new URL(link.url);url.hash='';url.search='';
   if(url.origin!==origin||!/(?:components|transitions|primitives|loaders)\/[^/]+/i.test(url.pathname)||/\b(pro|pricing|login|signup)\b/i.test(url.pathname))continue;
   const slug=url.pathname.replace(/\/index\.html$/,'').replace(/\/$/,'').split('/').pop()!.replace(/\.html$/,'');
   if(['index','getting-started','installation','overview'].includes(slug))continue;
   result.set(url.href,{name:slug,url:url.href});
  }catch{}
 }
 return [...result.values()].slice(0,1000);
}
