'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-contracts.js'),...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js'),...await import('../phaser-src/src/preview-history.js'),...await import('../phaser-src/src/preview-inventory.js')});
const descend=(m,r)=>{Object.assign(r.hero,r.stairs);r.pendingStairs=true;assert.equal(m.previewAction(r,{type:'STAIRS_DESCEND'}).status,'descended');};
const options=id=>({contracts:true,contractId:id});
test('P6G.3 optional mission: 300 maps without a contract match mode 15 exactly',async()=>{
 const m=await load();
 for(let seed=1;seed<=60;seed++)for(let floor=1;floor<=5;floor++){
  const a=m.initialPreviewRun(seed,floor,'vigia',options(null)),b=m.initialPreviewRun(seed,floor,'vigia',{loadouts:true});
  assert.ok(m.validatePreviewRun(a));assert.equal(m.contractProjection(a),null);delete a.contractVersion;delete a.contractId;assert.deepEqual(a,b);
 }
 assert.throws(()=>m.initialPreviewRun(77,1,'vigia',options('unknown')));
 assert.equal(m.contractsOptIn('?authored=16'),true);assert.equal(m.contractsOptIn('?authored=15'),false);
});
test('P6G.3 procedural opportunity survey: 100 seeds x five contracts x five floors',async()=>{
 const m=await load(),report={};
 for(const c of m.CONTRACTS){
  let offered=0,unavailable=0;
  for(let seed=1;seed<=100;seed++){
   const r=m.initialPreviewRun(seed,1,['vigia','arcanista','errante'][seed%3],options(c.id));
   for(let f=1;f<=5;f++){assert.ok(m.validatePreviewRun(r));assert.equal(m.contractProjection(r).status,f>c.last&&c.room&&!r.directorHistory.some(h=>h.floor>=c.first&&h.floor<=c.last&&h.room===c.room)?'unavailable':'active');if(f<5)descend(m,r);}
   const found=!c.room||r.directorHistory.some(h=>h.floor>=c.first&&h.floor<=c.last&&h.room===c.room);if(found)offered++;
   r.hero.hp=0;m.normalizePreviewOutcome(r);
   assert.equal(m.contractProjection(r).status,found?'failed':'unavailable');if(!found)unavailable++;
  }
  report[c.id]={offered,unavailable};assert.ok(offered>0);
 }
 console.log('P6G_CONTRACT_OPPORTUNITIES',JSON.stringify(report));
});
function fixture(m,id){
 const c=m.contractById(id);
 for(let seed=1;seed<=200;seed++){
  const r=m.initialPreviewRun(seed,c.first,'vigia',options(id)),room=r.rooms.find(q=>q.authored===c.room);if(!room)continue;
  r.enemies=[];r.items=[];Object.assign(r.hero,{x:room.cx,y:room.cy,coins:50,mana:r.hero.maxmana,hp:20});
  if(r.map[room.cy*35+room.cx]!==1)continue;
  if(m.previewAction(r,{type:'INTERACT'}).status==='room-event-opened')return r;
 }throw Error('no suitable contract room '+id);
}
test('P6G.3 actual narrative resolution, immutable projection and archive once',async()=>{
 const m=await load();
 for(const [id,choice] of [['names','restore'],['chains','release'],['ancestors','vitality']]){
  const r=fixture(m,id);assert.equal(m.contractProjection(r).status,'active');
  const before=structuredClone(r);assert.deepEqual(m.inventoryProjection(r,new Set()).journal.contract,m.contractProjection(r));assert.deepEqual(r,before);
  assert.equal(m.previewAction(r,{type:'ROOM_EVENT_CHOOSE',id:choice}).status,'room-event-resolved');assert.equal(m.contractProjection(r).status,'completed');
  r.hero.hp=0;m.normalizePreviewOutcome(r);r.previewSessionId='contract-'+id;assert.ok(m.validatePreviewRun(r));
  const mem=new Map(),s={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
  assert.equal(m.archivePreviewRun(s,r).status,'archived');assert.equal(m.archivePreviewRun(s,r).status,'already-archived');
  const h=m.readPreviewHistory(s);assert.deepEqual(h.contractCompletions,[id]);assert.deepEqual(h.records[0].contract,{id,status:'completed'});
  const payload={game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:h};assert.deepEqual(m.parseBackup(JSON.stringify(payload)).history,h);
  for(const mutate of [q=>q.run.contractId='fake',q=>q.history.contractCompletions.push(id),q=>q.history.records[0].contract.status='active']){
   const b=structuredClone(payload);mutate(b);assert.throws(()=>m.parseBackup(JSON.stringify(b)));
  }
 }
});
test('P6G.3 guardian and final predicates, no reward before final choice, no duplicate completion',async()=>{
 const m=await load(),r=m.initialPreviewRun(42,5,'vigia',options('monopoly'));
 r.bossDown=true;r.over=true;r.pendingFinalChoice=true;r.previewOutcome='decision';assert.equal(m.contractProjection(r).status,'active');
 r.pendingFinalChoice=false;r.previewOutcome='decreto';assert.equal(m.contractProjection(r).status,'failed');
 for(const end of ['luz','raiz','sonho','destruido']){r.previewOutcome=end;assert.equal(m.contractProjection(r).status,'completed');}
 const q=m.initialPreviewRun(42,2,'vigia',options('jailer'));for(const status of ['active','abandoned','defeated']){q.guardianOutcome={floor:2,status};assert.equal(m.contractProjection(q).status,status==='defeated'?'completed':'active');}
 assert.deepEqual(m.contractCompletions({contractCompletions:['jailer']},{id:'jailer',status:'completed'}),['jailer']);
 assert.deepEqual(m.contractCompletions({contractCompletions:['jailer']},{id:'monopoly',status:'failed'}),['jailer']);
});

test('P6G.3 actual guardian challenge and final choice complete contracts, without changing rewards',async()=>{
 const m=await load();let r,e;
 const {guardianSpawn}=await import('../phaser-src/src/preview-guardian.js');
 for(let seed=1;seed<=200&&!r;seed++){
  const q=m.initialPreviewRun(seed,2,'arcanista',options('jailer')),room=q.rooms.find(x=>x.authored==='bone-arena');if(!room)continue;
  q.enemies=[];q.items=[];Object.assign(q.hero,{x:room.cx,y:room.cy,mana:q.hero.maxmana,nextXP:999999});
  if(q.map[q.hero.y*35+q.hero.x]!==1||!guardianSpawn(q))continue;
  assert.equal(m.previewAction(q,{type:'INTERACT'}).status,'room-event-opened');
  assert.equal(m.previewAction(q,{type:'ROOM_EVENT_CHOOSE',id:'challenge'}).status,'room-event-resolved');r=q;e=q.enemies.find(x=>x.guardian);
 }
 assert.ok(r&&e);assert.equal(m.contractProjection(r).status,'active');
 e.hp=1;const coins=r.hero.coins;
 assert.equal(m.previewAction(r,{type:'SKILL',which:0,x:e.x,y:e.y}).consumesTurn,true);
 assert.equal(r.guardianOutcome.status,'defeated');assert.equal(m.contractProjection(r).status,'completed');assert.equal(r.hero.coins-coins,26);assert.ok(m.validatePreviewRun(r));
 const q=m.initialPreviewRun(77,5,'vigia',options('monopoly')),boss=q.enemies.find(x=>x.type==='boss');
 q.map.fill(1);q.seen.fill(true);q.items=[];q.enemies=[boss];Object.assign(q.hero,{x:15,y:15,atk:100,nextXP:999999});Object.assign(boss,{x:16,y:15,hp:1});
 for(let n=0;n<30&&!q.bossDown;n++)m.previewAction(q,{type:'ATTACK',enemyId:boss.id});
 assert.ok(q.pendingFinalChoice);assert.equal(m.contractProjection(q).status,'active');
 assert.equal(m.previewAction(q,{type:'CHOOSE_ENDING',ending:'raiz'}).status,'ending-chosen');assert.equal(m.contractProjection(q).status,'completed');assert.ok(m.validatePreviewRun(q));
});
