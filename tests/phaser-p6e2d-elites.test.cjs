'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-elites.js'),...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-status.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js'),...await import('../phaser-src/src/world.js')});
function arena(m,id,cls='vigia'){
 const r=m.initialPreviewRun(77,2,cls,{elites:true});
 r.map.fill(1);r.seen.fill(true);r.items=[];r.rooms=[];r.visitedRooms=[];r.hero.x=15;r.hero.y=15;r.hero.hp=r.hero.maxhp;r.hero.mana=0;r.hero.dodge=0;r.hero.def=0;r.hero.nextXP=99999;
 const e={id:1,type:'rat',x:16,y:15,hp:30,maxhp:30,atk:5,def:0,stun:0,root:0,cd:0,eliteAffix:id};
 if(id==='spectral')e.eliteWard=true;
 r.enemies=[e];r.enemyId=1;return [r,e];
}
test('P6E.2d: deterministic bounded assignment across 1000 maps, no changes to geometry or RNG',async()=>{
 const m=await load(),counts={};
 for(let seed=1;seed<=200;seed++)for(let f=1;f<=5;f++){
  const a=m.initialPreviewRun(seed,f,'vigia',{elites:true}),b=m.initialPreviewRun(seed,f,'vigia',{elites:true}),old=m.initialPreviewRun(seed,f,'vigia',{tactics:true});
  assert.deepEqual(a,b);assert.ok(m.validatePreviewRun(a));const marks=a.enemies.filter(e=>e.eliteAffix);
  assert.ok(marks.length<=(f===1?0:1));
  for(const e of marks){assert.notEqual(e.type,'boss');assert.ok(Math.abs(e.x-a.hero.x)+Math.abs(e.y-a.hero.y)>=6);counts[e.eliteAffix]=(counts[e.eliteAffix]||0)+1;assert.equal(m.assignFloorElite(a),null);
   if(e.eliteAffix==='armored'){const prior=old.enemies.find(q=>q.id===e.id);assert.equal(e.def,prior.def+2);assert.equal(e.hp,prior.hp+4);assert.equal(e.maxhp,prior.maxhp+4);}
  }
  delete a.elitesVersion;
  for(const e of a.enemies){if(e.eliteAffix==='armored'){e.hp-=4;e.maxhp-=4;e.def-=2;}delete e.eliteAffix;delete e.eliteWard;}
  assert.deepEqual(a,old);
 }
 assert.equal(Object.keys(counts).length,4);console.log('P6E.2d elite distribution (1000 maps):',counts);
});
test('P6E.2d: spectral veil only once, blood threshold, adjacent defile and reward projection',async()=>{
 const m=await load(),[r,e]=arena(m,'spectral');
 assert.deepEqual(m.eliteIncoming(r,e,9,'burn'),{damage:9,wardBroken:false});
 assert.deepEqual(m.eliteIncoming(r,e,9,'basic'),{damage:5,wardBroken:true});
 assert.deepEqual(m.eliteIncoming(r,e,9,'skill'),{damage:9,wardBroken:false});
 const [b,f]=arena(m,'bloodthirsty');f.hp=16;assert.equal(m.eliteOutgoing(b,f,5),5);f.hp=15;assert.equal(m.eliteOutgoing(b,f,5),7);
 const [p,q]=arena(m,'defiled');p.hero.mana=3;q.hp=0;q.x=17;assert.equal(m.eliteDeath(p,q),0);q.x=16;assert.equal(m.eliteDeath(p,q),2);assert.equal(p.hero.mana,1);
 const defs=m.eliteRewardDefinitions(p,q,m.ENEMIES);assert.equal(defs.rat.gold,m.ENEMIES.rat.gold+4);assert.equal(defs.rat.xp,m.ENEMIES.rat.xp);assert.equal(m.ENEMIES.rat.gold,2);
});
test('P6E.2d: actual enemy attack adds damage only below half; spectral skill hit uses real engine',async()=>{
 const m=await load();
 for(const cls of ['vigia','arcanista','errante']){
  const [r,e]=arena(m,'bloodthirsty',cls);e.hp=15;
  const normal=structuredClone(r);delete normal.enemies[0].eliteAffix;
  const result=m.previewAction(r,{type:'WAIT'});m.previewAction(normal,{type:'WAIT'});
  assert.equal(result.consumesTurn,true);assert.equal(r.turn,normal.turn);assert.equal(r.rngState,normal.rngState);
  assert.equal(normal.hero.hp-r.hero.hp,2);
 }
 const [r,e]=arena(m,'spectral','arcanista');r.hero.mana=10;e.hp=e.maxhp=100;e.stun=5;
 const b=structuredClone(r);delete b.enemies[0].eliteAffix;delete b.enemies[0].eliteWard;
 const action={type:'SKILL',which:0,x:e.x,y:e.y};assert.equal(m.previewAction(r,action).consumesTurn,true);m.previewAction(b,action);
 assert.equal(e.eliteWard,false);assert.equal(100-e.hp,Math.ceil((100-b.enemies[0].hp)/2));assert.equal(r.rngState,b.rngState);
});
test('P6E.2d: real lethal skill awards bonus exactly once and adjacent curse drains focus',async()=>{
 const m=await load(),[r,e]=arena(m,'defiled','arcanista');r.hero.mana=10;e.hp=1;
 const b=structuredClone(r);delete b.enemies[0].eliteAffix;
 const action={type:'SKILL',which:0,x:e.x,y:e.y};
 assert.equal(m.previewAction(r,action).consumesTurn,true);m.previewAction(b,action);
 assert.equal(r.hero.coins-b.hero.coins,4);assert.equal(b.hero.mana-r.hero.mana,2);assert.equal(r.kills,b.kills);assert.equal(r.enemies.length,0);
 const before=r.hero.coins;m.previewAction(r,{type:'ATTACK',enemyId:e.id});assert.equal(r.hero.coins,before);
});
test('P6E.2d: saves, backup, visibility, descent and old versions',async()=>{
 const m=await load(),[r,e]=arena(m,'spectral');e.eliteWard=false;assert.ok(m.validatePreviewRun(r));
 const payload={game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:null};
 assert.deepEqual(m.parseBackup(JSON.stringify(payload)).run,r);
 assert.equal(m.previewThreats(r,new Set()).total,0);
 assert.equal(m.previewThreats(r,new Set([e.y*35+e.x])).threats[0].elite,'ESPECTRAL');
 assert.match(m.previewThreats(r,new Set([e.y*35+e.x])).threats[0].eliteDescription,/rompido/);
 for(const mutate of [x=>x.elitesVersion=99,x=>x.enemies[0].eliteAffix='fake',x=>x.enemies[0].eliteWard=9,x=>x.enemies[0].type='boss',x=>x.floor=1,x=>x.enemies.push({...x.enemies[0],id:2,x:17})]){
  const bad=structuredClone(r);mutate(bad);assert.equal(m.validatePreviewRun(bad),false);assert.throws(()=>m.parseBackup(JSON.stringify({...payload,run:bad})));
 }
 Object.assign(r.hero,r.stairs);r.pendingStairs=true;assert.equal(m.previewAction(r,{type:'STAIRS_DESCEND'}).status,'descended');assert.equal(r.elitesVersion,1);assert.ok(m.validatePreviewRun(r));
 for(const options of [{},{authored:true},{living:true},{roomEvents:true},{tactics:true}]){const old=m.initialPreviewRun(77,2,'vigia',options);assert.equal(old.elitesVersion,undefined);assert.ok(m.validatePreviewRun(old));assert.ok(old.enemies.every(e=>e.eliteAffix===undefined));}
 assert.equal(m.elitesOptIn('?authored=5'),true);assert.equal(m.elitesOptIn('?authored=4'),false);
});
