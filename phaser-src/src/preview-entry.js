import {CHALLENGES,advanceChallenges} from './preview-challenges.js';
import {decodeSeal,encodeSeal,sealAvailable,sealFromRun} from './preview-seals.js';
import {loadoutById} from './preview-loadouts.js';
import {contractById} from './preview-contracts.js';
import {curseById} from './preview-curses.js';
import {parseExpeditionSeed,formatExpeditionSeed} from './preview-cycles.js';
import {focusDirection,keyDirection} from './preview-spatial-nav.js';
import {zeroScrollActive,visibleMenuButtons} from './preview-zero-scroll.js';
/* P6D.3 — entry presentation. No run writes or RNG. */
import {PREVIEW_CLASSES} from './preview-classes.js';
import {readPreviewHistory} from './preview-history.js';
import {createBackupPanel,readRecovery} from './preview-backup.js';
export const TUTORIAL_KEY='carcaca_golzdov_phaser_tutorial_v1';
export function entryEnabled(search=''){return new URLSearchParams(search).get('entry')!=='skip';}
export function readTutorial(storage){
 try{const v=JSON.parse(storage?.getItem(TUTORIAL_KEY)||'null');return {enabled:v?.enabled!==false,seen:Array.isArray(v?.seen)?v.seen.filter(k=>typeof k==='string'):[]};}catch(_){return {enabled:true,seen:[]};}
}
export const TIPS=Object.freeze({
 start:'Cada ação válida avança um turno. WASD/setas, toque no mapa ou direcional para mover. 4/Start abre o menu.',
 enemy:'Espaço ou ATACAR enfrenta um inimigo ao alcance. Q/E usam as habilidades; com alvo, confirme no mapa ou com Espaço.',
 hurt:'Poções recuperam vida: tecla 2, botão de poção ou X no controle.',
 loot:'Caminhe sobre o âmbar e outros objetos para coletá-los. Confira seus recursos no inventário.',
 relic:'Relíquias ocupam espaços e podem formar sinergias. Confira os efeitos no inventário.',
 interact:'Use 3, LB no controle ou INTERAGIR perto da escada ou do altar para abrir suas opções.',
 level:'A ascensão oferece talentos. Escolha antes de voltar ao combate.'
});
export function tutorialCandidates(run,visible,result=null){
 const p=run.hero,events=result?.events||[],out=[];
 if(run.pendingTalentChoices?.length)out.push('level');
 if(run.pendingRelicOffer)out.push('relic');
 if(p.hp>0&&p.hp<=p.maxhp*.5)out.push('hurt');
 if(events.some(e=>e.type==='loot-collected'))out.push('loot');
 if((run.enemies||[]).some(e=>e.hp>0&&e.x>=0&&e.x<35&&e.y>=0&&e.y<35&&visible?.has(e.y*35+e.x)))out.push('enemy');
 if([run.stairs,!run.altarUsed&&run.shrine].some(e=>e&&visible?.has(e.y*35+e.x)&&Math.abs(e.x-p.x)+Math.abs(e.y-p.y)<=1))out.push('interact');
 out.push('start');return out;
}
export function createTutorial(doc,storage){
 let prefs=readTutorial(storage),until=0,pending=[];
 const box=doc.getElementById('context-tutorial'),text=doc.getElementById('context-tutorial-text');
 const persist=()=>{try{storage?.setItem(TUTORIAL_KEY,JSON.stringify(prefs));}catch(_){}};
 const hide=()=>{if(box&&!box.hidden)box.hidden=true;until=0;};
 const refresh=()=>{for(const b of doc.querySelectorAll('[data-tutorial-toggle]')){b.textContent='DICAS: '+(prefs.enabled?'ATIVAS':'DESATIVADAS');b.setAttribute('aria-pressed',String(prefs.enabled));}};
 const toggle=()=>{prefs.enabled=!prefs.enabled;pending=[];persist();hide();refresh();};
 const buttons=[...doc.querySelectorAll('[data-tutorial-toggle]')];for(const b of buttons)b.addEventListener('click',toggle);
 refresh();
 const queue=keys=>{if(prefs.enabled)for(const k of keys)if(Object.hasOwn(TIPS,k)&&!prefs.seen.includes(k)&&!pending.includes(k))pending.push(k);};
 return {get enabled(){return prefs.enabled;},get needsHints(){return prefs.enabled&&Object.keys(TIPS).some(k=>!prefs.seen.includes(k));},hide,queue,reset(){pending=[];hide();},offer(keys,time){
  if(!prefs.enabled||!box||!text||until>time)return;
  queue(keys);const key=pending.shift();if(!key)return;
  text.textContent=TIPS[key];box.hidden=false;until=time+8000;prefs.seen.push(key);persist();
 },update(time,blocked){if(blocked||(until&&time>=until))hide();},destroy(){hide();for(const b of buttons)b.removeEventListener('click',toggle);}};
}
export function createEntry(doc,storage,{onNew,onContinue,onSettings,onOpen,cycles=false,seals=false}){
 const dialog=doc.getElementById('entry-dialog'),menu=doc.getElementById('entry-menu'),page=doc.getElementById('entry-page'),body=doc.getElementById('entry-page-body'),heading=doc.getElementById('entry-page-title'),resume=doc.getElementById('entry-continue'),summary=doc.getElementById('entry-save-summary');
 let returnButton=null,currentSave=null;const listeners=[];
 const listen=(el,type,fn)=>{if(el){el.addEventListener(type,fn);listeners.push([el,type,fn]);}};
 const focus=e=>e?.focus?.({preventScroll:true});
 const home=()=>{menu.hidden=false;page.hidden=true;focus(returnButton||(!resume.disabled?resume:doc.getElementById('entry-new')));returnButton=null;};
 const close=()=>{if(dialog.open)dialog.close();};
 const show=(saved)=>{currentSave=saved;resume.disabled=!saved;summary.textContent=saved?(PREVIEW_CLASSES[saved.hero.classId]?.name||saved.hero.classId)+' · Nível '+saved.hero.level+' · Estrato '+saved.floor+'/5 · Turno '+saved.turn+(saved.over?' · Desfecho registrado':''):(readRecovery(storage)?'Nenhuma expedição válida. Há uma cópia local em Saves e backups.':'Nenhuma expedição salva.');if(!dialog.open)dialog.showModal();onOpen?.();home();};
 const sub=(name,lines,trigger)=>{returnButton=trigger;menu.hidden=true;page.hidden=false;heading.textContent=name;body.replaceChildren();for(const line of lines){const p=doc.createElement('p');p.textContent=line;body.append(p);}focus(doc.getElementById('entry-back'));};
 listen(resume,'click',()=>{if(!resume.disabled){close();onContinue?.();}});
 listen(doc.getElementById('entry-new'),'click',()=>{close();onNew?.();});
 listen(doc.getElementById('entry-settings'),'click',()=>onSettings?.());
 listen(doc.getElementById('entry-chronicles'),'click',e=>{
  const m=readPreviewHistory(storage);sub('Crônicas das expedições',['Expedições: '+m.runs+' · Vitórias: '+m.wins+' · Derrotas: '+m.deaths+' · Melhor estrato: '+m.best+'/5'],e.currentTarget);
  for(const v of m.records){
   const p=doc.createElement('p'),seed=parseExpeditionSeed(v.seed);p.textContent=(PREVIEW_CLASSES[v.classId]?.name||v.classId)+' · '+v.outcome.toUpperCase()+' · Estrato '+v.floor+' · '+v.turns+' turnos'+(seed!==null?' · '+formatExpeditionSeed(seed):'');body.append(p);
   if(cycles&&seed!==null){const b=doc.createElement('button');b.type='button';b.dataset.replaySeed=String(seed);b.textContent='REPETIR SEED · '+formatExpeditionSeed(seed);b.addEventListener('click',()=>{close();onNew?.(seed);});body.append(b);}
  }
 });
 const challengeButton=doc.getElementById('entry-challenges');
 if(challengeButton)challengeButton.hidden=!seals;
 listen(challengeButton,'click',e=>{
  if(!seals)return;
  const meta=readPreviewHistory(storage),done=advanceChallenges(meta);
  sub('Desafios da Carcaça',[done.length+'/'+CHALLENGES.length+' concluídos. Cada desafio exige configuração GZ1 exata e vitória. Alterar a preparação pode descaracterizar o desafio.'],e.currentTarget);
  for(const c of CHALLENGES){
   const h=doc.createElement('h4'),p=doc.createElement('p'),b=doc.createElement('button');
   h.textContent=(done.includes(c.id)?'CUMPRIDO · ':'PENDENTE · ')+c.name;
   p.textContent=c.objective+' '+PREVIEW_CLASSES[c.seal.classId].name+' · '+formatExpeditionSeed(c.seal.seed)+' · '+(contractById(c.seal.contractId)?.title||'Sem contrato')+' · '+(curseById(c.seal.curseId)?.name||'Sem maldição');
   b.type='button';b.dataset.challengeId=c.id;b.textContent='PREPARAR · '+c.name;
   b.addEventListener('click',()=>{if(!sealAvailable(c.seal,readPreviewHistory(storage)))return;close();onNew?.(c.seal.seed,c.seal);});body.append(h,p,b);
  }
 });
 const sealButton=doc.getElementById('entry-seals');
 if(sealButton)sealButton.hidden=!seals;
 listen(sealButton,'click',e=>{
  if(!seals)return;
  sub('O Selo da Expedição',['Compartilhe a configuração inicial, não o progresso. O equipamento precisa estar desbloqueado localmente.'],e.currentTarget);
  const label=doc.createElement('label'),input=doc.createElement('input'),validate=doc.createElement('button'),status=doc.createElement('p'),prepare=doc.createElement('button');
  label.htmlFor='seal-input';label.textContent='Código do selo GZ1';
  input.id='seal-input';input.type='text';input.maxLength=128;input.autocomplete='off';input.spellcheck=false;input.placeholder='GZ1:...';
  validate.type=prepare.type='button';validate.textContent='VALIDAR SELO';validate.id='seal-validate';prepare.textContent='PREPARAR EXPEDIÇÃO';prepare.id='seal-prepare';prepare.disabled=true;
  status.id='seal-status';status.setAttribute('aria-live','polite');
  let candidate=null;
  input.addEventListener('input',()=>{candidate=null;prepare.disabled=true;status.textContent='Valide o código antes de preparar.';});
  validate.addEventListener('click',()=>{
   candidate=null;prepare.disabled=true;const d=decodeSeal(input.value);
   if(!d){status.textContent='Selo inválido ou perfil desconhecido.';return;}
   if(!sealAvailable(d,readPreviewHistory(storage))){status.textContent='Equipamento bloqueado neste perfil. Nenhuma expedição foi alterada.';return;}
   candidate=d;prepare.disabled=false;
   status.textContent=formatExpeditionSeed(d.seed)+' · '+PREVIEW_CLASSES[d.classId].name+' · '+loadoutById(d.classId,d.loadout).name+' · '+(contractById(d.contractId)?.title||'Sem contrato')+' · '+(curseById(d.curseId)?.name||'Sem maldição')+'. Confirme a classe na preparação para iniciar.';
  });
  prepare.addEventListener('click',()=>{if(!candidate||!sealAvailable(candidate,readPreviewHistory(storage)))return;close();onNew?.(candidate.seed,candidate);});
  body.append(label,input,validate,status,prepare);
  const own=sealFromRun(currentSave);
  if(own){const out=doc.createElement('input'),caption=doc.createElement('label');out.id='seal-export';out.readOnly=true;out.value=encodeSeal(own);out.addEventListener('focus',()=>out.select());caption.htmlFor=out.id;caption.textContent='Seu selo atual (selecione e copie)';body.append(caption,out);}
 });
 listen(doc.getElementById('entry-credits'),'click',e=>sub('Créditos e versão',['Catacumbas de Golzdov — prévia Phaser 4, universo Carcaça.','Arte em pixel, efeitos sonoros e música procedural originais do projeto.','Iconografia: Lorc e Delapouite, Game-icons.net, CC BY 3.0.','Tipografia: Cinzel Decorative, Alegreya, Pixelify Sans e Noto Serif JP, SIL OFL 1.1.','Licenças completas e instalação estão nas instruções do jogo.'],e.currentTarget));
 listen(doc.getElementById('entry-backups'),'click',e=>{sub('Saves e backups',[],e.currentTarget);body.append(createBackupPanel(doc,storage));});
 listen(doc.getElementById('entry-back'),'click',home);
 listen(dialog,'cancel',e=>{e.preventDefault();if(!page.hidden)home();});
 listen(dialog,'keydown',e=>{if(e.repeat&&[' ','Enter'].includes(e.key))e.preventDefault();const dir=keyDirection(e.key.toLowerCase());if(dir&&!e.target?.closest('input,textarea,select,[contenteditable]')){e.preventDefault();focusDirection(visibleMenuButtons(dialog),doc.activeElement,dir);}});
 return {get open(){return dialog.open;},show,focus(){home();},pad(latch,time){
  if(!dialog.open)return;
  if(latch.consume(1)){if(!page.hidden)home();return;}
  const buttons=zeroScrollActive(doc)?visibleMenuButtons(dialog):[...(page.hidden?menu:page).querySelectorAll('button:not([disabled])')];
  const i=buttons.indexOf(doc.activeElement);if(!buttons.length)return;
  const dir=latch.consumeMenuDirection(time);if(dir){focusDirection(buttons,doc.activeElement,dir);return;}
  if(latch.consume(0)&&i>=0)buttons[i].click();
 },destroy(){close();for(const [el,type,fn] of listeners)el.removeEventListener(type,fn);}};
}
