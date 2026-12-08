'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs');
const load=async()=>({...await import('../phaser-src/src/preview-authored.js'),...await import('../phaser-src/src/world.js'),...await import('../phaser-src/src/preview-engine.js')});
const source=()=>JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'../phaser-src/src/rooms/chamber-of-echoes.json'),'utf8'));
test('P6E.1: import Tiled, reject perimeter, duplicate and invalid layers',async()=>{
 const m=await load();assert.equal(m.compileAuthoredRoom(source()).blocks.length,4);
 for(const mutate of [d=>d.layers[0].objects[0].x=16,d=>d.layers[1].objects[0].x=17,d=>Object.assign(d.layers[0].objects[1],{x:80,y:80}),d=>d.layers[0].name='Other',d=>d.infinite=true]){
  const d=source();mutate(d);assert.throws(()=>m.compileAuthoredRoom(d));
 }
});
test('P6E.1: 1000 seed/floor cases, deterministic opt-in, preserved RNG and entities, connected floor',async()=>{
 const m=await load();let accepted=0,fallback=0;
 for(let seed=1;seed<=200;seed++)for(let f=1;f<=5;f++){
  const baseline=m.createPreviewWorld(seed,f).run;
  const a=m.createPreviewWorld(seed,f,'vigia',{authored:true}).run;
  const b=m.createPreviewWorld(seed,f,'vigia',{authored:true}).run;
  assert.deepEqual(a,b);assert.equal(a.rngState,baseline.rngState);
  for(const k of ['hero','stairs','shrine','enemies','items'])assert.deepEqual(a[k],baseline[k],k);
  const room=a.rooms.find(r=>r.authored);
  if(!room){fallback++;assert.deepEqual(a,baseline);continue;}
  accepted++;assert.equal(a.map.filter((v,i)=>v!==baseline.map[i]).length,4);
  assert.ok(m.allFloorConnected(a.map,35,35,a.hero));
  assert.equal(a.rooms.filter(r=>r.authored).length,1);
  for(const p of [a.hero,a.stairs,a.shrine,...a.enemies,...a.items].filter(Boolean))assert.equal(a.map[p.y*35+p.x],1);
  for(const p of m.authoredDecorations(a))assert.equal(a.map[p.y*35+p.x],1);
  assert.equal(m.tryAuthoredRoom(a),null);
 }
 assert.ok(accepted>0);assert.equal(accepted+fallback,1000);
 console.log('P6E.1 placements:',{accepted,fallback});
});
test('P6E.1: fallback atomic when no eligible room; default untouched',async()=>{
 const m=await load(),r=m.createPreviewWorld(77).run;r.rooms=r.rooms.slice(0,1);
 const before=structuredClone(r);assert.equal(m.tryAuthoredRoom(r),null);assert.deepEqual(r,before);
 assert.deepEqual(m.createPreviewWorld(77),m.createPreviewWorld(77,1,'vigia',{authored:false}));
 assert.equal(m.authoredOptIn('?authored=1'),true);assert.equal(m.authoredOptIn('?authored=0'),false);assert.equal(m.authoredOptIn(''),false);
});
test('P6E.1: save and backup round-trip preserves geometry and decoration without touching classic',async()=>{
 const m=await load(),smod=await import('../phaser-src/src/preview-save.js'),backup=await import('../phaser-src/src/preview-backup.js');
 let run;for(let seed=1;seed<=200;seed++){const r=m.initialPreviewRun(seed,1,'arcanista',{authored:true});if(r.rooms.some(q=>q.authored)){run=r;break;}}
 assert.ok(run);const kv=new Map([['carcaca_golzdov_run_v1','legacy']]);
 const store={getItem:k=>kv.get(k)??null,setItem:(k,v)=>kv.set(k,String(v)),removeItem:k=>kv.delete(k)};
 assert.ok(smod.savePreview(store,run));assert.deepEqual(smod.loadPreview(store),run);
 assert.deepEqual(backup.parseBackup(backup.captureBackup(store)).run,run);
 assert.equal(store.getItem('carcaca_golzdov_run_v1'),'legacy');
});
test('P6E.1: decorations are local, visible only, never reveal the map',async()=>{
 const m=await load();let run;
 for(let seed=1;seed<=200;seed++){const a=m.createPreviewWorld(seed,1,'vigia',{authored:true}).run;if(a.rooms.some(r=>r.authored)){run=a;break;}}
 assert.ok(run);const points=m.authoredDecorations(run),k=points[0].y*35+points[0].x;
 let count=0;const c={save(){},restore(){},beginPath(){},arc(){count++;},stroke(){},strokeRect(){}};
 run.seen.fill(false);m.paintAuthoredDecor(c,run,new Set([k]),32);assert.equal(count,0);
 run.seen[k]=true;m.paintAuthoredDecor(c,run,new Set(),32);assert.equal(count,0);
 m.paintAuthoredDecor(c,run,new Set([k]),32);assert.equal(count,1);
});
