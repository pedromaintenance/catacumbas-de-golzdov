'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-curses.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js'),...await import('../phaser-src/src/preview-inventory.js')});
test('P6G.4 descent curses opt in, preserve initial generation and survive save/backup',async()=>{
 const m=await load();
 for(const cls of ['vigia','arcanista','errante'])for(let seed=1;seed<=10;seed++)for(const c of m.CURSES){
  const options={spoils:true,spoilLoot:2,missionItems:true,contractId:'names'};
  const base=m.initialPreviewRun(seed,1,cls,options),r=m.initialPreviewRun(seed,1,cls,{...options,curseId:c.id});
  assert.ok(m.validatePreviewRun(r));assert.equal(m.inventoryProjection(r,new Set()).journal.curse.id,c.id);
  const copy=structuredClone(r);delete copy.curseVersion;delete copy.curseId;assert.deepEqual(copy,base);
  assert.deepEqual(m.parseBackup(JSON.stringify({game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:null})).run,r);
  assert.throws(()=>m.initCurse(r,c.id));
 }
 assert.equal(m.curseOptIn('?authored=18&curse=marrow-fast'),'marrow-fast');
 assert.equal(m.curseOptIn('?authored=17&curse=marrow-fast'),null);
 assert.equal(m.curseOptIn('?authored=18&curse=invalid'),null);
 const r=m.initialPreviewRun(77,1,'vigia',{spoils:true});
 assert.equal(m.curseProjection(r),null);r.curseId='marrow-fast';assert.equal(m.validatePreviewRun(r),false);
 r.curseVersion=1;r.curseId='fake';assert.equal(m.validatePreviewRun(r),false);
});
test('P6G.4 actual descent changes only recovery, no additional turn or RNG, all floors and classes',async()=>{
 const m=await load();
 for(const cls of ['vigia','arcanista','errante'])for(const c of m.CURSES){
  const base=m.initialPreviewRun(77,1,cls,{spoils:true,spoilLoot:2}),r=m.initialPreviewRun(77,1,cls,{spoils:true,spoilLoot:2,curseId:c.id});
  for(let floor=1;floor<5;floor++){
   for(const x of [base,r]){x.enemies=[];x.hero.x=x.stairs.x;x.hero.y=x.stairs.y;x.pendingStairs=true;x.hero.hp=x.hero.maxhp-8;x.hero.mana=Math.max(0,x.hero.maxmana-7);}
   const hp=r.hero.hp,mana=r.hero.mana,turn=r.turn;
   assert.equal(m.previewAction(base,{type:'STAIRS_DESCEND'}).status,'descended');
   const out=m.previewAction(r,{type:'STAIRS_DESCEND'});assert.equal(out.status,'descended');assert.equal(out.consumesTurn,false);
   assert.equal(r.hero.hp,hp+c.hp);assert.equal(r.hero.mana,Math.min(r.hero.maxmana,mana+c.mana));assert.equal(base.hero.mana,Math.min(base.hero.maxmana,mana+6));assert.equal(r.turn,turn);
   assert.equal(r.floor,floor+1);assert.equal(r.rngState,base.rngState);assert.deepEqual(r.map,base.map);assert.deepEqual(r.items,base.items);assert.equal(r.curseId,c.id);assert.ok(m.validatePreviewRun(r));
  }
 }
});
test('P6G.4 ordinary recovery caps at max and full pilgrimage grants nothing',async()=>{
 const m=await load(),r=m.initialPreviewRun(77,1,'vigia',{spoils:true});
 r.hero.hp=r.hero.maxhp-1;r.hero.mana=r.hero.maxmana-1;
 assert.deepEqual(m.descentRecovery(r),{hp:1,mana:1,curse:null});
 m.initCurse(r,'bone-pilgrimage');r.hero.hp--;r.hero.mana--;
 const d=m.descentRecovery(r);assert.equal(d.hp,0);assert.equal(d.mana,0);
});

test('P6G.4.2 picker cycles through all vows in both directions and returns to normal',async()=>{
 const m=await load();let id=null;
 for(const c of m.CURSES){id=m.cycleCurse(id);assert.equal(id,c.id);}
 assert.equal(m.cycleCurse(id),null);assert.equal(m.cycleCurse(null,-1),id);
 assert.equal(m.cycleCurse('marrow-fast',-1),null);
 assert.equal(m.cycleCurse('unknown',1),'marrow-fast');
});
