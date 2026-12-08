import {initCurse,descentRecovery} from './preview-curses.js';
import {placeMissionItem,collectMissionItem} from './preview-mission-items.js';
import {placeSpoilLoot,collectSpoilLoot} from './preview-spoil-loot.js';
import {initSpoils,spoilsEnabled,spoilsById,changeGear,useSpoil,spoilRarityName} from './preview-spoils.js';
/* P2B vertical slice: movimentação, ataque, espera, poção e turno inimigo.
 * Reutiliza o dispatcher/IA/RNG/combate da build principal.
 * Sem navegador, Phaser, timers, áudio ou storage; nunca avança no render.
 * P3B.3 traz o confronto final Luz/Raiz e encerramentos canônicos.
 */
import './world.js';
import {directFloor} from './preview-director.js';
import {recordDiscovery} from './preview-memory.js';
import {debtSkillDamage,debtEnemyDamage,purifyDebt} from './preview-politics.js';
import {scribeStep,finishScribe,SCRIBE_PATTERNS} from './preview-scribe.js';
import {EXTRA_ENDING_COPY} from './preview-conditional-endings.js';
import {applyStartingLoadout} from './preview-loadouts.js';
import {initContract} from './preview-contracts.js';
import {packEnabled,packCanGain,canDiscardPack} from './preview-pack.js';
import {isGuardian,guardianStep,guardianDefinitions,finishGuardian,abandonGuardian,GUARDIAN_NAME} from './preview-guardian.js';
import {assignFloorElite,eliteIncoming,eliteOutgoing,eliteDeath,eliteRewardDefinitions} from './preview-elites.js';
import {executeTacticalAction} from './preview-tactics.js';
import {roomEventAvailable,tryOpenRoomEvent,resolveRoomEvent} from './preview-room-events.js';
import {authoredRoomInfo,tryLivingRoom} from './preview-authored.js';
import '../../core/combat.js';
import '../../core/skills.js';
import '../../core/enemies.js';
import '../../core/turns.js';
import '../../core/actions.js';
import '../../core/defense.js';
import '../../core/loot.js';
import '../../core/rewards.js';
import '../../relic-effects.js';
import {createPreviewWorld,ENEMIES,WIDTH,HEIGHT} from './world.js';
import {PREVIEW_CLASSES} from './preview-classes.js';
import {beginPreviewLevelUp,choosePreviewTalent} from './preview-talents.js';
import {PREVIEW_RELICS,ensurePreviewRelicOffer,resolvePreviewRelicChoice,discardPreviewRelic,relicById} from './preview-relics.js';
import {buyPreviewShopGood,shopGood,sellPreviewSpoil} from './preview-shop.js';
import {beginPreviewFinalDecision,choosePreviewEnding,normalizePreviewEnding} from './preview-endings.js';
const host=typeof window!=='undefined'?window:globalThis;
const idx=(x,y)=>y*WIDTH+x;
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const cell=(run,x,y)=>x>0&&y>0&&x<WIDTH-1&&y<HEIGHT-1&&run.map[idx(x,y)]===1;
export function initialPreviewRun(seed=0x52c4a190,floor=1,classId='vigia',options={}){
 if(options.spoils===true)options={...options,pack:true};
 if(options.pack===true)options={...options,contracts:true};
 if(options.contracts===true)options={...options,loadouts:true};
 if(options.loadouts===true)options={...options,legacy:true};
 if(options.legacy===true)options={...options,endings:true};
 if(options.endings===true)options={...options,scribe:true};
 if(options.scribe===true)options={...options,politics:true};
 if(options.politics===true)options={...options,voices:true};
 if(options.voices===true)options={...options,memory:true};
 if(options.memory===true)options={...options,narrative:true};
 if(options.narrative===true)options={...options,director:true};
 const directed=options.director===true;
 if(directed)options={...options,guardian:true};
 const withEvents=options.roomEvents===true||options.tactics===true||options.elites===true||options.guardian===true;
 const {run}=createPreviewWorld(seed,floor,classId,directed?{...options,living:false,authored:false}:withEvents?{...options,living:true}:options);
 if(directed)run.livingRoomsVersion=1;
 if(withEvents){run.roomEventsVersion=1;run.roomEventHistory=[];run.pendingRoomEvent=null;}
 if(options.tactics===true||options.elites===true||options.guardian===true)run.tacticsVersion=1;
 if(options.elites===true||options.guardian===true){run.elitesVersion=1;if(!directed)assignFloorElite(run);}
 if(options.guardian===true){run.guardianVersion=1;run.guardianOutcome=null;}
 if(options.contracts===true)initContract(run,options.contractId??null);
 if(directed){run.directorVersion=1;run.directorHistory=[];directFloor(run);run.seen.fill(false);previewVisible(run);}
 if(options.narrative===true){run.narrativeVersion=1;run.inkState={pending:null,history:[]};}
 if(options.memory===true){run.memoryVersion=1;run.memoryDiscoveries=[];}
 if(options.voices===true){run.voicesVersion=1;run.voiceState={pending:null,history:[]};}
 if(options.politics===true){run.politicsVersion=1;run.purifications=[];}
 if(options.scribe===true){run.scribeVersion=1;run.scribeState=null;}
 if(options.endings===true)run.endingsVersion=1;
 if(options.legacy===true)run.legacyVersion=1;
 if(options.loadouts===true)applyStartingLoadout(run,options.loadout??'standard',options.legacyMeta??{});
 if(options.pack===true)run.hero.packVersion=1;
 if(options.spoils===true)initSpoils(run.hero);
 if(options.curseId!=null)initCurse(run,options.curseId);
 if(options.spoils===true&&[true,1,2].includes(options.spoilLoot)){run.spoilLootVersion=options.spoilLoot===2?2:1;placeSpoilLoot(run);}
 if(run.spoilLootVersion===2&&options.missionItems===true){run.missionItemVersion=1;run.missionItemFloor=null;placeMissionItem(run);}
 run.previewVersion=1;
 run.previewLog=['O '+PREVIEW_CLASSES[classId].name+' entra nas Costelas do Silêncio.'];
 run.previewOutcome=null;
 run.pendingTalentChoices=null;
 run.pendingShrineChoice=false;
 run.pendingStairs=false;
 run.pendingShop=false;
 run.pendingFinalChoice=false;
 return run;
}
// Saves P2B anteriores podiam conter PV=0 sem flag de encerramento.
export function normalizePreviewOutcome(run){
 if(!run||!run.hero)return false;
 if(run.hero.hp<=0){
  run.hero.hp=0;
  run.over=true;
  if(!run.previewOutcome)run.previewOutcome='death';
  return true;
 }
 return false;
}
export function previewVisible(run){
 const visible=host.GolzdovNavigation.visibleCells(run.map,WIDTH,HEIGHT,run.hero);
 for(const k of visible)run.seen[k]=true;
 return visible;
}
function note(run,message,events){
 if(!message)return;
 run.previewLog=(run.previewLog||[]).concat(message).slice(-7);
 events.push({type:'message',text:message});
}
// Presentation events only: snapshot the actual domain state, never infer from logs.
const FX_STATES=['stun','root','smolder','exposed'];
function emitChangedStates(enemy,before,events){
 if(!enemy||enemy.hp<=0)return;
 for(const state of FX_STATES)if((enemy[state]||0)>(before[state]||0))
  events.push({type:'arcane-state',state,x:enemy.x,y:enemy.y});
}
function stateSnapshot(enemy){
 return Object.fromEntries(FX_STATES.map(state=>[state,enemy?.[state]||0]));
}
function relicEvent(run,event,details,events){
 const p=run.hero;
 const ctx={run,hero:p,
  heal:n=>{p.hp=Math.min(p.maxhp,p.hp+n);},
  focus:n=>{p.mana=Math.min(p.maxmana,p.mana+n);},
  feedback:(message)=>note(run,message,events),
  damageEnemy:(enemy,damage,label,source)=>applyDamage(run,enemy,damage,label,events,source),
  ...details
 };
 const foe=ctx.enemy,states=stateSnapshot(foe);
 const before=[p.hp,p.mana,p.relicState?.echo,p.relicState?.ward,p.relicState?.fangTurn,ctx.damage];
 host.GolzdovRelicEffects?.dispatch(event,ctx);
 emitChangedStates(foe,states,events);
 const after=[p.hp,p.mana,p.relicState?.echo,p.relicState?.ward,p.relicState?.fangTurn,ctx.damage];
 if(before.some((v,i)=>v!==after[i])||(foe&&FX_STATES.some(s=>states[s]!== (foe[s]||0))))
  events.push({type:'arcane-relic',trigger:event,x:p.x,y:p.y});
 return ctx;
}
function applyDamage(run,enemy,damage,label,events,source='effect',critical=false){
 if(!enemy||enemy.hp<=0)return;
 const beforeHp=enemy.hp;
 const foe={id:enemy.id,enemyType:enemy.type,x:enemy.x,y:enemy.y,name:isGuardian(run,enemy)?GUARDIAN_NAME:(ENEMIES[enemy.type]?.name||enemy.type)};
 const modified=eliteIncoming(run,enemy,damage,source);
 if(modified.wardBroken&&host.GolzdovNavigation.visibleCells(run.map,WIDTH,HEIGHT,run.hero).has(idx(enemy.x,enemy.y)))note(run,'O véu espectral se rompe.',events);
 const impacts=host.GolzdovCombat.damageEnemy(run,enemy,modified.damage,label,guardianDefinitions(run,enemy,ENEMIES),source);
 const dealt=Math.max(0,beforeHp-enemy.hp);
 if(dealt>0&&source==='burn')events.push({type:'arcane-state',state:'smolder',x:foe.x,y:foe.y});
 if(dealt>0)events.push({type:'combat-feedback',kind:'enemy-hit',
  ...foe,amount:dealt,critical:!!critical});
 if(enemy.hp<=0)events.push({type:'combat-feedback',kind:'enemy-defeat',...foe});
 for(const impact of impacts){
  if(impact.type==='log')note(run,impact.text,events);
  if(impact.type==='defeat-enemy'){
   finishGuardian(run,enemy);finishScribe(run,enemy);
   const rewardDefs=guardianDefinitions(run,enemy,eliteRewardDefinitions(run,enemy,ENEMIES));
   for(const reward of host.GolzdovRewards.defeat(run,enemy,rewardDefs,source)){
    if(reward.type==='log')note(run,reward.text,events);
    else if(reward.type==='relic-event')
     relicEvent(run,reward.event,{enemy:reward.enemy,kind:reward.kind},events);
    else if(reward.type==='boss-down')run.bossDown=true;
   }
   const lost=eliteDeath(run,enemy);
   if(lost)note(run,'A inscrição profanada se desfaz: −'+lost+' foco.',events);
  }
 }
}
function applyHeroHit(run,enemy,damage,label,events,source='basic',critical=false){
 if(!enemy||enemy.hp<=0)return;
 const hit=relicEvent(run,'onAttack',{
  enemy,damage,kind:source,critical,wasSmoldering:(enemy.smolder||0)>0
 },events);
 applyDamage(run,enemy,Math.max(1,Math.floor(debtSkillDamage(run,hit.damage,source))),label,events,source,critical);
}
function doAttack(run,enemy,melee,events){
 if(!enemy||enemy.hp<=0)return false;
 const hit=host.GolzdovActions.dispatch(run,{
  type:'ATTACK',enemyId:enemy.id,enemyName:isGuardian(run,enemy)?GUARDIAN_NAME:(ENEMIES[enemy.type]?.name||enemy.type),
  melee,lineOfSight:host.GolzdovNavigation.lineClear(run.map,WIDTH,HEIGHT,run.hero.x,run.hero.y,enemy.x,enemy.y),
  predator:run.hero.talents.includes('e_predador'),muralha:run.hero.talents.includes('v_muralha')
 });
 let connected=false;
 for(const event of hit.events){
  if(event.type==='log')note(run,event.text,events);
  if(event.type==='hero-hit'){
   connected=true;
   applyHeroHit(run,enemy,event.damage,event.label,events,event.source,event.critical);
  }
 }
 if(hit.consumesTurn&&!connected)events.push({type:'combat-feedback',kind:'miss',
  id:enemy.id,x:enemy.x,y:enemy.y,name:ENEMIES[enemy.type]?.name||enemy.type});
 return hit.consumesTurn;
}
function doSkill(run,action,events){
 const def=PREVIEW_CLASSES[run.hero.classId];
 const which=action.which,skill=def?.skills?.[which];
 if(!Number.isInteger(which)||!skill)return {status:'invalid-skill',consumesTurn:false};
 const phase=skill.target?'targeted':'instant';
 if(phase==='targeted'&&(!Number.isInteger(action.x)||!Number.isInteger(action.y)||
  action.x<0||action.y<0||action.x>=WIDTH||action.y>=HEIGHT))
  return {status:'invalid-target',consumesTurn:false};
 const visible=previewVisible(run);
 const origin={x:run.hero.x,y:run.hero.y};
 const prior=new Map(run.enemies.map(e=>[e.id,stateSnapshot(e)]));
 const result=host.GolzdovActions.dispatch(run,{
  type:'SKILL',phase,which,skills:def.skills,x:action.x,y:action.y,
  isVisible:(x,y)=>visible.has(idx(x,y)),
  lineClear:(x0,y0,x1,y1)=>host.GolzdovNavigation.lineClear(run.map,WIDTH,HEIGHT,x0,y0,x1,y1),
  enemyAt:(x,y)=>run.enemies.find(e=>e.hp>0&&e.x===x&&e.y===y),
  hit:(enemy,damage,label,source)=>applyHeroHit(run,enemy,damage,label,events,source),
  onRoot:(event,details)=>relicEvent(run,event,details,events)
 });
 if(result.status==='applied'&&result.consumesTurn){
  events.push({type:'arcane-cast',classId:run.hero.classId,which,origin,
   x:phase==='targeted'?action.x:origin.x,y:phase==='targeted'?action.y:origin.y});
  for(const enemy of run.enemies)if(prior.has(enemy.id))emitChangedStates(enemy,prior.get(enemy.id),events);
 }
 for(const e of result.events){
  if(e.type==='log')note(run,e.text,events);
  if(e.type==='turn')stepWorld(run,events);
 }
 if(result.status==='no-focus')note(run,'Foco insuficiente para '+skill.name+'.',events);
 if(result.status==='unreachable')note(run,'O alvo está fora do alcance ou atrás de uma parede.',events);
 if(result.status==='empty')note(run,'Selecione um inimigo válido.',events);
 return {status:result.status,consumesTurn:result.consumesTurn};
}
function damageHero(run,value,message,events){
 const reduced=host.GolzdovDefense.reduce(run,value,{muralha:run.hero.talents.includes('v_muralha')});
 const damage=relicEvent(run,'onDefend',{damage:reduced},events).damage;
 const hpBefore=run.hero.hp;
 for(const e of host.GolzdovDefense.apply(run,damage,message)){
  if(e.type==='log')note(run,e.text,events);
 }
 const taken=Math.max(0,hpBefore-run.hero.hp);
 if(taken>0)events.push({type:'combat-feedback',kind:'hero-hit',
  x:run.hero.x,y:run.hero.y,amount:taken});
 relicEvent(run,'onHurt',{damage},events);
 for(const e of host.GolzdovDefense.afterHurt(run,{juramento:run.hero.talents.includes('v_juramento')})){
  if(e.type==='die')run.hero.hp=0;
 }
}
function enemyStep(run,e,events){
 const before={x:e.x,y:e.y};
 const ctx={
  walkable:(x,y)=>cell(run,x,y),
  lineClear:(x0,y0,x1,y1)=>host.GolzdovNavigation.lineClear(run.map,WIDTH,HEIGHT,x0,y0,x1,y1),
  enemyAt:(x,y)=>run.enemies.find(q=>q.hp>0&&q.x===x&&q.y===y),
  onMelee:(foe)=>{
   events.push({type:'monster-motion',id:foe.id,clip:'attack',x:foe.x,y:foe.y});
   const roll=host.GolzdovCombat.enemyMelee(run,foe);
   if(roll.dodge){
    note(run,'Você esquiva de '+ENEMIES[foe.type].name+'.',events);
    events.push({type:'combat-feedback',kind:'dodge',x:run.hero.x,y:run.hero.y});
    relicEvent(run,'onDodge',{enemy:foe},events);
   }else damageHero(run,debtEnemyDamage(run,foe,eliteOutgoing(run,foe,roll.damage)),ENEMIES[foe.type].name+' atinge você.',events);
  },
  onReceiveDamage:(damage,message,metadata)=>{events.push({type:'monster-motion',id:e.id,clip:e.type==='boss'&&metadata?.forbiddenWord?'forbidden':'attack',x:e.x,y:e.y});damageHero(run,debtEnemyDamage(run,e,eliteOutgoing(run,e,damage)),message,events);}
 };
 if(run.tacticsVersion===1&&(e.hp<=0||run.hero.hp<=0))return 'inactive';
 const scribe=scribeStep(run,e,ctx);
 if(scribe){
  const visible=host.GolzdovNavigation.visibleCells(run.map,WIDTH,HEIGHT,run.hero).has(idx(e.x,e.y));
  const name=scribe.pattern?SCRIBE_PATTERNS[scribe.pattern].name:'';
  if(scribe.kind==='charge'&&visible){for(const line of scribe.lines)note(run,'Escrivão: '+line,events);note(run,name+' anunciado! Saia das células marcadas ou interrompa o ritual.',events);}
  if(scribe.kind==='strike'){events.push({type:'monster-motion',id:e.id,clip:'forbidden',x:e.x,y:e.y});damageHero(run,scribe.damage,'O Escrivão profere '+name+'.',events);}
  if(scribe.kind==='evaded'&&visible)note(run,name+' se desfaz no vazio.',events);
  if(scribe.kind==='interrupted'&&visible)note(run,'O ritual do Escrivão foi interrompido.',events);
  return scribe.kind;
 }
 const guardian=guardianStep(run,e,ctx);
 if(guardian){
  const visible=host.GolzdovNavigation.visibleCells(run.map,WIDTH,HEIGHT,run.hero).has(idx(e.x,e.y));
  if(guardian.kind==='charge'&&visible)note(run,GUARDIAN_NAME+' prepara '+(guardian.phase===2?'a Ruptura do Juramento':'o Golpe do Juramento')+'! Saia das células marcadas ou interrompa-o.',events);
  if(guardian.kind==='strike'){events.push({type:'monster-motion',id:e.id,clip:'attack',x:e.x,y:e.y});damageHero(run,guardian.damage,GUARDIAN_NAME+' rompe o juramento.',events);}
  if(guardian.kind==='evaded'&&visible)note(run,'O golpe do Custódio atinge o vazio.',events);
  if(guardian.kind==='interrupted'&&visible)note(run,'O ritual do Custódio foi interrompido.',events);
  return guardian.kind;
 }
 const tactic=isGuardian(run,e)?null:executeTacticalAction(run,e,ctx);
 let result;
 if(tactic){
  result=tactic.kind;
  const lines={retreat:' recua para manter distância.',screen:' ocupa uma rota de aproximação.',hold:' sustenta a posição de guarda.',drain:' perturba sua concentração: −1 foco.'};
  // No revelation of hidden foes: tactical log only if visible from hero now.
  if(host.GolzdovNavigation.visibleCells(run.map,WIDTH,HEIGHT,run.hero).has(idx(e.x,e.y)))note(run,ENEMIES[e.type].name+lines[result],events);
  if(result==='drain')events.push({type:'monster-motion',id:e.id,clip:'attack',x:e.x,y:e.y});
 }else result=host.GolzdovEnemies.step(run,e,ENEMIES,ctx);
 if(before.x!==e.x||before.y!==e.y)events.push({type:'monster-motion',id:e.id,clip:'walk',x:e.x,y:e.y});
 return result;
}
function stepWorld(run,events){
 host.GolzdovTurns.advance(run,{
  onVictory:()=>{
   if(beginPreviewFinalDecision(run)){
    note(run,'O Escrivão Sem Nome foi derrotado. A palavra original desperta.',events);
    events.push({type:'final-decision'});
   }
  },
  onStart:()=>relicEvent(run,'onTurnStart',{},events),
  onEnemy:(enemy)=>enemyStep(run,enemy,events),
  onReveal:()=>previewVisible(run),
  onDeath:()=>{run.over=true;run.previewOutcome='death';note(run,'A Carcaça recebe o seu nome. Fim da expedição.',events);},
  onLevelUp:()=>{
   if(beginPreviewLevelUp(run)){
    note(run,'Nível '+run.hero.level+' alcançado. Escolha um talento para prosseguir.',events);
    events.push({type:'talent-choice',options:[...run.pendingTalentChoices]});
   }
  },
  onReady:()=>{}
 });
}
function collectAtPlayer(run,events){
 const item=run.items.find(i=>i.x===run.hero.x&&i.y===run.hero.y);
 if(!item)return false;
 if(item.kind==='mission'){
  const d=collectMissionItem(run,item);
  if(!d)return false;
  note(run,'Vestígio da Resistência: '+d.name+' guardado no dossiê.',events);
  events.push({type:'loot-collected',kind:'mission',x:item.x,y:item.y});return true;
 }
 if(item.kind==='spoil'){
  const out=collectSpoilLoot(run,item);
  if(out.status==='collected'){note(run,'Espólio encontrado: '+out.good.name+(run.spoilLootVersion===2?' · '+spoilRarityName(out.good.id):'')+'.',events);events.push({type:'loot-collected',kind:'spoil',x:item.x,y:item.y});return true;}
  if(out.status==='owned'||out.status==='full')note(run,(out.status==='owned'?'Já possui este espólio.':'Mochila cheia.')+' '+out.good.name+' permanece no chão.',events);
  return false;
 }
 if(item.kind==='potion'&&!packCanGain(run.hero)){note(run,'Mochila cheia: a poção permanece no chão. Use ou descarte um item e interaja novamente.',events);return false;}
 const result=host.GolzdovActions.dispatch(run,{
  type:'COLLECT',hasRelicOffers:host.GolzdovRelicOffers.available(PREVIEW_RELICS,run.hero).length>0
 });
 for(const e of result.events){
  if(e.type==='log')note(run,e.text,events);
  else if(e.type==='damage')damageHero(run,e.value,e.message,events);
 }
 if(result.status==='applied')events.push({type:'loot-collected',kind:item.kind,x:item.x,y:item.y});
 return result.status==='applied';
}
function prepareInteractions(run,events){
 if(run.pendingRelicOffer&&!run.pendingRelicOffer.offers){
  const had=ensurePreviewRelicOffer(run);
  if(had&&!run.pendingRelicOffer)
   note(run,'Nenhuma inscrição nova. Você recebe 12 lascas de âmbar.',events);
 }
}
function at(run,point){
 return !!point&&run.hero.x===point.x&&run.hero.y===point.y;
}
function enterSpecialCell(run,events){
 if(!run.over&&at(run,run.shrine)&&!run.altarUsed){
  run.altarUsed=true;run.pendingShrineChoice=true;
  note(run,'O altar yokai desperta. Escolha uma bênção.',events);
 }
 if(!run.over&&at(run,run.stairs)){
  run.pendingStairs=true;
  note(run,'Uma escadaria de ossos desce ao estrato seguinte.',events);
 }
 prepareInteractions(run,events);
}
export function previewAction(run,action){
 const events=[];
 if(!run)return {status:'inactive',consumesTurn:false,events};
 normalizePreviewEnding(run);
 const type=action?.type;
 if(type==='CHOOSE_ENDING'){
  if(!choosePreviewEnding(run,action.ending))
   return {status:'invalid-ending',consumesTurn:false,events};
  note(run,EXTRA_ENDING_COPY[action.ending]?'Você escolheu: '+EXTRA_ENDING_COPY[action.ending].label+'.':'Você escolheu o caminho da '+(action.ending==='luz'?'Luz 光.':'Raiz 根.'),events);
  return {status:'ending-chosen',consumesTurn:false,events};
 }
 if(normalizePreviewOutcome(run)||run.over)return {status:'inactive',consumesTurn:false,events};
 if(['SPOIL_EQUIP','SPOIL_UNEQUIP','SPOIL_USE'].includes(type)){
  if(!canDiscardPack(run)||!spoilsEnabled(run.hero))return {status:'spoil-unavailable',consumesTurn:false,events};
  const p=run.hero,d=spoilsById(action.id);let ok=false;
  if(type==='SPOIL_EQUIP'&&d&&['weapon','armor'].includes(d.kind))ok=changeGear(p,d.kind,d);
  if(type==='SPOIL_UNEQUIP'&&p.spoils.equipped[action.id]&&packCanGain(p))ok=changeGear(p,action.id,null);
  if(type==='SPOIL_USE')ok=useSpoil(p,action.id);
  if(!ok)return {status:'spoil-unavailable',consumesTurn:false,events};
  note(run,type==='SPOIL_UNEQUIP'?'Equipamento de partida restaurado.':d.name+(type==='SPOIL_EQUIP'?' equipado.':' utilizado.'),events);stepWorld(run,events);return {status:'applied',consumesTurn:true,events};
 }
 if(type==='PACK_DISCARD'){
  if(!canDiscardPack(run))return {status:'pack-discard-unavailable',consumesTurn:false,events};
  const p=run.hero,id=action.id;
  if(id==='potion'&&p.potions>0)p.potions--;else if(spoilsEnabled(p)&&p.spoils.carried.includes(id))p.spoils.carried=p.spoils.carried.filter(x=>x!==id);else if(!discardPreviewRelic(p,id))return {status:'pack-invalid-item',consumesTurn:false,events};
  note(run,(id==='potion'?'Uma poção':(relicById(id)||spoilsById(id)).name)+' descartada permanentemente.',events);return {status:'pack-discarded',consumesTurn:false,events};
 }
 if(run.pendingRoomEvent&&type!=='ROOM_EVENT_CHOOSE'&&type!=='ROOM_EVENT_SKIP')return {status:'room-event-choice-required',consumesTurn:false,events};
 if(type==='CHOOSE_TALENT'){
  const picked=choosePreviewTalent(run,action.talentId);
  if(!picked)return {status:'invalid-talent',consumesTurn:false,events};
  note(run,'Nível '+run.hero.level+': '+picked.title+'.',events);
  prepareInteractions(run,events);
  return {status:'talent-chosen',consumesTurn:false,events};
 }
 if(run.pendingTalentChoices?.length)return {status:'choice-required',consumesTurn:false,events};
 if(type?.startsWith('RELIC_')){
  const out=resolvePreviewRelicChoice(run,action);
  if(out.status==='relic-equipped'){
   events.push({type:'arcane-relic',trigger:'equip',x:run.hero.x,y:run.hero.y});
   note(run,out.relic.name+' equipada.'+(out.cost?' ◈ '+out.cost+' pagos.':'')+
    (out.removed.length?' Substituídas: '+out.removed.join(', ')+'.':'')+(out.removedPotions?' Poções descartadas: '+out.removedPotions+'.':'')+(out.removedCargo?.length?' Espólios descartados: '+out.removedCargo.map(id=>spoilsById(id).name).join(', ')+'.':''),events);
   for(const synergy of out.synergies)note(run,'Sinergia: '+synergy.name+'.',events);
  }else if(out.status==='relic-skipped')note(run,'Você abandona o relicário.',events);
  return {status:out.status,consumesTurn:false,events};
 }
 if(run.pendingRelicOffer)return {status:'relic-choice-required',consumesTurn:false,events};
 if(type==='CHOOSE_SHRINE'){
  if(!run.pendingShrineChoice)return {status:'no-shrine',consumesTurn:false,events};
  const p=run.hero;
  if(action.id==='purify'){
   if(!purifyDebt(run))return {status:'purification-unavailable',consumesTurn:false,events};
  }else if(action.id==='heal')p.hp=Math.min(p.maxhp,p.hp+20);
  else if(action.id==='focus')p.mana=p.maxmana;
  else if(action.id==='relic'){
   if(host.GolzdovRelicOffers.available(PREVIEW_RELICS,p).length)
    run.pendingRelicOffer={source:'altar',offers:null};
   else p.coins+=25;
  }else return {status:'invalid-shrine',consumesTurn:false,events};
  run.pendingShrineChoice=false;
  note(run,action.id==='purify'?'O altar purifica parte da Dívida do Nome.':action.id==='relic'?'O altar oferece inscrições antigas.':
   action.id==='heal'?'A Raiz restaura até 20 PV.':'A Luz devolve todo o foco.',events);
  prepareInteractions(run,events);
  return {status:'shrine-used',consumesTurn:false,events};
 }
 if(run.pendingShrineChoice)return {status:'shrine-choice-required',consumesTurn:false,events};
 // O comerciante é acessível apenas pela escada, antes de descer.
 if(type==='SHOP_OPEN'){
  if(!run.pendingStairs||!at(run,run.stairs)||run.floor===5)
   return {status:'no-shop',consumesTurn:false,events};
  run.pendingStairs=false;run.pendingShop=true;
  note(run,'Um mercador de ossos revela suas mercadorias.',events);
  return {status:'shop-opened',consumesTurn:false,events};
 }
 if(type==='SHOP_CLOSE'){
  if(!run.pendingShop)return {status:'no-shop',consumesTurn:false,events};
  run.pendingShop=false;run.pendingStairs=true;
  note(run,'Você retorna à escadaria.',events);
  return {status:'shop-closed',consumesTurn:false,events};
 }
 if(type==='SHOP_SELL'){
  const out=sellPreviewSpoil(run,action.id);
  if(out.status==='shop-sold')note(run,'Venda: '+out.good.name+'. ◈ '+out.price+' recebidos.',events);
  return {status:out.status,consumesTurn:false,events};
 }
 if(type==='SHOP_BUY'){
  const out=buyPreviewShopGood(run,action.id);
  if(out.status==='shop-bought')note(run,'Compra: '+out.good.name+'. ◈ '+out.good.cost+' pagos.',events);
  if(out.status==='pack-full')note(run,'Mochila cheia. Nenhum âmbar foi gasto.',events);
  return {status:out.status,consumesTurn:false,events};
 }
 if(type==='SHOP_RELIC'){
  if(!run.pendingShop)return {status:'no-shop',consumesTurn:false,events};
  const price=shopGood('relic').cost;
  if(run.hero.coins<price)return {status:'insufficient-coins',consumesTurn:false,events};
  if(Array.isArray(run.shopOffers)&&!run.shopOffers.some(id=>!run.hero.relics.includes(id)))
   return {status:'shop-sold-out',consumesTurn:false,events};
  run.pendingRelicOffer={source:'mercador',cost:price,offers:null};
  prepareInteractions(run,events);
  if(!run.pendingRelicOffer)return {status:'shop-sold-out',consumesTurn:false,events};
  note(run,'O mercador oferece duas inscrições.',events);
  return {status:'shop-relic-opened',consumesTurn:false,events};
 }
 if(run.pendingShop)return {status:'shop-choice-required',consumesTurn:false,events};
 if(type==='STAIRS_CANCEL'){
  run.pendingStairs=false;
  note(run,'Você permanece no estrato atual.',events);
  return {status:'stairs-cancelled',consumesTurn:false,events};
 }
 if(type==='STAIRS_DESCEND'){
  if(!run.pendingStairs||!at(run,run.stairs))return {status:'no-stairs',consumesTurn:false,events};
  if(run.floor>=5){
   note(run,'O selo final exige derrotar o Escrivão Sem Nome.',events);
   return {status:'sealed',consumesTurn:false,events};
  }
  const beforeGenerationMana=run.hero.mana;
  abandonGuardian(run);
  run.floor++;run.pendingStairs=false;run.pendingShrineChoice=false;
  host.GolzdovDungeon.generateFloor(run,ENEMIES,WIDTH,HEIGHT);
  if(run.directorVersion===1)directFloor(run);
  else{
   if(run.livingRoomsVersion===1)tryLivingRoom(run,WIDTH,HEIGHT);
   if(run.elitesVersion===1)assignFloorElite(run);
  }
  placeSpoilLoot(run);
  placeMissionItem(run);
  const recovery=descentRecovery(run,beforeGenerationMana);
  if(recovery.curse)note(run,recovery.curse.name+' · recuperação na descida: '+recovery.hp+' PV, '+recovery.mana+' foco.',events);
  previewVisible(run);
  note(run,'Você alcançou o estrato '+run.floor+'.',events);
  return {status:'descended',consumesTurn:false,events};
 }
 if(run.pendingStairs)return {status:'stairs-choice-required',consumesTurn:false,events};
 if(run.pendingRoomEvent){
  if(type!=='ROOM_EVENT_CHOOSE'&&type!=='ROOM_EVENT_SKIP')return {status:'room-event-choice-required',consumesTurn:false,events};
  const out=resolveRoomEvent(run,type==='ROOM_EVENT_SKIP'?'skip':action.id);
  if(out.message)note(run,out.message,events);
  return {status:out.status,consumesTurn:false,events};
 }
 if(type==='ROOM_EVENT_CHOOSE'||type==='ROOM_EVENT_SKIP')return {status:'room-event-unavailable',consumesTurn:false,events};
 if(type==='INTERACT'){
  if(collectAtPlayer(run,events)){prepareInteractions(run,events);return {status:'collected',consumesTurn:false,events};}
  if(at(run,run.shrine)&&!run.altarUsed){
   run.altarUsed=true;run.pendingShrineChoice=true;
   note(run,'O altar yokai desperta.',events);
   return {status:'shrine-opened',consumesTurn:false,events};
  }
  if(at(run,run.stairs)){run.pendingStairs=true;
   note(run,'Escolha explorar ou descer.',events);
   return {status:'stairs-opened',consumesTurn:false,events};
  }
  const encounter=tryOpenRoomEvent(run);
  if(encounter.status==='room-event-opened'){recordDiscovery(run);note(run,encounter.event.title+' — '+encounter.event.text,events);}
  if(encounter.status==='room-event-danger')note(run,'O eco se cala enquanto houver perigo próximo.',events);
  if(encounter.status!=='room-event-unavailable')return {status:encounter.status,consumesTurn:false,events};
  return {status:'nothing-to-interact',consumesTurn:false,events};
 }
 const p=run.hero;
 let result;
 if(type==='SKILL'){
  const out=doSkill(run,action,events);
  return {...out,events};
 }
 if(type==='ATTACK'){
  const enemy=run.enemies.find(e=>e.id===action.enemyId&&e.hp>0);
  const consumesTurn=doAttack(run,enemy,false,events);
  if(consumesTurn)stepWorld(run,events);
  return {status:consumesTurn?'applied':'out-of-range',consumesTurn,events};
 }
 result=host.GolzdovActions.dispatch(run,type==='MOVE'?{...action,width:WIDTH,height:HEIGHT}:action);
 let consumed=result.consumesTurn;
 for(const e of result.events){
  if(e.type==='log')note(run,e.text,events);
  else if(e.type==='enter-room'){
   recordDiscovery(run);
   relicEvent(run,'onEnterRoom',{roomIndex:e.roomIndex},events);
   const info=authoredRoomInfo(run.rooms[e.roomIndex]?.authored);
   if(info)note(run,info.name+' — '+info.desc+(roomEventAvailable(run)?' Interaja (3) quando estiver em segurança.':''),events);
  }
  else if(e.type==='attack'){
   const enemy=run.enemies.find(x=>x.id===e.enemyId&&x.hp>0);
   consumed=doAttack(run,enemy,true,events);
  }else if(e.type==='collect-at-player')collectAtPlayer(run,events);
  else if(e.type==='turn'){if(consumed&&!run.over)stepWorld(run,events);}
 }
 if(result.status==='enemy'&&consumed)stepWorld(run,events);
 if(result.status==='applied'&&type==='MOVE'&&consumed)enterSpecialCell(run,events);
 return {status:result.status,consumesTurn:consumed,events};
}
