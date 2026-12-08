'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-authored.js'),...await import('../phaser-src/src/world.js'),...await import('../phaser-src/src/preview-engine.js')});
test('P6E.2a: 1000 maps per room variant; safe, reproducible, no RNG or entity mutation',async()=>{
 const m=await load();assert.equal(m.AUTHORED_IDS.length,6);
 const counts={};
 for(const id of m.AUTHORED_IDS){
  let accepted=0;
  for(let seed=1;seed<=200;seed++)for(let floor=1;floor<=5;floor++){
   const a=m.createPreviewWorld(seed,floor).run,b=structuredClone(a),c=structuredClone(a);
   const hit=m.tryAuthoredRoom(b,35,35,id);
   m.tryAuthoredRoom(c,35,35,id);assert.deepEqual(b,c);
   if(!hit){assert.deepEqual(a,b);continue;}
   accepted++;assert.equal(hit.authored,id);
   assert.equal(b.rngState,a.rngState);
   for(const k of ['hero','stairs','shrine','enemies','items'])assert.deepEqual(b[k],a[k],k);
   assert.ok(m.allFloorConnected(b.map,35,35,b.hero));
   for(const p of [b.hero,b.stairs,b.shrine,...b.enemies,...b.items].filter(Boolean))assert.equal(b.map[p.y*35+p.x],1);
   assert.ok(m.authoredDecorations(b).length>0);
   assert.equal(m.tryLivingRoom(b),null);
  }
  assert.ok(accepted>0,id);counts[id]=accepted;
 }
 console.log('P6E.2a placements out of 1000 each:',counts);
});
test('P6E.2a: living mode persists on descent and all classes, default and pilot remain unchanged',async()=>{
 const m=await load();assert.equal(m.livingOptIn('?authored=2'),true);assert.equal(m.livingOptIn('?authored=1'),false);
 for(const cls of ['vigia','arcanista','errante']){
  const run=m.initialPreviewRun(42,1,cls,{living:true});
  assert.equal(run.livingRoomsVersion,1);
  for(let floor=2;floor<=5;floor++){
   const expected=structuredClone(run);expected.floor++;
   globalThis.GolzdovDungeon.generateFloor(expected,m.ENEMIES,35,35);m.tryLivingRoom(expected);
   Object.assign(run.hero,run.stairs);run.pendingStairs=true;
   const result=m.previewAction(run,{type:'STAIRS_DESCEND'});
   assert.equal(result.status,'descended');assert.equal(run.floor,floor);
   assert.equal(run.livingRoomsVersion,1);assert.deepEqual(run.map,expected.map);
   assert.deepEqual(run.rooms,expected.rooms);assert.equal(run.rngState,expected.rngState);
  }
 }
 assert.equal(m.initialPreviewRun(42).livingRoomsVersion,undefined);
 assert.equal(m.initialPreviewRun(42,1,'vigia',{authored:true}).livingRoomsVersion,undefined);
});
test('P6E.2a: backup keeps mode, invalid future version rejected',async()=>{
 const m=await load(),b=await import('../phaser-src/src/preview-backup.js');
 const run=m.initialPreviewRun(42,2,'errante',{living:true});
 const data={game:b.BACKUP_FORMAT,version:b.BACKUP_VERSION,run,history:null};
 assert.deepEqual(b.parseBackup(JSON.stringify(data)).run,run);
 data.run.livingRoomsVersion=99;assert.throws(()=>b.parseBackup(JSON.stringify(data)));
});
test('P6E.2a: discovered room emits name once via existing enter-room event, not from render',async()=>{
 const m=await load();let run,room;
 for(let i=1;i<200;i++){run=m.initialPreviewRun(i,1,'vigia',{living:true});room=run.rooms.find(q=>q.authored);if(room)break;}
 assert.ok(room);run.enemies=[];run.items=[];run.hero.x=room.x;run.hero.y=room.y-1;run.map[run.hero.y*35+run.hero.x]=1;
 const first=m.previewAction(run,{type:'MOVE',dx:0,dy:1});
 const name=m.authoredRoomInfo(room.authored).name;
 assert.equal(first.events.filter(e=>e.type==='message'&&e.text.startsWith(name)).length,1);
 m.previewAction(run,{type:'MOVE',dx:0,dy:-1});
 const second=m.previewAction(run,{type:'MOVE',dx:0,dy:1});
 assert.equal(second.events.filter(e=>e.type==='message'&&e.text.startsWith(name)).length,0);
});
