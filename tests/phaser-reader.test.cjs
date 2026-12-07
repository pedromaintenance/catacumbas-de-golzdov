'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
test('reader preserves every character and fits measured pages, including long tokens',async()=>{
 const {paginateReaderText}=await import('../phaser-src/src/preview-reader.js');
 for(const source of ['','光 根 夢 本\n\nO osso ainda respira.','  Um texto com espaços e\nlinhas.  ','a'.repeat(201)+' ✦ '+('longa palavra ').repeat(25),'𐐀'.repeat(70)]){
  const pages=paginateReaderText(source,s=>Array.from(s).length<=31);
  assert.equal(pages.join(''),source);assert.ok(pages.every(s=>Array.from(s).length<=31));assert.ok(pages.length>=1);
 }
});
test('reader context suppresses held confirmation when returning to gameplay',async()=>{
 const {PreviewPadLatch,previewInputContext}=await import('../phaser-src/src/preview-pad-latch.js');
 const p=new PreviewPadLatch(),pad={connected:true,buttons:Array.from({length:17},(_,i)=>({pressed:i===0}))};
 assert.equal(previewInputContext({reader:{open:true},settings:{open:true}}),'reader');p.sample(pad,'reader');assert.equal(p.consume(0),true);p.sample(pad,'item');assert.equal(p.consume(0),false);
});
