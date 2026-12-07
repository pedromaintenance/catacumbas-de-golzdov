'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
test('P6D.4: frame statistics, opt-in and change-only dataset',async()=>{
 const p=await import('../phaser-src/src/preview-performance.js'),stage={dataset:{}};
 assert.equal(p.performanceMode(''),'off');assert.equal(p.performanceMode('?perf=baseline'),'baseline');
 assert.deepEqual(p.frameSummary([10,20,30,40]),{frames:4,fps:40,p50:20,p95:40,p99:40});
 assert.equal(p.setDataset(stage,'test',1),true);assert.equal(p.setDataset(stage,'test',1),false);assert.equal(p.setDataset(stage,'test',1,true),true);
});
test('P6D.4: lossless original PNG compression preserves scanlines and all other chunks',()=>{
 const m=require('../scripts/optimize-phaser-art.cjs'),dir=path.join(__dirname,'../phaser-src/public/art');
 for(const name of fs.readdirSync(dir).filter(n=>n.endsWith('.png'))){const p=fs.readFileSync(path.join(dir,name)),q=m.recompressPng(p);assert.ok(q.length<=p.length);assert.ok(m.scanlines(p).equals(m.scanlines(q)));assert.deepEqual(m.chunks(p).filter(c=>c.type!=='IDAT').map(c=>c.raw),m.chunks(q).filter(c=>c.type!=='IDAT').map(c=>c.raw));assert.ok(m.recompressPng(q).equals(q));}
});
test('P6D.4: bestiary idle avoids repetitive DOM mutations without altering frames',async()=>{
 const m=await import('../phaser-src/src/preview-bestiary.js');let writes=0;const stage={dataset:new Proxy({},{set(t,k,v){writes++;t[k]=v;return true;}})};
 const sprite={setDisplaySize(){return this;},setDepth(){return this;},setFrame(){},setPosition(){},setFlipX(){},destroy(){}};
 const b=m.createBestiary({textures:{exists:()=>true,get:()=>({has:()=>true})},add:{image:()=>sprite}},stage,36,true);
 const run={floor:1,enemies:[{id:1,type:'rat',x:1,y:1,hp:3}]};
 b.sync(run,new Set([4]),3,3);const before=writes;for(let t=0;t<2000;t+=16)b.update(t,false,true);
 assert.equal(writes,before);b.sync(run,new Set([4]),3,3,[{type:'monster-motion',id:1,clip:'attack'}]);assert.equal(stage.dataset.monsterMotions,'attack');
});
