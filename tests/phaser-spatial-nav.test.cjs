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

test('unequal card sizes do not create fake vertical or horizontal neighbors',async()=>{const {directionalNeighbor}=await import('../phaser-src/src/preview-spatial-nav.js');const r=[{left:0,right:100,top:0,bottom:80},{left:110,right:210,top:0,bottom:100},{left:0,right:100,top:110,bottom:170}];assert.equal(directionalNeighbor(r,0,'down'),2);assert.equal(directionalNeighbor(r,2,'up'),0);assert.equal(directionalNeighbor(r,0,'up'),-1);assert.equal(directionalNeighbor(r,0,'right'),1);});
test('menu movement repeats only after initial delay and never leaks through a context switch',async()=>{const {PreviewPadLatch}=await import('../phaser-src/src/preview-pad-latch.js');const p=new PreviewPadLatch(),pad={connected:true,buttons:Array.from({length:17},(_,i)=>({pressed:i===13}))};p.sample(pad,'item');assert.equal(p.consumeMenuDirection(0),'down');assert.equal(p.consumeMenuDirection(200),null);assert.equal(p.consumeMenuDirection(400),'down');assert.equal(p.consumeMenuDirection(500),null);p.sample(pad,'settings');assert.equal(p.consumeMenuDirection(1000),null);});

test('a sampled short tap is retained until menu consumption even after release',async()=>{const {PreviewPadLatch}=await import('../phaser-src/src/preview-pad-latch.js');const p=new PreviewPadLatch(),pad=(i)=>({connected:true,buttons:Array.from({length:17},(_,j)=>({pressed:j===i}))});p.sample(pad(13),'item');p.sample(pad(-1),'item');assert.equal(p.consumeMenuDirection(700),'down');assert.equal(p.consumeMenuDirection(1200),null);p.sample(pad(12),'item');p.sample(pad(-1),'settings');assert.equal(p.consumeMenuDirection(1300),null);});

test('fresh Y after closing reader is retained on the first item frame; held buttons and stale edges are not',async()=>{
 const {PreviewPadLatch}=await import('../phaser-src/src/preview-pad-latch.js');
 const p=new PreviewPadLatch(),pad=(...ids)=>({connected:true,buttons:Array.from({length:17},(_,i)=>({pressed:ids.includes(i)}))});
 p.sample(pad(1,4),'reader');assert.equal(p.consume(1),true);
 p.sample(pad(3,1),'item');assert.equal(p.consume(3),true);assert.equal(p.consume(1),false);assert.equal(p.consume(4),false);
 p.sample(pad(3),'reader');assert.equal(p.consume(3),false);
 p.sample(pad(),'reader');p.sample(pad(1),'reader');assert.equal(p.consume(1),true);
 p.sample(pad(1),'item');assert.equal(p.consume(1),false);
});

test('pagination skips disabled-only merchant pages and restores page at the edge',async()=>{
 const {spatialIndex}=await import('../phaser-src/src/preview-spatial-nav.js');
 let page=0;
 const bar={hidden:false,classList:{contains:x=>x==='game-pager'}},root={nextElementSibling:bar};
 const control=delta=>({get disabled(){return page+delta<0||page+delta>3;},getAttribute:()=>null,getClientRects:()=>[{}],click:()=>{page+=delta;}});
 bar.firstElementChild=control(-1);bar.lastElementChild=control(1);
 const buttons=[0,1,2,3].map(i=>({disabled:i===1||i===3,parentElement:root,getAttribute:()=>null,getClientRects:()=>page===i?[{}]:[],getBoundingClientRect:()=>({top:0,bottom:50,left:0,right:100})}));
 assert.equal(spatialIndex(buttons,0,'down'),2);assert.equal(page,2);
 assert.equal(spatialIndex(buttons,2,'down'),2);assert.equal(page,2);
 assert.equal(spatialIndex(buttons,2,'up'),0);assert.equal(page,0);
 page=1;assert.equal(spatialIndex(buttons,0,'down'),2);assert.equal(page,2);
 page=3;assert.equal(spatialIndex(buttons,2,'down'),-1);assert.equal(page,3);
 assert.equal(spatialIndex(buttons,2,'up'),2);assert.equal(page,2);
});
test('hidden merchant choice needs a fresh explicit confirmation in zero-scroll mode',async()=>{
 const {PreviewItemUI}=await import('../phaser-src/src/preview-item-ui.js');
 const old=global.document;global.document={documentElement:{dataset:{zeroScroll:'1'}}};
 try{
  let chosen=[],focused=0,highlighted=0;
  const card=(visible,disabled=false)=>({disabled,getAttribute:()=>null,getClientRects:()=>visible?[{}]:[],focus:()=>focused++});
  const ui={list:{children:[card(false),card(true,true),card(true)]},selection:0,choose:i=>chosen.push(i),highlight:()=>highlighted++};
  const confirm=i=>PreviewItemUI.prototype.confirmVisible.call(ui,i);
  confirm(0);assert.deepEqual(chosen,[]);assert.equal(ui.selection,2);assert.equal(focused,1);assert.equal(highlighted,1);
  confirm(ui.selection);assert.deepEqual(chosen,[2]);
  ui.list.children=[card(false),card(true,true)];confirm(0);assert.deepEqual(chosen,[2]);
  global.document.documentElement.dataset.zeroScroll='0';confirm(0);assert.deepEqual(chosen,[2,0]);
 }finally{if(old===undefined)delete global.document;else global.document=old;}
});
