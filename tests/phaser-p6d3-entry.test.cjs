'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
test('P6D.3: entry defaults to title and diagnostic skip is explicit',async()=>{
 const m=await import('../phaser-src/src/preview-entry.js');assert.equal(m.entryEnabled(''),true);assert.equal(m.entryEnabled('?entry=skip'),false);assert.deepEqual(m.readTutorial(null),{enabled:true,seen:[]});assert.deepEqual(m.readTutorial({getItem:()=>'{'}),{enabled:true,seen:[]});assert.deepEqual(m.readTutorial({getItem:()=>JSON.stringify({enabled:false,seen:['start',2]})}),{enabled:false,seen:['start']});
});
test('P6D.3: tutorial reacts to visible events without mutating run or revealing hidden enemies',async()=>{
 const m=await import('../phaser-src/src/preview-entry.js'),r={hero:{x:1,y:1,hp:10,maxhp:10},enemies:[{hp:1,x:3,y:3}],stairs:{x:30,y:30}};
 const before=JSON.stringify(r);assert.deepEqual(m.tutorialCandidates(r,new Set()),['start']);assert.ok(m.tutorialCandidates(r,new Set([108])).includes('enemy'));assert.ok(m.tutorialCandidates(r,new Set(),{events:[{type:'loot-collected'}]}).includes('loot'));assert.equal(JSON.stringify(r),before);
});
test('P6D.3: title is a separate input context and held A cannot attack after closing',async()=>{
 const {PreviewPadLatch,previewInputContext}=await import('../phaser-src/src/preview-pad-latch.js');const l=new PreviewPadLatch(),scene={entry:{open:true},run:{over:false}},pad={connected:true,buttons:[{pressed:true}]};
 assert.equal(previewInputContext(scene),'entry');l.sample(pad,'entry');assert.equal(l.consume(0),true);scene.entry.open=false;l.sample(pad,previewInputContext(scene));assert.equal(l.consume(0),false);
});
