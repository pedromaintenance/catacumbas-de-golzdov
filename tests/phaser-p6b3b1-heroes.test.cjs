'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const root=path.resolve(__dirname,'../phaser-src/public/art');
test('P6B.3b.1: original atlas frames for all classes, transparent and nonempty',async()=>{
 const m=await import('../phaser-src/src/preview-vigia.js');
 for(const id of ['arcanista','errante']){
  const png=fs.readFileSync(path.join(root,id+'.png')),atlas=JSON.parse(fs.readFileSync(path.join(root,id+'.json')));
  assert.equal(png.readUInt32BE(16),160);assert.equal(png.readUInt32BE(20),280);
  const chunks=[];for(let pos=8;pos<png.length;){const n=png.readUInt32BE(pos);chunks.push([png.toString('ascii',pos+4,pos+8),png.subarray(pos+8,pos+8+n)]);pos+=12+n;}
  assert.equal(chunks.find(c=>c[0]==='tRNS')[1][0],0);
  const pixels=zlib.inflateSync(Buffer.concat(chunks.filter(c=>c[0]==='IDAT').map(c=>c[1])));
  assert.equal(Object.keys(atlas.frames).length,28);
  for(const clip of Object.keys(m.HERO_CLIPS[id])){
   const frames=[];
   for(let i=0;i<4;i++){const {x,y,w,h}=atlas.frames[clip+'-'+i].frame;assert.equal(w,40);assert.equal(h,40);assert.ok(x>=0&&y>=0&&x+w<=160&&y+h<=280);
    const data=Buffer.concat(Array.from({length:40},(_,j)=>pixels.subarray((y+j)*161+1+x,(y+j)*161+1+x+40)));
    assert.ok(data.includes(0)&&data.some(v=>v!==0));frames.push(data.toString('hex'));
   }assert.ok(new Set(frames).size>=2,id+' '+clip);
  }
 }
});
test('P6B.3b.1: shared controller selects native class atlas and fallback for missing atlas',async()=>{
 const m=await import('../phaser-src/src/preview-vigia.js'),stage={dataset:{}},hero={setTexture(k,f){this.k=k;this.f=f;return this;},setDisplaySize(){return this;},setFlipX(){}};
 const g={setDepth(){return this;},clear(){},lineStyle(){},strokeCircle(){},destroy(){}};
 const scene={textures:{exists:k=>k!=='errante-pilot',get:()=>({has:()=>true})},add:{graphics:()=>g}};
 const pilot=m.createHeroPilot(scene,hero,stage,36,true);
 const run={floor:1,hero:{classId:'arcanista',x:1,y:1,hp:10}};
 pilot.sync(run);assert.equal(hero.k,'arcanista-pilot');assert.equal(stage.dataset.heroAtlas,'arcanista');
 for(const [which,name] of [[0,'light'],[1,'dream']]){pilot.react(m.snapshotHero(run),run,{type:'SKILL'},{consumesTurn:true,events:[{type:'arcane-cast',classId:'arcanista',which,x:1}]});assert.equal(hero.f,name+'-0');}
 run.hero.classId='vigia';pilot.sync(run);assert.equal(hero.k,'vigia-pilot');
 run.hero.classId='errante';pilot.sync(run);assert.equal(hero.k,'classic-hero-p3');
 assert.equal(m.heroMotion(m.snapshotHero(run),run,{type:'SKILL'},{consumesTurn:true,events:[{type:'arcane-cast',classId:'errante',which:1,x:1}]}).clip,'roots');
 pilot.destroy();
});
