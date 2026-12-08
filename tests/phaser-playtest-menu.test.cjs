'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
test('playtest comparison projects stats, slots and synergies without mutation',async()=>{
 const {initialPreviewRun}=await import('../phaser-src/src/preview-engine.js');
 const {relicComparison,resolvePreviewRelicChoice}=await import('../phaser-src/src/preview-relics.js');
 const r=initialPreviewRun(77,1,'vigia',{contracts:true});
 r.hero.relics=['fang','ash','heart','rune'];r.hero.atk+=2;r.hero.crit+=15;r.hero.maxhp+=10;r.hero.hp+=10;
 r.pendingRelicOffer={source:'relicario',offers:['crown','chain'],selection:'crown',removing:['ash']};
 const snap=structuredClone(r),p=relicComparison(r);assert.equal(p.used,4);assert.equal(p.projected,4);assert.equal(p.fits,true);assert.ok(p.lost.some(x=>x.name));assert.match(p.wanted.desc,/defesa/);assert.deepEqual(r,snap);
 const result=resolvePreviewRelicChoice(r,{type:'RELIC_CONFIRM'});assert.equal(result.status,'relic-equipped');assert.equal(r.hero.def,snap.hero.def+2);assert.equal(r.hero.crit,snap.hero.crit-15);
});
test('playtest map marks only already discovered landmarks',async()=>{
 const {exploredMap}=await import('../phaser-src/src/preview-inventory.js');
 const r={hero:{x:1,y:1},map:Array(1225).fill(1),seen:Array(1225).fill(false),stairs:{x:2,y:2},shrine:{x:3,y:3}};
 r.seen[36]=true;r.seen[72]=true;
 assert.deepEqual(exploredMap(r,new Set([72,108])).markers,[{kind:'stairs',index:72}]);
 r.seen[108]=true;assert.equal(exploredMap(r,new Set()).markers.length,2);
});
