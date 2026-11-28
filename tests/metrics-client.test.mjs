import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const compile=file=>ts.transpileModule(fs.readFileSync(new URL(file,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2020}}).outputText;
const contractUrl='data:text/javascript;base64,'+Buffer.from(compile('../lib/metrics/contract.ts')).toString('base64');
const client=compile('../lib/metrics/client.ts').replace('"./contract"',JSON.stringify(contractUrl));
const {recordIntent}=await import('data:text/javascript;base64,'+Buffer.from(client).toString('base64'));
test('same-origin challenge support preserves minimal data and privacy opt-outs',()=>{
 const saved=Object.fromEntries(['navigator','location','fetch'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 const calls=[];
 try{
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{doNotTrack:null,globalPrivacyControl:false}});
  Object.defineProperty(globalThis,'location',{configurable:true,value:{pathname:'/'}});
  Object.defineProperty(globalThis,'fetch',{configurable:true,value:(...args)=>{calls.push(args);return Promise.resolve({ok:true});}});
  recordIntent(true,'hiring_entry_click','navigation');
  assert.equal(calls.length,1);const [url,options]=calls[0];
  assert.equal(url,'/api/metrics');assert.equal(options.credentials,'same-origin');assert.equal(options.referrerPolicy,'no-referrer');
  assert.deepEqual(JSON.parse(options.body),{event:'hiring_entry_click',page:'home',placement:'navigation'});
  navigator.doNotTrack='1';recordIntent(true,'hiring_entry_click');assert.equal(calls.length,1);
  navigator.doNotTrack=null;navigator.globalPrivacyControl=true;recordIntent(true,'hiring_entry_click');assert.equal(calls.length,1);
  navigator.globalPrivacyControl=false;location.pathname='/ru/private';recordIntent(true,'hiring_entry_click');assert.equal(calls.length,1);
  location.pathname='/';recordIntent(false,'hiring_entry_click');assert.equal(calls.length,1);
 }finally{for(const [k,v]of Object.entries(saved))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k];}
});
