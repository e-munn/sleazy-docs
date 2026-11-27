const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const moduleCopy = { exports: {} };
new Function('exports', ts.transpileModule(fs.readFileSync(__dirname + '/copy.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(moduleCopy.exports);
const { copyPayload } = moduleCopy.exports;
const basic = {file:'button.tsx',source:'export const Button = () => null;',deps:[]};
test('source without install dependencies reports code, not an install command', () => {
 assert.deepEqual(copyPayload(basic,'install'), {text:basic.source,label:'Copied code'});
});
test('registry install wins over dependencies and never enters a TSX code fence', () => {
 const item={...basic, deps:['motion'], registryUrl:'https://example.com/r/button.json',installCommand:'npx shadcn@latest add https://example.com/r/button.json'};
 for(const mode of ['code','install']) assert.equal(copyPayload(item,mode).text,item.installCommand);
 const payload=copyPayload(item,'prompt');
 assert.match(payload.text,/```sh/); assert.doesNotMatch(payload.text,/```tsx/); assert.match(payload.text,/official registry/);
});
test('multi-file prompts retain instructions, CSS and variant usage', () => {
 const item={...basic,file:'text-loader.tsx, text-loader.css',usage:'Use variant="shimmer"',source:'/* ===== text-loader.tsx ===== */\nconst x = "```";\n/* ===== text-loader.css ===== */\n.loader {}'};
 const {text}=copyPayload(item,'prompt');
 assert.match(text,/Split the source at the file headers/); assert.match(text,/variant="shimmer"/); assert.match(text,/````text/); assert.match(text,/\.loader \{\}/);
});
test('CSS-only prompts use CSS language', () => assert.match(copyPayload({...basic,file:'pattern.css'},'prompt').text,/```css/));
