'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-feats.js'),...await import('../phaser-src/src/preview-history.js'),...await import('../phaser-src/src/preview-backup.js')});
const storage=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};};
const terminal=(m,id,win=true)=>{
 const r=m.initialPreviewRun(77,5,'vigia',{spoils:true});r.previewSessionId=id;r.over=true;r.bossDown=win;r.pendingFinalChoice=false;r.previewOutcome=win?'luz':'death';r.turn=250;r.steps=300;r.kills=30;r.hero.hp=win?5:0;r.hero.potions=4;
 r.directorHistory=Array.from({length:5},(_,i)=>({floor:i+1,room:'funerary-archive'}));r.memoryDiscoveries=r.directorHistory.slice(0,4).map(d=>({...d,turn:0}));
 r.guardianOutcome={status:'defeated',floor:3};r.contractId='jailer';r.missionItemVersion=1;r.missionItemFloor=3;
 return r;
};
test('P6G.5.2 exact feat boundaries and terminal-only awards',async()=>{
 const m=await load(),r=terminal(m,'all');
 assert.deepEqual(m.earnedFeats(r),m.FEATS.map(f=>f.id));
 r.hero.hp=6;r.hero.potions=3;r.turn=251;r.steps=299;r.kills=29;r.memoryDiscoveries.pop();r.missionItemFloor=null;r.guardianOutcome.status='abandoned';
 assert.deepEqual(m.earnedFeats(r),[]);
 const death=terminal(m,'death',false);
 assert.deepEqual(m.earnedFeats(death),['four-chambers','long-road','resistance-witness','thirty-fallen']);
 const pending=terminal(m,'pending');pending.pendingFinalChoice=true;assert.deepEqual(m.earnedFeats(pending),[]);
 pending.pendingFinalChoice=false;pending.over=false;assert.deepEqual(m.earnedFeats(pending),[]);
 const late=terminal(m,'late');late.directorHistory.shift();assert.ok(!m.earnedFeats(late).includes('swift-descent'));
 const duplicate=terminal(m,'duplicate');duplicate.memoryDiscoveries=Array(4).fill(duplicate.memoryDiscoveries[0]);assert.ok(!m.earnedFeats(duplicate).includes('four-chambers'));
});
test('P6G.5.2 persistent feats survive archive, eviction and backup; no power or RNG mutation',async()=>{
 const m=await load(),s=storage(),r=terminal(m,'all'),hero=structuredClone(r.hero),rng=r.rngState;
 assert.equal(m.archivePreviewRun(s,r).status,'archived');assert.equal(m.archivePreviewRun(s,r).status,'already-archived');
 assert.deepEqual(r.hero,hero);assert.equal(r.rngState,rng);
 for(let i=0;i<25;i++){
  const x=m.initialPreviewRun(77,1,'vigia');x.previewSessionId='old-'+i;x.over=true;x.previewOutcome='death';assert.equal(m.archivePreviewRun(s,x).status,'archived');
 }
 const h=m.readPreviewHistory(s);assert.equal(h.records.length,20);assert.deepEqual(h.feats,m.FEATS.map(f=>f.id));assert.equal(m.featChronicle(h).entries.filter(e=>e.completed).length,8);
 const backup=history=>m.parseBackup(JSON.stringify({game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:null,history})).history;
 assert.deepEqual(backup(h),h);const old=structuredClone(h);delete old.feats;assert.deepEqual(backup(old),old);
 for(const feats of [null,['fake'],['long-road','long-road']])assert.throws(()=>backup({...h,feats}));
});
test('P6G.5.2 no retroactive awards from classic history or unavailable storage',async()=>{
 const m=await load(),s=storage(),r=terminal(m,'all');
 const old=m.initialPreviewRun(77,1,'vigia');old.over=true;old.previewOutcome='death';old.kills=1000;old.steps=1000;assert.deepEqual(m.earnedFeats(old),[]);assert.equal(m.archivePreviewRun(s,old).status,'archived');const h=m.readPreviewHistory(s);assert.ok(!Object.hasOwn(h,'feats'));
 assert.equal(m.archivePreviewRun({getItem:s.getItem,setItem:()=>{throw Error('quota');}},r).status,'unavailable');assert.equal(r.previewArchivedId,undefined);assert.deepEqual(m.readPreviewHistory(s),h);
});
