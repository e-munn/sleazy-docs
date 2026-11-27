const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const ts=require('typescript');
const mod={exports:{}};new Function('exports','require',ts.transpileModule(fs.readFileSync(__dirname+'/../src/lib/backend/validation.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(mod.exports,require);
const {safeReturnTo,stateRequest,copyRequest}=mod.exports;
const base='https://sleazydocs.com',allowed=[base,'https://hatch.sleazydocs.com'];
test('redirect destinations reject foreign origins, credentials, auth loops and scripts',()=>{
 for(const value of ['https://evil.test/','//evil.test/','https://sleazydocs.com.evil.test/','javascript:alert(1)','https://a@hatch.sleazydocs.com/','/auth/callback','/api/state'])assert.equal(safeReturnTo(value,base,allowed),base+'/');
 assert.equal(safeReturnTo('https://hatch.sleazydocs.com/',base,allowed),'https://hatch.sleazydocs.com/');
});
test('preferences reject unrecognized keys and malformed values',()=>{
 for(const changes of [{'admin':{value:'true',base:null}},{'sleazy-theme':{value:'pink',base:null}},{'sleazy-tastes':{value:'[{"id":"x","name":"x","libraries":[{"name":"x","href":"javascript:alert(1)"}]}]',base:null}}])assert.equal(stateRequest.safeParse({changes}).success,false);
 assert.equal(stateRequest.safeParse({changes:{'sleazy-theme':{value:'light',base:4}}}).success,true);
});
test('copy events cannot supply user identity or arbitrary counter increments',()=>{
 const event={id:require('node:crypto').randomUUID(),componentId:'shadcn/button',mode:'prompt'};
 assert.equal(copyRequest.safeParse(event).success,true);assert.equal(copyRequest.safeParse({...event,userId:'fake'}).success,false);assert.equal(copyRequest.safeParse({...event,count:500}).success,false);
});
test('agent traffic is explicit and run IDs are bounded',()=>{
 const event={id:'123e4567-e89b-42d3-a456-426614174000',componentId:'shadcn/button',mode:'prompt'};
 assert.equal(copyRequest.parse(event).trafficKind,'visitor');
 assert.equal(copyRequest.safeParse({...event,trafficKind:'agent',testRun:'run_01'}).success,true);
 assert.equal(copyRequest.safeParse({...event,trafficKind:'visitor',testRun:'run_01'}).success,false);
 assert.equal(copyRequest.safeParse({...event,trafficKind:'agent',testRun:'x'.repeat(81)}).success,false);
});
