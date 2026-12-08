/* P6F.2e — conditional endings; derived from expedition history, never a forced alignment. */
import {politicsProjection} from './preview-politics.js';
export const EXTRA_ENDINGS=Object.freeze(['sonho','decreto','destruido']);
export const VICTORY_ENDINGS=Object.freeze(['luz','raiz',...EXTRA_ENDINGS]);
export const TERMINAL_OUTCOMES=Object.freeze(['death',...VICTORY_ENDINGS]);
export const endingsOptIn=(search='')=>new URLSearchParams(search).get('authored')==='13';
export const EXTRA_ENDING_COPY=Object.freeze({
 sonho:Object.freeze({icon:'夢',label:'RECUPERAR O SONHO',description:'Preservar a possibilidade de uma ordem ainda não escrita.',kicker:'VITÓRIA · O SONHO RECUPERADO',title:'O futuro não está gravado.',story:'Você recusa escrever sozinho o destino da Carcaça. Os testemunhos e possibilidades preservados atravessam a superfície. Em assembleias, os povos livres poderão imaginar outras formas de viver.',after:'A disputa continua. O futuro não é uma promessa cumprida, mas uma possibilidade aberta.'}),
 decreto:Object.freeze({icon:'§',label:'ENTREGAR O NOME À CORTE',description:'Submeter o poder de nomear à autoridade aristocrática.',kicker:'VITÓRIA · O DECRETO DA CORTE',title:'O registro recebe um novo selo.',story:'A inscrição retorna à Corte das Sombras. Seus escribas reivindicam a autoridade de reconhecer nomes e apagar aqueles que contestam sua ordem. Seu serviço é reconhecido, mas a palavra comum permanece cativa.',after:'A resistência não desaparece. Outros ainda disputarão aquilo que a Corte declara possuir.'}),
 destruido:Object.freeze({icon:'名',label:'DESTRUIR O NOME',description:'Desfazer a inscrição original e renunciar ao instrumento de domínio.',kicker:'VITÓRIA · O NOME DESTRUÍDO',title:'O osso perde a palavra.',story:'Você rompe a inscrição que todos disputavam. O poder que poderia ser revelado, protegido ou apropriado deixa de existir naquela forma. Os nomes dos vivos não desaparecem; o que se perde é o instrumento sepultado.',after:'A destruição não resolve a guerra nem restitui por si só as memórias apagadas.'})
});
export function endingOptions(run){
 const base=[{id:'luz',available:true,requirement:''},{id:'raiz',available:true,requirement:''}];
 if(run?.endingsVersion!==1)return base;
 const p=politicsProjection(run);if(!p)return base;
 const h=run.roomEventHistory||[],has=choice=>h.some(v=>v.choice===choice);
 const memory=has('preserve')||(p.relations.yokai>=2&&['restore','record','testify','witness'].some(has));
 return [...base,
  {id:'sonho',available:memory,requirement:'Preservar a possibilidade do Sonho, ou ter relação Yokai ≥ +2 e um testemunho preservado.'},
  {id:'decreto',available:p.relations.court>=1,requirement:'Relação com a Corte ≥ +1.'},
  {id:'destruido',available:p.debt>=3||run.hero.relics.includes('omen'),requirement:'Dívida do Nome ≥ 3 ou Nome Roubado equipado.'}];
}
export function endingEligible(run,id){return endingOptions(run).some(o=>o.id===id&&o.available);}
export function endingEpilogue(run){
 if(run?.endingsVersion!==1||!VICTORY_ENDINGS.includes(run.previewOutcome))return '';
 const p=politicsProjection(run),h=run.roomEventHistory||[],parts=[];
 if(h.some(v=>['restore','record','testify','witness','preserve'].includes(v.choice)))parts.push('Os testemunhos preservados sobrevivem à sua decisão.');
 if(h.some(v=>v.id==='shadowless-prisoner'&&v.choice==='release'))parts.push('A voz libertada do cárcere já não depende do selo.');
 if(run.guardianOutcome?.status==='defeated')parts.push('O último Custódio deixou seu posto.');
 if(p.debt>0)parts.push('A Dívida do Nome ('+p.debt+'/6) acompanha seu retorno.');
 if(p.relations.resistance>=1)parts.push('Seus compromissos com a Resistência serão lembrados.');
 if(p.relations.court>=1)parts.push('A Corte conserva o registro de seus serviços.');
 if(p.relations.yokai>=1)parts.push('Os Guardiões reconhecem seus vínculos com a Palavra Antiga.');
 return parts.join(' ');
}
export function validEndingsState(run){
 if(run.endingsVersion===undefined)return !EXTRA_ENDINGS.includes(run.previewOutcome);
 if(run.endingsVersion!==1||run.scribeVersion!==1||![null,'death','decision',...VICTORY_ENDINGS].includes(run.previewOutcome))return false;
 if(VICTORY_ENDINGS.includes(run.previewOutcome))return run.floor===5&&run.over===true&&run.bossDown===true&&!run.pendingFinalChoice&&endingEligible(run,run.previewOutcome);
 if(run.previewOutcome==='decision'||run.pendingFinalChoice)return run.floor===5&&run.over===true&&run.bossDown===true&&run.pendingFinalChoice===true&&run.previewOutcome==='decision';
 return true;
}
