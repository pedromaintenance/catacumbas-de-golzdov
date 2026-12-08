/* P6G.1 — bounded expedition legacy, no inherited combat power. */
import {AUTHORED_IDS} from './preview-authored.js';
import {VICTORY_ENDINGS} from './preview-conditional-endings.js';
import {PREVIEW_CLASS_IDS} from './preview-classes.js';
const EVENTS=Object.freeze(['erased-name','shadowless-prisoner','root-offering','broken-oath','marrow-memory']);
const FIELDS=Object.freeze({rooms:AUTHORED_IDS,events:EVENTS,classes:PREVIEW_CLASS_IDS,finals:VICTORY_ENDINGS});
const FLAGS=['guardian','purified','testimony'];
const known=(v,ids)=>Array.isArray(v)&&v.length<=ids.length&&new Set(v).size===v.length&&v.every(x=>ids.includes(x));
const ordered=(ids,values)=>ids.filter(id=>values.includes(id));
const blank=()=>({version:1,rooms:[],events:[],classes:[],finals:[],guardian:false,purified:false,testimony:false});
export const legacyOptIn=(search='')=>new URLSearchParams(search).get('authored')==='14';
export function validLegacyState(run){return run.legacyVersion===undefined||run.legacyVersion===1&&run.endingsVersion===1;}
export function validLegacyHistory(value){
 return !!value&&typeof value==='object'&&!Array.isArray(value)&&value.version===1&&
 Object.keys(value).length===8&&Object.entries(FIELDS).every(([k,ids])=>known(value[k],ids))&&FLAGS.every(k=>typeof value[k]==='boolean');
}
export function legacyFacts(meta){
 const value=validLegacyHistory(meta?.legacy)?meta.legacy:blank(),result=blank();
 for(const [k,ids] of Object.entries(FIELDS))result[k]=ordered(ids,value[k]);
 for(const k of FLAGS)result[k]=value[k];
 // Prior history can prove outcomes from lifetime counters and retained records only.
 for(const id of VICTORY_ENDINGS)if(Number.isSafeInteger(meta?.[id])&&meta[id]>0&&!result.finals.includes(id))result.finals.push(id);
 for(const record of meta?.records||[])if(VICTORY_ENDINGS.includes(record.outcome)){
  if(!result.finals.includes(record.outcome))result.finals.push(record.outcome);
  if(PREVIEW_CLASS_IDS.includes(record.classId)&&!result.classes.includes(record.classId))result.classes.push(record.classId);
 }
 for(const [k,ids] of Object.entries(FIELDS))result[k]=ordered(ids,result[k]);
 return result;
}
export function advanceLegacy(meta,run){
 const result=legacyFacts(meta);
 if(VICTORY_ENDINGS.includes(run.previewOutcome)){
  result.finals.push(run.previewOutcome);result.classes.push(run.hero.classId);
 }
 if(run.legacyVersion===1){
  result.rooms.push(...(run.memoryDiscoveries||[]).map(x=>x.room));
  result.events.push(...(run.roomEventHistory||[]).filter(x=>x.choice!=='skip').map(x=>x.id));
  result.guardian||=run.guardianOutcome?.status==='defeated';
  result.purified||=(run.purifications||[]).length>0;
  result.testimony||=(run.roomEventHistory||[]).some(x=>['restore','record','testify','witness','preserve'].includes(x.choice));
 }
 for(const [k,ids] of Object.entries(FIELDS))result[k]=ordered(ids,result[k]);
 return result;
}
const DOSSIERS=Object.freeze([
 {id:'first-name',title:'O Nome que Retorna',requirement:'Concluir uma expedição vitoriosa.',text:'Uma vitória não encerra a história dos ossos. As Crônicas preservam a decisão de quem retornou.',test:f=>f.finals.length>0},
 {id:'cartographer',title:'Cartografia dos Ossos',requirement:'Descobrir as seis salas especiais em expedições concluídas.',text:'Cada câmara é uma forma de recordar o passado. Juntas, revelam que o subterrâneo guarda mais de uma história.',test:f=>f.rooms.length===AUTHORED_IDS.length},
 {id:'voices',title:'Arquivo das Vozes',requirement:'Resolver os cinco encontros, sem apenas recusá-los.',text:'As vozes dos ossos não constituem um único testemunho. Preservar suas diferenças é também preservar a memória.',test:f=>f.events.length===EVENTS.length},
 {id:'witness',title:'Testemunho dos Esquecidos',requirement:'Preservar pelo menos um testemunho ou possibilidade.',text:'O que foi raspado de um registro ainda pode sobreviver na palavra de outros.',test:f=>f.testimony},
 {id:'guardian',title:'O Último Juramento',requirement:'Derrotar o Custódio em uma expedição concluída.',text:'O compromisso permanece quando desaparece a autoridade que o exigiu.',test:f=>f.guardian},
 {id:'purification',title:'A Palavra Restituída',requirement:'Purificar a Dívida do Nome em um altar.',text:'O preço da palavra pode ser reduzido, mas a lembrança do ato não é apagada.',test:f=>f.purified},
 {id:'three-paths',title:'Três Caminhos pelos Ossos',requirement:'Vencer com as três classes.',text:'Vigia, Arcanista e Errante carregam tradições distintas. Nenhuma delas possui sozinha a história da Carcaça.',test:f=>f.classes.length===PREVIEW_CLASS_IDS.length},
 {id:'five-endings',title:'Os Nomes que Restam',requirement:'Alcançar os cinco finais em expedições diferentes.',text:'As Crônicas não elegem uma única história obrigatória. Guardam as possibilidades que os viajantes realizaram.',test:f=>f.finals.length===VICTORY_ENDINGS.length}
]);
export function legacyProjection(meta){
 const facts=legacyFacts(meta),dossiers=DOSSIERS.map(({test,text,...d})=>{const unlocked=test(facts);return {...d,unlocked,text:unlocked?text:null};});
 return {facts,dossiers,unlocked:dossiers.filter(d=>d.unlocked).length};
}
