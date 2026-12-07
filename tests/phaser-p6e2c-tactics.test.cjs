'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-tactics.js'),...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-status.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js')});
const enemy=(id,type,x,y)=>({id,type,x,y,hp:10,maxhp:10,atk:3,def:0,stun:0,root:0,cd:0});
function arena(m,cls='vigia'){
 const r=m.initialPreviewRun(77,1,cls,{tactics:true});
 r.map.fill(1);r.seen.fill(true);r.enemies=[];r.items=[];r.rooms=[];r.visitedRooms=[];r.hero.x=15;r.hero.y=15;r.hero.hp=r.hero.maxhp;r.hero.mana=8;r.hero.maxmana=Math.max(8,r.hero.maxmana);r.turn=10;r.hero.nextXP=99999;
 return r;
}
const ctx=r=>({walkable:(x,y)=>globalThis.GolzdovNavigation.walkable(r.map,35,35,x,y),lineClear:(...a)=>globalThis.GolzdovNavigation.lineClear(r.map,35,35,...a),enemyAt:(x,y)=>r.enemies.find(e=>e.hp>0&&e.x===x&&e.y===y)});
test('P6E.2c: role plans are pure, legal, deterministic; bastion holds or screens',async()=>{
 const m=await load(),r=arena(m),g=enemy(1,'guard',15,13),a=enemy(2,'archer',15,12);r.enemies=[g,a];
 const before=structuredClone(r);assert.equal(m.planTacticalAction(r,g,ctx(r)).kind,'hold');assert.deepEqual(r,before);
 assert.equal(m.executeTacticalAction(r,g,ctx(r)).kind,'hold');assert.equal(g.tacticalReadyTurn,13);assert.equal(m.planTacticalAction(r,g,ctx(r)),null);
 r.turn=13;g.x=16;g.y=14;assert.deepEqual(m.planTacticalAction(r,g,ctx(r)).to,{x:15,y:14});
 r.map[14*35+15]=0;assert.equal(m.planTacticalAction(r,g,ctx(r)),null);
});
test('P6E.2c: retreat and drain replace action; cooldown, stun, root, no LOS, no focus and occupancy',async()=>{
 const m=await load(),r=arena(m),a=enemy(1,'archer',15,14);r.enemies=[a];
 const rng=r.rngState;assert.equal(m.executeTacticalAction(r,a,ctx(r)).kind,'retreat');assert.equal(a.y,13);assert.equal(r.rngState,rng);
 assert.equal(m.executeTacticalAction(r,a,ctx(r)),null);
 r.turn=13;a.stun=1;assert.equal(m.planTacticalAction(r,a,ctx(r)),null);a.stun=0;a.root=1;assert.equal(m.planTacticalAction(r,a,ctx(r)),null);a.root=0;
 r.enemies=[a,enemy(2,'rat',15,12),enemy(3,'rat',14,13),enemy(4,'rat',16,13)];assert.equal(m.planTacticalAction(r,a,ctx(r)),null);
 const k=enemy(5,'kappa',15,12);r.enemies=[k];r.map[14*35+15]=0;assert.equal(m.planTacticalAction(r,k,ctx(r)),null);r.map[14*35+15]=1;
 assert.equal(m.executeTacticalAction(r,k,ctx(r)).kind,'drain');assert.equal(r.hero.mana,7);assert.equal(k.tacticalReadyTurn,17);assert.equal(r.rngState,rng);
 r.turn=17;r.hero.mana=0;assert.equal(m.planTacticalAction(r,k,ctx(r)),null);
});
test('P6E.2c: actual WAIT uses one enemy action, respects all classes, and preserves normal mode',async()=>{
 const m=await load();
 for(const cls of ['vigia','arcanista','errante']){
  const r=arena(m,cls),e=enemy(1,'specter',15,12);r.enemies=[e];
  const before={turn:r.turn,hp:r.hero.hp,mana:r.hero.mana,rng:r.rngState};
  const result=m.previewAction(r,{type:'WAIT'});
  assert.equal(result.consumesTurn,true);assert.equal(r.turn,before.turn+1);assert.equal(r.hero.hp,before.hp);assert.equal(r.hero.mana,Math.min(r.hero.maxmana,before.mana+1)-1);assert.equal(r.rngState,before.rng);assert.equal(e.y,12);
  const clone=structuredClone(r);assert.deepEqual(m.previewAction(r,{type:'WAIT'}),m.previewAction(clone,{type:'WAIT'}));assert.deepEqual(r,clone);
 }
 for(const options of [{},{authored:true},{living:true},{roomEvents:true}]){
  const r=m.initialPreviewRun(77,1,'vigia',options);assert.equal(r.tacticsVersion,undefined);assert.ok(m.validatePreviewRun(r));
  const e=enemy(1,'archer',15,14);assert.equal(m.tacticalRole(r,e),null);assert.equal(m.planTacticalAction(r,e,ctx(r)),null);
 }
});
test('P6E.2c: save, backup and descent preserve opt-in; visibility projection never leaks',async()=>{
 const m=await load(),r=arena(m),e=enemy(1,'archer',15,14);r.enemies=[e];r.enemyId=1;
 m.executeTacticalAction(r,e,ctx(r));assert.ok(m.validatePreviewRun(r));
 const payload={game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:null};
 assert.deepEqual(m.parseBackup(JSON.stringify(payload)).run,r);
 assert.equal(m.previewThreats(r,new Set()).total,0);
 assert.equal(m.previewThreats(r,new Set([e.y*35+e.x])).threats[0].role,'ESCARAMUÇADOR');
 const bad=structuredClone(r);bad.enemies[0].tacticalReadyTurn=r.turn+100;assert.equal(m.validatePreviewRun(bad),false);
 assert.throws(()=>m.parseBackup(JSON.stringify({...payload,run:bad})));
 Object.assign(r.hero,r.stairs);r.pendingStairs=true;
 assert.equal(m.previewAction(r,{type:'STAIRS_DESCEND'}).status,'descended');assert.equal(r.tacticsVersion,1);assert.ok(r.enemies.every(e=>e.tacticalReadyTurn===undefined));
 assert.equal(m.tacticsOptIn('?authored=4'),true);assert.equal(m.tacticsOptIn('?authored=3'),false);
});
test('P6E.2c: 1000 generated maps, initial state unchanged aside from flag, legal deterministic plans',async()=>{
 const m=await load();let checked=0;
 for(let seed=1;seed<=200;seed++)for(let floor=1;floor<=5;floor++){
  const r=m.initialPreviewRun(seed,floor,'vigia',{tactics:true}),old=m.initialPreviewRun(seed,floor,'vigia',{roomEvents:true});
  delete r.tacticsVersion;assert.deepEqual(r,old);r.tacticsVersion=1;
  const before=structuredClone(r);
  for(const e of r.enemies){const p=m.planTacticalAction(r,e,ctx(r));assert.deepEqual(p,m.planTacticalAction(r,e,ctx(r)));if(p?.to){assert.equal(r.map[p.to.y*35+p.to.x],1);assert.ok(!ctx(r).enemyAt(p.to.x,p.to.y));}}
  assert.deepEqual(r,before);checked++;
 }assert.equal(checked,1000);
});
