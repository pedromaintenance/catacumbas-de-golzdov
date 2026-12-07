'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-room-events.js'),...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-authored.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js')});
function fixture(m,d,cls='vigia'){
 let run,room;
 // Find actual living-room layout of the requested type, not a fake room.
 for(let s=1;s<=1000;s++){
  const r=m.initialPreviewRun(s,1,cls,{roomEvents:true});
  const q=r.rooms.find(q=>q.authored===d.room);
  if(q){run=r;room=q;break;}
 }
 assert.ok(run,d.room);
 run.hero.x=room.x;run.hero.y=room.y;run.hero.coins=50;run.hero.hp=10;
 run.hero.maxhp=Math.max(run.hero.maxhp,30);run.hero.mana=8;run.hero.maxmana=Math.max(run.hero.maxmana,16);run.hero.potions=2;
 run.enemies=[];run.items=[];return run;
}
test('P6E.2b: all five events, two choices and refusal, all classes, exact costs, no RNG or extra turns',async()=>{
 const m=await load();assert.equal(Object.keys(m.ROOM_EVENTS).length,5);
 for(const d of Object.values(m.ROOM_EVENTS))for(const cls of ['vigia','arcanista','errante'])for(const choice of [...d.options.map(o=>o.id),'skip']){
  const r=fixture(m,d,cls),before=structuredClone(r.hero),rng=r.rngState,turn=r.turn;
  const opened=m.previewAction(r,{type:'INTERACT'});assert.equal(opened.status,'room-event-opened');
  assert.equal(r.pendingRoomEvent,d.id);
  assert.equal(m.roomEventChoices(r).length,3);
  assert.equal(m.previewAction(r,{type:'WAIT'}).status,'room-event-choice-required');
  assert.equal(m.previewAction(r,{type:'STAIRS_CANCEL'}).status,'room-event-choice-required');
  const action=choice==='skip'?{type:'ROOM_EVENT_SKIP'}:{type:'ROOM_EVENT_CHOOSE',id:choice};
  const result=m.previewAction(r,action);assert.equal(result.status,'room-event-resolved');assert.equal(result.consumesTurn,false);
  const expected=structuredClone(before),o=d.options.find(o=>o.id===choice);
  if(o){for(const [k,n] of Object.entries(o.cost))expected[k]-=n;
   for(const [k,n] of Object.entries(o.benefit))expected[k]+=k==='hp'?Math.min(n,before.maxhp-before.hp):k==='mana'?Math.min(n,before.maxmana-before.mana):n;}
  assert.deepEqual(r.hero,expected);assert.equal(r.turn,turn);assert.equal(r.rngState,rng);
  assert.deepEqual(r.roomEventHistory,[{floor:1,id:d.id,choice}]);assert.equal(r.pendingRoomEvent,null);
  const after=structuredClone(r);assert.equal(m.previewAction(r,action).status,'room-event-unavailable');assert.deepEqual(r,after);
  assert.equal(m.previewAction(r,{type:'INTERACT'}).status,'nothing-to-interact');
 }
});
test('P6E.2b: danger, insufficient funds, nonlethal costs, full benefit, invalid choice are safe',async()=>{
 const m=await load(),d=m.ROOM_EVENTS['broken-oath'],r=fixture(m,d);
 r.enemies=[{hp:1,x:r.hero.x+1,y:r.hero.y}];
 assert.equal(m.previewAction(r,{type:'INTERACT'}).status,'room-event-danger');assert.equal(r.pendingRoomEvent,null);
 r.enemies=[];assert.equal(m.previewAction(r,{type:'INTERACT'}).status,'room-event-opened');
 r.hero.hp=5;r.hero.mana=0;const before=structuredClone(r);
 assert.equal(m.previewAction(r,{type:'ROOM_EVENT_CHOOSE',id:'blood'}).status,'room-event-insufficient');
 assert.equal(m.previewAction(r,{type:'ROOM_EVENT_CHOOSE',id:'focus'}).status,'room-event-insufficient');
 assert.equal(m.previewAction(r,{type:'ROOM_EVENT_CHOOSE',id:'fake'}).status,'invalid-room-event-choice');assert.deepEqual(r,before);
 assert.equal(m.roomEventChoices(r)[0].available,false);
 const a=fixture(m,m.ROOM_EVENTS['root-offering']);a.hero.hp=a.hero.maxhp;
 m.previewAction(a,{type:'INTERACT'});const snap=structuredClone(a);
 assert.equal(m.previewAction(a,{type:'ROOM_EVENT_CHOOSE',id:'vitality'}).status,'room-event-full');assert.deepEqual(a,snap);
});
test('P6E.2b: save and backup pending/resolved, reject invalid state, old modes unchanged',async()=>{
 const m=await load(),r=fixture(m,m.ROOM_EVENTS['erased-name']);
 m.previewAction(r,{type:'INTERACT'});const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
 assert.ok(m.savePreview(storage,r));assert.deepEqual(m.loadPreview(storage),r);
 const payload={game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:null};
 assert.deepEqual(m.parseBackup(JSON.stringify(payload)).run,r);
 for(const patch of [{pendingRoomEvent:'fake'},{roomEventsVersion:99},{roomEventHistory:[{floor:2,id:'erased-name',choice:'skip'}]},{pendingStairs:true}]){
  const bad={...r,...patch};assert.equal(m.validatePreviewRun(bad),false);assert.throws(()=>m.parseBackup(JSON.stringify({...payload,run:bad})));
 }
 m.previewAction(r,{type:'ROOM_EVENT_SKIP'});assert.deepEqual(m.parseBackup(JSON.stringify(payload)).run,r);
 Object.assign(r.hero,r.stairs);r.pendingStairs=true;assert.equal(m.previewAction(r,{type:'STAIRS_DESCEND'}).status,'descended');
 assert.equal(r.roomEventsVersion,1);assert.equal(r.roomEventHistory.length,1);assert.equal(r.pendingRoomEvent,null);
 for(const options of [{},{authored:true},{living:true}]){const a=m.initialPreviewRun(42,1,'vigia',options);assert.equal(a.roomEventsVersion,undefined);assert.ok(m.validatePreviewRun(a));}
 assert.equal(m.roomEventsOptIn('?authored=3'),true);assert.equal(m.roomEventsOptIn('?authored=2'),false);
 const {previewBackChoiceIndex}=await import('../phaser-src/src/preview-pad-latch.js');assert.equal(previewBackChoiceIndex([{type:'ROOM_EVENT_CHOOSE'},{type:'ROOM_EVENT_SKIP'}]),1);
});
