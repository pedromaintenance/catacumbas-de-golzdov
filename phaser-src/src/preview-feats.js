/* P6G.5.2 — horizontal achievements from existing expedition state. */
import {VICTORY_ENDINGS,TERMINAL_OUTCOMES} from './preview-conditional-endings.js';
import {contractProjection} from './preview-contracts.js';
import {authoredRoomInfo} from './preview-authored.js';
const win=r=>r.floor===5&&r.bossDown===true&&VICTORY_ENDINGS.includes(r.previewOutcome);
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const define=(id,category,name,requirement,test)=>Object.freeze({id,category,name,requirement,test});
export const FEATS=Object.freeze([
 define('four-chambers','exploration','Peregrino das Câmaras','Descubra salas especiais em quatro estratos distintos na mesma expedição e conclua-a.',r=>r.memoryVersion===1&&new Set((r.memoryDiscoveries||[]).filter(d=>authoredRoomInfo(d.room)&&d.floor>=1&&d.floor<=r.floor).map(d=>d.floor)).size>=4),
 define('long-road','exploration','O Caminho dos Insepultos','Conclua uma expedição com pelo menos 300 passos.',r=>count(r.steps)>=300),
 define('resistance-witness','exploration','Testemunha da Resistência','Cumpra um contrato e recupere seu vestígio na mesma expedição concluída.',r=>r.missionItemVersion===1&&Number.isInteger(r.missionItemFloor)&&r.missionItemFloor>=1&&r.missionItemFloor<=r.floor&&contractProjection(r)?.status==='completed'),
 define('thirty-fallen','combat','Ceifador de Ossos','Conclua uma expedição com pelo menos 30 abates.',r=>count(r.kills)>=30),
 define('guardian-victory','combat','O Carcereiro e o Rei','Derrote o Custódio e vença a mesma expedição.',r=>win(r)&&r.guardianOutcome?.status==='defeated'),
 define('last-breath','survival','O Último Sopro','Vença com no máximo 5 PV restantes, ainda vivo.',r=>win(r)&&Number.isFinite(r.hero.hp)&&r.hero.hp>0&&r.hero.hp<=5),
 define('full-pack-victory','survival','A Carga dos Mortos','Vença com pelo menos quatro poções ainda na mochila.',r=>win(r)&&r.hero.packVersion===1&&count(r.hero.potions)>=4),
 define('swift-descent','survival','Antes que os Ossos Despertem','Vença em até 250 turnos, tendo iniciado a expedição no primeiro estrato.',r=>win(r)&&r.directorVersion===1&&r.directorHistory?.length===5&&r.directorHistory.every((d,i)=>d.floor===i+1)&&Number.isSafeInteger(r.turn)&&r.turn>0&&r.turn<=250)
]);
export const featById=id=>FEATS.find(f=>f.id===id)||null;
export function validFeats(ids){return Array.isArray(ids)&&ids.length<=FEATS.length&&new Set(ids).size===ids.length&&ids.every(id=>!!featById(id));}
export function earnedFeats(run){
 if(!run?.hero||run.hero.spoils?.version!==1||!run.over||run.pendingFinalChoice||!TERMINAL_OUTCOMES.includes(run.previewOutcome))return [];
 return FEATS.filter(f=>f.test(run)).map(f=>f.id);
}
export function advanceFeats(meta,earned){
 const previous=validFeats(meta?.feats)?meta.feats:[];
 return FEATS.filter(f=>previous.includes(f.id)||earned.includes(f.id)).map(f=>f.id);
}
export function featChronicle(meta){
 const completed=advanceFeats(meta,[]);
 return {completed,entries:FEATS.map(({test,...f})=>({...f,completed:completed.includes(f.id)}))};
}
