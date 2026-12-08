import {packCanGain} from './preview-pack.js';
/* P6E.2b — deterministic, explicit room encounters; no RNG or turn simulation. */
import {annotatePoliticalChoices,decisionConsequences} from './preview-politics.js';
import {voiceEnabled,voiceProjection,resolveVoice,voiceTerminalAllowed} from './preview-voices.js';
import {inkEnabled,inkProjection,resolveInk,narrativeEcho} from './preview-narrative.js';
import {guardianSpawn,summonGuardian,GUARDIAN_NAME,GUARDIAN_REWARD} from './preview-guardian.js';
const def=(id,room,title,text,options)=>Object.freeze({id,room,title,text,options:Object.freeze(options.map(Object.freeze))});
const opt=(id,title,cost,benefit)=>({id,title,cost:Object.freeze(cost),benefit:Object.freeze(benefit)});
const defs=[
 def('erased-name','funerary-archive','O Nome Riscado','Uma inscrição raspada ainda retém uma centelha. O que merece sobreviver?',[
  opt('restore','Restaurar a inscrição',{mana:4},{coins:12}),
  opt('erase','Apagar o vestígio',{coins:8},{mana:6})]),
 def('shadowless-prisoner','sealed-prison','O Prisioneiro sem Sombra','Uma voz atravessa as grades de osso. Não há corpo visível; há apenas uma dívida que pede fim.',[
  opt('release','Romper o selo',{coins:8},{potions:1}),
  opt('question','Interrogar o eco',{mana:3},{coins:9})]),
 def('root-offering','root-sanctuary','A Oferenda da Raiz','As raízes inscritas pedem uma oferenda. Nada cresce sem consumir alguma coisa.',[
  opt('vitality','Oferecer âmbar à Raiz',{coins:10},{hp:14}),
  opt('clarity','Derramar uma poção no osso',{potions:1},{mana:6,hp:6})]),
 def('broken-oath','bone-arena','O Juramento Partido','O círculo de duelo exige um tributo antes de reconhecer seu juramento. Não há adversário material.',[
  opt('blood','Jurar pelo sangue',{hp:5},{coins:15}),
  opt('focus','Jurar pela palavra',{mana:5},{potions:1})]),
 def('marrow-memory','fractured-ossuary','A Memória da Medula','Uma lembrança fossilizada pulsa sob a superfície. Absorvê-la exige pagar com algo de si.',[
  opt('absorb','Absorver a lembrança',{hp:6},{mana:8}),
  opt('distill','Destilar o fragmento',{mana:4},{coins:12})])
];
export const ROOM_EVENTS=Object.freeze(Object.fromEntries(defs.map(d=>[d.id,d])));
const byRoom=Object.freeze(Object.fromEntries(defs.map(d=>[d.room,d])));
const lookup=id=>Object.hasOwn(ROOM_EVENTS,id)?ROOM_EVENTS[id]:null;
const inRoom=(r,p)=>!!(r&&p&&p.x>=r.x&&p.x<r.x+r.w&&p.y>=r.y&&p.y<r.y+r.h);
const currentRoom=run=>run.rooms?.find(r=>r.authored&&inRoom(r,run.hero));
const onFloor=run=>run.roomEventHistory?.some(h=>h.floor===run.floor);
const otherChoice=run=>!!(run.pendingTalentChoices?.length||run.pendingRelicOffer||run.pendingShrineChoice||run.pendingShop||run.pendingStairs||run.pendingFinalChoice);
export function roomEventsOptIn(search=''){return new URLSearchParams(search).get('authored')==='3';}
export function activeRoomEvent(run){
 const r=currentRoom(run),d=lookup(run.pendingRoomEvent);
 if(!(run.roomEventsVersion===1&&d&&r?.authored===d.room&&!onFloor(run)))return null;
 const voice=voiceProjection(run);if(voice)return {...d,text:voice.text};
 const ink=inkProjection(run);
 if(ink)return {...d,text:ink.text};
 return d.id==='shadowless-prisoner'?{...d,text:d.text+narrativeEcho(run)}:d;
}
export function roomEventAvailable(run){
 const r=currentRoom(run);
 return run.roomEventsVersion===1&&!run.over&&r&&Object.hasOwn(byRoom,r.authored)&&!onFloor(run)?byRoom[r.authored]:null;
}
export function tryOpenRoomEvent(run){
 if(run.pendingRoomEvent||otherChoice(run))return {status:'room-event-unavailable'};
 const d=roomEventAvailable(run);
 if(!d)return {status:'room-event-unavailable'};
 const room=currentRoom(run);
 if(run.enemies.some(e=>e.hp>0&&(inRoom(room,e)||Math.abs(e.x-run.hero.x)+Math.abs(e.y-run.hero.y)<=3)))return {status:'room-event-danger'};
 run.pendingRoomEvent=d.id;
 if(inkEnabled(run)&&d.id==='erased-name')run.inkState.pending=[];
 if(voiceEnabled(run,d.id))run.voiceState.pending=[];
 return {status:'room-event-opened',event:activeRoomEvent(run)};
}
const labels={hp:'PV',mana:'foco',coins:'âmbar',potions:'poção(ões)'};
const describe=(v,sign)=>Object.entries(v).map(([k,n])=>sign+n+' '+labels[k]).join(' · ');
const canPay=(hero,cost)=>Object.entries(cost).every(([k,n])=>Number.isSafeInteger(hero[k])&&hero[k]>=n+(k==='hp'?1:0));
const gain=(hero,k,n)=>k==='hp'?Math.max(0,Math.min(n,hero.maxhp-hero.hp)):k==='mana'?Math.max(0,Math.min(n,hero.maxmana-hero.mana)):n;
export function roomEventChoices(run){
 const d=activeRoomEvent(run);if(!d)return [];
 const voice=voiceProjection(run);if(voice)return annotatePoliticalChoices(run,d.id,voice.choices);
 const ink=inkProjection(run);if(ink)return annotatePoliticalChoices(run,d.id,ink.choices);
 return [...d.options.map(o=>{
  const actual=Object.fromEntries(Object.entries(o.benefit).map(([k,n])=>[k,gain(run.hero,k,n)]));
  const available=canPay(run.hero,o.cost)&&packCanGain(run.hero,(actual.potions||0)-(o.cost.potions||0))&&Object.values(actual).some(n=>n>0);
  return {type:'ROOM_EVENT_CHOOSE',id:o.id,title:o.title,desc:describe(o.cost,'−')+' → '+describe(actual,'+')+(available?'':' · Indisponível (recursos insuficientes ou benefício cheio).'),available};
 }),...(d.id==='broken-oath'&&run.guardianVersion===1&&run.floor>=2&&run.floor<=4&&!run.guardianOutcome?[{type:'ROOM_EVENT_CHOOSE',id:'challenge',title:'Desafiar '+GUARDIAN_NAME,desc:'Invoca um adversário opcional. Vitória: '+GUARDIAN_REWARD.xp+' XP e '+GUARDIAN_REWARD.gold+' âmbar. Ataques anunciados; pode fugir. '+(guardianSpawn(run)?'':'Sem espaço seguro para invocar.'),available:!!guardianSpawn(run)}]:[]),{type:'ROOM_EVENT_SKIP',title:'Recusar e seguir',desc:'Nenhum custo ou ganho. Encerra o encontro neste estrato.',available:true}];
}
export function resolveRoomEvent(run,choice){
 const consequences=decisionConsequences(run,run.pendingRoomEvent,choice);
 const result=resolveRoomEventBase(run,choice);
 if(result.status==='room-event-resolved'&&consequences){
  if(consequences.bonus)run.hero.coins+=consequences.bonus;
  if(consequences.text)result.message+=' '+consequences.text+'.';
 }
 return result;
}
function resolveRoomEventBase(run,choice){
 const d=activeRoomEvent(run);
 if(!d||run.over||otherChoice(run))return {status:'room-event-unavailable'};
 if(inkEnabled(run)&&d.id==='erased-name')return resolveInk(run,choice);
 if(voiceEnabled(run,d.id))return resolveVoice(run,choice);
 if(choice==='challenge'){
  if(d.id!=='broken-oath'||!summonGuardian(run))return {status:'room-event-unavailable'};
  run.roomEventHistory.push({floor:run.floor,id:d.id,choice});run.pendingRoomEvent=null;
  return {status:'room-event-resolved',message:GUARDIAN_NAME+' aceita o desafio. O duelo começa na próxima ação.'};
 }
 if(choice!=='skip'){
  const o=d.options.find(x=>x.id===choice);
  if(!o)return {status:'invalid-room-event-choice'};
  const hero=run.hero;
  if(!canPay(hero,o.cost))return {status:'room-event-insufficient'};
  if(!packCanGain(hero,(o.benefit.potions||0)-(o.cost.potions||0)))return {status:'room-event-full'};
  const benefits=Object.entries(o.benefit).map(([k,n])=>[k,gain(hero,k,n)]);
  if(!benefits.some(([,n])=>n>0))return {status:'room-event-full'};
  for(const [k,n] of Object.entries(o.cost))hero[k]-=n;
  for(const [k,n] of benefits)hero[k]+=n;
 }
 run.roomEventHistory.push({floor:run.floor,id:d.id,choice});
 run.pendingRoomEvent=null;
 return {status:'room-event-resolved',message:d.title+': '+(choice==='skip'?'você deixa o eco para trás.':d.options.find(o=>o.id===choice).title+'.')};
}
// Optional state: old saves must not be silently enrolled in the experiment.
export function validRoomEventState(run){
 if(run.roomEventsVersion===undefined)return run.roomEventHistory===undefined&&run.pendingRoomEvent===undefined;
 if(run.roomEventsVersion!==1||run.livingRoomsVersion!==1||!Array.isArray(run.roomEventHistory)||run.roomEventHistory.length>5)return false;
 const floors=new Set();
 for(const h of run.roomEventHistory){
  const d=lookup(h?.id);
  if(!d||!Number.isInteger(h.floor)||h.floor<1||h.floor>run.floor||floors.has(h.floor)||!(h.choice==='skip'||d.options.some(o=>o.id===h.choice)||voiceTerminalAllowed(run,d.id,h.choice)||(h.choice==='record'&&d.id==='erased-name'&&inkEnabled(run))||(h.choice==='challenge'&&d.id==='broken-oath'&&run.guardianVersion===1&&h.floor>=2&&h.floor<=4)))return false;
  floors.add(h.floor);
 }
 if(run.pendingRoomEvent===null)return true;
 return !!(typeof run.pendingRoomEvent==='string'&&!run.over&&activeRoomEvent(run)&&!otherChoice(run));
}
