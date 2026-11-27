const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const ts=require('typescript');
const mod={exports:{}};new Function('exports','require',ts.transpileModule(fs.readFileSync(__dirname+'/../src/sleazy/ranking.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(mod.exports,()=>({copyCount:()=>0}));
const {arrange}=mod.exports;
const items=[{id:'shadcn/button',name:'button'},{id:'hatch/button',name:'button'},{id:'ai-elements/message',name:'message'}];
test('Auto uses stable IDs across libraries with identical component names',()=>{assert.equal(arrange(items,'auto',{'hatch/button':4},null,null)[0].id,'hatch/button');});
test('actual personal usage takes priority over AI suggestions',()=>{assert.equal(arrange(items,'auto',{'hatch/button':4},['shadcn/button','hatch/button'],null)[0].id,'hatch/button');});
test('Popular uses global counts and does not substitute personal history',()=>{assert.equal(arrange(items,'popular',{'hatch/button':4},null,{'ai-elements/message':8})[0].id,'ai-elements/message');});
test('ranking a library uses the same IDs and preserves inputs',()=>{const local=items.slice(0,2);assert.equal(arrange(local,'auto',{'hatch/button':4},null,null)[0].id,'hatch/button');assert.equal(local[0].id,'shadcn/button');});
