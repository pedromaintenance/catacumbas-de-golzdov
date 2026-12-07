/* P6F.2c — independent political relations and Name Debt, derived from actual choices. */
export const FACTIONS=Object.freeze({court:'Corte das Sombras',resistance:'Resistência da Carcaça',yokai:'Guardiões da Palavra Antiga'});
export const PURIFY_COST=12;
export const SUPPORT_COINS=2;
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const rule=(relations,debt=0,favor=null,cause='')=>Object.freeze({relations:Object.freeze(relations),debt,favor,cause});
const RULES=Object.freeze({
 'erased-name':Object.freeze({
  restore:rule({court:-1,resistance:1,yokai:1},0,'resistance','Preservou um nome suprimido pela ordem da Corte.'),
  record:rule({court:-1,resistance:1},0,'resistance','Preservou testemunho fora do registro oficial.'),
  erase:rule({court:1,resistance:-1,yokai:-1},2,'court','Suprimiu um vestígio e apropriou-se de sua centelha.')}),
 'shadowless-prisoner':Object.freeze({
  release:rule({court:-1,resistance:1},0,'resistance','Rompeu um selo de custódia.'),
  testify:rule({resistance:1,yokai:1},0,'resistance','Registrou o testemunho sem reivindicar domínio.')}),
 'root-offering':Object.freeze({
  vitality:rule({yokai:1},0,'yokai','Ofereceu recursos à Raiz.'),
  clarity:rule({yokai:1},0,'yokai','Participou do rito da Raiz.'),
  remember:rule({yokai:1},0,'yokai','Honrou o fundamento.')}),
 'broken-oath':Object.freeze({
  blood:rule({},1,null,'Firmou o juramento sacrificial com o próprio sangue.'),
  focus:rule({yokai:1},0,'yokai','Firmou compromisso pela palavra.'),
  witness:rule({resistance:1},0,'resistance','Preservou o compromisso, não a autoridade que o impôs.')}),
 'marrow-memory':Object.freeze({
  absorb:rule({},2,null,'Incorporou uma lembrança sem seu consentimento ritual.'),
  distill:rule({},1,null,'Destilou uma lembrança, consumindo parte de sua forma.'),
  preserve:rule({yokai:1},0,'yokai','Preservou uma possibilidade do Sonho.')})
});
const neutral=rule({});
function lookup(id,choice){return Object.hasOwn(RULES,id)&&Object.hasOwn(RULES[id],choice)?RULES[id][choice]:neutral;}
export const politicsOptIn=(search='')=>new URLSearchParams(search).get('authored')==='11';
export function debtTier(n){return n===0?{name:'Nome íntegro',bonus:0}:n<=2?{name:'Ecos',bonus:1}:n<=4?{name:'Manifestações',bonus:2}:{name:'Nome reclamado',bonus:3};}
function evaluate(run){
 const relations={court:0,resistance:0,yokai:0};let debt=0;
 const causes=[],purifications=Array.isArray(run.purifications)?run.purifications:[];
 const entries=run.roomEventHistory||[];
 const clean=p=>{const before=debt;debt=Math.max(0,debt-2);causes.push({floor:p.floor,cause:'Purificação no altar',debt:debt-before,relations:{}});};
 for(let floor=1;floor<=run.floor;floor++){
  const p=purifications.find(x=>x?.floor===floor),h=entries.find(x=>x?.floor===floor);
  if(p&&!p.afterEvent)clean(p);
  if(h){
   const d=lookup(h.id,h.choice),before=debt,changes={};
   for(const [k,v] of Object.entries(d.relations)){const old=relations[k];relations[k]=clamp(old+v,-3,3);changes[k]=relations[k]-old;}
   debt=clamp(debt+d.debt,0,6);
   if(d.cause)causes.push({floor,cause:d.cause,debt:debt-before,relations:changes});
  }
  if(p&&p.afterEvent)clean(p);
 }
 return {relations,debt,causes,...debtTier(debt)};
}
export function politicsProjection(run){return run?.politicsVersion===1?evaluate(run):null;}
const signed=n=>(n>0?'+':'')+n;
export function decisionConsequences(run,id,choice){
 const state=politicsProjection(run);if(!state)return null;
 const d=lookup(id,choice),relations={};
 for(const [k,n] of Object.entries(d.relations)){const delta=clamp(state.relations[k]+n,-3,3)-state.relations[k];if(delta)relations[k]=delta;}
 const debt=clamp(state.debt+d.debt,0,6),bonus=d.favor&&state.relations[d.favor]>=1?SUPPORT_COINS:0;
 const parts=Object.entries(relations).map(([k,n])=>FACTIONS[k]+' '+signed(n));
 if(d.debt)parts.push('Dívida '+state.debt+'→'+debt+' ('+debtTier(debt).name+'); habilidades +'+debtTier(debt).bonus+' dano por acerto / ataques arcanos recebidos +'+debtTier(debt).bonus);
 if(bonus)parts.push('Apoio de '+FACTIONS[d.favor]+': +'+bonus+' âmbar');
 return {relations,debt:debt-state.debt,bonus,cause:d.cause,text:parts.join(' · ')};
}
export function annotatePoliticalChoices(run,id,choices){
 if(run.politicsVersion!==1)return choices;
 return choices.map(c=>{
  const d=decisionConsequences(run,id,c.id||'skip');
  return d?.text?{...c,desc:c.desc+' · '+d.text}:c;
 });
}
export function debtSkillDamage(run,damage,source){
 return source==='skill'&&damage>0?damage+(politicsProjection(run)?.bonus||0):damage;
}
export function debtEnemyDamage(run,enemy,damage){
 return damage>0&&['kappa','specter'].includes(enemy?.type)?damage+(politicsProjection(run)?.bonus||0):damage;
}
export function purificationChoice(run){
 const p=politicsProjection(run);if(!p||!p.debt)return null;
 const available=run.hero.coins>=PURIFY_COST&&!run.purifications.some(x=>x.floor===run.floor);
 return {type:'CHOOSE_SHRINE',id:'purify',title:'✧ PURIFICAR O NOME',desc:'−'+PURIFY_COST+' âmbar · Dívida '+p.debt+'→'+Math.max(0,p.debt-2)+'; abdica da outra bênção do altar.'+(available?'':' · Indisponível.'),available};
}
export function purifyDebt(run){
 const choice=purificationChoice(run);
 if(!choice?.available||!run.pendingShrineChoice||!run.altarUsed||!run.shrine||run.hero.x!==run.shrine.x||run.hero.y!==run.shrine.y)return false;
 run.hero.coins-=PURIFY_COST;
 run.purifications.push({floor:run.floor,afterEvent:run.roomEventHistory.some(h=>h.floor===run.floor)});
 return true;
}
export function validPoliticsState(run){
 if(run.politicsVersion===undefined)return run.purifications===undefined;
 if(run.politicsVersion!==1||run.voicesVersion!==1||!Array.isArray(run.purifications)||run.purifications.length>5)return false;
 let last=0;
 for(const p of run.purifications){
  if(!p||!Number.isInteger(p.floor)||p.floor<=last||p.floor>run.floor||typeof p.afterEvent!=='boolean'||
   (p.afterEvent&&!run.roomEventHistory.some(h=>h.floor===p.floor))||
   (p.floor===run.floor&&(!run.altarUsed||run.pendingShrineChoice)))return false;
  const before={...run,floor:p.floor,purifications:run.purifications.filter(x=>x.floor<p.floor),roomEventHistory:run.roomEventHistory.filter(h=>h.floor<p.floor||(p.afterEvent&&h.floor===p.floor))};
  if(!evaluate(before).debt)return false;
  last=p.floor;
 }
 return true;
}
