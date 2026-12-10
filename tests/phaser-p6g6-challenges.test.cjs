'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-challenges.js'),...await import('../phaser-src/src/preview-seals.js'),...await import('../phaser-src/src/preview-history.js'),...await import('../phaser-src/src/preview-backup.js')});
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
function terminal(m,c){
 const s=c.seal,r=m.initialPreviewRun(s.seed,1,s.classId,{spoils:true,spoilLoot:2,missionItems:true,loadout:s.loadout,contractId:s.contractId,curseId:s.curseId});
 r.previewSessionId='challenge-'+c.id;r.floor=5;r.over=true;r.bossDown=true;r.pendingFinalChoice=false;r.previewOutcome='luz';r.hero.hp=5;r.kills=30;r.turn=250;
 r.directorHistory=Array.from({length:5},(_,i)=>({floor:i+1,room:'funerary-archive'}));r.roomEventHistory=[{id:'erased-name',choice:'restore',floor:1}];r.missionItemFloor=1;
 return r;
}
test('P6G.6.3 official challenge awards require exact profile, victory and objective',async()=>{
 const m=await load();
 for(const c of m.CHALLENGES){
  assert.ok(m.validSeal(c.seal));assert.ok(m.sealAvailable(c.seal,{}));
  const r=terminal(m,c);assert.deepEqual(m.completedChallenges(r),[c.id]);
  for(const change of [x=>{x.seed++;},x=>{x.hero.startingLoadout='invalid';},x=>{x.contractId=x.contractId===null?'names':null;},x=>{x.curseVersion=1;x.curseId=x.curseId==='marrow-fast'?'silent-light':'marrow-fast';},x=>{x.pendingFinalChoice=true;},x=>{x.previewOutcome='death';},x=>{x.hero.hp=0;},x=>{x.bossDown=false;},x=>{x.directorHistory.shift();},x=>{x.spoilLootVersion=1;}]){
   const bad=structuredClone(r);change(bad);assert.deepEqual(m.completedChallenges(bad),[]);
  }
  const bad=structuredClone(r);
  if(c.feat==='resistance-witness')bad.missionItemFloor=null;
  else if(c.feat==='thirty-fallen')bad.kills=29;
  else if(c.feat==='swift-descent')bad.turn=251;
  else if(c.feat==='last-breath')bad.hero.hp=6;
  else continue;
  assert.deepEqual(m.completedChallenges(bad),[]);
 }
});
test('P6G.6.3 completion survives history eviction, backup and duplicate archive without changing power',async()=>{
 const m=await load(),s=storage();
 for(const c of m.CHALLENGES){const r=terminal(m,c),hero=structuredClone(r.hero),rng=r.rngState;assert.equal(m.archivePreviewRun(s,r).status,'archived');assert.equal(m.archivePreviewRun(s,r).status,'already-archived');assert.deepEqual(r.hero,hero);assert.equal(r.rngState,rng);}
 for(let i=0;i<25;i++){const r=m.initialPreviewRun(77,1,'vigia');r.over=true;r.previewOutcome='death';r.hero.hp=0;r.previewSessionId='normal-'+i;assert.equal(m.archivePreviewRun(s,r).status,'archived');}
 const h=m.readPreviewHistory(s);assert.equal(h.records.length,20);assert.deepEqual(h.challenges,m.CHALLENGES.map(c=>c.id));
 const backup=history=>m.parseBackup(JSON.stringify({game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:null,history})).history;
 assert.deepEqual(backup(h),h);const old=structuredClone(h);delete old.challenges;assert.deepEqual(backup(old),old);
 for(const challenges of [null,['fake'],['last-witness','last-witness']])assert.throws(()=>backup({...h,challenges}));
 const r=terminal(m,m.CHALLENGES[0]);r.previewSessionId='quota';assert.equal(m.archivePreviewRun({getItem:s.getItem,setItem(){throw Error('quota');}},r).status,'unavailable');assert.equal(r.previewArchivedId,undefined);
});
