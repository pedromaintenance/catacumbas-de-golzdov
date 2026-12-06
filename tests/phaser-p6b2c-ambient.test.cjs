'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-graphics.js'),...await import('../phaser-src/src/preview-terrain.js'),...await import('../phaser-src/src/preview-ambient.js')});
test('P6B.2c: graphics preferences separate, validated and safe',async()=>{
 const m=await load(),values=new Map(),store={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 assert.equal(m.readFxLevel(store),'high');assert.equal(m.nextFxLevel('high'),'off');
 assert.equal(m.writeFxLevel(store,'low'),true);assert.equal(m.readFxLevel(store),'low');
 assert.equal(m.writeFxLevel(store,'invalid'),false);assert.deepEqual([...values.keys()],[m.FX_KEY]);
 assert.equal(m.effectiveFxLevel('high','?particles=0'),'off');assert.equal(m.effectiveFxLevel('high','',true),'off');
 assert.equal(m.FX_BUDGETS.low.particles,36);assert.equal(m.FX_BUDGETS.low.glyphs,16);
 assert.equal(m.readFxLevel({getItem(){throw Error();}}),'high');
});
test('P6B.2c: props restricted to explored wall niches, deterministic',async()=>{
 const m=await load(),kinds=new Set();
 for(let f=1;f<=5;f++){
  const r={floor:f,seed:77,map:Array(1225).fill(1),seen:Array(1225).fill(true)};
  for(let y=0;y<34;y+=2)for(let x=0;x<35;x++)r.map[y*35+x]=0;
  for(let y=0;y<35;y++)for(let x=0;x<35;x++){
   const p=m.wallProp(r,x,y,35,35);
   if(p){assert.equal(r.map[y*35+x],0);kinds.add(p);assert.equal(m.wallProp(r,x,y,35,35),p);}
  }
  r.seen.fill(false);assert.equal(m.wallProp(r,1,2,35,35),null);
 }
 assert.deepEqual([...kinds].sort(),['candle','chain','inscription','roots','sarcophagus','statue','urn']);
});
test('P6B.2c: ambient plan caps, visibility, deterministic samples and no mutation',async()=>{
 const m=await load(),r={floor:3,seed:77,map:Array(1225).fill(1),seen:Array(1225).fill(true),shrine:{x:2,y:2},altarUsed:false};
 const vis=new Set(Array.from({length:120},(_,i)=>i)),before=JSON.stringify(r);
 const p=m.ambientPlan(r,vis,35,35,'high');
 assert.equal(p.length,20);assert.ok(p.some(x=>x.kind==='altar'));
 assert.equal(m.ambientPlan(r,vis,35,35,'low').length,8);
 assert.deepEqual(m.ambientPlan(r,vis,35,35,'off'),[]);
 assert.ok(!m.ambientPlan(r,vis,35,35,'high',true,false).some(x=>x.kind==='altar'));
 assert.deepEqual(m.ambientPlan(r,new Set([...vis].reverse()),35,35,'high'),p);
 for(const point of p){assert.ok(vis.has(point.y*35+point.x));for(const t of [0,333,2000]){
  const s=m.ambientSample(point,t,36);assert.ok(s.x-s.radius>=point.x*36&&s.x+s.radius<=(point.x+1)*36);
  assert.ok(s.y-s.radius>=point.y*36&&s.y+s.radius<=(point.y+1)*36);
 }}
 assert.equal(JSON.stringify(r),before);
});
test('P6B.2c: ambient layer throttles, clears on pause and disposes',async()=>{
 const m=await load(),stage={dataset:{}},calls=[];
 const g={setDepth(){return this;},clear(){calls.push('clear');},fillStyle(){},fillCircle(){calls.push('draw');},destroy(){calls.push('destroy');}};
 const layer=m.createAmbientLayer({add:{graphics:()=>g}},stage,36);
 layer.setPlan([{x:2,y:2,kind:'dust',color:0xabcdef,phase:0}], 'low');
 layer.update(0,false);assert.equal(stage.dataset.ambientCount,'1');
 const count=calls.length;layer.update(50,false);assert.equal(calls.length,count);
 layer.update(180,false);assert.equal(stage.dataset.ambientTick,'2');
 layer.update(181,true);assert.equal(stage.dataset.ambientCount,'0');
 layer.update(200,false);assert.equal(stage.dataset.ambientCount,'1');
 layer.destroy();assert.equal(calls.at(-1),'destroy');assert.equal(stage.dataset.ambientTick,undefined);
});
