/* P6G.3 — optional Resistance contracts, derived objectives and bounded legacy. */
const define=(id,title,objective,room,first,last)=>Object.freeze({id,title,objective,room,first,last});
export const CONTRACTS=Object.freeze([
 define('names','Os Nomes dos Esquecidos','Preservar a inscrição ou registrar um testemunho.','funerary-archive',1,5),
 define('chains','Romper as Correntes','Libertar o Prisioneiro sem Sombra.','sealed-prison',1,5),
 define('jailer','O Último Carcereiro','Derrotar o Custódio dos Juramentos Mortos.','bone-arena',2,4),
 define('ancestors','A Palavra dos Ancestrais','Realizar uma oferenda ou honrar a Raiz.','root-sanctuary',1,5),
 define('monopoly','Contra o Monopólio dos Nomes','Derrotar o Escrivão e escolher um final diferente do Decreto da Corte.',null,5,5)
]);
const IDS=CONTRACTS.map(c=>c.id);
const STATUSES=['completed','failed','unavailable'];
export const contractsOptIn=(search='')=>new URLSearchParams(search).get('authored')==='16';
export const contractById=id=>CONTRACTS.find(c=>c.id===id)||null;
export function initContract(run,id=null){
 if(run.contractVersion!==undefined||run.turn!==0||id!==null&&!contractById(id))throw Error('Contrato inválido ou já definido.');
 run.contractVersion=1;run.contractId=id;
}
function fulfilled(run,id){
 const h=run.roomEventHistory||[],has=(event,choices)=>h.some(x=>x.id===event&&choices.includes(x.choice));
 if(id==='names')return has('erased-name',['restore','record'])||has('shadowless-prisoner',['testify'])||has('broken-oath',['witness']);
 if(id==='chains')return has('shadowless-prisoner',['release']);
 if(id==='jailer')return run.guardianOutcome?.status==='defeated';
 if(id==='ancestors')return has('root-offering',['vitality','clarity','remember']);
 if(id==='monopoly')return run.bossDown===true&&run.over===true&&!run.pendingFinalChoice&&['luz','raiz','sonho','destruido'].includes(run.previewOutcome);
 return false;
}
const reports=(run,c)=>run.directorHistory.filter(h=>h.floor>=c.first&&h.floor<=c.last);
export function contractPriority(run){
 const c=run.contractVersion===1&&contractById(run.contractId);
 if(!c?.room||run.floor<c.first||run.floor>c.last||fulfilled(run,c.id)||reports(run,c).some(h=>h.room===c.room))return null;
 return c.room;
}
export function contractProjection(run){
 const c=run?.contractVersion===1&&contractById(run.contractId);if(!c)return null;
 const complete=fulfilled(run,c.id),terminal=run.over&&!run.pendingFinalChoice;
 // No current-floor spoilers: assess missed opportunity only after the window or terminal run.
 const offered=c.room&&reports(run,c).some(h=>h.room===c.room);
 const exhausted=reports(run,c).length===c.last-c.first+1&&(run.floor>c.last||terminal);
 const status=complete?'completed':c.room&&!offered&&exhausted?'unavailable':terminal?'failed':'active';
 return {id:c.id,title:c.title,objective:c.objective,status};
}
export function validContractState(run){
 if(run.contractVersion===undefined)return run.contractId===undefined;
 return run.contractVersion===1&&run.loadoutVersion===1&&(run.contractId===null||!!contractById(run.contractId));
}
export function validContractRecord(v){return !!v&&Object.keys(v).length===2&&!!contractById(v.id)&&STATUSES.includes(v.status);}
export function validContractCompletions(v){return Array.isArray(v)&&v.length<=IDS.length&&new Set(v).size===v.length&&v.every(id=>IDS.includes(id));}
export function contractCompletions(meta,record){
 const ids=validContractCompletions(meta?.contractCompletions)?meta.contractCompletions:[];
 return IDS.filter(id=>ids.includes(id)||record?.status==='completed'&&record.id===id);
}
export const contractStatusLabel=s=>({active:'Em andamento',completed:'Cumprido',failed:'Não cumprido',unavailable:'Sem oportunidade procedural'})[s]||'';
