/* P6F.1 — deterministic reconstruction of a bounded Ink choice path.
 * Ink supplies text/branches; typed rules below are the only resource authority.
 */
import {Story} from 'inkjs';
import compiled from './narrative/erased-name.generated.json' with {type:'json'};
const ORDER=Object.freeze({entry:Object.freeze(['restore','investigate','erase','skip']),investigation:Object.freeze(['restore','record','erase','skip'])});
const RULES=Object.freeze({
 restore:Object.freeze({cost:{mana:4},benefit:{coins:12}}),
 record:Object.freeze({cost:{mana:2},benefit:{coins:6}}),
 erase:Object.freeze({cost:{coins:8},benefit:{mana:6}}),
 skip:Object.freeze({cost:{},benefit:{}})
});
const labels={mana:'foco',coins:'âmbar'};
const validPending=p=>Array.isArray(p)&&(p.length===0||(p.length===1&&p[0]==='investigate'));
const validDone=p=>Array.isArray(p)&&((p.length===1&&['restore','erase','skip'].includes(p[0]))||(p.length===2&&p[0]==='investigate'&&Object.hasOwn(RULES,p[1])));
export function narrativeOptIn(search=''){return new URLSearchParams(search).get('authored')==='8';}
export function inkEnabled(run){return run?.narrativeVersion===1;}
function read(story){
 const lines=[],tags=[];
 let count=0;
 while(story.canContinue){
  if(++count>32)throw Error('Ink: narrative exceeds line limit');
  lines.push(story.Continue().trim());tags.push(...(story.currentTags||[]));
 }
 return {text:lines.filter(Boolean).join('\n'),tags};
}
export function inkReplay(path){
 if(!validPending(path)&&!validDone(path))throw Error('Ink: invalid choice path');
 const story=new Story(compiled);
 let node=read(story),stage='entry';
 for(const id of path){
  if(!ORDER[stage]||!node.tags.includes('stage:'+stage)||story.currentChoices.length!==ORDER[stage].length)throw Error('Ink: invalid stage contract');
  const i=ORDER[stage].indexOf(id);if(i<0)throw Error('Ink: invalid choice');
  story.ChooseChoiceIndex(i);node=read(story);
  if(id==='investigate')stage='investigation';
  else{
   if(!node.tags.includes('outcome:'+id)||story.currentChoices.length)throw Error('Ink: invalid terminal contract');
   return {text:node.text,outcome:id,choices:[]};
  }
 }
 if(!node.tags.includes('stage:'+stage)||story.currentChoices.length!==ORDER[stage].length)throw Error('Ink: invalid stage contract');
 return {text:node.text,outcome:null,choices:story.currentChoices.map((c,i)=>({id:ORDER[stage][i],title:c.text}))};
}
function amounts(hero,id){
 const r=RULES[id],actual=Object.fromEntries(Object.entries(r.benefit).map(([k,n])=>[k,k==='mana'?Math.max(0,Math.min(n,hero.maxmana-hero.mana)):n]));
 const pay=Object.entries(r.cost).every(([k,n])=>Number.isSafeInteger(hero[k])&&hero[k]>=n);
 return {r,actual,available:pay&&(id==='skip'||Object.values(actual).some(n=>n>0)),pay};
}
export function inkProjection(run){
 if(!inkEnabled(run)||run.pendingRoomEvent!=='erased-name'||!validPending(run.inkState?.pending))return null;
 const state=inkReplay(run.inkState.pending);
 return {...state,choices:state.choices.map(c=>{
  if(c.id==='investigate')return {...c,type:'ROOM_EVENT_CHOOSE',desc:'Examinar sem custo; abre uma nova decisão.',available:true};
  const a=amounts(run.hero,c.id);
  const fmt=(o,s)=>Object.entries(o).map(([k,n])=>s+n+' '+labels[k]).join(' · ');
  return {...c,type:c.id==='skip'?'ROOM_EVENT_SKIP':'ROOM_EVENT_CHOOSE',desc:c.id==='skip'?'Encerra sem custo ou ganho.':fmt(a.r.cost,'−')+' → '+fmt(a.actual,'+')+(a.available?'':' · Indisponível.'),available:a.available};
 })};
}
export function resolveInk(run,id){
 const p=inkProjection(run);if(!p)return {status:'room-event-unavailable'};
 const choice=p.choices.find(c=>c.id===id);
 if(!choice)return {status:'invalid-room-event-choice'};
 const path=[...run.inkState.pending,id],next=inkReplay(path);
 if(id==='investigate'){
  run.inkState.pending=path;
  return {status:'room-event-advanced',message:next.text};
 }
 const a=amounts(run.hero,id);
 if(!a.available)return {status:a.pay?'room-event-full':'room-event-insufficient'};
 // No mutation until the complete Ink terminal and all resource constraints are validated.
 for(const [k,n] of Object.entries(a.r.cost))run.hero[k]-=n;
 for(const [k,n] of Object.entries(a.actual))run.hero[k]+=n;
 run.inkState.history.push({floor:run.floor,path});
 run.inkState.pending=null;
 run.roomEventHistory.push({floor:run.floor,id:'erased-name',choice:id});
 run.pendingRoomEvent=null;
 return {status:'room-event-resolved',message:next.text};
}
export function narrativeEcho(run){
 const path=run.inkState?.history?.at(-1)?.path;
 if(!inkEnabled(run)||!path)return '';
 return ({restore:' A voz reconhece a inscrição que você restaurou.',record:' A voz reconhece o testemunho que você registrou.',erase:' A voz pergunta por que a última centelha foi apagada.',skip:' A voz percebe que você deixou o nome intocado.'})[path.at(-1)]||'';
}
export function validNarrativeState(run){
 if(run.narrativeVersion===undefined)return run.inkState===undefined;
 if(run.narrativeVersion!==1||run.directorVersion!==1||!run.inkState||!Array.isArray(run.inkState.history))return false;
 const s=run.inkState,h=run.roomEventHistory.filter(x=>x.id==='erased-name');
 if(s.history.length!==h.length||s.history.length>5)return false;
 if(!s.history.every((x,i)=>x&&x.floor===h[i].floor&&validDone(x.path)&&x.path.at(-1)===h[i].choice))return false;
 return run.pendingRoomEvent==='erased-name'?validPending(s.pending):s.pending===null;
}
