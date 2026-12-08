'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
test('zero scroll pages keep complete rows and never duplicate entries',async()=>{
 const {pageRows,zeroScrollOptIn}=await import('../phaser-src/src/preview-zero-scroll.js');
 const rows=[{top:0,bottom:40,nodes:['a','b']},{top:45,bottom:85,nodes:['c']},{top:90,bottom:130,nodes:['d','e']}];
 assert.deepEqual(pageRows(rows,85),[['a','b','c'],['d','e']]);assert.deepEqual(pageRows(rows,20),[['a','b'],['c'],['d','e']]);assert.deepEqual(pageRows([],30),[[]]);
 assert.equal(zeroScrollOptIn('?authored=18&ui=1'),true);assert.equal(zeroScrollOptIn('?authored=18'),false);
});
test('slot inspector projects item details without changing the inventory',async()=>{
 const {packItemDetails}=await import('../phaser-src/src/preview-context-pack.js');
 const data={equipment:{relics:[{id:'chain',name:'Grilhões Partidos',desc:'Teste',info:{name:'Rara'}}]},spoils:[{id:'book-echo',name:'Grimório',desc:'Converte PV',action:'SPOIL_USE'}]};
 const copy=structuredClone(data);assert.match(packItemDetails(data,{kind:'relic',id:'chain',size:2}).meta,/2 espaço/);
 assert.equal(packItemDetails(data,{kind:'cargo',id:'book-echo'}).action.action,'SPOIL_USE');assert.equal(packItemDetails(data,{kind:'potion'}).id,'potion');assert.equal(packItemDetails(data,{kind:'empty'}).id,undefined);assert.deepEqual(data,copy);
});
