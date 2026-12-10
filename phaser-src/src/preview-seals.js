/* P6G.6.2 — portable starting configuration, not a save or proof of achievement.
 * GZ1 identifies the full authored-18 / loot-2 / mission-items-1 profile, floor I.
 */
import {parseExpeditionSeed,formatExpeditionSeed,cyclesEnabled} from './preview-cycles.js';
import {loadoutById,loadoutOptions} from './preview-loadouts.js';
import {contractById} from './preview-contracts.js';
import {curseById} from './preview-curses.js';
import {PREVIEW_CLASS_IDS} from './preview-classes.js';
export const SEAL_PROFILE='GZ1';
export function sealsEnabled(search=''){
 const q=new URLSearchParams(search);
 return cyclesEnabled(search)&&q.get('spoilsLoot')==='2'&&q.get('missionItems')==='1'&&(!q.has('floor')||q.get('floor')==='1');
}
export function validSeal(s){
 return !!s&&s.profile===SEAL_PROFILE&&Number.isInteger(s.seed)&&parseExpeditionSeed(s.seed)!==null&&PREVIEW_CLASS_IDS.includes(s.classId)&&!!loadoutById(s.classId,s.loadout)&&
 (s.contractId===null||!!contractById(s.contractId))&&(s.curseId===null||!!curseById(s.curseId));
}
export function encodeSeal(s){
 if(!validSeal(s))throw Error('Configuração de expedição inválida.');
 return [SEAL_PROFILE,formatExpeditionSeed(s.seed).slice(2),s.classId,s.loadout,s.contractId??'none',s.curseId??'none'].join(':');
}
export function decodeSeal(raw){
 if(typeof raw!=='string'||raw.length>128)return null;
 const parts=raw.trim().split(':');if(parts.length!==6||parts[0]!==SEAL_PROFILE||! /^[0-9a-f]{8}$/i.test(parts[1]))return null;
 const [profile,hex,classId,loadout,contract,curse]=parts;
 const s={profile,seed:parseExpeditionSeed('0x'+hex),classId,loadout,contractId:contract==='none'?null:contract,curseId:curse==='none'?null:curse};
 return validSeal(s)?s:null;
}
export function sealAvailable(s,meta){
 return validSeal(s)&&loadoutOptions(meta).some(d=>d.classId===s.classId&&d.id===s.loadout&&d.available);
}
export function sealFromRun(run){
 if(run?.hero?.spoils?.version!==1||run.spoilLootVersion!==2||run.missionItemVersion!==1||run.contractVersion!==1||run.loadoutVersion!==1||run.directorVersion!==1||run.directorHistory?.[0]?.floor!==1)return null;
 const s={profile:SEAL_PROFILE,seed:run.seed,classId:run.hero.classId,loadout:run.hero.startingLoadout,contractId:run.contractId,curseId:run.curseVersion===1?run.curseId:null};
 return validSeal(s)?s:null;
}
