'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
test('P6G.6.2 strict seal round trip, version and unlock checks',async()=>{
 const m=await import('../phaser-src/src/preview-seals.js');
 const {loadoutOptions}=await import('../phaser-src/src/preview-loadouts.js');
 for(const d of loadoutOptions({}))for(const seed of [1,77,4294967295])for(const contractId of [null,'names','chains','jailer','ancestors','monopoly'])for(const curseId of [null,'marrow-fast','silent-light','bone-pilgrimage']){
  const s={profile:'GZ1',seed,classId:d.classId,loadout:d.id,contractId,curseId};
  assert.deepEqual(m.decodeSeal(m.encodeSeal(s)),s);assert.equal(m.sealAvailable(s,{}),d.available);
 }
 for(const raw of ['','GZ2:0000004D:vigia:standard:none:none','GZ1:00000000:vigia:standard:none:none','GZ1:100000000:vigia:standard:none:none','GZ1:0000004D:vigia:precision:none:none','GZ1:0000004D:vigia:standard:unknown:none','GZ1:0000004D:vigia:standard:none:unknown','GZ1:0000004D:vigia:standard:none:none:extra','x'.repeat(129),null])assert.equal(m.decodeSeal(raw),null);
 assert.equal(m.sealsEnabled('?authored=18&cycles=1&spoilsLoot=2&missionItems=1'),true);
 assert.equal(m.sealsEnabled('?authored=18&cycles=1&spoilsLoot=2&missionItems=1&floor=2'),false);
 assert.equal(m.sealsEnabled('?authored=18&cycles=1&spoilsLoot=1&missionItems=1'),false);
});
test('P6G.6.2 export uses original configuration only and recreates the same initial world',async()=>{
 const m=await import('../phaser-src/src/preview-seals.js'),{initialPreviewRun}=await import('../phaser-src/src/preview-engine.js');
 for(const classId of ['vigia','arcanista','errante']){
  const options={spoils:true,spoilLoot:2,missionItems:true,contractId:'chains',curseId:'bone-pilgrimage'};
  const original=initialPreviewRun(77,1,classId,options),played=structuredClone(original);played.hero.hp=1;played.turn=100;played.hero.coins=999;
  const s=m.decodeSeal(m.encodeSeal(m.sealFromRun(played)));
  assert.deepEqual(initialPreviewRun(s.seed,1,s.classId,{spoils:true,spoilLoot:2,missionItems:true,loadout:s.loadout,contractId:s.contractId,curseId:s.curseId}),original);
  assert.equal(m.sealFromRun(initialPreviewRun(77,1,classId)),null);
  assert.equal(m.sealFromRun(initialPreviewRun(77,2,classId,options)),null);
 }
});
