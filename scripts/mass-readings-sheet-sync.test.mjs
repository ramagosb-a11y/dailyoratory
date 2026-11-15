import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function load(fetch) {
  const source = readFileSync(new URL('../src/lib/massReadingsGoogleSheets.ts', import.meta.url), 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const testModule = { exports: {} };
  vm.runInNewContext(code, { module: testModule, exports: testModule.exports, require: () => ({ massReadingsReflections: [{ slug: 'fallback' }], massReadingsReflectionMedia: [] }), fetch, process: { env: {} }, AbortSignal, URLSearchParams });
  return testModule.exports;
}
const valid = { table: { cols: ['Title','Slug','Reflection Date','Status'].map(label => ({label})), rows: [{c: [{v:'Synthetic January reflection'},{v:'synthetic-january'},{v:'2027-01-31'},{v:'scheduled'}]}] } };
function reply(payload = valid) { return { ok: true, text: async () => `google.visualization.Query.setResponse(${JSON.stringify(payload)});` }; }

test('sync bypasses cache and receives newly eligible January content', async () => {
  const calls = [];
  const source = load(async (url, options) => { calls.push({url,options}); return reply(); });
  const result = await source.getMassReadingsReflectionsSource({cacheMode:'fresh', requireRemote:true});
  assert.equal(result.sourceMode,'google-sheet');
  assert.ok(result.reflections.some(r=>r.slug==='synthetic-january'));
  assert.ok(calls.every(c=>c.options.cache==='no-store'));
});
for (const [name, response] of [
  ['HTTP failure', {ok:false,status:403}],
  ['login HTML', {ok:true,text:async()=>'<html>Login</html>'}],
  ['empty rows',reply({table:{cols:valid.table.cols,rows:[]}})],
  ['missing Status header',reply({table:{cols:valid.table.cols.slice(0,3),rows:valid.table.rows}})],
  ['partially malformed active row',reply({table:{cols:valid.table.cols,rows:[...valid.table.rows,{c:[{v:'Broken row'},null,{v:'2027-01-30'},{v:'scheduled'}]}]}})],
  ['unknown nonblank status',reply({table:{cols:valid.table.cols,rows:[{c:[{v:'Synthetic'},{v:'synthetic'},{v:'2027-01-30'},{v:'schedule'}]}]}})],
  ['active/inactive duplicate slug',reply({table:{cols:valid.table.cols,rows:[...valid.table.rows,{c:[{v:'Duplicate'},{v:'synthetic-january'},{v:'2027-01-31'},{v:'draft'}]}]}})],
]) test(`strict sync rejects ${name} instead of reconciling fallback`, async () => {
  const source=load(async()=>response);
  await assert.rejects(source.getMassReadingsReflectionsSource({cacheMode:'fresh',requireRemote:true}));
});
test('public display retains fallback during sheet failure',async()=>{
  const source=load(async()=>({ok:false,status:503}));
  const result=await source.getMassReadingsReflectionsSource();
  assert.equal(result.sourceMode,'static-fallback');
  assert.equal(result.reflections[0].slug,'fallback');
});
test('strict sync preserves the supported approved status alias',async()=>{
  const payload=structuredClone(valid);
  payload.table.rows[0].c[3].v='approved';
  const source=load(async()=>reply(payload));
  const result=await source.getMassReadingsReflectionsSource({cacheMode:'fresh',requireRemote:true});
  assert.equal(result.reflections.find(r=>r.slug==='synthetic-january').status,'published');
});
