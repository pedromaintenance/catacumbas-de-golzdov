'use strict';
// Run only in QA, outside the published dependency tree.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const fc=require(process.env.FAST_CHECK_MODULE||'fast-check');
const out=process.env.QA_REPORT_DIR||path.join(process.cwd(),'qa-report');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const {initialPreviewRun,previewAction,previewVisible}=await import('../phaser-src/src/preview-engine.js');
 const {savePreview,loadPreview,validatePreviewRun,PREVIEW_SAVE_KEY}=await import('../phaser-src/src/preview-save.js');
 const {previewThreats}=await import('../phaser-src/src/preview-status.js');
 const seed=Number(process.env.FC_SEED||20261206),reports=[];
 const check=(name,property,numRuns)=>{
  const result=fc.check(property,{seed,numRuns,verbose:true});
  reports.push({name,numRuns:result.numRuns,seed:result.seed,failed:result.failed,path:result.counterexamplePath,counterexample:result.counterexample,error:result.errorInstance?.message||result.error||null});
  fs.writeFileSync(path.join(out,'properties.json'),JSON.stringify(reports,null,2));
  if(result.failed)throw Error(name+' seed='+result.seed+' path='+result.counterexamplePath+' '+String(result.errorInstance||result.error));
 };
 const seeds=fc.integer({min:1,max:0x7fffffff}),classes=fc.constantFrom('vigia','arcanista','errante'),floors=fc.integer({min:1,max:5});
 const action=fc.constantFrom({type:'WAIT'},{type:'MOVE',dx:1,dy:0},{type:'MOVE',dx:-1,dy:0},{type:'MOVE',dx:0,dy:1},{type:'MOVE',dx:0,dy:-1},{type:'POTION'});
 const clone=o=>JSON.parse(JSON.stringify(o));
 check('map generation deterministic; valid spawn, stairs, visibility',fc.property(seeds,floors,classes,(s,f,c)=>{
  const a=initialPreviewRun(s,f,c),b=initialPreviewRun(s,f,c);
  assert.deepEqual(a,b);assert.equal(validatePreviewRun(a),true);
  assert.equal(a.map[a.hero.y*35+a.hero.x],1);
  if(a.stairs)assert.equal(a.map[a.stairs.y*35+a.stairs.x],1);
  const vis=previewVisible(a);assert.ok(vis.has(a.hero.y*35+a.hero.x));
  for(const i of vis){assert.ok(i>=0&&i<1225);assert.equal(a.seen[i],true);}
 }),180);
 check('replay identical after save/load halfway; no hidden threats',fc.property(seeds,floors,classes,fc.array(action,{minLength:4,maxLength:24}),(s,f,c,actions)=>{
  let a=initialPreviewRun(s,f,c),b=initialPreviewRun(s,f,c);
  const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  for(let i=0;i<actions.length;i++){
   if(i===Math.floor(actions.length/2)){assert.equal(savePreview(storage,b),true);b=loadPreview(storage);assert.ok(b);assert.deepEqual([...data.keys()],[PREVIEW_SAVE_KEY]);}
   const old=a.turn,aa=previewAction(a,clone(actions[i])),bb=previewAction(b,clone(actions[i]));
   assert.deepEqual(aa,bb);const va=previewVisible(a),vb=previewVisible(b);assert.deepEqual(va,vb);assert.deepEqual(a,b);
   assert.ok(a.turn>=old&&a.turn<=old+1);assert.equal(a.map[a.hero.y*35+a.hero.x],1);
   const before=JSON.stringify(a),threats=previewThreats(a,va);
   for(const e of threats.threats)assert.ok(va.has(e.y*35+e.x));
   assert.equal(JSON.stringify(a),before);
  }
 }),240);
 check('invalid save structural dimensions rejected',fc.property(seeds,classes,fc.integer({min:0,max:100}),(s,c,n)=>{
  const a=initialPreviewRun(s,1,c);a.map=a.map.slice(0,n);assert.equal(validatePreviewRun(a),false);
 }),80);
 console.log('PROPERTY_QA_OK: '+reports.reduce((n,r)=>n+r.numRuns,0)+' casos; seed='+seed);
})().catch(e=>{console.error(e);process.exitCode=1;});
