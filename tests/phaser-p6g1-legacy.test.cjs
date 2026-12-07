'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-legacy.js'),...await import('../phaser-src/src/preview-history.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js')});
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const date='2026-12-07T00:00:00Z';
test('P6G.1 opt-in is purely horizontal: all classes, 1000 generated floors, same hero and RNG',async()=>{
 const m=await load();
 for(let seed=1;seed<=200;seed++)for(let f=1;f<=5;f++){
  const cls=['vigia','arcanista','errante'][seed%3],a=m.initialPreviewRun(seed,f,cls,{legacy:true}),b=m.initialPreviewRun(seed,f,cls,{endings:true});
  assert.ok(m.validatePreviewRun(a));assert.equal(a.legacyVersion,1);delete a.legacyVersion;assert.deepEqual(a,b);
 }
 assert.equal(m.legacyOptIn('?authored=14'),true);assert.equal(m.legacyOptIn('?authored=13'),false);
});
test('P6G.1 legacy is bounded, idempotent and survives eviction of the last 20 chronicles',async()=>{
 const m=await load(),s=store(),r=m.initialPreviewRun(77,1,'vigia',{legacy:true});
 assert.equal(m.archivePreviewRun(s,r,date).status,'not-finished');assert.equal(s.getItem(m.PREVIEW_HISTORY_KEY),null);
 r.over=true;r.previewOutcome='death';r.hero.hp=0;r.previewSessionId='first';
 // Isolated archival fixture: simulate facts already earned by completed expedition.
 r.memoryDiscoveries=[{floor:1,room:'funerary-archive',turn:0}];r.roomEventHistory=[{floor:1,id:'erased-name',choice:'restore'}];
 assert.equal(m.archivePreviewRun(s,r,date).status,'archived');
 assert.equal(m.archivePreviewRun(s,r,date).status,'already-archived');
 const first=m.readPreviewHistory(s);assert.equal(first.legacy.testimony,true);assert.deepEqual(first.legacy.rooms,['funerary-archive']);assert.equal(first.legacy.classes.length,0);
 for(let i=0;i<25;i++){const q=m.initialPreviewRun(i+100,1,'errante',{legacy:true});q.over=true;q.hero.hp=0;q.previewOutcome='death';q.previewSessionId='death-'+i;assert.equal(m.archivePreviewRun(s,q,date).status,'archived');}
 const after=m.readPreviewHistory(s);assert.equal(after.records.length,20);assert.ok(!after.records.some(x=>x.id==='first'));assert.deepEqual(after.legacy,first.legacy);assert.equal(after.runs,26);assert.equal(m.archivePreviewRun(s,r,date).status,'already-archived');
 assert.equal(m.legacyProjection(after).dossiers.find(d=>d.id==='witness').unlocked,true);
});
test('P6G.1 legacy retroactive facts and unlocks derive only from evidence, backup strictness and old history',async()=>{
 const m=await load(),s=store(),old={schemaVersion:1,best:5,runs:4,wins:3,kills:12,luz:1,raiz:1,sonho:1,deaths:1,records:[{id:'win',outcome:'luz',classId:'vigia',floor:5,level:6,turns:99,kills:12,treasure:45,seed:77,at:date}]};
 s.setItem(m.PREVIEW_HISTORY_KEY,JSON.stringify(old));assert.deepEqual(m.readPreviewHistory(s),old);
 const p=m.legacyProjection(old);assert.equal(p.unlocked,1);assert.deepEqual(p.facts.classes,['vigia']);assert.equal(p.facts.finals.length,3);assert.equal(p.facts.rooms.length,0);
 const r=m.initialPreviewRun(77,5,'arcanista',{legacy:true});
 r.over=true;r.bossDown=true;r.previewOutcome='raiz';r.pendingFinalChoice=false;r.previewSessionId='win2';r.enemies=r.enemies.filter(e=>e.type!=='boss');
 assert.ok(m.validatePreviewRun(r));assert.equal(m.archivePreviewRun(s,r,date).status,'archived');
 const meta=m.readPreviewHistory(s);assert.equal(meta.wins,4);assert.equal(meta.legacy.classes.length,2);assert.ok(m.validLegacyHistory(meta.legacy));
 const payload={game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:meta};assert.deepEqual(m.parseBackup(JSON.stringify(payload)).history,meta);
 const backup=m.captureBackup(s);const target=store();m.restoreBackup(target,m.parseBackup(backup));assert.deepEqual(m.readPreviewHistory(target),meta);
 for(const change of [x=>x.rooms.push('fake'),x=>x.classes.push(x.classes[0]),x=>x.version=2,x=>x.testimony='yes']){
  const q=structuredClone(payload);change(q.history.legacy);assert.throws(()=>m.parseBackup(JSON.stringify(q)));
 }
 const snap=structuredClone(meta);m.legacyProjection(meta);assert.deepEqual(meta,snap);
 const oldRun=m.initialPreviewRun(77,1,'vigia',{endings:true});oldRun.legacyVersion=1;delete oldRun.endingsVersion;assert.equal(m.validatePreviewRun(oldRun),false);
});
test('P6G.1 real encounter discovery on death, storage failure does not award legacy',async()=>{
 const m=await load();let r;
 for(let seed=1;seed<=300;seed++){
  const c=m.initialPreviewRun(seed,1,'vigia',{legacy:true}),room=c.rooms.find(q=>q.authored==='funerary-archive');if(!room)continue;
  c.enemies=[];c.items=[];Object.assign(c.hero,{x:room.cx,y:room.cy,mana:c.hero.maxmana});
  if(c.map[c.hero.y*35+c.hero.x]!==1)continue;
  if(m.previewAction(c,{type:'INTERACT'}).status!=='room-event-opened')continue;
  assert.equal(m.previewAction(c,{type:'ROOM_EVENT_CHOOSE',id:'restore'}).status,'room-event-resolved');r=c;break;
 }
 assert.ok(r);r.hero.hp=0;m.normalizePreviewOutcome(r);r.previewSessionId='real-witness';assert.ok(m.validatePreviewRun(r));
 const s=store(),broken={getItem:()=>null,setItem(){throw Error('quota');}};
 assert.equal(m.archivePreviewRun(broken,r,date).status,'unavailable');assert.equal(r.previewArchivedId,undefined);
 assert.equal(m.archivePreviewRun(s,r,date).status,'archived');const meta=m.readPreviewHistory(s);assert.equal(meta.legacy.testimony,true);assert.equal(meta.deaths,1);assert.equal(meta.wins,0);
 assert.deepEqual(meta.legacy.events,['erased-name']);assert.deepEqual(meta.legacy.rooms,['funerary-archive']);
});
test('P6G.1 all dossier predicates and locked text, skip never earns voice',async()=>{
 const m=await load(),r=m.initialPreviewRun(1,1,'vigia',{legacy:true});
 const blank=m.legacyProjection({});assert.equal(blank.unlocked,0);assert.ok(blank.dossiers.every(d=>d.text===null));
 const fact=m.advanceLegacy({},r);assert.ok(m.validLegacyHistory(fact));
 r.roomEventHistory=[{floor:1,id:'erased-name',choice:'skip'}];assert.equal(m.advanceLegacy({},r).events.length,0);
 const all={version:1,rooms:['chamber-of-echoes','funerary-archive','sealed-prison','root-sanctuary','bone-arena','fractured-ossuary'],events:['erased-name','shadowless-prisoner','root-offering','broken-oath','marrow-memory'],classes:['vigia','arcanista','errante'],finals:['luz','raiz','sonho','decreto','destruido'],guardian:true,purified:true,testimony:true};
 assert.ok(m.validLegacyHistory(all));assert.equal(m.legacyProjection({legacy:all}).unlocked,8);
});
