'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
test('P6B.3b.4: ten original distinct transparent object sprites',async()=>{
 const m=await import('../phaser-src/src/preview-objects.js'),png=fs.readFileSync(path.join(__dirname,'../phaser-src/public/art/objects.png'));
 assert.equal(png.readUInt32BE(16),160);assert.equal(png.readUInt32BE(20),64);const chunks=[];
 for(let pos=8;pos<png.length;){const n=png.readUInt32BE(pos);chunks.push([png.toString('ascii',pos+4,pos+8),png.subarray(pos+8,pos+8+n)]);pos+=12+n;}
 assert.equal(chunks.find(x=>x[0]==='tRNS')[1][0],0);const raw=zlib.inflateSync(Buffer.concat(chunks.filter(x=>x[0]==='IDAT').map(x=>x[1]))),frames=[];
 for(const kind of m.OBJECT_KINDS){const {x,y,w,h}=m.objectFrame(kind);assert.equal(w,32);assert.equal(h,32);const data=Buffer.concat(Array.from({length:32},(_,j)=>raw.subarray((y+j)*161+x+1,(y+j)*161+x+33)));assert.ok(data.includes(0)&&data.some(v=>v!==0));frames.push(data.toString('hex'));}
 assert.equal(new Set(frames).size,10);
});
test('P6B.3b.4: sheet fallback, dimensions and bounded cell draw',async()=>{
 const m=await import('../phaser-src/src/preview-objects.js'),calls=[],ctx={drawImage(...a){calls.push(a);}},sheet={width:160,height:64};
 const scene={textures:{exists:()=>true,get:()=>({getSourceImage:()=>sheet})}};
 assert.equal(m.objectSheet(scene,true),sheet);assert.equal(m.objectSheet(scene,false),null);
 assert.equal(m.drawObject(ctx,sheet,'stairs',54,54,36),true);assert.equal(m.drawObject(ctx,sheet,'unknown',54,54,36),false);assert.equal(m.drawObject(ctx,null,'coins',54,54,36),false);
 assert.equal(calls.length,1);const [,,, , ,x,y,w,h]=calls[0];assert.ok(x>=36&&y>=36&&x+w<=72&&y+h<=72);
});
test('P6B.3b.4: map draws only visible items and active shrine, no mutation',async()=>{
 const {drawClassicMap}=await import('../phaser-src/src/classic-art.js'),calls=[],ctx={clearRect(){},fillRect(){},strokeRect(){},drawImage(...a){calls.push(a);}};
 const run={floor:1,seed:77,map:Array(1225).fill(1),seen:Array(1225).fill(false),items:[{kind:'coins',x:10,y:10},{kind:'potion',x:11,y:10}],enemies:[],hero:{x:10,y:10},shrine:{x:10,y:10},altarUsed:true};
 run.seen[360]=true;const before=JSON.stringify(run);
 assert.equal(drawClassicMap(ctx,run,new Set([360]),36,false,true,null,{width:160,height:64}),1);
 assert.equal(calls.length,1);assert.equal(JSON.stringify(run),before);
});
