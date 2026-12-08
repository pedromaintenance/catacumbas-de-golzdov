'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
test('P6G.6.1 seed parsing, canonical formatting and generation are bounded',async()=>{
 const m=await import('../phaser-src/src/preview-cycles.js');
 for(const [raw,value] of [['77',77],['0x0000004D',77],['4294967295',4294967295],['0xffffffff',4294967295],[' 1 ',1],[1,1]])assert.equal(m.parseExpeditionSeed(raw),value);
 for(const raw of ['',null,0,'0x0','4294967296','0x100000000','1e3','1.5','-1','+1','0xgg',Infinity])assert.equal(m.parseExpeditionSeed(raw),null);
 assert.equal(m.formatExpeditionSeed(77),'0x0000004D');
 assert.equal(m.randomExpeditionSeed({getRandomValues:a=>{a[0]=0;}}),1);
 assert.equal(m.randomExpeditionSeed({getRandomValues:a=>{a[0]=0xffffffff;}}),0xffffffff);
 let calls=0;const gen=()=>{calls++;return 42;};
 assert.equal(m.preparationSeed('?seed=77',88,gen),88);assert.equal(m.preparationSeed('?seed=77',null,gen),77);assert.equal(calls,0);
 assert.equal(m.preparationSeed('?seed=invalid',null,gen),42);assert.equal(calls,1);
 assert.equal(m.latestExpeditionSeed({records:[{seed:0},{seed:77},{seed:55}]}),77);assert.equal(m.latestExpeditionSeed({records:[]}),null);
 assert.equal(m.cyclesEnabled('?authored=18&cycles=1'),true);assert.equal(m.cyclesEnabled('?authored=17&cycles=1'),false);assert.equal(m.cyclesEnabled('?authored=18'),false);
});
test('P6G.6.1 selected seed reproduces the same expedition and remains intact on backup',async()=>{
 const {initialPreviewRun}=await import('../phaser-src/src/preview-engine.js');
 const {parseExpeditionSeed,formatExpeditionSeed}=await import('../phaser-src/src/preview-cycles.js');
 const {validatePreviewRun}=await import('../phaser-src/src/preview-save.js');
 const {parseBackup,BACKUP_FORMAT,BACKUP_VERSION}=await import('../phaser-src/src/preview-backup.js');
 for(const seed of [1,77,0xffffffff])for(const cls of ['vigia','arcanista','errante']){
  const opts={spoils:true,spoilLoot:2,missionItems:true,contractId:'names',curseId:'marrow-fast'};
  const a=initialPreviewRun(seed,1,cls,opts),b=initialPreviewRun(parseExpeditionSeed(formatExpeditionSeed(seed)),1,cls,opts);
  assert.deepEqual(a,b);assert.equal(a.seed,seed);assert.ok(validatePreviewRun(a));
  assert.deepEqual(parseBackup(JSON.stringify({game:BACKUP_FORMAT,version:BACKUP_VERSION,run:a,history:null})).run,a);
 }
});
