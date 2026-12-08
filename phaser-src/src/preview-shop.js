import {SPOILS,spoilsById,spoilsEnabled,ownsSpoil} from './preview-spoils.js';
/* P3B.2 — mercador da escada.
 * Catálogo copiado do shopModal do HTML. Ações puras, sem DOM/storage/RNG.
 * Mercado e oferta permanecem nas propriedades já existentes do save preview.
 */
import {packCanGain} from './preview-pack.js';
export const PREVIEW_SHOP_GOODS=Object.freeze([
 {id:'potion',icon:'✚',name:'POÇÃO DE SEIVA',cost:20,desc:'Adiciona uma poção curativa.'},
 {id:'heal',icon:'♥',name:'OSSOS RESTAURADOS',cost:16,desc:'Recupera 18 pontos de vida.'},
 {id:'focus',icon:'✧',name:'CRISTAL DE FOCO',cost:16,desc:'Recupera todo o foco.'},
 {id:'attack',icon:'⚔',name:'AFIAR A ARMA',cost:38,desc:'Aumenta seu ataque em 1.'},
 {id:'defense',icon:'◆',name:'GRAVAR ARMADURA',cost:38,desc:'Aumenta sua defesa em 1.'},
 {id:'relic',icon:'✥',name:'RELICÁRIO DE CINZAS',cost:54,desc:'Escolha entre duas relíquias por 54 âmbar.'}
]);
export const shopGood=id=>PREVIEW_SHOP_GOODS.find(g=>g.id===id)||null;
export function buyPreviewShopGood(run,id){
 const d=spoilsById(id);
 if(d){
  const p=run?.hero;if(!run?.pendingShop||!spoilsEnabled(p)||ownsSpoil(p,id))return {status:'invalid-shop-item'};
  if(!packCanGain(p))return {status:'pack-full',good:d};if(p.coins<d.cost)return {status:'insufficient-coins',good:d};
  p.spoils.carried.push(id);p.coins-=d.cost;return {status:'shop-bought',good:d};
 }
 const good=shopGood(id);
 if(!run?.pendingShop||!good||good.id==='relic')return {status:'invalid-shop-item'};
 const p=run.hero;
 if(id==='potion'&&!packCanGain(p))return {status:'pack-full',good};
 if(p.coins<good.cost)return {status:'insufficient-coins',good};
 switch(id){
  case 'potion':p.potions++;break;
  case 'heal':p.hp=Math.min(p.maxhp,p.hp+18);break;
  case 'focus':p.mana=p.maxmana;break;
  case 'attack':p.atk++;break;
  case 'defense':p.def++;break;
 }
 p.coins-=good.cost;
 return {status:'shop-bought',good};
}

// P6G.3c pilot: only carried catalog items; no buyback profit or legacy changes.
export const spoilSalePrice=id=>{const d=spoilsById(id);return d?Math.floor(d.cost/2):0;};
export function sellPreviewSpoil(run,id){
 const p=run?.hero,d=spoilsById(id);
 if(!run?.pendingShop||run.pendingRelicOffer||run.pendingShrineChoice||run.pendingRoomEvent||run.pendingTalentChoices?.length||run.over||!spoilsEnabled(p)||!d||!p.spoils.carried.includes(id))return {status:'invalid-shop-sale'};
 const price=spoilSalePrice(id);
 if(!Number.isSafeInteger(p.coins)||!Number.isSafeInteger(p.coins+price))return {status:'invalid-shop-sale'};
 p.spoils.carried.splice(p.spoils.carried.indexOf(id),1);p.coins+=price;
 return {status:'shop-sold',good:d,price};
}
