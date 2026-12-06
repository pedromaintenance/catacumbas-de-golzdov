'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
test('P6B.3b.5: ten distinct world textures in original indexed PNG',async()=>{
 const p=fs.readFileSync(path.join(__dirname,'../phaser-src/public/art/architecture.png'));
 assert.equal(p.readUInt32BE(16),96);assert.equal(p.readUInt32BE(20),960);
 const chunks=[];for(let pos=8;pos<p.length;){const n=p.readUInt32BE(pos);chunks.push([p.toString('ascii',pos+4,pos+8),p.subarray(pos+8,pos+8+n)]);pos+=12+n;}
 const raw=zlib.inflateSync(Buffer.concat(chunks.filter(c=>c[0]==='IDAT').map(c=>c[1])));assert.equal(raw.length,97*960);
 const rows=[];for(let i=0;i<10;i++){const bytes=raw.subarray(i*96*97,(i+1)*96*97);assert.ok(new Set(bytes).size>5);rows.push(bytes.toString('hex'));}
 assert.equal(new Set(rows).size,10);
});
test('P6B.3b.5: neighboring cells sample consecutive thirds and never cross a texture row',async()=>{
 const m=await import('../phaser-src/src/preview-architecture.js');
 for(let f=1;f<=5;f++)for(const wall of [false,true])for(let y=0;y<35;y++)for(let x=0;x<35;x++){
  const a=m.architectureFrame(x,y,f,wall,77),b=m.architectureFrame(x+1,y,f,wall,77),c=m.architectureFrame(x,y+1,f,wall,77),base=((f-1)*2+(wall?1:0))*96;
  assert.equal(b.x,(a.x+32)%96);assert.equal(c.y,base+(a.y-base+32)%96);assert.ok(a.y>=base&&a.y+32<=base+96);assert.equal(a.w,32);
 }
 assert.equal(m.architectureEnabled('?terrain=dressed'),false);assert.equal(m.architectureEnabled('?terrain=classic'),false);
 assert.equal(m.architectureEnabled('?sprites=classic'),true);
});
test('P6B.3b.5: texture rendering never draws an unexplored cell or mutates simulation',async()=>{
 const {drawClassicMap}=await import('../phaser-src/src/classic-art.js'),calls=[],rects=[];
 const c={clearRect(){},fillRect(...r){rects.push(r);},strokeRect(){},drawImage(...a){calls.push(a);}};
 const run={floor:3,seed:77,map:Array(1225).fill(1),seen:Array(1225).fill(false),items:[],enemies:[],hero:{x:10,y:10}};
 run.map[325]=0;run.seen[325]=true;run.seen[360]=true;
 const before=JSON.stringify(run);drawClassicMap(c,run,new Set([360]),36,false,true,null,null,{width:96,height:960});
 assert.equal(calls.length,2);assert.deepEqual(calls.map(a=>a.slice(5)),[[360,324,36,36],[360,360,36,36]]);
 assert.equal(JSON.stringify(run),before);
});
test('P6B.3b.5: missing texture fallback',async()=>{
 const m=await import('../phaser-src/src/preview-architecture.js'),sheet={width:96,height:960},scene={textures:{exists:()=>true,get:()=>({getSourceImage:()=>sheet})}};
 assert.equal(m.architectureSheet(scene,true),sheet);assert.equal(m.architectureSheet(scene,false),null);assert.equal(m.paintArchitecture({},null,{},0,0,36),false);
});
