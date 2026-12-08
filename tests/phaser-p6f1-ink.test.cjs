'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-narrative.js'),...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-room-events.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js')});
function fixture(m,cls='vigia'){
 for(let seed=1;seed<=250;seed++){
  const r=m.initialPreviewRun(seed,2,cls,{narrative:true}),room=r.rooms.find(q=>q.authored==='funerary-archive');
  if(!room)continue;
  r.enemies=[];r.items=[];r.hero.x=room.cx;r.hero.y=room.cy;
  if(r.map[r.hero.y*35+r.hero.x]!==1)continue;
  r.hero.coins=50;r.hero.maxmana=Math.max(20,r.hero.maxmana);r.hero.mana=10;
  if(m.previewAction(r,{type:'INTERACT'}).status==='room-event-opened')return r;
 }throw Error('no narrative room');
}
const action=id=>id==='skip'?{type:'ROOM_EVENT_SKIP'}:{type:'ROOM_EVENT_CHOOSE',id};
test('P6F.1 Ink compilation and all seven terminal paths, stable choice contract',async()=>{
 const m=await load();assert.deepEqual(m.inkReplay([]).choices.map(c=>c.id),['restore','investigate','erase','skip']);
 assert.deepEqual(m.inkReplay(['investigate']).choices.map(c=>c.id),['restore','record','erase','skip']);
 for(const path of [['restore'],['erase'],['skip'],['investigate','restore'],['investigate','record'],['investigate','erase'],['investigate','skip']]){
  const result=m.inkReplay(path);assert.equal(result.outcome,path.at(-1));assert.ok(result.text.length>0);assert.equal(result.choices.length,0);assert.deepEqual(result,m.inkReplay(path));
 }
 assert.throws(()=>m.inkReplay(['record']));assert.throws(()=>m.inkReplay(['investigate','investigate']));
});
test('P6F.1 engine choices, exact resource changes and no turn/RNG across three classes',async()=>{
 const m=await load();
 for(const cls of ['vigia','arcanista','errante'])for(const path of [['restore'],['erase'],['skip'],['investigate','restore'],['investigate','record'],['investigate','erase'],['investigate','skip']]){
  const r=fixture(m,cls),before=structuredClone(r.hero),rng=r.rngState,turn=r.turn;
  assert.ok(m.validatePreviewRun(r));
  for(const id of path){const result=m.previewAction(r,action(id));assert.equal(result.status,id==='investigate'?'room-event-advanced':'room-event-resolved');assert.equal(result.consumesTurn,false);assert.ok(m.validatePreviewRun(r));}
  const expected=structuredClone(before),last=path.at(-1);
  if(last==='restore'){expected.mana-=4;expected.coins+=12;}
  if(last==='record'){expected.mana-=2;expected.coins+=6;}
  if(last==='erase'){expected.coins-=8;expected.mana+=6;}
  assert.deepEqual(r.hero,expected);assert.equal(r.turn,turn);assert.equal(r.rngState,rng);assert.deepEqual(r.inkState.history,[{floor:2,path}]);
  assert.equal(r.pendingRoomEvent,null);assert.equal(r.inkState.pending,null);
  const snapshot=structuredClone(r);assert.equal(m.previewAction(r,action(last)).status,'room-event-unavailable');assert.deepEqual(r,snapshot);
  assert.ok(m.narrativeEcho(r).length>0);
 }
});
test('P6F.1 pending branch save, backup, refusal, insufficient resources and older modes',async()=>{
 const m=await load(),r=fixture(m);
 const orig=structuredClone(r);assert.equal(m.previewAction(r,action('record')).status,'invalid-room-event-choice');assert.deepEqual(r,orig);
 m.previewAction(r,action('investigate'));r.hero.mana=0;
 const bad=structuredClone(r);assert.equal(m.previewAction(r,action('record')).status,'room-event-insufficient');assert.deepEqual(r,bad);
 const data={game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:null};assert.deepEqual(m.parseBackup(JSON.stringify(data)).run,r);
 const invalid=structuredClone(r);invalid.inkState.pending=['restore'];assert.equal(m.validatePreviewRun(invalid),false);
 assert.throws(()=>m.parseBackup(JSON.stringify({...data,run:invalid})));
 assert.equal(m.previewAction(r,{type:'MOVE',dx:1,dy:0}).status,'room-event-choice-required');
 assert.equal(m.previewAction(r,action('skip')).status,'room-event-resolved');
 Object.assign(r.hero,r.stairs);r.pendingStairs=true;assert.equal(m.previewAction(r,{type:'STAIRS_DESCEND'}).status,'descended');
 assert.deepEqual(r.inkState.history,[{floor:2,path:['investigate','skip']}]);assert.ok(m.validatePreviewRun(r));
 for(const options of [{},{authored:true},{living:true},{roomEvents:true},{tactics:true},{elites:true},{guardian:true},{director:true}]){
  const old=m.initialPreviewRun(42,2,'vigia',options);assert.equal(old.narrativeVersion,undefined);assert.ok(m.validatePreviewRun(old));
 }
 assert.equal(m.narrativeOptIn('?authored=8'),true);assert.equal(m.narrativeOptIn('?authored=7'),false);
});

test('P6F.1 later prisoner dialogue consumes persisted memory, not a reward modifier',async()=>{
 const m=await load(),first=fixture(m);m.previewAction(first,action('investigate'));m.previewAction(first,action('record'));
 let r;
 for(let seed=1;seed<=250;seed++){
  const c=m.initialPreviewRun(seed,5,'vigia',{narrative:true}),room=c.rooms.find(q=>q.authored==='sealed-prison');if(!room)continue;
  c.enemies=[];c.items=[];c.hero.x=room.cx;c.hero.y=room.cy;
  if(c.map[c.hero.y*35+c.hero.x]!==1)continue;
  c.roomEventHistory=structuredClone(first.roomEventHistory);c.inkState=structuredClone(first.inkState);
  if(m.previewAction(c,{type:'INTERACT'}).status==='room-event-opened'){r=c;break;}
 }
 assert.ok(r&&m.validatePreviewRun(r));assert.match(m.activeRoomEvent(r).text,/testemunho que você registrou/);
 assert.equal(m.roomEventChoices(r).length,3);
});
