/* P6G.4 pilot — voluntary restrictions on the existing descent recovery. */
const define=(id,name,desc,hp,mana)=>Object.freeze({id,name,desc,hp,mana});
export const CURSES=Object.freeze([
 define('marrow-fast','O Jejum da Medula','Descer não recupera PV. O foco ainda recupera até 6.',0,6),
 define('silent-light','O Silêncio da Luz','Descer não recupera foco. A vida ainda recupera até 5 PV.',5,0),
 define('bone-pilgrimage','A Peregrinação dos Ossos','Descer não recupera PV nem foco.',0,0)
]);
export const curseById=id=>CURSES.find(c=>c.id===id)||null;
export function curseOptIn(search=''){
 const q=new URLSearchParams(search);return q.get('authored')==='18'?curseById(q.get('curse'))?.id??null:null;
}
export function cycleCurse(id,delta=1){
 const choices=[null,...CURSES.map(c=>c.id)],i=Math.max(0,choices.indexOf(id));
 return choices[((i+delta)%choices.length+choices.length)%choices.length];
}
export function initCurse(run,id){
 if(!curseById(id)||run.hero?.spoils?.version!==1||run.curseVersion!==undefined||run.curseId!==undefined||run.turn!==0)throw Error('Maldição inválida ou expedição já iniciada.');
 run.curseVersion=1;run.curseId=id;
}
export function curseProjection(run){return run?.curseVersion===1?curseById(run.curseId):null;}
export function validCurseState(run){
 if(run.curseVersion===undefined)return run.curseId===undefined;
 return run.curseVersion===1&&run.hero?.spoils?.version===1&&!!curseById(run.curseId);
}
export function descentRecovery(run,beforeGenerationMana=run.hero.mana){
 const c=curseProjection(run),p=run.hero,oldHp=p.hp,oldMana=c?beforeGenerationMana:p.mana;
 p.hp=Math.min(p.maxhp,p.hp+(c?.hp??5));p.mana=Math.min(p.maxmana,oldMana+(c?.mana??3));
 return {hp:p.hp-oldHp,mana:p.mana-oldMana,curse:c};
}

// Permanent recognition only; bounded by the catalogue, independent of recent-record eviction.
export function validCurseCompletions(ids){
 return Array.isArray(ids)&&ids.length<=CURSES.length&&new Set(ids).size===ids.length&&ids.every(id=>!!curseById(id));
}
export function curseCompletions(meta,id=null){
 const previous=validCurseCompletions(meta?.curseCompletions)?meta.curseCompletions:[];
 return CURSES.filter(c=>previous.includes(c.id)||c.id===id).map(c=>c.id);
}
export function curseChronicle(meta){
 const completed=curseCompletions(meta);
 return {completed,entries:CURSES.map(c=>({id:c.id,name:c.name,desc:c.desc,completed:completed.includes(c.id)}))};
}
