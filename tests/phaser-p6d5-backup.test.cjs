'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),m};};
const modules=async()=>({...await import('../phaser-src/src/preview-backup.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-history.js')});
test('P6D.5: backup round-trip all classes, history and pending choices',async()=>{
 const m=await modules(),s=store();
 for(const c of ['vigia','arcanista','errante'])for(let f=1;f<=5;f++){
  const r=m.initialPreviewRun(77,f,c);r.pendingRelicOffer={source:'relicario',offers:['ash','omen'],selection:null,removing:[]};
  m.savePreview(s,r);s.setItem(m.PREVIEW_HISTORY_KEY,JSON.stringify(m.readPreviewHistory(s)));
  const p=m.parseBackup(m.captureBackup(s));assert.deepEqual(p.run,r);assert.deepEqual(p.history,m.readPreviewHistory(s));
 }
});
test('P6D.5: copy classic v2 without touching classic keys or RNG',async()=>{
 const m=await modules(),s=store(),r=m.initialPreviewRun(99,2,'errante');delete r.previewVersion;r.logs=[{msg:'Um registro',icon:'✦',turn:0}];
 const raw=JSON.stringify({game:'CATACUMBAS_DE_GOLZDOV',version:2,run:r});s.setItem('carcaca_golzdov_run_v1',JSON.stringify(r));
 const p=m.parseBackup(raw);assert.equal(p.run.previewVersion,1);assert.equal(p.run.rngState,r.rngState);assert.deepEqual(p.run.previewLog,['Um registro']);assert.equal(p.history,null);
 m.restoreBackup(s,p);assert.equal(s.getItem('carcaca_golzdov_run_v1'),JSON.stringify(r));
});
test('P6D.5: reject malformed, oversize, future versions, invalid coordinates and reserved keys',async()=>{
 const m=await modules(),s=store(),r=m.initialPreviewRun(77);m.savePreview(s,r);const p=JSON.parse(m.captureBackup(s)),before=s.getItem(m.PREVIEW_SAVE_KEY);
 for(const v of ['{','x'.repeat(m.MAX_BACKUP_BYTES+1),JSON.stringify({...p,version:99}),JSON.stringify({...p,run:{...p.run,hero:{...r.hero,x:35}}}),JSON.stringify({...p,run:{...p.run,hero:{...r.hero,hp:null}}}),'{"__proto__":{}}'])assert.throws(()=>m.parseBackup(v));
 assert.equal(s.getItem(m.PREVIEW_SAVE_KEY),before);
});
test('P6D.5: previous save recovery and rollback after storage error',async()=>{
 const m=await modules(),s=store(),a=m.initialPreviewRun(77),b=m.initialPreviewRun(88,3,'arcanista');m.savePreview(s,a);
 m.restoreBackup(s,{run:b,history:null});assert.deepEqual(m.loadPreview(s),b);assert.deepEqual(m.readRecovery(s).run,a);
 const old=s.setItem.bind(s);let fail=true;s.setItem=(k,v)=>{if(k===m.PREVIEW_HISTORY_KEY&&fail){fail=false;throw Error('quota');}old(k,v);};
 assert.throws(()=>m.restoreBackup(s,{run:a,history:m.readPreviewHistory(s)}));assert.deepEqual(m.loadPreview(s),b);assert.equal(s.getItem(m.TX_KEY),null);
 s.setItem(m.TX_KEY,JSON.stringify({run:JSON.stringify(a),history:null}));assert.equal(m.recoverInterruptedRestore(s),true);assert.deepEqual(m.loadPreview(s),a);
});
test('P6D.5: checkpoint survives damaged current save and new class replacement',async()=>{
 const m=await modules(),s=store(),a=m.initialPreviewRun(77),b=m.initialPreviewRun(88,2,'arcanista');m.savePreview(s,a);
 assert.equal(m.saveWithRecovery(s,b,{replace:true}),true);assert.deepEqual(m.readRecovery(s).run,a);
 s.setItem(m.PREVIEW_SAVE_KEY,'{');assert.equal(m.loadPreview(s),null);m.restoreBackup(s,m.readRecovery(s));assert.deepEqual(m.loadPreview(s),a);
});
test('P6D.5: fail safely before replacing valid save when recovery quota exhausted',async()=>{
 const m=await modules(),s=store(),a=m.initialPreviewRun(77);m.savePreview(s,a);
 const old=s.setItem;s.setItem=(k,v)=>{if(k===m.RECOVERY_KEY)throw Error('quota');old(k,v);};
 assert.equal(m.saveWithRecovery(s,m.initialPreviewRun(88),{replace:true}),false);assert.deepEqual(m.loadPreview(s),a);
});

test('P6D.5: reopening imported turn five does not overwrite rollback snapshot',async()=>{
 const m=await modules(),s=store(),a=m.initialPreviewRun(77),b=m.initialPreviewRun(88);b.turn=5;m.savePreview(s,a);m.restoreBackup(s,{run:b,history:null});
 m.saveWithRecovery(s,b);assert.deepEqual(m.readRecovery(s).run,a);
 b.turn=10;m.saveWithRecovery(s,b,{checkpointTurn:true});assert.deepEqual(m.readRecovery(s).run,b);
});
test('P6D.5: a malformed history does not prevent rescuing a valid run',async()=>{
 const m=await modules(),s=store(),a=m.initialPreviewRun(77);m.savePreview(s,a);s.setItem(m.PREVIEW_HISTORY_KEY,'{');
 assert.equal(m.checkpoint(s),true);const p=m.readRecovery(s);assert.deepEqual(p.run,a);assert.equal(p.history,null);
});
