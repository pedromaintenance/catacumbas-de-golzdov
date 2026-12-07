/* P6G.2 — alternate starting configurations, no inherited stat stacking. */
import {PREVIEW_CLASSES,PREVIEW_CLASS_IDS} from './preview-classes.js';
import {legacyFacts} from './preview-legacy.js';
const make=(id,classId,name,weapon,armor,delta,requirement,test)=>Object.freeze({id,classId,name,weapon,armor,delta:Object.freeze(delta),requirement,test});
const ALTERNATIVES=Object.freeze([
 make('bastion','vigia','Bastião das Costelas','Martelo de Vigília','Cota das Costelas',{hp:6,mana:-2,atk:-1,def:1},'Descobrir a Arena dos Juramentos Partidos.',f=>f.rooms.includes('bone-arena')),
 make('warhammer','vigia','Martelo do Juramento','Martelo de Ruptura','Cota do Duelista',{hp:-5,atk:2,def:-1},'Derrotar o Custódio.',f=>f.guardian),
 make('dream-reader','arcanista','Leitor de Sonhos','Cajado dos Vestígios','Manto Onírico',{hp:-5,mana:5,dodge:-2},'Preservar um testemunho ou possibilidade.',f=>f.testimony),
 make('light-scribe','arcanista','Escriba da Luz','Cajado de Luz','Manto de Laca Reforçado',{hp:5,mana:-5,def:1,dodge:-2},'Purificar a Dívida no altar.',f=>f.purified),
 make('precision','errante','Caçador de Precisão','Arco de Teixo Longo','Couro do Atirador',{hp:-6,atk:1,range:1,dodge:-6},'Descobrir o Cárcere das Costelas.',f=>f.rooms.includes('sealed-prison')),
 make('thorn-warden','errante','Guardião dos Espinhos','Arco de Raiz','Couro Entrançado',{hp:6,mana:3,atk:-1,range:-1,dodge:-5},'Descobrir o Santuário da Raiz Silente.',f=>f.rooms.includes('root-sanctuary'))
]);
const originals=PREVIEW_CLASS_IDS.map(classId=>make('standard',classId,'Configuração original',PREVIEW_CLASSES[classId].weapon,PREVIEW_CLASSES[classId].armor,{},'',()=>true));
export const loadoutsOptIn=(search='')=>new URLSearchParams(search).get('authored')==='15';
export function loadoutById(classId,id){return [...originals,...ALTERNATIVES].find(d=>d.classId===classId&&d.id===id)||null;}
export function loadoutOptions(meta){
 const facts=legacyFacts(meta);
 return [...originals,...ALTERNATIVES].map(({test,...d})=>{
  const k=PREVIEW_CLASSES[d.classId],stats=Object.fromEntries(['hp','mana','atk','def','range','dodge'].map(key=>[key,k[key]+(d.delta[key]||0)]));
  return {...d,stats,available:!!test(facts)};
 });
}
export function applyStartingLoadout(run,id='standard',meta={}){
 if(run.loadoutVersion!==undefined||run.turn!==0)throw Error('Configuração inicial já definida.');
 const choice=loadoutOptions(meta).find(d=>d.classId===run.hero.classId&&d.id===id);
 if(!choice?.available)throw Error('Configuração inicial indisponível.');
 const p=run.hero;
 // Set initial values exactly once, never add permanent bonuses at resume.
 Object.assign(p,choice.stats,{maxhp:choice.stats.hp,maxmana:choice.stats.mana,weapon:choice.weapon,armor:choice.armor,startingLoadout:id});
 run.loadoutVersion=1;
}
export function validLoadoutState(run){
 if(run.loadoutVersion===undefined)return run.hero?.startingLoadout===undefined;
 return run.loadoutVersion===1&&run.legacyVersion===1&&!!loadoutById(run.hero?.classId,run.hero?.startingLoadout);
}
