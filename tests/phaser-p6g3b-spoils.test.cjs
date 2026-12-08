'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-spoils.js'),...await import('../phaser-src/src/preview-pack.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js'),...await import('../phaser-src/src/preview-inventory.js')});
function buy(m,r,id){r.pendingShop=true;const out=m.previewAction(r,{type:'SHOP_BUY',id});r.pendingShop=false;return out;}
test('P6G.3b mode 18 is opt-in and preserves all prior generation',async()=>{
 const m=await load();for(const cls of ['vigia','arcanista','errante'])for(let seed=1;seed<=20;seed++){
 const r=m.initialPreviewRun(seed,1,cls,{spoils:true}),b=m.initialPreviewRun(seed,1,cls,{pack:true});assert.ok(m.validatePreviewRun(r));assert.equal(m.packOccupied(r.hero),2);delete r.hero.spoils;assert.deepEqual(r,b);}
 assert.equal(m.spoilsOptIn('?authored=18'),true);assert.equal(m.spoilsOptIn('?authored=17'),false);
});
test('P6G.3b merchant, reversible gear deltas and real turn costs',async()=>{
 const m=await load();for(const cls of ['vigia','arcanista','errante']){
 const r=m.initialPreviewRun(77,1,cls,{spoils:true});r.enemies=[];r.items=[];r.hero.coins=1000;const p=r.hero,base={atk:p.atk,range:p.range,dodge:p.dodge,weapon:p.weapon};
 assert.equal(buy(m,r,'bone-blade').status,'shop-bought');assert.equal(buy(m,r,'bone-blade').status,'invalid-shop-item');assert.equal(p.coins,964);
 assert.equal(buy(m,r,'long-spear').status,'shop-bought');assert.equal(m.packOccupied(p),4);
 assert.equal(m.previewAction(r,{type:'SPOIL_EQUIP',id:'bone-blade'}).consumesTurn,true);assert.equal(p.atk,base.atk+2);assert.equal(m.packOccupied(p),3);
 assert.equal(m.previewAction(r,{type:'SPOIL_EQUIP',id:'long-spear'}).consumesTurn,true);assert.equal(p.atk,base.atk+1);assert.equal(p.range,base.range+1);assert.ok(p.spoils.carried.includes('bone-blade'));
 assert.equal(m.previewAction(r,{type:'SPOIL_UNEQUIP',id:'weapon'}).consumesTurn,true);for(const k of Object.keys(base))assert.equal(p[k],base[k]);assert.equal(r.turn,3);assert.equal(m.packOccupied(p),4);
 assert.equal(buy(m,r,'bone-mail').status,'shop-bought');const defense=p.def;assert.equal(m.previewAction(r,{type:'SPOIL_EQUIP',id:'bone-mail'}).consumesTurn,true);assert.equal(p.def,defense+1);
 assert.ok(m.validatePreviewRun(r));const payload={game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:null};assert.deepEqual(m.parseBackup(JSON.stringify(payload)).run,r);
 const bad=structuredClone(r);bad.hero.spoils.carried.push('bone-mail');assert.equal(m.validatePreviewRun(bad),false);
 }
});
test('P6G.3b scrolls and grimoire spend exactly one turn, full benefit refuses use',async()=>{
 const m=await load(),r=m.initialPreviewRun(77,1,'arcanista',{spoils:true});r.enemies=[];r.items=[];const p=r.hero;p.coins=200;
 for(const id of ['scroll-root','scroll-light','book-echo'])assert.equal(buy(m,r,id).status,'shop-bought');
 assert.equal(m.previewAction(r,{type:'SPOIL_USE',id:'scroll-root'}).consumesTurn,false);assert.equal(r.turn,0);
 p.hp-=13;assert.equal(m.previewAction(r,{type:'SPOIL_USE',id:'scroll-root'}).consumesTurn,true);assert.equal(p.hp,p.maxhp-1);assert.ok(!p.spoils.carried.includes('scroll-root'));
 p.mana=0;assert.equal(m.previewAction(r,{type:'SPOIL_USE',id:'scroll-light'}).consumesTurn,true);assert.equal(p.mana,6);
 const hp=p.hp;assert.equal(m.previewAction(r,{type:'SPOIL_USE',id:'book-echo'}).consumesTurn,true);assert.equal(p.hp,hp-2);assert.equal(p.mana,9);assert.ok(p.spoils.carried.includes('book-echo'));assert.equal(r.turn,3);
 p.hp=2;assert.equal(m.previewAction(r,{type:'SPOIL_USE',id:'book-echo'}).consumesTurn,false);assert.equal(r.turn,3);
});
test('P6G.3b cargo competes for slots and relic replacement is transactional',async()=>{
 const m=await load(),r=m.initialPreviewRun(77,1,'vigia',{spoils:true});r.hero.coins=200;r.hero.potions=7;
 assert.equal(buy(m,r,'book-echo').status,'shop-bought');assert.equal(m.packOccupied(r.hero),8);assert.equal(buy(m,r,'scroll-root').status,'pack-full');assert.equal(r.hero.coins,168);
 r.pendingRelicOffer={source:'relicario',offers:['fang','heart'],selection:null,removing:[],removingPotions:0,removingCargo:[]};
 assert.equal(m.previewAction(r,{type:'RELIC_SELECT',id:'fang'}).status,'relic-swap-required');
 assert.equal(m.previewAction(r,{type:'RELIC_CARGO_TOGGLE',id:'book-echo'}).status,'relic-swap-pending');assert.ok(r.hero.spoils.carried.includes('book-echo'));
 assert.equal(m.previewAction(r,{type:'RELIC_BACK'}).status,'relic-back');assert.ok(r.hero.spoils.carried.includes('book-echo'));
 m.previewAction(r,{type:'RELIC_SELECT',id:'fang'});m.previewAction(r,{type:'RELIC_CARGO_TOGGLE',id:'book-echo'});
 assert.equal(m.previewAction(r,{type:'RELIC_CONFIRM'}).status,'relic-equipped');assert.equal(r.hero.spoils.carried.length,0);assert.equal(m.packOccupied(r.hero),8);assert.equal(r.hero.potions,7);assert.ok(m.validatePreviewRun(r));assert.equal(r.turn,0);
});

test('P6G.3b gear cannot rely on removable relic bonus for nonnegative dodge',async()=>{
 const m=await load(),r=m.initialPreviewRun(77,1,'vigia',{spoils:true});r.enemies=[];r.items=[];r.hero.coins=200;
 r.hero.relics=['mirror'];r.hero.dodge+=12;
 assert.equal(buy(m,r,'long-spear').status,'shop-bought');assert.equal(buy(m,r,'bone-mail').status,'shop-bought');
 assert.equal(m.previewAction(r,{type:'SPOIL_EQUIP',id:'long-spear'}).consumesTurn,true);
 assert.equal(m.previewAction(r,{type:'SPOIL_EQUIP',id:'bone-mail'}).consumesTurn,false);
 assert.equal(m.previewAction(r,{type:'PACK_DISCARD',id:'mirror'}).status,'pack-discarded');assert.equal(r.hero.dodge,2);assert.ok(m.validatePreviewRun(r));
});
