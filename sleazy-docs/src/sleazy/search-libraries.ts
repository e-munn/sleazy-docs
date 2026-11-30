import {libraryDirectory,libraryLabel} from './library-directory';
import {SLEAZY,INKLING,HATCH} from './sites';
export const searchLibraries:Record<string,{name:string;url:string}>={
 'ai-elements':{name:'Vercel AI SDK',url:SLEAZY+'/ai'},
 'ui-sdk':{name:'Vercel UI SDK',url:SLEAZY+'/lib/ui-sdk.dev'},
 shadcn:{name:'shadcn/ui',url:SLEAZY+'/shadcn'},
 inkling:{name:'Text Loaders',url:SLEAZY+'/inkling'},
 hatch:{name:'Hatch UI',url:SLEAZY+'/hatch'},
 ...Object.fromEntries([
 ['magicui','Magic UI','magicui.design'],['aceternity','Aceternity UI','ui.aceternity.com'],['reactbits','React Bits','reactbits.dev'],
 ['baseui','Base UI','base-ui.com'],['sonner','Sonner','sonner.emilkowal.ski'],['vaul','Vaul','vaul.emilkowal.ski'],['cmdk','cmdk','cmdk.paco.me'],['motion','Motion','motion.dev'],['circle-loaders','Circle Loaders','circleloaders.dominikakissi.com'],['kibo','Kibo UI','www.kibo-ui.com'],
 ].map(([id,name,host])=>[id,{name,url:SLEAZY+'/lib/'+host}]))
};

for (const [id, library] of Object.entries(searchLibraries)) { const known=libraryDirectory.find(row=>row.id===id); if(known) library.name=libraryLabel(known); }
