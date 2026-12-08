'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-memory.js'),...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-inventory.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js')});
function fixture(m,roomId,cls='vigia',floor=2){
 for(let seed=1;seed<=300;seed++){
  const r=m.initialPreviewRun(seed,floor,cls,{memory:true}),room=r.rooms.find(q=>q.authored===roomId);if(!room)continue;
  r.enemies=[];r.items=[];r.hero.x=room.cx;r.hero.y=room.cy;
  if(r.map[room.cy*35+room.cx]!==1)continue;
  r.hero.coins=50;r.hero.maxmana=Math.max(20,r.hero.maxmana);r.hero.mana=10;return r;
 }throw Error('no room '+roomId);
}
test('P6F.2a: initial journal reveals no generated content; actual interaction records one discovery and history',async()=>{
 const m=await load();
 for(const cls of ['vigia','arcanista','errante']){
  const r=fixture(m,'funerary-archive',cls),before=structuredClone(r);
  assert.deepEqual(m.memoryProjection(r),{discoveries:[],guardian:null,decisions:0});
  assert.deepEqual(r,before);
  assert.equal(m.previewAction(r,{type:'INTERACT'}).status,'room-event-opened');
  assert.equal(r.memoryDiscoveries.length,1);assert.equal(m.recordDiscovery(r),false);
  assert.equal(m.memoryProjection(r).discoveries[0].status,'pending');
  m.previewAction(r,{type:'ROOM_EVENT_CHOOSE',id:'investigate'});
  assert.equal(m.memoryProjection(r).discoveries[0].investigated,true);
  m.previewAction(r,{type:'ROOM_EVENT_CHOOSE',id:'record'});
  const p=m.memoryProjection(r);assert.equal(p.decisions,1);assert.equal(p.discoveries[0].status,'resolved');assert.match(p.discoveries[0].decision,/testemunho/);
  assert.equal(r.rngState,before.rngState);assert.equal(r.turn,before.turn);assert.ok(m.validatePreviewRun(r));
  const snap=structuredClone(r);assert.deepEqual(m.inventoryProjection(r,new Set()).journal.memory,p);assert.deepEqual(r,snap);
 }
});
test('P6F.2a: real movement records discovery, persistence across descent and backup; forged data rejected',async()=>{
 const m=await load();let r,step;
 for(let seed=1;seed<=300&&!r;seed++){
  const c=m.initialPreviewRun(seed,1,'vigia',{memory:true}),room=c.rooms.find(q=>q.authored);if(!room)continue;
  for(let y=room.y;y<room.y+room.h&&!r;y++)for(let x=room.x;x<room.x+room.w&&!r;x++){
   if(c.map[y*35+x]!==1)continue;
   for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){
    const px=x-dx,py=y-dy;if(px>=room.x&&px<room.x+room.w&&py>=room.y&&py<room.y+room.h)continue;
    if(c.map[py*35+px]!==1)continue;
    c.hero.x=px;c.hero.y=py;c.enemies=[];c.items=[];r=c;step={type:'MOVE',dx,dy};break;
   }
  }
 }
 assert.ok(r);assert.equal(m.previewAction(r,step).consumesTurn,true);assert.equal(r.memoryDiscoveries.length,1);assert.ok(m.validatePreviewRun(r));
 const first=structuredClone(r.memoryDiscoveries);Object.assign(r.hero,r.stairs);r.pendingStairs=true;
 assert.equal(m.previewAction(r,{type:'STAIRS_DESCEND'}).status,'descended');assert.deepEqual(r.memoryDiscoveries,first);
 const payload={game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:null};assert.deepEqual(m.parseBackup(JSON.stringify(payload)).run,r);
 for(const mutate of [x=>x.memoryDiscoveries[0].turn=-1,x=>x.memoryDiscoveries[0].room='fake',x=>x.memoryDiscoveries.push({...x.memoryDiscoveries[0]}),x=>x.memoryVersion=99]){
  const bad=structuredClone(r);mutate(bad);assert.equal(m.validatePreviewRun(bad),false);assert.throws(()=>m.parseBackup(JSON.stringify({...payload,run:bad})));
 }
 const old=m.initialPreviewRun(42,1,'vigia',{narrative:true});assert.equal(m.memoryProjection(old),null);assert.equal(old.memoryVersion,undefined);assert.ok(m.validatePreviewRun(old));
 assert.equal(m.memoryOptIn('?authored=9'),true);assert.equal(m.memoryOptIn('?authored=8'),false);
});
test('P6F.2a: five event decisions project without duplicating source state',async()=>{
 const m=await load();
 for(const [room,id,choice] of [['funerary-archive','erased-name','restore'],['sealed-prison','shadowless-prisoner','release'],['root-sanctuary','root-offering','vitality'],['bone-arena','broken-oath','blood'],['fractured-ossuary','marrow-memory','distill']]){
  const r=fixture(m,room,'vigia',3);r.hero.hp=10;
  assert.equal(m.previewAction(r,{type:'INTERACT'}).status,'room-event-opened');
  assert.equal(m.previewAction(r,{type:'ROOM_EVENT_CHOOSE',id:choice}).status,'room-event-resolved');
  assert.equal(r.roomEventHistory[0].id,id);assert.equal(m.memoryProjection(r).decisions,1);assert.ok(m.validatePreviewRun(r));
 }
});
