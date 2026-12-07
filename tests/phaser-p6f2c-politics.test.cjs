'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-politics.js'),...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-room-events.js'),...await import('../phaser-src/src/preview-inventory.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js')});
function fixture(m,id,cls='vigia',floor=2,politics=true){
 for(let seed=1;seed<=300;seed++){
  const r=m.initialPreviewRun(seed,floor,cls,politics?{politics:true}:{voices:true}),room=r.rooms.find(q=>q.authored===m.ROOM_EVENTS[id].room);if(!room)continue;
  r.enemies=[];r.items=[];r.hero.x=room.cx;r.hero.y=room.cy;
  if(r.map[room.cy*35+room.cx]!==1)continue;
  Object.assign(r.hero,{coins:50,potions:3,maxhp:40,hp:20,maxmana:30,mana:15});
  if(m.previewAction(r,{type:'INTERACT'}).status==='room-event-opened')return r;
 }throw Error('no room '+id);
}
const choose=(m,r,id)=>m.previewAction(r,{type:'ROOM_EVENT_CHOOSE',id});
test('P6F.2c: choices, independence of relations/debt, exact resources, no new turns and old modes',async()=>{
 const m=await load();
 for(const cls of ['vigia','arcanista','errante']){
  const r=fixture(m,'erased-name',cls),before=structuredClone(r),projection=m.politicsProjection(r);
  assert.deepEqual(projection.relations,{court:0,resistance:0,yokai:0});
  assert.equal(projection.debt,0);assert.match(m.roomEventChoices(r).find(c=>c.id==='erase').desc,/Dívida 0→2/);
  assert.deepEqual(r,before);assert.equal(choose(m,r,'erase').status,'room-event-resolved');
  assert.equal(r.hero.coins,before.hero.coins-8);assert.equal(r.hero.mana,before.hero.mana+6);
  const p=m.politicsProjection(r);assert.equal(p.debt,2);assert.deepEqual(p.relations,{court:1,resistance:-1,yokai:-1});
  assert.equal(r.turn,before.turn);assert.equal(r.rngState,before.rngState);assert.ok(m.validatePreviewRun(r));
  const snap=structuredClone(r);assert.equal(choose(m,r,'erase').status,'room-event-unavailable');assert.deepEqual(r,snap);
  const old=fixture(m,'erased-name',cls,2,false);assert.equal(m.politicsProjection(old),null);assert.ok(!m.roomEventChoices(old).find(c=>c.id==='erase').desc.includes('Dívida'));
  assert.equal(choose(m,old,'erase').status,'room-event-resolved');assert.ok(m.validatePreviewRun(old));
 }
});
test('P6F.2c: bounded debt tiers, political support, prior events and no alignment equation',async()=>{
 const m=await load(),r={politicsVersion:1,floor:5,purifications:[],roomEventHistory:[
  {floor:1,id:'erased-name',choice:'erase'},{floor:2,id:'marrow-memory',choice:'absorb'},{floor:3,id:'erased-name',choice:'erase'},{floor:4,id:'broken-oath',choice:'blood'}]};
 assert.equal(m.politicsProjection(r).debt,6);assert.equal(m.politicsProjection(r).bonus,3);
 assert.equal(m.debtSkillDamage(r,10,'skill'),13);assert.equal(m.debtSkillDamage(r,10,'basic'),10);
 assert.equal(m.debtEnemyDamage(r,{type:'specter'},5),8);assert.equal(m.debtEnemyDamage(r,{type:'guard'},5),5);
 r.roomEventHistory.push({floor:5,id:'shadowless-prisoner',choice:'release'});assert.equal(m.politicsProjection(r).debt,6);
 const q={politicsVersion:1,floor:2,purifications:[],roomEventHistory:[{floor:1,id:'erased-name',choice:'restore'}]};
 assert.equal(m.decisionConsequences(q,'shadowless-prisoner','release').bonus,2);assert.equal(m.decisionConsequences(q,'erased-name','erase').bonus,0);
 assert.equal(m.debtTier(0).bonus,0);assert.equal(m.debtTier(3).bonus,2);
});
test('P6F.2c: real shrine purification, backup and forged ledger rejection',async()=>{
 const m=await load(),r=fixture(m,'erased-name');assert.equal(choose(m,r,'erase').status,'room-event-resolved');
 assert.ok(r.shrine);Object.assign(r.hero,r.shrine);r.items=[];r.altarUsed=false;
 assert.equal(m.previewAction(r,{type:'INTERACT'}).status,'shrine-opened');
 r.hero.coins=11;const bad=structuredClone(r);
 assert.equal(m.previewAction(r,{type:'CHOOSE_SHRINE',id:'purify'}).status,'purification-unavailable');assert.deepEqual(r,bad);
 r.hero.coins=20;const turn=r.turn,rng=r.rngState;
 assert.equal(m.previewAction(r,{type:'CHOOSE_SHRINE',id:'purify'}).status,'shrine-used');
 assert.equal(r.hero.coins,8);assert.equal(m.politicsProjection(r).debt,0);assert.equal(r.turn,turn);assert.equal(r.rngState,rng);
 assert.deepEqual(r.purifications,[{floor:2,afterEvent:true}]);assert.ok(m.validatePreviewRun(r));
 assert.equal(m.politicsProjection(r).relations.court,1);assert.equal(m.previewAction(r,{type:'CHOOSE_SHRINE',id:'purify'}).status,'no-shrine');
 const payload={game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:null};assert.deepEqual(m.parseBackup(JSON.stringify(payload)).run,r);
 for(const mutate of [x=>x.purifications[0].afterEvent=false,x=>x.purifications.push({...x.purifications[0]}),x=>x.politicsVersion=2]){
  const b=structuredClone(r);mutate(b);assert.equal(m.validatePreviewRun(b),false);assert.throws(()=>m.parseBackup(JSON.stringify({...payload,run:b})));
 }
 const snap=structuredClone(r);assert.equal(m.inventoryProjection(r,new Set()).journal.politics.debt,0);assert.deepEqual(r,snap);
 assert.equal(m.politicsOptIn('?authored=11'),true);assert.equal(m.politicsOptIn('?authored=10'),false);
});
test('P6F.2c: engine applies skill bonus and arcane enemy risk without RNG changes',async()=>{
 const m=await load(),r=fixture(m,'erased-name','arcanista');choose(m,r,'erase');
 r.map.fill(1);r.seen.fill(true);r.items=[];r.rooms=[];r.hero.x=15;r.hero.y=15;r.hero.mana=15;r.hero.nextXP=99999;r.hero.def=0;r.hero.dodge=0;
 r.enemies=[{id:1,type:'specter',x:16,y:15,hp:100,maxhp:100,atk:7,def:0,stun:0,root:0,cd:0}];r.enemyId=1;
 const base=structuredClone(r);delete base.politicsVersion;delete base.purifications;
 const a={type:'SKILL',which:0,x:16,y:15};assert.equal(m.previewAction(r,a).consumesTurn,true);assert.equal(m.previewAction(base,a).consumesTurn,true);
 assert.equal(base.enemies[0].hp-r.enemies[0].hp,1);assert.equal(r.rngState,base.rngState);
 // WAIT while adjacent to an unstunned specter; no tactics override when adjacent.
 for(const q of [r,base]){q.enemies[0].stun=0;q.enemies[0].root=0;q.hero.hp=30;}
 m.previewAction(r,{type:'WAIT'});m.previewAction(base,{type:'WAIT'});
 assert.equal(base.hero.hp-r.hero.hp,1);assert.equal(r.rngState,base.rngState);
});

test('P6F.2c: actual earlier alliance earns the displayed later support exactly once',async()=>{
 const m=await load();let r;
 for(let seed=1;seed<=300&&!r;seed++){
  const c=m.initialPreviewRun(seed,1,'vigia',{politics:true}),room=c.rooms.find(q=>q.authored==='funerary-archive');if(!room)continue;
  c.enemies=[];c.items=[];c.hero.x=room.cx;c.hero.y=room.cy;
  if(c.map[room.cy*35+room.cx]!==1)continue;
  Object.assign(c.hero,{coins:50,potions:3,maxhp:40,hp:20,maxmana:30,mana:15});
  if(m.previewAction(c,{type:'INTERACT'}).status!=='room-event-opened')continue;
  assert.equal(choose(m,c,'restore').status,'room-event-resolved');
  for(let floor=2;floor<=5;floor++){
   if(!c.stairs)break;
   Object.assign(c.hero,c.stairs);c.pendingStairs=true;
   assert.equal(m.previewAction(c,{type:'STAIRS_DESCEND'}).status,'descended');
   const prison=c.rooms.find(q=>q.authored==='sealed-prison');
   if(!prison||c.map[prison.cy*35+prison.cx]!==1)continue;
   c.enemies=[];c.items=[];c.hero.x=prison.cx;c.hero.y=prison.cy;
   if(m.previewAction(c,{type:'INTERACT'}).status==='room-event-opened'){r=c;break;}
  }
 }
 assert.ok(r);assert.ok(m.validatePreviewRun(r));assert.match(m.roomEventChoices(r).find(c=>c.id==='release').desc,/Apoio de Resistência da Carcaça: \+2 âmbar/);
 const before=r.hero.coins,potions=r.hero.potions;
 assert.equal(choose(m,r,'release').status,'room-event-resolved');assert.equal(r.hero.coins,before-8+2);assert.equal(r.hero.potions,potions+1);assert.equal(m.politicsProjection(r).relations.resistance,2);
 assert.ok(m.validatePreviewRun(r));assert.equal(choose(m,r,'release').status,'room-event-unavailable');assert.equal(r.hero.coins,before-8+2);
});
