"""Fetch pinned copies of public registry components for local, reviewable demos."""
import concurrent.futures, json, pathlib, urllib.request
ROOT = pathlib.Path(__file__).resolve().parents[1]
LIBRARIES = {
 'magicui': ('magicui.design', 'https://magicui.design/r/', ['marquee','border-beam','shine-border','number-ticker','word-rotate','blur-fade','dot-pattern','shimmer-button']),
 'aceternity': ('ui.aceternity.com', 'https://ui.aceternity.com/registry/', ['background-beams','background-gradient','text-generate-effect','typewriter-effect','wobble-card','hover-border-gradient','moving-border','bento-grid']),
 'reactbits': ('reactbits.dev', 'https://reactbits.dev/r/', ['BlurText-TS-TW','ShinyText-TS-TW','GradientText-TS-TW','CountUp-TS-TW','FadeContent-TS-TW','ClickSpark-TS-TW','StarBorder-TS-TW','TiltedCard-TS-TW']),
}
def fetch(task):
 lib,host,base,name=task
 url=base+name+'.json'
 req=urllib.request.Request(url, headers={'User-Agent':'Sleazy-Docs/1.0'})
 with urllib.request.urlopen(req, timeout=30) as res: data=json.load(res)
 if not data.get('files'): raise ValueError('No source: '+url)
 directory=ROOT/'src/components/imported'/lib/name
 directory.mkdir(parents=True, exist_ok=True)
 # Preserve registry metadata and original source for attribution and repeatability.
 (directory/'registry.json').write_text(json.dumps(data,indent=2)+'\n')
 files=[]
 for f in data['files']:
  if 'content' not in f: continue
  filename=pathlib.Path(f['path']).name
  if pathlib.Path(filename).suffix not in ('.tsx','.ts','.css','.jsx','.js'): continue
  content=f['content'].replace('from "framer-motion"','from "motion/react"').replace("from 'framer-motion'", "from 'motion/react'")
  if lib == 'aceternity' and name == 'moving-border':
   content=content.replace('useRef<any>()', 'useRef<SVGRectElement | null>(null)')
  (directory/filename).write_text(content)
  files.append(str((directory/filename).relative_to(ROOT)))
 css=[]
 for key,values in data.get('css',{}).items():
  css.append(key+' {\n'+'\n'.join('  '+selector+' { '+'; '.join(prop+': '+str(value) for prop,value in rules.items())+'; }' for selector,rules in values.items())+'\n}')
 theme=data.get('cssVars',{}).get('theme',{})
 if theme: css.insert(0,'@theme inline {\n'+'\n'.join('  --'+key+': '+value+';' for key,value in theme.items())+'\n}')
 if css:
  (directory/'animation.css').write_text('\n'.join(css)+'\n')
  files.append(str((directory/'animation.css').relative_to(ROOT)))
 return dict(library=lib,host=host,name=name,title=data.get('title',name),url=url,files=files,demo=str((directory/'demo.tsx').relative_to(ROOT)),dependencies=data.get('dependencies',[]),registryDependencies=data.get('registryDependencies',[]),css=data.get('css',{}),cssVars=data.get('cssVars',{}))
if __name__=='__main__':
 tasks=[(lib,host,base,name) for lib,(host,base,names) in LIBRARIES.items() for name in names]
 with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
  rows=list(pool.map(fetch,tasks))
 (ROOT/'src/sleazy/imported-manifest.json').write_text(json.dumps(rows,indent=2)+'\n')
 for r in rows: print(r['library'],r['name'],r['dependencies'],r['registryDependencies'],list(r['css']))
