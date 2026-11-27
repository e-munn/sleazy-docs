const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const ts=require('typescript');const {createRequire}=require('node:module');
const file=__dirname+'/../src/sleazy/library-directory.ts';const mod={exports:{}};
new Function('exports','require',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText)(mod.exports,createRequire(file));
const {libraryDirectory,findKnownLibrary}=mod.exports;
test('50 unique libraries, all canonical URLs recognized',()=>{
 assert.equal(libraryDirectory.length,50);assert.equal(new Set(libraryDirectory.map(x=>x.id)).size,50);
 for(const lib of libraryDirectory)assert.equal(findKnownLibrary(lib.origin)?.id,lib.id);
});
test('deep links, www and historical domain aliases',()=>{
 for(const [url,id] of [['https://www.mantine.dev/core/button/?q=x','mantine'],['https://nextui.org/docs','heroui'],['https://primereact.org/button','primereact'],['https://ui.shadcn.com/docs/components/button','shadcn']])assert.equal(findKnownLibrary(url)?.id,id);
});
test('shared host keeps React Aria distinct from Spectrum',()=>{
 assert.equal(findKnownLibrary('https://react-spectrum.adobe.com/react-aria/Button.html')?.id,'react-aria');
 assert.equal(findKnownLibrary('https://react-spectrum.adobe.com/react-spectrum/Button.html')?.id,'react-spectrum');
});
test('lookalike domains, credentials and non-web protocols never match',()=>{
 for(const url of ['https://mantine.dev.example.com','https://evil.test/mantine.dev','https://mantine.dev@evil.test','https://user@mantine.dev','file://mantine.dev','not a url'])assert.equal(findKnownLibrary(url),undefined);
});
test('recognition does not claim new libraries have imported previews',()=>{
 assert.equal(findKnownLibrary('https://mantine.dev').galleryPath,undefined);
 assert.equal(findKnownLibrary('https://ui.shadcn.com').galleryPath,'/shadcn');
});
test('repository names and source URLs resolve for saved galleries and pasted repos',()=>{
 const {libraryForLink,libraryLabel}=mod.exports;
 assert.equal(libraryLabel(libraryForLink('https://sleazydocs.com/ai','https://sleazydocs.com')),'vercel/ai-elements');
 assert.equal(findKnownLibrary('https://github.com/mantinedev/mantine/tree/master')?.id,'mantine');
 assert.equal(libraryForLink('https://other.example/ai','https://sleazydocs.com'),undefined);
 assert.equal(libraryLabel(findKnownLibrary('https://hatch.sleazydocs.com')),'e-munn/hatch-ui');
});
