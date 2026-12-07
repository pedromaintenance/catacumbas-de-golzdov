'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-conditional-endings.js'),...await import('../phaser-src/src/preview-endings.js'),...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-history.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js')});
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const choose=(m,r,id)=>m.previewAction(r,{type:'CHOOSE_ENDING',ending:id});
function finish(m,r){
 const e=r.enemies.find(q=>q.type==='boss');assert.ok(e);
 r.map.fill(1);r.seen.fill(true);r.items=[];r.enemies=[e];r.hero.x=15;r.hero.y=15;e.x=16;e.y=15;e.hp=1;r.hero.mana=Math.min(15,r.hero.maxmana);
 r.hero.atk=100;r.hero.nextXP=99999;r.hero.hp=r.hero.maxhp;
 for(let n=0;n<30&&!r.bossDown;n++)m.previewAction(r,{type:'ATTACK',enemyId:e.id});
 assert.ok(r.bossDown&&r.pendingFinalChoice&&r.over);return r;
}
test('P6F.2e: unlock rules, boundaries, no forced outcomes, old modes unchanged',async()=>{
 const m=await load(),r=m.initialPreviewRun(42,5,'vigia',{endings:true});
 const ids=()=>m.endingOptions(r).filter(x=>x.available).map(x=>x.id);
 assert.deepEqual(ids(),['luz','raiz']);r.roomEventHistory=[{floor:1,id:'erased-name',choice:'erase'}];
 assert.deepEqual(ids(),['luz','raiz','decreto']);
 r.roomEventHistory.push({floor:2,id:'broken-oath',choice:'blood'});assert.deepEqual(ids(),['luz','raiz','decreto','destruido']);
 r.roomEventHistory=[{floor:1,id:'erased-name',choice:'restore'},{floor:2,id:'root-offering',choice:'remember'}];assert.deepEqual(ids(),['luz','raiz','sonho']);
 r.roomEventHistory=[{floor:1,id:'marrow-memory',choice:'preserve'}];assert.deepEqual(ids(),['luz','raiz','sonho']);
 r.roomEventHistory=[];r.hero.relics=['omen'];assert.deepEqual(ids(),['luz','raiz','destruido']);
 const old=m.initialPreviewRun(42,5,'vigia',{scribe:true});assert.deepEqual(m.endingOptions(old).map(x=>x.id),['luz','raiz']);
 assert.equal(m.endingsOptIn('?authored=13'),true);assert.equal(m.endingsOptIn('?authored=12'),false);
});
test('P6F.2e: actual final kill, locked choice atomic, original endings unchanged, terminal backup',async()=>{
 const m=await load();
 for(const cls of ['vigia','arcanista','errante']){
  const r=finish(m,m.initialPreviewRun(77,5,cls,{endings:true}));assert.ok(m.validatePreviewRun(r));
  const snap=structuredClone(r);assert.equal(choose(m,r,'sonho').status,'invalid-ending');assert.deepEqual(r,snap);
  for(const id of ['luz','raiz']){
   const q=structuredClone(r),turn=q.turn,rng=q.rngState;
   assert.equal(choose(m,q,id).status,'ending-chosen');assert.equal(q.previewOutcome,id);assert.equal(q.turn,turn);assert.equal(q.rngState,rng);assert.ok(m.validatePreviewRun(q));
   const payload={game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:q,history:null};assert.deepEqual(m.parseBackup(JSON.stringify(payload)).run,q);
   assert.equal(choose(m,q,id).status,'invalid-ending');
  }
 }
});
function encounterRun(m,kind){
 const id=kind==='sonho'?'fractured-ossuary':'funerary-archive';
 for(let seed=1;seed<=300;seed++){
  const r=m.initialPreviewRun(seed,1,'vigia',{endings:true}),room=r.rooms.find(q=>q.authored===id);if(!room)continue;
  r.enemies=[];r.items=[];r.hero.x=room.cx;r.hero.y=room.cy;
  if(r.map[room.cy*35+room.cx]!==1)continue;
  Object.assign(r.hero,{coins:50,maxmana:30,mana:15});
  if(m.previewAction(r,{type:'INTERACT'}).status!=='room-event-opened')continue;
  if(kind==='sonho'){assert.equal(m.previewAction(r,{type:'ROOM_EVENT_CHOOSE',id:'inspect'}).status,'room-event-advanced');assert.equal(m.previewAction(r,{type:'ROOM_EVENT_CHOOSE',id:'preserve'}).status,'room-event-resolved');}
  else assert.equal(m.previewAction(r,{type:'ROOM_EVENT_CHOOSE',id:'erase'}).status,'room-event-resolved');
  for(let f=2;f<=5;f++){Object.assign(r.hero,r.stairs);r.pendingStairs=true;assert.equal(m.previewAction(r,{type:'STAIRS_DESCEND'}).status,'descended');}
  return r;
 }throw Error('no suitable seed');
}
test('P6F.2e: actual narrative choice and descent unlocks endings; archives exactly once, old history compatible',async()=>{
 const m=await load(),storage=store(),old={schemaVersion:1,best:5,runs:2,wins:1,kills:3,luz:1,raiz:0,deaths:1,records:[]};
 storage.setItem(m.PREVIEW_HISTORY_KEY,JSON.stringify(old));assert.deepEqual(m.readPreviewHistory(storage),old);
 for(const id of m.EXTRA_ENDINGS){
  const r=id==='destruido'?m.initialPreviewRun(77,5,'vigia',{endings:true}):encounterRun(m,id);
  if(id==='destruido')r.hero.relics=['omen'];
  finish(m,r);r.previewSessionId='test-'+id;
  assert.ok(m.validatePreviewRun(r));assert.ok(m.endingEligible(r,id));assert.equal(m.archivePreviewRun(storage,r).status,'not-finished');
  assert.equal(choose(m,r,id).status,'ending-chosen');assert.ok(m.validatePreviewRun(r));assert.equal(m.archivePreviewRun(storage,r,'2026-12-07T00:00:00Z').status,'archived');
  assert.equal(m.archivePreviewRun(storage,r).status,'already-archived');assert.equal(m.readPreviewHistory(storage)[id],1);
  const payload={game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:m.readPreviewHistory(storage)};assert.deepEqual(m.parseBackup(JSON.stringify(payload)).run,r);
  if(id==='sonho')assert.match(m.endingEpilogue(r),/testemunhos/);
  if(id==='decreto')assert.match(m.endingEpilogue(r),/Dívida do Nome/);
  const bad=structuredClone(r);delete bad.endingsVersion;assert.equal(m.validatePreviewRun(bad),false);
  assert.throws(()=>m.parseBackup(JSON.stringify({...payload,run:bad})));
 }
 const meta=m.readPreviewHistory(storage);assert.equal(meta.runs,5);assert.equal(meta.wins,4);assert.equal(meta.deaths,1);assert.equal(meta.luz,1);assert.deepEqual(meta.records.map(x=>x.outcome),['destruido','decreto','sonho']);
});
