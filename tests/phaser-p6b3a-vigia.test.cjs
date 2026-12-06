'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const ROOT=path.resolve(__dirname,'..');
test('P6B.3a: indexed PNG transparency, atlas bounds and distinct frame pixels',async()=>{
 const {VIGIA_CLIPS}=await import('../phaser-src/src/preview-vigia.js');
 const png=fs.readFileSync(path.join(ROOT,'phaser-src/public/art/vigia.png')),atlas=JSON.parse(fs.readFileSync(path.join(ROOT,'phaser-src/public/art/vigia.json')));
 assert.equal(png.subarray(1,4).toString(),'PNG');assert.equal(png.readUInt32BE(16),160);assert.equal(png.readUInt32BE(20),280);
 const chunks=[];for(let pos=8;pos<png.length;){const n=png.readUInt32BE(pos);chunks.push([png.toString('ascii',pos+4,pos+8),png.subarray(pos+8,pos+8+n)]);pos+=12+n;}
 assert.equal(chunks.find(x=>x[0]==='tRNS')[1][0],0);
 const pixels=zlib.inflateSync(Buffer.concat(chunks.filter(x=>x[0]==='IDAT').map(x=>x[1])));
 assert.equal(pixels.length,161*280);
 for(const [row,name] of Object.keys(VIGIA_CLIPS).entries()){
  const frames=[];
  for(let i=0;i<4;i++){const f=atlas.frames[name+'-'+i].frame;assert.deepEqual(f,{x:i*40,y:row*40,w:40,h:40});
   const data=Buffer.concat(Array.from({length:40},(_,y)=>pixels.subarray((f.y+y)*161+1+f.x,(f.y+y)*161+1+f.x+40)));
   assert.ok(data.includes(0)&&data.some(v=>v!==0));frames.push(data.toString('hex'));
  }
  assert.ok(new Set(frames).size>=2,name);
 }
});
test('P6B.3a: motion uses actual actions, casts, damage and death only',async()=>{
 const {snapshotHero,vigiaMotion}=await import('../phaser-src/src/preview-vigia.js');
 const run={floor:1,hero:{classId:'vigia',x:10,y:10,hp:40}},before=snapshotHero(run);
 const r={consumesTurn:true,events:[]};
 assert.equal(vigiaMotion(before,run,{type:'WAIT'},r),null);
 assert.equal(vigiaMotion(before,run,{type:'ATTACK'},r).clip,'attack');
 assert.equal(vigiaMotion(before,run,{type:'SKILL'}, {...r,events:[{type:'arcane-cast',classId:'vigia',which:0,x:9}]}).facing,-1);
 assert.equal(vigiaMotion(before,run,{type:'SKILL'}, {...r,events:[{type:'arcane-cast',classId:'vigia',which:1,x:10}]}).clip,'bastion');
 assert.equal(vigiaMotion(before,run,{type:'SKILL'},{consumesTurn:false,events:[]}),null);
 run.hero.x--;assert.equal(vigiaMotion(before,run,{type:'MOVE'},r).clip,'walk');
 run.hero.hp=39;assert.equal(vigiaMotion(before,run,{type:'WAIT'},r).clip,'hurt');
 run.hero.hp=0;assert.equal(vigiaMotion(before,run,{type:'WAIT'},r).clip,'death');
});
test('P6B.3a: controller preserves position, fallback, death pose and reduced motion',async()=>{
 const m=await import('../phaser-src/src/preview-vigia.js'),stage={dataset:{}};
 const hero={setTexture(k,f){this.k=k;this.f=f;return this;},setDisplaySize(){return this;},setFlipX(v){this.flip=v;}};
 const g={setDepth(){return this;},clear(){},lineStyle(){},strokeCircle(){},destroy(){}};
 const scene={textures:{exists:()=>true,get:()=>({has:()=>true})},add:{graphics:()=>g}};
 const pilot=m.createVigiaPilot(scene,hero,stage,36,true),run={floor:1,hero:{classId:'vigia',x:1,y:1,hp:10}};
 pilot.sync(run);assert.equal(hero.f,'idle-0');pilot.update(0,false,true);pilot.update(230,false,true);assert.equal(hero.f,'idle-1');
 const before=m.snapshotHero(run);run.hero.x=0;pilot.sync(run);pilot.react(before,run,{type:'MOVE'},{consumesTurn:true,events:[]});
 assert.equal(hero.f,'walk-0');assert.equal(hero.flip,true);pilot.update(0,false,true);pilot.update(400,false,true);assert.equal(hero.f,'idle-0');
 pilot.react(m.snapshotHero(run),run,{type:'ATTACK'},{consumesTurn:true,events:[]},false);assert.equal(hero.f,'idle-0');
 const live=m.snapshotHero(run);run.hero.hp=0;pilot.sync(run);pilot.react(live,run,{type:'WAIT'},{consumesTurn:true,events:[]});
 pilot.update(0,false,true);pilot.update(700,false,true);assert.equal(hero.f,'death-3');
 run.hero.classId='errante';pilot.sync(run);assert.equal(hero.k,'classic-hero-p3');
 pilot.destroy();assert.equal(stage.dataset.vigiaAtlas,undefined);
});
