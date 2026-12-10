/* P6G.6.3 — fixed challenge configurations; recognition is local, not competitive proof. */
import {sealFromRun,encodeSeal} from './preview-seals.js';
import {earnedFeats} from './preview-feats.js';
import {VICTORY_ENDINGS} from './preview-conditional-endings.js';
const define=(id,name,objective,seed,classId,contractId,curseId,feat=null)=>Object.freeze({id,name,objective,seal:Object.freeze({profile:'GZ1',seed,classId,loadout:'standard',contractId,curseId}),feat});
export const CHALLENGES=Object.freeze([
 define('condemned-pilgrim','O Peregrino Condenado','Vença sob a Peregrinação dos Ossos.',0x52C4A190,'vigia',null,'bone-pilgrimage'),
 define('last-witness','A Última Testemunha','Vença, cumpra o contrato e recupere seu vestígio.',0x0000004D,'arcanista','names',null,'resistance-witness'),
 define('marrow-reaper','O Ceifador da Medula','Vença com pelo menos 30 abates.',0x0000007B,'errante',null,null,'thirty-fallen'),
 define('silent-march','A Marcha do Silêncio','Vença em até 250 turnos sob o Silêncio da Luz.',0x0000012C,'errante',null,'silent-light','swift-descent'),
 define('last-unburied','O Último dos Insepultos','Vença com 1–5 PV restantes.',0x000001F5,'vigia',null,null,'last-breath')
]);
export const challengeById=id=>CHALLENGES.find(c=>c.id===id)||null;
export function validChallenges(ids){return Array.isArray(ids)&&ids.length<=CHALLENGES.length&&new Set(ids).size===ids.length&&ids.every(id=>!!challengeById(id));}
export function completedChallenges(run){
 if(!run?.over||run.pendingFinalChoice||run.floor!==5||run.bossDown!==true||!VICTORY_ENDINGS.includes(run.previewOutcome)||!(run.hero?.hp>0))return [];
 const seal=sealFromRun(run);if(!seal)return [];
 const code=encodeSeal(seal),feats=earnedFeats(run);
 return CHALLENGES.filter(c=>encodeSeal(c.seal)===code&&(!c.feat||feats.includes(c.feat))).map(c=>c.id);
}
export function advanceChallenges(meta,earned=[]){
 const old=validChallenges(meta?.challenges)?meta.challenges:[];
 return CHALLENGES.filter(c=>old.includes(c.id)||earned.includes(c.id)).map(c=>c.id);
}
