'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
async function load(){return {...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-arcane-effects.js')};}
function arena(m,cls){
 const r=m.initialPreviewRun(77,1,cls);r.map.fill(1);r.seen.fill(true);r.rooms=[];r.items=[];r.shrine=null;r.stairs={x:30,y:30};
 Object.assign(r.hero,{x:15,y:15,hp:20,maxhp:100,mana:90,maxmana:90,nextXP:99999});
 r.enemies=[{id:900,type:'rat',x:16,y:15,hp:500,maxhp:500,atk:1,def:0,stun:0,root:0,cd:0}];return r;
}
test('P6B.2b: six accepted casts emit explicit signatures, rejected casts emit none',async()=>{
 const m=await load();
 for(const [cls,which,kind] of [['vigia',0,'hammer'],['vigia',1,'shield'],['arcanista',0,'light'],['arcanista',1,'dream'],['errante',0,'arrow'],['errante',1,'roots']]){
  const r=arena(m,cls),action={type:'SKILL',which,x:16,y:15},copy=JSON.parse(JSON.stringify(r));
  const result=m.previewAction(r,action);assert.equal(result.status,'applied');
  assert.equal(r.turn,1);const cast=result.events.filter(e=>e.type==='arcane-cast');assert.equal(cast.length,1);assert.equal(cast[0].classId,cls);
  const before=JSON.stringify(r),ev=JSON.stringify(result.events);
  const plan=m.arcanePlan(result.events,m.previewVisible(r),r.map,35,35);assert.ok(plan.some(p=>p.kind===kind));
  assert.equal(JSON.stringify(r),before);assert.equal(JSON.stringify(result.events),ev);
  copy.hero.mana=0;const no=m.previewAction(copy,action);assert.equal(no.consumesTurn,false);assert.ok(!no.events.some(e=>e.type==='arcane-cast'));
 }
});
test('P6B.2b: state application and burn ticks and actual relic changes are structured',async()=>{
 const m=await load();
 for(const [cls,which,state] of [['vigia',0,'stun'],['arcanista',1,'stun'],['errante',1,'root']]){
  const r=arena(m,cls),result=m.previewAction(r,{type:'SKILL',which,x:16,y:15});assert.ok(result.events.some(e=>e.type==='arcane-state'&&e.state===state));
 }
 const r=arena(m,'vigia');r.hero.relics=['ash','moss'];r.turn=5;r.enemies[0].smolder=2;r.enemies[0].stun=5;
 const result=m.previewAction(r,{type:'WAIT'});
 assert.ok(result.events.some(e=>e.type==='arcane-state'&&e.state==='smolder'));
 assert.ok(result.events.some(e=>e.type==='arcane-relic'&&e.trigger==='onTurnStart'));
});
test('P6B.2b: no graphics across unseen cells/walls, no duplicate glyph, bounded plan',async()=>{
 const m=await load();const map=Array(25).fill(1),vis=new Set([12,13,14,7,17]);map[13]=0;
 const events=[{type:'arcane-cast',classId:'arcanista',which:0,origin:{x:2,y:2},x:4,y:2},{type:'arcane-state',state:'root',x:1,y:2},{type:'arcane-state',state:'stun',x:3,y:2},{type:'arcane-relic',x:2,y:2}];
 assert.deepEqual(m.arcanePlan(events,vis,map,5,5).map(p=>p.kind),['light','relic']);
 const spam=Array(40).fill({type:'arcane-relic',x:2,y:2});
 assert.equal(m.arcanePlan(spam,vis,map,5,5).length,1);
 const all=Array.from({length:1225},(_,i)=>({type:'arcane-state',state:'root',x:i%35,y:Math.floor(i/35)}));
 assert.equal(m.arcanePlan(all,new Set(all.map((_,i)=>i)),Array(1225).fill(1),35,35).length,32);
});
test('P6B.2b: graphics lifetime, opt-out and reduced motion',async()=>{
 const m=await load(),stage={dataset:{}};let created=0,destroyed=0,stopped=0;
 const g={setDepth(){return this;},lineStyle(){},fillStyle(){},lineBetween(){},strokeCircle(){},fillCircle(){},destroy(){destroyed++;}};
 const scene={add:{graphics(){created++;return g;}},tweens:{add(){return {stop(){stopped++;}};}}};
 const e=[{type:'arcane-cast',classId:'vigia',which:1,origin:{x:1,y:1},x:1,y:1}],v=new Set([4]),map=Array(9).fill(1);
 const fx=m.createArcaneEffects(scene,stage,36,true);
 fx.show(e,v,map,3,3,true);assert.equal(created,0);
 fx.show(e,v,map,3,3);assert.equal(stage.dataset.arcaneKinds,'shield');
 fx.clear();assert.equal(destroyed,1);assert.equal(stopped,1);assert.equal(stage.dataset.arcaneCount,'0');
 fx.destroy();assert.equal(stage.dataset.arcaneCount,undefined);
 const off=m.createArcaneEffects(scene,stage,36,false);off.show(e,v,map,3,3);assert.equal(created,1);off.destroy();
});
