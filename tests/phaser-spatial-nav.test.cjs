'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
test('spatial navigation: grid, variable heights, disabled card and edges',async()=>{
 const {directionalNeighbor,padDirection}=await import('../phaser-src/src/preview-spatial-nav.js');
 const box=(x,y,w=90,h=50)=>({left:x,top:y,right:x+w,bottom:y+h});
 const r=[box(0,0),box(100,0),box(200,0),box(0,70),box(100,70),box(200,70)];
 assert.equal(directionalNeighbor(r,0,'down'),3);assert.equal(directionalNeighbor(r,4,'up'),1);assert.equal(directionalNeighbor(r,4,'right'),5);assert.equal(directionalNeighbor(r,4,'left'),3);assert.equal(directionalNeighbor(r,2,'right'),-1);
 r[4].disabled=true;assert.equal(directionalNeighbor(r,1,'down'),3);assert.equal(directionalNeighbor(r,3,'right'),5);
 const pad={connected:true,buttons:Array.from({length:17},()=>({pressed:false})),axes:[.65,-.9]};
 assert.equal(padDirection(pad),'up');pad.buttons[15].pressed=true;assert.equal(padDirection(pad),'right');assert.equal(padDirection({connected:true,axes:[.2,.3]}),null);
});
test('LB interaction and directional edge latch do not repeat across contexts',async()=>{
 const {PreviewPadLatch}=await import('../phaser-src/src/preview-pad-latch.js');
 const p=new PreviewPadLatch(),pad=(pressed=[],axes=[0,0])=>({connected:true,buttons:Array.from({length:17},(_,i)=>({pressed:pressed.includes(i)})),axes});
 p.sample(pad([4]),'exploration');assert.equal(p.consume(4),true);p.sample(pad([4]),'item');assert.equal(p.consume(4),false);p.sample(pad(),'item');p.sample(pad([],[0,.9]),'item');assert.equal(p.consumeDirection(),'down');p.sample(pad([],[0,.9]),'item');assert.equal(p.consumeDirection(),null);
 p.sample(pad(),'item');p.sample(pad([14]),'item');assert.equal(p.consumeDirection(),'left');
});
