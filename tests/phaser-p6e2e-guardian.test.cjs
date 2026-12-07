'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-guardian.js'),...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-room-events.js'),...await import('../phaser-src/src/preview-status.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js')});
function fixture(m,cls='vigia'){
 for(let s=1;s<1000;s++){
  const r=m.initialPreviewRun(s,2,cls,{guardian:true}),room=r.rooms.find(q=>q.authored==='bone-arena');if(!room)continue;
  r.enemies=[];r.items=[];r.hero.x=room.cx;r.hero.y=room.cy;
  if(r.map[r.hero.y*35+r.hero.x]!==1||!m.guardianSpawn(r))continue;
  r.hero.hp=r.hero.maxhp;r.hero.def=0;r.hero.dodge=0;r.hero.nextXP=99999;
  return r;
 }throw Error('no arena');
}
function summon(m,r){
 const old=r.rngState,turn=r.turn;
 assert.equal(m.previewAction(r,{type:'INTERACT'}).status,'room-event-opened');
 assert.ok(m.roomEventChoices(r).some(q=>q.id==='challenge'&&q.available));
 assert.equal(m.previewAction(r,{type:'ROOM_EVENT_CHOOSE',id:'challenge'}).status,'room-event-resolved');
 assert.equal(r.turn,turn);assert.equal(r.rngState,old);assert.equal(r.guardianOutcome.status,'active');
 assert.equal(m.summonGuardian(r),null);return r.enemies.find(e=>e.guardian);
}
function setup(m,cls='vigia'){
 const r=fixture(m,cls),e=summon(m,r);
 r.map.fill(1);r.seen.fill(true);r.items=[];r.hero.x=15;r.hero.y=15;e.x=15;e.y=13;
 return [r,e];
}
test('P6E.2e: optional spawn deterministic and bounded over 1000 maps; old mode unchanged',async()=>{
 const m=await load();let arenas=0,viable=0;
 for(let s=1;s<=200;s++)for(let f=1;f<=5;f++){
  const a=m.initialPreviewRun(s,f,'vigia',{guardian:true}),b=m.initialPreviewRun(s,f,'vigia',{elites:true});
  assert.ok(m.validatePreviewRun(a));assert.equal(a.enemies.some(e=>e.guardian),false);
  const room=a.rooms.find(q=>q.authored==='bone-arena');
  if(room&&f>=2&&f<=4){
   arenas++;const x=structuredClone(a);x.enemies=[];x.items=[];x.hero.x=room.cx;x.hero.y=room.cy;
   const p=m.guardianSpawn(x);assert.deepEqual(p,m.guardianSpawn(x));if(p){viable++;assert.equal(x.map[p.y*35+p.x],1);assert.ok(Math.abs(p.x-x.hero.x)+Math.abs(p.y-x.hero.y)>=3);}
  }
  delete a.guardianVersion;delete a.guardianOutcome;assert.deepEqual(a,b);
 }
 assert.ok(arenas>0&&viable>0);console.log('P6E.2e arena samples:',{arenas,viable});
});
test('P6E.2e: actual turn sequence charge, move out, recover, hit and interrupt in all classes',async()=>{
 const m=await load();
 for(const cls of ['vigia','arcanista','errante']){
  const [r,e]=setup(m,cls),hp=r.hero.hp,rng=r.rngState;
  m.previewAction(r,{type:'WAIT'});assert.equal(e.guardianWarning.phase,1);assert.equal(r.hero.hp,hp);
  assert.deepEqual(m.guardianWarnings(r,new Set([e.y*35+e.x,15*35+15])),[{x:15,y:15}]);
  assert.deepEqual(m.guardianWarnings(r,new Set([15*35+15])),[]);
  m.previewAction(r,{type:'MOVE',dx:1,dy:0});assert.equal(r.hero.hp,hp);assert.equal(e.guardianWarning,null);
  m.previewAction(r,{type:'WAIT'});assert.equal(e.guardianWarning,null);
  m.previewAction(r,{type:'WAIT'});assert.ok(e.guardianWarning);
  m.previewAction(r,{type:'WAIT'});assert.equal(r.hero.hp,hp-8);
  m.previewAction(r,{type:'WAIT'});e.hp=Math.floor(e.maxhp/2);
  m.previewAction(r,{type:'WAIT'});assert.equal(e.guardianWarning.phase,2);assert.equal(e.guardianWarning.cells.length,2);
  e.stun=1;m.previewAction(r,{type:'WAIT'});assert.equal(e.guardianWarning,null);assert.equal(r.hero.hp,hp-8);assert.equal(e.stun,0);assert.equal(r.rngState,rng);
 }
});
test('P6E.2e: refusal, save and backup pending warning, reward and final separation',async()=>{
 const m=await load(),a=fixture(m);m.previewAction(a,{type:'INTERACT'});m.previewAction(a,{type:'ROOM_EVENT_SKIP'});assert.equal(a.guardianOutcome,null);assert.equal(a.enemies.length,0);
 const [r,e]=setup(m,'arcanista');r.hero.mana=15;m.previewAction(r,{type:'WAIT'});assert.ok(m.validatePreviewRun(r));
 const payload={game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:null};
 assert.deepEqual(m.parseBackup(JSON.stringify(payload)).run,r);
 assert.equal(m.previewThreats(r,new Set()).total,0);
 assert.equal(m.previewThreats(r,new Set([e.y*35+e.x])).threats[0].name,m.GUARDIAN_NAME);
 const bad=structuredClone(r);bad.enemies[0].guardianWarning.cells=[{x:0,y:0}];assert.equal(m.validatePreviewRun(bad),false);
 e.hp=1;const coins=r.hero.coins,xp=r.hero.xp;
 m.previewAction(r,{type:'SKILL',which:0,x:e.x,y:e.y});
 assert.equal(r.guardianOutcome.status,'defeated');assert.equal(r.hero.coins-coins,26);assert.equal(r.hero.xp-xp,42);
 assert.equal(r.enemies.length,0);assert.ok(!r.bossDown&&!r.pendingFinalChoice&&!r.over);assert.ok(m.validatePreviewRun(r));
 m.previewAction(r,{type:'ATTACK',enemyId:e.id});assert.equal(r.hero.coins-coins,26);
 const [b]=setup(m);Object.assign(b.hero,b.stairs);b.pendingStairs=true;assert.equal(m.previewAction(b,{type:'STAIRS_DESCEND'}).status,'descended');assert.equal(b.guardianOutcome.status,'abandoned');assert.ok(m.validatePreviewRun(b));
 assert.equal(m.guardianOptIn('?authored=6'),true);assert.equal(m.guardianOptIn('?authored=5'),false);
});
