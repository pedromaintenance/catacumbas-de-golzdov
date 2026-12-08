'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
test('Balance of Dead: actual collect, sell, buy back, backup and descend, across 60 campaigns',async()=>{
 const {initialPreviewRun,previewAction}=await import('../phaser-src/src/preview-engine.js');
 const {spoilsById}=await import('../phaser-src/src/preview-spoils.js');
 const {packOccupied}=await import('../phaser-src/src/preview-pack.js');
 const {validatePreviewRun}=await import('../phaser-src/src/preview-save.js');
 const {parseBackup,BACKUP_FORMAT,BACKUP_VERSION}=await import('../phaser-src/src/preview-backup.js');
 const rows=[];
 for(const cls of ['vigia','arcanista','errante'])for(let seed=1;seed<=20;seed++){
  let r=initialPreviewRun(seed,1,cls,{spoils:true,spoilLoot:2,missionItems:true,contractId:'names'});
  let collected=0,sales=0,amber=0,mission=0;
  const act=(type,id)=>previewAction(r,{type,id});
  for(let floor=1;floor<=5;floor++){
   r.enemies=[];r.hero.potions=7;
   const evidence=r.items.find(i=>i.kind==='mission');
   if(evidence){Object.assign(r.hero,{x:evidence.x,y:evidence.y});const used=packOccupied(r.hero);assert.equal(act('INTERACT').status,'collected');assert.equal(packOccupied(r.hero),used);mission++;}
   const i=r.items.find(i=>i.kind==='spoil');
   if(i){Object.assign(r.hero,{x:i.x,y:i.y});const d=spoilsById(i.spoilId),coins=r.hero.coins,turn=r.turn,rng=r.rngState;
    assert.equal(act('INTERACT').status,'collected');assert.equal(packOccupied(r.hero),8);assert.equal(r.hero.coins,coins);collected++;
    if(floor<5){Object.assign(r.hero,r.stairs);r.pendingStairs=true;assert.equal(act('SHOP_OPEN').status,'shop-opened');
     const price=Math.floor(d.cost/2);assert.equal(act('SHOP_SELL',d.id).status,'shop-sold');assert.equal(packOccupied(r.hero),7);assert.equal(r.hero.coins,coins+price);
     sales++;amber+=price;
     assert.equal(act('SHOP_SELL',d.id).status,'invalid-shop-sale');
     if(r.hero.coins>=d.cost){assert.equal(act('SHOP_BUY',d.id).status,'shop-bought');assert.equal(act('SHOP_SELL',d.id).status,'shop-sold');assert.equal(r.hero.coins,coins+2*price-d.cost);assert.ok(r.hero.coins<=coins+price);amber+=price-d.cost;}
     assert.equal(act('SHOP_CLOSE').status,'shop-closed');
    }
    assert.equal(r.turn,turn);assert.equal(r.rngState,rng);
   }
   assert.ok(validatePreviewRun(r));const roundtrip=parseBackup(JSON.stringify({game:BACKUP_FORMAT,version:BACKUP_VERSION,run:r,history:null})).run;assert.deepEqual(roundtrip,r);
   r=roundtrip;
   if(floor<5){Object.assign(r.hero,r.stairs);r.pendingStairs=true;assert.equal(act('STAIRS_DESCEND').status,'descended');}
  }
  assert.ok(mission<=1);rows.push({cls,seed,collected,sales,amber,mission});
 }
 assert.equal(rows.length,60);assert.ok(rows.some(r=>r.sales>0));assert.ok(rows.every(r=>r.collected<=5&&r.sales<=4));
 const report={scope:'controlled fixtures; no natural combat or movement, potions set to seven per floor; amber net of optional repurchase test; not campaign balance',rows};
 if(process.env.QA_REPORT_DIR){fs.mkdirSync(process.env.QA_REPORT_DIR,{recursive:true});fs.writeFileSync(path.join(process.env.QA_REPORT_DIR,'economy-chain.json'),JSON.stringify(report,null,2));}
 console.log('ECONOMY_CHAIN',JSON.stringify({runs:rows.length,collected:rows.reduce((n,r)=>n+r.collected,0),sales:rows.reduce((n,r)=>n+r.sales,0),mission:rows.reduce((n,r)=>n+r.mission,0)}));
});
