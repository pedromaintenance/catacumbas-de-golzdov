'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-voices.js'),...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-room-events.js'),...await import('../phaser-src/src/preview-memory.js'),...await import('../phaser-src/src/preview-guardian.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js')});
const DATA={"shadowless-prisoner":{"entry":["release","inspect","question","skip"],"inquiry":["release","testify","question","skip"],"rules":{"release":{"cost":{"coins":8},"benefit":{"potions":1}},"question":{"cost":{"mana":3},"benefit":{"coins":9}},"testify":{"cost":{"mana":2},"benefit":{"coins":6}},"skip":{"cost":{},"benefit":{}}}},"root-offering":{"entry":["vitality","inspect","clarity","skip"],"inquiry":["vitality","remember","clarity","skip"],"rules":{"vitality":{"cost":{"coins":10},"benefit":{"hp":14}},"clarity":{"cost":{"potions":1},"benefit":{"mana":6,"hp":6}},"remember":{"cost":{"coins":4},"benefit":{"mana":3,"hp":4}},"skip":{"cost":{},"benefit":{}}}},"broken-oath":{"entry":["blood","inspect","focus","challenge","skip"],"inquiry":["blood","witness","focus","challenge","skip"],"rules":{"blood":{"cost":{"hp":5},"benefit":{"coins":15}},"focus":{"cost":{"mana":5},"benefit":{"potions":1}},"witness":{"cost":{"mana":2},"benefit":{"coins":6}},"skip":{"cost":{},"benefit":{}}}},"marrow-memory":{"entry":["absorb","inspect","distill","skip"],"inquiry":["absorb","preserve","distill","skip"],"rules":{"absorb":{"cost":{"hp":6},"benefit":{"mana":8}},"distill":{"cost":{"mana":4},"benefit":{"coins":12}},"preserve":{"cost":{"mana":2},"benefit":{"coins":6}},"skip":{"cost":{},"benefit":{}}}}};
const action=id=>id==='skip'?{type:'ROOM_EVENT_SKIP'}:{type:'ROOM_EVENT_CHOOSE',id};
function fixture(m,id,cls='vigia',floor=3){
 for(let seed=1;seed<=300;seed++){
  const r=m.initialPreviewRun(seed,floor,cls,{voices:true}),room=r.rooms.find(q=>q.authored===m.ROOM_EVENTS[id].room);if(!room)continue;
  r.enemies=[];r.items=[];r.hero.x=room.cx;r.hero.y=room.cy;
  if(r.map[room.cy*35+room.cx]!==1||id==='broken-oath'&&!m.guardianSpawn(r))continue;
  Object.assign(r.hero,{coins:50,potions:3,maxhp:40,hp:20,maxmana:30,mana:15});
  if(m.previewAction(r,{type:'INTERACT'}).status==='room-event-opened')return r;
 }throw Error('no room '+id);
}
const paths=id=>[...DATA[id].entry.filter(c=>c!=='inspect').map(c=>[c]),...DATA[id].inquiry.map(c=>['inspect',c])];
test('P6F.2b: 30 terminal paths x 3 memory values, deterministic compiled Ink and no effect from prose',async()=>{
 const m=await load();let count=0;
 for(const id of m.VOICE_IDS){
  const entry=m.voiceReplay(id,[],0);assert.deepEqual(entry.choices.map(c=>c.id),DATA[id].entry);
  assert.notEqual(m.voiceReplay(id,[],1).text,m.voiceReplay(id,[],2).text);
  for(const p of paths(id))for(const mem of [0,1,2]){
   const a=m.voiceReplay(id,p,mem);assert.equal(a.outcome,p.at(-1));assert.equal(a.choices.length,0);assert.deepEqual(a,m.voiceReplay(id,p,mem));count++;
  }
 }assert.equal(count,90);
});
test('P6F.2b: 90 actual engine paths across classes, exact resources and guardian integration',async()=>{
 const m=await load();let count=0;
 for(const cls of ['vigia','arcanista','errante'])for(const id of m.VOICE_IDS)for(const p of paths(id)){
  const r=fixture(m,id,cls),before=structuredClone(r.hero),turn=r.turn,rng=r.rngState;
  assert.ok(m.validatePreviewRun(r));
  for(const c of p){assert.equal(m.previewAction(r,action(c)).status,c==='inspect'?'room-event-advanced':'room-event-resolved');assert.ok(m.validatePreviewRun(r));}
  const last=p.at(-1),expected=structuredClone(before),rule=DATA[id].rules[last];
  if(rule){for(const [k,n] of Object.entries(rule.cost))expected[k]-=n;for(const [k,n] of Object.entries(rule.benefit))expected[k]+=n;}
  assert.deepEqual(r.hero,expected);assert.equal(r.turn,turn);assert.equal(r.rngState,rng);assert.equal(r.pendingRoomEvent,null);
  assert.deepEqual(r.voiceState.history,[{floor:3,id,path:p}]);assert.equal(m.memoryProjection(r).decisions,1);assert.ok(m.memoryProjection(r).discoveries[0].decision);
  assert.equal(m.memoryProjection(r).discoveries[0].investigated,p[0]==='inspect');
  if(last==='challenge')assert.equal(r.guardianOutcome.status,'active');
  const snap=structuredClone(r);assert.equal(m.previewAction(r,action(last)).status,'room-event-unavailable');assert.deepEqual(r,snap);count++;
 }assert.equal(count,90);
});
test('P6F.2b: memory from prior choices, saves, insufficient/nonlethal costs and legacy mode',async()=>{
 const m=await load(),r=fixture(m,'marrow-memory');
 const history=r.roomEventHistory;r.roomEventHistory=[{floor:1,id:'erased-name',choice:'restore'},{floor:2,id:'shadowless-prisoner',choice:'skip'}];assert.equal(m.voiceMemory(r),1);
 assert.match(m.voiceProjection(r).text,/vestígios que você decidiu conservar/);
 r.roomEventHistory[0].choice='erase';assert.equal(m.voiceMemory(r),2);assert.match(m.voiceProjection(r).text,/vestígio apagado/);
 r.roomEventHistory=history;
 m.previewAction(r,action('inspect'));r.hero.hp=6;r.hero.mana=0;
 const snap=structuredClone(r);assert.equal(m.previewAction(r,action('absorb')).status,'room-event-insufficient');assert.deepEqual(r,snap);
 const data={game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:null};assert.deepEqual(m.parseBackup(JSON.stringify(data)).run,r);
 const bad=structuredClone(r);bad.voiceState.pending=['absorb'];assert.equal(m.validatePreviewRun(bad),false);assert.throws(()=>m.parseBackup(JSON.stringify({...data,run:bad})));
 assert.equal(m.previewAction(r,action('skip')).status,'room-event-resolved');
 Object.assign(r.hero,r.stairs);r.pendingStairs=true;assert.equal(m.previewAction(r,{type:'STAIRS_DESCEND'}).status,'descended');assert.ok(m.validatePreviewRun(r));
 const legacy=m.initialPreviewRun(42,2,'vigia',{memory:true});assert.equal(legacy.voicesVersion,undefined);assert.ok(m.validatePreviewRun(legacy));assert.equal(m.voicesOptIn('?authored=10'),true);assert.equal(m.voicesOptIn('?authored=9'),false);
});

test('P6F.2b: actual earlier Ink choice survives descent and changes a later voice',async()=>{
 const m=await load();let pair=null;
 for(let seed=1;seed<=300&&!pair;seed++){
  const r=m.initialPreviewRun(seed,1,'vigia',{voices:true}),archive=r.rooms.find(q=>q.authored==='funerary-archive');if(!archive)continue;
  r.enemies=[];r.items=[];r.hero.x=archive.cx;r.hero.y=archive.cy;
  if(r.map[archive.cy*35+archive.cx]!==1)continue;
  Object.assign(r.hero,{coins:50,potions:3,maxhp:40,hp:20,maxmana:30,mana:15});
  if(m.previewAction(r,{type:'INTERACT'}).status!=='room-event-opened')continue;
  const erased=structuredClone(r);assert.equal(m.previewAction(r,action('restore')).status,'room-event-resolved');assert.equal(m.previewAction(erased,action('erase')).status,'room-event-resolved');
  for(const x of [r,erased]){Object.assign(x.hero,x.stairs);x.pendingStairs=true;assert.equal(m.previewAction(x,{type:'STAIRS_DESCEND'}).status,'descended');}
  const room=r.rooms.find(q=>q.authored&&m.VOICE_IDS.some(id=>m.ROOM_EVENTS[id].room===q.authored));
  if(!room||r.map[room.cy*35+room.cx]!==1)continue;
  for(const x of [r,erased]){x.enemies=[];x.items=[];x.hero.x=room.cx;x.hero.y=room.cy;assert.equal(m.previewAction(x,{type:'INTERACT'}).status,'room-event-opened');assert.ok(m.validatePreviewRun(x));}
  pair=[r,erased];
 }
 assert.ok(pair,'two eligible generated rooms');assert.equal(m.voiceMemory(pair[0]),1);assert.equal(m.voiceMemory(pair[1]),2);
 assert.notEqual(m.activeRoomEvent(pair[0]).text,m.activeRoomEvent(pair[1]).text);
 assert.deepEqual(m.roomEventChoices(pair[0]).map(c=>c.id),m.roomEventChoices(pair[1]).map(c=>c.id));
});
