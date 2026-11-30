const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const ts=require('typescript');
const mod={exports:{}};new Function('exports',ts.transpileModule(fs.readFileSync(__dirname+'/../src/sleazy/curated-kit.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(mod.exports);
const {parseCuratedKit,DEFAULT_LIBRARY_IDS}=mod.exports;const known={shadcn:{},motion:{}};
test('new Mine includes Vercel UI SDK alongside AI SDK',()=>assert.deepEqual(DEFAULT_LIBRARY_IDS,['shadcn','ai-elements','ui-sdk','inkling','motion']));
test('curated links preserve order, deduplicate and exclude unknown libraries',()=>assert.deepEqual(parseCuratedKit(new URLSearchParams('preset=motion,unknown,shadcn,motion&name=For+Sam'),known),{ids:['motion','shadcn'],name:'For Sam'}));
test('invalid links do not import anything',()=>assert.equal(parseCuratedKit(new URLSearchParams('preset=constructor,unknown'),known),null));
const {aboutEntry}=mod.exports;
test('About keeps import parameters on entry but uses a read-only kit preview',()=>{
 const entry=aboutEntry(new URLSearchParams('preset=motion,shadcn&name=For+Josh'),known);
 assert.equal(entry.kitName,'For Josh');
 assert.equal(new URLSearchParams(entry.href.slice(2)).get('preset'),'motion,shadcn');
 assert.equal(new URLSearchParams(entry.preview.slice(2)).get('preset'),null);
 assert.equal(new URLSearchParams(entry.preview.slice(2)).get('libraries'),'motion,shadcn');
});
test('About rejects external and recursive return destinations',()=>{
 for(const from of ['https://example.com','//example.com','/\\example.com','/about','/about?preset=motion'])assert.equal(aboutEntry(new URLSearchParams({from}),known).href,'/');
 assert.equal(aboutEntry(new URLSearchParams({from:'/shadcn?q=button'}),known).href,'/shadcn?q=button');
});
test('fresh Mine import is stable on effect replay and preserves a different existing Mine',()=>{
 const {curatedKitTarget}=mod.exports;
 const libraries={shadcn:{url:'/shadcn'},motion:{url:'/motion'}};
 assert.equal(curatedKitTarget(['shadcn'],undefined,libraries,true),'mine');
 assert.equal(curatedKitTarget(['shadcn'],['/shadcn'],libraries,false),'mine');
 assert.equal(curatedKitTarget(['shadcn'],['/motion'],libraries,false),'shared-shadcn');
});
