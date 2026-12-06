'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
test('P6B.3b.3: 24 unique boss atlas frames with transparency',async()=>{
 const m=await import('../phaser-src/src/preview-bestiary.js'),dir=path.join(__dirname,'../phaser-src/public/art'),a=JSON.parse(fs.readFileSync(path.join(dir,'scribe.json'))),png=fs.readFileSync(path.join(dir,'scribe.png'));
 assert.equal(png.readUInt32BE(16),224);assert.equal(png.readUInt32BE(20),336);
 const chunks=[];for(let pos=8;pos<png.length;){const n=png.readUInt32BE(pos);chunks.push([png.toString('ascii',pos+4,pos+8),png.subarray(pos+8,pos+8+n)]);pos+=12+n;}
 assert.equal(chunks.find(x=>x[0]==='tRNS')[1][0],0);
 const raw=zlib.inflateSync(Buffer.concat(chunks.filter(x=>x[0]==='IDAT').map(x=>x[1])));
 assert.equal(Object.keys(a.frames).length,24);
 for(const k of Object.keys(m.SCRIBE_CLIPS)){const frames=[];for(let i=0;i<4;i++){const {x,y,w,h}=a.frames[m.monsterFrame('boss',k,i)].frame;assert.equal(w,56);assert.equal(h,56);assert.ok(x>=0&&y>=0&&x+w<=224&&y+h<=336);const data=Buffer.concat(Array.from({length:56},(_,j)=>raw.subarray((y+j)*225+x+1,(y+j)*225+x+57)));assert.ok(data.includes(0)&&data.some(v=>v!==0));frames.push(data.toString('hex'));}assert.ok(new Set(frames).size>=2,k);}
});
test('P6B.3b.3: actual forbidden word metadata, no inference from logs',async()=>{
 const m=await import('../phaser-src/src/preview-engine.js');let found=false,ordinary=false;
 for(let seed=1;seed<=200&&!(found&&ordinary);seed++){
  const r=m.initialPreviewRun(seed,5,'vigia');r.map.fill(1);r.seen.fill(true);r.items=[];r.shrine=null;r.stairs={x:30,y:30};Object.assign(r.hero,{x:15,y:15,hp:100,maxhp:100,nextXP:99999});
  r.enemies=[{id:990,type:'boss',x:17,y:15,hp:106,maxhp:106,atk:13,def:3,stun:0,root:0,cd:0}];
  const result=m.previewAction(r,{type:'WAIT'});assert.equal(r.turn,1);
  const motion=result.events.find(e=>e.type==='monster-motion'&&e.id===990);
  assert.ok(motion);found||=motion.clip==='forbidden';ordinary||=motion.clip==='attack';
 }
 assert.ok(found&&ordinary);
});
test('P6B.3b.3: boss texture fallback and visibility, forbidden priority',async()=>{
 const m=await import('../phaser-src/src/preview-bestiary.js'),stage={dataset:{}},keys=[];
 const sprite={setDisplaySize(){return this;},setDepth(){return this;},setFrame(){},setPosition(){},setFlipX(){},destroy(){}};
 const scene={textures:{exists:k=>k===m.SCRIBE_KEY,get:()=>({has:()=>true})},add:{image(x,y,key){keys.push(key);return sprite;}}};
 const b=m.createBestiary(scene,stage,36,true),r={floor:5,enemies:[{id:1,type:'boss',x:1,y:1,hp:3}]};
 b.sync(r,new Set(),3,3);assert.equal(keys.length,0);assert.equal(stage.dataset.scribeMotion,'hidden');
 b.sync(r,new Set([4]),3,3,[{type:'monster-motion',id:1,clip:'forbidden'},{type:'combat-feedback',id:1,kind:'enemy-hit'}]);assert.deepEqual(keys,[m.SCRIBE_KEY]);assert.equal(stage.dataset.scribeMotion,'forbidden');
 b.update(0,true,true);assert.equal(stage.dataset.scribeMotion,'idle');b.destroy();
});
