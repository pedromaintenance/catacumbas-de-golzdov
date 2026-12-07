'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-loadouts.js'),...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js'),...await import('../phaser-src/src/preview-history.js'),...await import('../phaser-src/src/preview-classes.js'),...await import('../phaser-src/src/preview-heirlooms.js')});
const full={legacy:{version:1,rooms:['chamber-of-echoes','funerary-archive','sealed-prison','root-sanctuary','bone-arena','fractured-ossuary'],events:[],classes:[],finals:[],guardian:true,purified:true,testimony:true}};
test('P6G.2 nine configurations, original always available, each alternative has both cost and benefit',async()=>{
 const m=await load(),empty=m.loadoutOptions({}),all=m.loadoutOptions(full);
 assert.equal(all.length,9);assert.equal(empty.filter(x=>x.available).length,3);assert.ok(all.every(x=>x.available));
 for(const d of all){
  if(d.id!=='standard'){assert.ok(Object.values(d.delta).some(x=>x>0));assert.ok(Object.values(d.delta).some(x=>x<0));assert.throws(()=>m.initialPreviewRun(42,1,d.classId,{loadouts:true,loadout:d.id}),/indisponível/);}
  assert.ok(d.stats.hp>0&&d.stats.mana>=0&&d.stats.def>=0&&d.stats.range>=1);
 }
 assert.throws(()=>m.initialPreviewRun(42,1,'vigia',{loadouts:true,loadout:'precision',legacyMeta:full}));
 assert.equal(m.loadoutsOptIn('?authored=15'),true);assert.equal(m.loadoutsOptIn('?authored=14'),false);
});
test('P6G.2 900 generated floors: exact initial stat tradeoffs, same map/RNG/entities and no hidden resources',async()=>{
 const m=await load();
 for(const d of m.loadoutOptions(full))for(let seed=1;seed<=20;seed++)for(let f=1;f<=5;f++){
  const a=m.initialPreviewRun(seed,f,d.classId,{loadouts:true,loadout:d.id,legacyMeta:full}),b=m.initialPreviewRun(seed,f,d.classId,{legacy:true});
  assert.ok(m.validatePreviewRun(a));
  const p=a.hero;for(const [k,v] of Object.entries(d.stats))assert.equal(p[k],v);
  assert.equal(p.maxhp,d.stats.hp);assert.equal(p.maxmana,d.stats.mana);assert.equal(p.weapon,d.weapon);assert.equal(p.armor,d.armor);
  assert.equal(p.coins,b.hero.coins);assert.equal(p.potions,b.hero.potions);assert.deepEqual(p.relics,b.hero.relics);assert.deepEqual(p.talents,b.hero.talents);
  assert.equal(a.rngState,b.rngState);assert.deepEqual(a.map,b.map);assert.deepEqual(a.enemies,b.enemies);assert.deepEqual(a.items,b.items);
  const orig=structuredClone(a);assert.throws(()=>m.applyStartingLoadout(a,d.id,full));assert.deepEqual(a,orig);
  if(d.id==='standard'){delete a.loadoutVersion;delete a.hero.startingLoadout;assert.deepEqual(a,b);}
 }
});
test('P6G.2 each unlock independent and no save privilege escalation across classes',async()=>{
 const m=await load();
 const keys=[['bastion',{rooms:['bone-arena']}],['warhammer',{guardian:true}],['dream-reader',{testimony:true}],['light-scribe',{purified:true}],['precision',{rooms:['sealed-prison']}],['thorn-warden',{rooms:['root-sanctuary']}]];
 for(const [id,change] of keys){
  const meta={legacy:{version:1,rooms:[],events:[],classes:[],finals:[],guardian:false,purified:false,testimony:false,...change}};
  assert.deepEqual(m.loadoutOptions(meta).filter(d=>d.id!=='standard'&&d.available).map(d=>d.id),[id]);
 }
 for(const d of m.loadoutOptions(full)){
  const r=m.initialPreviewRun(77,1,d.classId,{loadouts:true,loadout:d.id,legacyMeta:full});const payload={game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:null};
  assert.deepEqual(m.parseBackup(JSON.stringify(payload)).run,r);
  const eq=m.equipmentProjection(r.hero);assert.equal(eq.equipment[0].name,d.weapon);assert.equal(eq.equipment[1].name,d.armor);
  const h=structuredClone(r.hero);Object.assign(r.hero,r.stairs);r.pendingStairs=true;assert.equal(m.previewAction(r,{type:'STAIRS_DESCEND'}).status,'descended');
  for(const k of ['startingLoadout','maxhp','maxmana','atk','def','range','dodge','weapon','armor'])assert.equal(r.hero[k],h[k]);
  const bad=structuredClone(r);bad.hero.startingLoadout='unknown';assert.equal(m.validatePreviewRun(bad),false);
  assert.throws(()=>m.parseBackup(JSON.stringify({...payload,run:bad})));
  delete bad.hero.startingLoadout;assert.equal(m.validatePreviewRun(bad),false);
  const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
  r.hero.hp=0;m.normalizePreviewOutcome(r);r.previewSessionId='test-'+d.classId+'-'+d.id;
  assert.equal(m.archivePreviewRun(storage,r).status,'archived');
  const meta=m.readPreviewHistory(storage);assert.equal(meta.records[0].loadout,d.id);assert.deepEqual(m.parseBackup(JSON.stringify({...payload,run:r,history:meta})).history,meta);
 }
});
