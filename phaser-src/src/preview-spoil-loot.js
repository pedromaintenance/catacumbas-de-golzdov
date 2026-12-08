import {SPOILS,spoilsById,spoilsEnabled,ownsSpoil} from './preview-spoils.js';
import {packCanGain} from './preview-pack.js';
export const SPOIL_TIER_WEIGHTS=Object.freeze([[70,25,5],[55,35,10],[40,40,20],[25,45,30],[15,40,45]].map(Object.freeze));
const TIERS=['common','uncommon','rare'];
export function chooseWeightedSpoil(catalog,floor,tierRoll,itemRoll){
 const weights=SPOIL_TIER_WEIGHTS[floor-1];if(!weights||!catalog.length)return null;
 const groups=TIERS.map(t=>catalog.filter(d=>d.rarity===t));
 const available=weights.map((w,i)=>groups[i].length?w:0),total=available.reduce((a,b)=>a+b,0);
 if(!total)return null;
 let roll=(tierRoll>>>0)%total;
 for(let i=0;i<available.length;i++){if(roll<available[i])return groups[i][(itemRoll>>>0)%groups[i].length];roll-=available[i];}
 return null;
}
export const spoilLootMode=(search='')=>{const q=new URLSearchParams(search);return q.get('authored')==='18'&&['1','2'].includes(q.get('spoilsLoot'))?Number(q.get('spoilsLoot')):0;};
export const spoilLootOptIn=(search='')=>{const q=new URLSearchParams(search);return q.get('authored')==='18'&&q.get('spoilsLoot')==='1';};
const same=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y;
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const hash=n=>{n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0;};
// Called exactly once after fresh floor generation, never on load or render.
export function placeSpoilLoot(run){
 if(![1,2].includes(run.spoilLootVersion)||!spoilsEnabled(run.hero)||run.items.some(i=>i.kind==='spoil'))return null;
 const catalog=SPOILS.filter(d=>!ownsSpoil(run.hero,d.id));
 if(!catalog.length)return null;
 const occupied=[run.hero,run.stairs,run.shrine,...run.items,...run.enemies].filter(Boolean);
 const boss=run.enemies.find(e=>e.type==='boss');
 const cells=[];
 for(const room of run.rooms.slice(1)){
  if(room.authored||boss&&boss.x>=room.x&&boss.x<room.x+room.w&&boss.y>=room.y&&boss.y<room.y+room.h)continue;
  for(let y=room.y+1;y<room.y+room.h-1;y++)for(let x=room.x+1;x<room.x+room.w-1;x++){
   const p={x,y};if(run.map[y*35+x]===1&&dist(p,run.hero)>=5&&!occupied.some(q=>same(q,p)))cells.push(p);
  }
 }
 if(!cells.length)return null;
 const h=hash(run.seed^Math.imul(run.floor,0x9e3779b9));
 const p=cells[h%cells.length],d=run.spoilLootVersion===2?chooseWeightedSpoil(catalog,run.floor,hash(h^0xcafebabe),hash(h^0x9e3779b9)):catalog[hash(h^0xcafebabe)%catalog.length];
 if(!d)return null;
 const item={x:p.x,y:p.y,kind:'spoil',value:0,spoilId:d.id};run.items.push(item);return item;
}
export function validSpoilLoot(run){
 const items=run.items.filter(i=>i?.kind==='spoil');
 if(run.spoilLootVersion===undefined)return items.length===0;
 return [1,2].includes(run.spoilLootVersion)&&spoilsEnabled(run.hero)&&items.length<=1&&items.every(i=>Number.isInteger(i.x)&&Number.isInteger(i.y)&&i.x>0&&i.x<34&&i.y>0&&i.y<34&&run.map[i.y*35+i.x]===1&&i.value===0&&!!spoilsById(i.spoilId)&&!same(i,run.stairs)&&!same(i,run.shrine)&&!run.items.some(q=>q!==i&&same(q,i)));
}
export function collectSpoilLoot(run,item){
 const d=spoilsById(item?.spoilId);
 if(![1,2].includes(run.spoilLootVersion)||!spoilsEnabled(run.hero)||!d||item.kind!=='spoil'||!run.items.includes(item)||!same(run.hero,item))return {status:'invalid'};
 if(ownsSpoil(run.hero,d.id))return {status:'owned',good:d};
 if(!packCanGain(run.hero))return {status:'full',good:d};
 run.hero.spoils.carried.push(d.id);run.items.splice(run.items.indexOf(item),1);run.treasure++;
 return {status:'collected',good:d};
}
