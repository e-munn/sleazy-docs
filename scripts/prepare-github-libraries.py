"""Export standalone source + demo repositories; never copies credentials or licensed app UI."""
from pathlib import Path
import json,shutil
root=Path(__file__).resolve().parents[1]
for source,target,title in [('text-loaders','text-loaders','Text Loaders'),('hatch','hatch-ui','Hatch UI')]:
 src=root/source;dst=root/'github-ready'/target;dst.mkdir(parents=True,exist_ok=True)
 shutil.copytree(src/'src',dst/'src',dirs_exist_ok=True)
 for name in ['tsconfig.json','next-env.d.ts','postcss.config.mjs']:
  if (src/name).exists():shutil.copy2(src/name,dst/name)
 package=json.loads((src/'package.json').read_text());package['name']=target;package['dependencies'].pop('sleazy-docs',None);package['dependencies'].pop('three',None);package['devDependencies'].pop('@types/three',None)
 package['description']= 'React text loading animations.' if source=='text-loaders' else 'CSS hatch patterns and React UI components.'
 # Pin the export's dependency versions to the versions already installed and tested.
 for group in ['dependencies','devDependencies']:
  for name in package[group]:
   installed=root/'node_modules'/name/'package.json'
   if installed.exists():package[group][name]=json.loads(installed.read_text())['version']
 (dst/'package.json').write_text(json.dumps(package,indent=2)+'\n')
 (dst/'next.config.ts').write_text('import type {NextConfig} from "next";\nconst config:NextConfig={turbopack:{root:process.cwd()}};\nexport default config;\n')
 (dst/'.gitignore').write_text('node_modules/\n.next/\nout/\n.vercel/\n.env*\n!.env.example\n*.tsbuildinfo\n.DS_Store\n.npmrc\n')
 (dst/'src/app/layout.tsx').write_text('import "./globals.css";\nexport const metadata={title:'+json.dumps(title)+'};\nexport default function Layout({children}:{children:React.ReactNode}){return <html lang="en" className="dark"><body>{children}</body></html>;}\n')
 if source=='text-loaders':
  (dst/'src/app/items.tsx').unlink()
  (dst/'src/app/page.tsx').write_text('import {TextLoader,type Variant} from "../components/text-loader";\nconst variants:Variant[]=["dot","goo","scramble","block","underline","drop","typewriter","fill","shimmer","breathe","ripple"];\nexport default function Page(){return <main style={{padding:40,maxWidth:1000,margin:"auto"}}><h1>Text Loaders</h1><p>Loading animations inside the text.</p><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:20}}>{variants.map(variant=><section key={variant} style={{border:"1px solid #333",padding:30,borderRadius:12}}><h2 style={{fontSize:14,color:"#aaa"}}>{variant}</h2><TextLoader text="Loading" loading variant={variant}/></section>)}</div></main>;}\n')
  usage='Copy `src/components/text-loader.tsx` and `text-loader.css` into your React project. The component imports its CSS.\n\n```tsx\n<TextLoader text="Loading" loading variant="shimmer" />\n```\n\nVariants: dot, goo, scramble, block, underline, drop, typewriter, fill, shimmer, breathe, ripple.'
 else:
  (dst/'src/app/page.tsx').write_text('import {hatchItems} from "./items";\nexport default async function Page(){const items=await hatchItems();return <main style={{padding:40,maxWidth:1100,margin:"auto"}}><h1>Hatch UI</h1><p>Architectural hatch patterns for interfaces.</p><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:20}}>{items.map(item=><section key={item.name} style={{border:"1px solid #333",padding:24,borderRadius:12}}><h2 style={{fontSize:14,color:"#aaa"}}>{item.name}</h2><div style={{minHeight:120,display:"grid",placeItems:"center"}}>{item.preview}</div></section>)}</div></main>;}\n')
  usage='Patterns live in `src/app/tile.css`, `svg.css`, `soft.css`, and `funky.css`. React components live in `src/components/ui`. Their hatch states and motion are in `src/app/hatch-ui.css`.\n\nCopy the patterns alone for plain CSS, or use the React components with the dependencies and Tailwind setup in this demo.'
  shutil.copy2(root/'node_modules/shadcn/LICENSE.md',dst/'THIRD_PARTY_SHADCN_LICENSE.md')
 (dst/'README.md').write_text(f'# {title}\n\nPrepared for `e-munn/{target}`. This folder is a standalone source repository and demo; no Sleazy Docs checkout or private icon token is required.\n\n## Run locally\n\nRequires Node.js 20.9+ and npm.\n\n```sh\nnpm ci\nnpm run dev\n```\n\n```sh\nnpm run typecheck\nnpm run build\n```\n\n## Use the components\n\n{usage}\n\n## Publication status\n\nNot published to GitHub or npm yet. Select a license for original code before an open-source release; no license grant is implied by this preparation. Dependency licenses remain their own.\n')
print('Prepared github-ready/text-loaders and github-ready/hatch-ui')
