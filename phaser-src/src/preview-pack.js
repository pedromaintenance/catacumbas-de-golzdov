import {spoilsEnabled,spoilsById,validSpoils} from './preview-spoils.js';
/* Shared inventory pilot. Existing hero.relics and hero.potions remain authoritative. */
import '../../relic-offers.js';
const host=typeof window!=='undefined'?window:globalThis;
const rules=()=>host.GolzdovRelicOffers;
export const PACK_CAPACITY=8;
export const packOptIn=(search='')=>new URLSearchParams(search).get('authored')==='17';
export const packEnabled=p=>p?.packVersion===1;
export const packOccupied=p=>rules().occupied(p)+(packEnabled(p)?p.potions+(spoilsEnabled(p)?p.spoils.carried.length:0):0);
export const packCapacity=p=>packEnabled(p)?PACK_CAPACITY:rules().capacity(p);
export const packCanGain=(p,n=1)=>!packEnabled(p)||packOccupied(p)+n<=PACK_CAPACITY;
export function packCanFitRelic(p,id,removing=[],potions=0,cargo=[]){
 if(!packEnabled(p))return rules().canFit(p,id,removing);
 if(!Number.isSafeInteger(potions)||potions<0||potions>p.potions)return false;
 if(!Array.isArray(cargo)||new Set(cargo).size!==cargo.length||cargo.some(id=>!spoilsEnabled(p)||!p.spoils.carried.includes(id)))return false;
 return packOccupied(p)-rules().occupied({relics:p.relics.filter(x=>removing.includes(x))})-potions-cargo.length+(rules().info(id)?.slots||1)<=PACK_CAPACITY;
}
export function packSlots(p){
 if(!packEnabled(p))return null;
 const slots=[];
 for(const id of p.relics){const n=rules().info(id)?.slots||1;for(let i=0;i<n;i++)slots.push({kind:'relic',id,part:i+1,size:n});}
 for(let i=0;i<p.potions;i++)slots.push({kind:'potion',id:'potion'});
 if(spoilsEnabled(p))for(const id of p.spoils.carried)slots.push({kind:'cargo',id,name:spoilsById(id).name});
 while(slots.length<PACK_CAPACITY)slots.push({kind:'empty'});
 return {slots,used:packOccupied(p),capacity:PACK_CAPACITY};
}
export function canDiscardPack(run){
 return packEnabled(run?.hero)&&!run.over&&!run.pendingFinalChoice&&!run.pendingTalentChoices?.length&&!run.pendingRelicOffer&&!run.pendingRoomEvent&&!run.pendingShop&&!run.pendingShrineChoice&&!run.pendingStairs;
}
export function validPackState(run){
 const p=run.hero,o=run.pendingRelicOffer;
 if(!validSpoils(p))return false;
 if(o?.removingCargo!==undefined&&(!spoilsEnabled(p)||!Array.isArray(o.removingCargo)||new Set(o.removingCargo).size!==o.removingCargo.length||o.removingCargo.some(id=>!p.spoils.carried.includes(id))||o.removingCargo.length&&!o.selection))return false;
 if(p.packVersion===undefined)return o?.removingPotions===undefined;
 if(!packEnabled(p)||run.contractVersion!==1||!Number.isSafeInteger(p.potions)||p.potions<0||!Array.isArray(p.relics)||new Set(p.relics).size!==p.relics.length||p.relics.some(id=>!rules().info(id))||packOccupied(p)>PACK_CAPACITY)return false;
 return o?.removingPotions===undefined||Number.isSafeInteger(o.removingPotions)&&o.removingPotions>=0&&o.removingPotions<=p.potions&&(o.removingPotions===0||!!o.selection);
}
