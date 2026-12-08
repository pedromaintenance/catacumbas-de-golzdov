'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-spoils.js'),...await import('../phaser-src/src/preview-shop.js'),...await import('../phaser-src/src/preview-pack.js'),...await import('../phaser-src/src/preview-save.js')});
test('P6G.3c resale releases one slot, never gains through buy/sell, no turn or RNG',async()=>{
 const m=await load();
 for(const cls of ['vigia','arcanista','errante'])for(const d of m.SPOILS){
  const r=m.initialPreviewRun(77,1,cls,{spoils:true});r.hero.coins=200;r.hero.potions=7;
  r.hero.x=r.stairs.x;r.hero.y=r.stairs.y;r.pendingStairs=true;
  assert.equal(m.previewAction(r,{type:'SHOP_OPEN'}).status,'shop-opened');
  assert.equal(m.previewAction(r,{type:'SHOP_BUY',id:d.id}).status,'shop-bought');
  assert.equal(m.packOccupied(r.hero),8);
  const turn=r.turn,rng=r.rngState;
  const out=m.previewAction(r,{type:'SHOP_SELL',id:d.id});
  assert.equal(out.status,'shop-sold');assert.equal(out.consumesTurn,false);
  assert.equal(r.hero.coins,200-d.cost+Math.floor(d.cost/2));assert.equal(m.packOccupied(r.hero),7);
  assert.equal(r.turn,turn);assert.equal(r.rngState,rng);assert.ok(m.validatePreviewRun(r));
  const before=structuredClone(r);assert.equal(m.previewAction(r,{type:'SHOP_SELL',id:d.id}).status,'invalid-shop-sale');assert.deepEqual(r,before);
 }
});
test('P6G.3c invalid sales preserve state: outside shop, equipped, relic, potion, legacy and blocked choices',async()=>{
 const m=await load(),r=m.initialPreviewRun(77,1,'vigia',{spoils:true});r.enemies=[];r.items=[];r.hero.coins=200;
 r.pendingShop=true;assert.equal(m.previewAction(r,{type:'SHOP_BUY',id:'bone-blade'}).status,'shop-bought');r.pendingShop=false;
 const before=structuredClone(r);assert.equal(m.previewAction(r,{type:'SHOP_SELL',id:'bone-blade'}).status,'invalid-shop-sale');assert.deepEqual(r,before);
 assert.equal(m.previewAction(r,{type:'SPOIL_EQUIP',id:'bone-blade'}).status,'applied');
 r.pendingShop=true;
 for(const id of ['bone-blade','fang','potion','bad']){const old=structuredClone(r);assert.equal(m.previewAction(r,{type:'SHOP_SELL',id}).status,'invalid-shop-sale');assert.deepEqual(r,old);}
 const legacy=m.initialPreviewRun(77,1,'vigia',{pack:true});legacy.pendingShop=true;const old=structuredClone(legacy);assert.equal(m.previewAction(legacy,{type:'SHOP_SELL',id:'bone-blade'}).status,'invalid-shop-sale');assert.deepEqual(legacy,old);
});
