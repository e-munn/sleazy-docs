const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const ts=require('typescript');
const mod={exports:{}};new Function('exports',ts.transpileModule(fs.readFileSync(__dirname+'/../src/sleazy/search.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(mod.exports);
const {searchItems}=mod.exports;
test('search prioritizes name prefix then word prefix then substring',()=>assert.deepEqual(searchItems(['mybutton','icon-button','button-group'].map(name=>({name})),'button').map(x=>x.name),['button-group','icon-button','mybutton']));
test('search ignores case and whitespace and requires every query word',()=>assert.deepEqual(searchItems([{name:'Button-group'},{name:'button'}],'  BUTTON group  '),[{name:'Button-group'}]));
test('blank and absent matches return no results',()=>{assert.deepEqual(searchItems([{name:'button'}],' '),[]);assert.deepEqual(searchItems([{name:'button'}],'toast'),[]);});
