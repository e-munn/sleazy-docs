"""Fetch vetted upstream source without running it or overwriting authored demos.
Usage: python3 scripts/import-gallery-source.py circle | kibo
After reviewing source changes: python3 scripts/build-gallery.py && npm run typecheck
"""
import urllib.request,pathlib,json,re,html,sys
root=pathlib.Path(__file__).resolve().parents[1]
def fetch(url):
 with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'SleazyDocs importer'}),timeout=30) as response:return response.read().decode()
if sys.argv[1]=='circle':
 page=fetch('https://circleloaders.dominikakissi.com/')
 assert 'https://creativecommons.org/publicdomain/zero/1.0/' in page,'Review license before importing'
 entries=re.findall(r'<pre id="src-([^"]+)"[^>]*><code[^>]*>(.*?)</code></pre>',page,re.S)
 assert len(entries)==24,'Upstream catalog changed; review before importing'
 for name,code in entries:
  assert re.fullmatch('[a-z0-9-]+',name)
  svg=html.unescape(re.sub('<[^>]+>','',code));assert svg.startswith('<svg') and '<script' not in svg
  (root/f'src/components/gallery/circle-loaders/{name}.svg').write_text(svg)
elif sys.argv[1]=='kibo':
 registry=json.loads(fetch('https://www.kibo-ui.com/r/registry.json'))
 manifest=json.loads((root/'src/sleazy/gallery-manifest.json').read_text())
 for entry in manifest:
  if entry['library']!='kibo':continue
  item=next(i for i in registry['items'] if i['name']==entry['name'])
  assert len(item['files'])==1,'Review added dependencies/files before importing'
  (root/f'src/components/gallery/kibo/{entry["name"]}/component.tsx').write_text(item['files'][0]['content'])
else:raise SystemExit('Choose circle or kibo; package libraries update through npm.')
print('Source updated. Review the diff, then build the gallery manifest; demos were preserved.')
