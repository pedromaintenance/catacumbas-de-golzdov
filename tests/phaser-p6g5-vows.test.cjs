'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-curses.js'),...await import('../phaser-src/src/preview-history.js'),...await import('../phaser-src/src/preview-backup.js')});
const storage=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};};
const terminal=(m,id,curseId,outcome='luz')=>{
 const r=m.initialPreviewRun(77,outcome==='death'?3:5,'vigia',{spoils:true,curseId});r.previewSessionId=id;r.over=true;r.bossDown=outcome!=='death';r.pendingFinalChoice=false;r.previewOutcome=outcome;r.turn=80;return r;
};
test('P6G.5 vows record wins and losses, award only completed victories, no duplicate archive',async()=>{
 const m=await load(),s=storage();
 const a=terminal(m,'death','marrow-fast','death');assert.equal(m.archivePreviewRun(s,a).status,'archived');
 let h=m.readPreviewHistory(s);assert.deepEqual(h.curseCompletions,[]);assert.equal(h.records[0].curseId,'marrow-fast');
 const pending=terminal(m,'pending','silent-light');pending.pendingFinalChoice=true;pending.previewOutcome='decision';
 assert.equal(m.archivePreviewRun(s,pending).status,'not-finished');
 for(const c of m.CURSES){const r=terminal(m,c.id,c.id),rng=r.rngState,hero=structuredClone(r.hero);
  assert.equal(m.archivePreviewRun(s,r).status,'archived');assert.equal(m.archivePreviewRun(s,r).status,'already-archived');assert.equal(r.rngState,rng);assert.deepEqual(r.hero,hero);
 }
 h=m.readPreviewHistory(s);assert.equal(h.runs,4);assert.equal(h.wins,3);assert.equal(h.deaths,1);assert.deepEqual(h.curseCompletions,m.CURSES.map(c=>c.id));assert.equal(m.curseChronicle(h).entries.filter(c=>c.completed).length,3);
});
test('P6G.5 recognition survives 20-record eviction, backup and legacy history',async()=>{
 const m=await load(),s=storage(),won=terminal(m,'original','bone-pilgrimage');
 assert.equal(m.archivePreviewRun(s,won).status,'archived');
 for(let i=0;i<25;i++)assert.equal(m.archivePreviewRun(s,terminal(m,'normal-'+i,null,'death')).status,'archived');
 const h=m.readPreviewHistory(s);assert.equal(h.records.length,20);assert.ok(h.records.every(r=>!Object.hasOwn(r,'curseId')));assert.deepEqual(h.curseCompletions,['bone-pilgrimage']);assert.equal(m.archivePreviewRun(s,won).status,'already-archived');
 const backup=history=>m.parseBackup(JSON.stringify({game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:null,history})).history;
 assert.deepEqual(backup(h),h);
 const old=structuredClone(h);delete old.curseCompletions;assert.deepEqual(backup(old),old);
 for(const ids of [['fake'],['marrow-fast','marrow-fast'],null])assert.throws(()=>backup({...h,curseCompletions:ids}));
 const bad=structuredClone(h);bad.records[0].curseId='fake';assert.throws(()=>backup(bad));
});
test('P6G.5 failed storage cannot award a vow and normal play leaves historical shape unchanged',async()=>{
 const m=await load(),s=storage();
 const normal=terminal(m,'normal',null);assert.equal(m.archivePreviewRun(s,normal).status,'archived');const h=m.readPreviewHistory(s);assert.equal(Object.hasOwn(h,'curseCompletions'),false);assert.equal(Object.hasOwn(h.records[0],'curseId'),false);
 const r=terminal(m,'quota','marrow-fast'),failing={getItem:s.getItem,setItem:()=>{throw Error('quota');}};
 assert.equal(m.archivePreviewRun(failing,r).status,'unavailable');assert.equal(r.previewArchivedId,undefined);assert.deepEqual(m.readPreviewHistory(s),h);
});
