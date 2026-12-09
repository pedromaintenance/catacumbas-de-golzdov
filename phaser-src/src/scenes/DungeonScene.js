import {sealsEnabled,sealAvailable} from '../preview-seals.js';
import {cyclesEnabled,parseExpeditionSeed,formatExpeditionSeed,preparationSeed,randomExpeditionSeed,latestExpeditionSeed} from '../preview-cycles.js';
import {featChronicle} from '../preview-feats.js';
import {curseOptIn,curseById,cycleCurse,curseChronicle} from '../preview-curses.js';
import {missionItemsOptIn} from '../preview-mission-items.js';
import {spoilLootMode} from '../preview-spoil-loot.js';
import {createPreviewReader} from '../preview-reader.js';
import {keyDirection,padDirection,spatialIndex} from '../preview-spatial-nav.js';
import {spoilsOptIn} from '../preview-spoils.js';
import Phaser from 'phaser';
import {initialPreviewRun,previewAction,previewVisible} from '../preview-engine.js';
import {roomEventsOptIn} from '../preview-room-events.js';
import {tacticsOptIn} from '../preview-tactics.js';
import {elitesOptIn} from '../preview-elites.js';
import {guardianOptIn} from '../preview-guardian.js';
import {directorOptIn} from '../preview-director.js';
import {narrativeOptIn} from '../preview-narrative.js';
import {memoryOptIn} from '../preview-memory.js';
import {voicesOptIn} from '../preview-voices.js';
import {politicsOptIn} from '../preview-politics.js';
import {scribeOptIn} from '../preview-scribe.js';
import {endingsOptIn,endingOptions,endingEpilogue,VICTORY_ENDINGS,EXTRA_ENDINGS} from '../preview-conditional-endings.js';
import {legacyOptIn,legacyProjection} from '../preview-legacy.js';
import {loadoutsOptIn,loadoutOptions,loadoutById} from '../preview-loadouts.js';
import {packOptIn,packEnabled,packOccupied,packCapacity} from '../preview-pack.js';
import {contractsOptIn,CONTRACTS,contractById,contractProjection,contractStatusLabel,contractCompletions} from '../preview-contracts.js';
import {authoredOptIn,livingOptIn} from '../preview-authored.js';
import {loadPreview} from '../preview-save.js';
import {recoverInterruptedRestore,saveWithRecovery} from '../preview-backup.js';
import {WIDTH,HEIGHT} from '../world.js';
import {PREVIEW_CLASSES,PREVIEW_CLASS_IDS} from '../preview-classes.js';
import {drawClassicMap,drawClassicHero} from '../classic-art.js';
import {normalizePreviewOutcome} from '../preview-engine.js';
import {pendingTalents} from '../preview-talents.js';
import {PreviewItemUI} from '../preview-item-ui.js';
import {PREVIEW_ENDING_COPY,normalizePreviewEnding} from '../preview-endings.js';
import {newPreviewSessionId,readPreviewHistory,archivePreviewRun,finishedPreviewRun} from '../preview-history.js';
import {planPreviewRoute,nearPreviewThreat,routeCoordinates} from '../preview-route.js';
import {combatCues,combatAnnouncement} from '../preview-combat-feedback.js';
import {classPickerInput,nextClassPickerIndex} from '../preview-gamepad-picker.js';
import {previewThreats} from '../preview-status.js';
import {PreviewPadLatch,previewInputContext} from '../preview-pad-latch.js';
import {setBoneLabel,skillBoneIcon,talentBoneIcon,conditionBoneIcon} from '../preview-bone-icons.js';
import {lightingEnabled,installAtmosphereFilter} from '../preview-atmosphere.js';
import {keyboardAction,ignoreGameKey} from '../preview-keyboard.js';
import {initPreviewSettings} from '../preview-settings.js';
import {createCombatParticles,particlesEnabled,visibleCombatCues} from '../preview-particles.js';
import {dressedTerrainEnabled} from '../preview-terrain.js';
import {createArcaneEffects} from '../preview-arcane-effects.js';
import {readFxLevel,writeFxLevel,effectiveFxLevel,FX_BUDGETS} from '../preview-graphics.js';
import {ambientPlan,createAmbientLayer} from '../preview-ambient.js';
import {createHeroPilot,vigiaEnabled,snapshotHero} from '../preview-vigia.js';
import {createBestiary} from '../preview-bestiary.js';
import {objectSheet} from '../preview-objects.js';
import {architectureSheet,architectureEnabled} from '../preview-architecture.js';
import {syncEquipmentPanel,heirloomEnabled} from '../preview-heirlooms.js';
import {createPreviewAudio,audioCues} from '../preview-audio.js';
import {musicMood,combatMusicEvent} from '../preview-music.js';
import {inventoryProjection,renderInventory} from '../preview-inventory.js';
import {entryEnabled,createEntry,createTutorial,tutorialCandidates} from '../preview-entry.js';
import {createPerformanceProbe,performanceMode} from '../preview-performance.js';
const TILE=36;
const P={
 rock:0x11131d,wall:0x2c3343,floor:0x302b38,grid:0x4f4555,
 ghost:0x1b1d27,hero:0xf3c996,halo:0x947251,enemy:0xce777e,
 stair:0xd7aa67,shrine:0x81b9be,relic:0xc8a1ce,item:0xe2bb80,trap:0xc45b61
};
const title=['Costelas do Silêncio','Medula Fraturada','Veias Petrificadas','Salão das Vértebras','O Nome Sepultado'];
const el=id=>document.getElementById(id);
const storage=()=>{try{return window.localStorage;}catch(_){return null;}};
const fixedSeed=()=>{
 const s=new URLSearchParams(location.search).get('seed');
 const n=s===null?NaN:Number(s);
 return Number.isSafeInteger(n)&&n>0?(n>>>0):0x52c4a190;
};
const startFloor=()=>{
 const n=Number(new URLSearchParams(location.search).get('floor'));
 return Number.isInteger(n)&&n>=1&&n<=5?n:1;
};
export class DungeonScene extends Phaser.Scene{
 constructor(){super('DungeonScene');this.run=null;this.lastPadAt=0;this.aim=null;this.classSelectionOpen=false;this.talentSelectedIndex=0;this.lastTalentKey='';this.itemUI=null;this.autoPath=[];this.routeTarget=null;this.routeGraphics=null;this.nextAutoAt=0;this.finalSelectedIndex=0;this.routeCancelUntilRelease=false;this.combatObjects=new Set();this.classPickerIndex=0;this.waitClassARelease=false;this.lastPadConnected=null;this.padLatch=new PreviewPadLatch();}
 create(){
  recoverInterruptedRestore(storage());
  const existing=loadPreview(storage());
  this.run=existing||initialPreviewRun(fixedSeed(),startFloor());
  this.classSelectionOpen=!existing;
  this.selectedSeed=cyclesEnabled(location.search)?preparationSeed(location.search):null;
  this.entryClassSelection=false;
  this.tutorial=createTutorial(document,storage());this.nextTutorialCheck=0;
  el('class-selection')?.classList.toggle('classic-portraits',!vigiaEnabled(location.search));
  this.itemUI=new PreviewItemUI(this);
  this.previewRun=this.run;
  normalizePreviewEnding(this.run);
  normalizePreviewOutcome(this.run);
  this.visible=previewVisible(this.run);
  this.worldCanvas=document.createElement('canvas');
  this.worldCanvas.width=WIDTH*TILE;this.worldCanvas.height=HEIGHT*TILE;
  this.worldCtx=this.worldCanvas.getContext('2d');this.worldCtx.imageSmoothingEnabled=false;
  this.textures.addCanvas('classic-world-p3',this.worldCanvas);
  this.worldImage=this.add.image(0,0,'classic-world-p3').setOrigin(0).setDepth(0);
  this.routeGraphics=this.add.graphics().setDepth(4);
  this.heroCanvas=document.createElement('canvas');
  this.heroCanvas.width=64;this.heroCanvas.height=64;
  this.heroCtx=this.heroCanvas.getContext('2d');this.heroCtx.imageSmoothingEnabled=false;
  this.textures.addCanvas('classic-hero-p3',this.heroCanvas);
  this.hero=this.add.image(0,0,'classic-hero-p3').setDisplaySize(TILE*1.38,TILE*1.38).setDepth(10);
  this.cameras.main.setBounds(0,0,WIDTH*TILE,HEIGHT*TILE);
  this.cameras.main.startFollow(this.hero,true,.17,.17);
  this.cameras.main.roundPixels=true;
  this.cameras.main.setBackgroundColor('#0e1018');
  this.atmosphereEnabled=lightingEnabled(location.search);
  this.atmosphere=installAtmosphereFilter(this.cameras.main,this.game.renderer.type===Phaser.WEBGL,this.atmosphereEnabled);
  const stage=el('phaser-stage');
  this.audio=createPreviewAudio(window,document,stage,storage());
  const perfMode=performanceMode(location.search);const perfOutput=el('performance-output');
  this.perf=createPerformanceProbe(stage,perfOutput,perfMode);if(perfOutput)perfOutput.hidden=!this.perf.enabled;
  this.fxQueryOff=new URLSearchParams(location.search).get('particles')==='0';
  this.musicCombatUntil=0;this.musicNextCheck=0;
  if(stage)stage.dataset.lighting=this.atmosphere.mode;
  this.dressedTerrain=dressedTerrainEnabled(location.search);
  this.architecture=architectureSheet(this,architectureEnabled(location.search));
  if(stage)stage.dataset.architecture=this.architecture?'ready':this.dressedTerrain?'dressed':'classic';
  if(stage)stage.dataset.terrain=this.dressedTerrain?'dressed':'classic';
  this.combatParticles=createCombatParticles(this,document,stage,TILE,particlesEnabled(location.search));
  this.arcaneEffects=createArcaneEffects(this,stage,TILE,particlesEnabled(location.search));
  this.fxLevel=readFxLevel(storage());
  this.motionPreference=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  this.ambient=createAmbientLayer(this,stage,TILE);
  this.heroPilot=createHeroPilot(this,this.hero,stage,TILE,vigiaEnabled(location.search));
  this.bestiary=createBestiary(this,stage,TILE,vigiaEnabled(location.search),this.perf.baseline);
  this.objects=objectSheet(this,vigiaEnabled(location.search));
  if(stage)stage.dataset.objectArt=this.objects?'ready':'classic';
  const motionChanged=()=>{this.clearCombatFeedback();this.refreshAmbient();};
  this.motionPreference?.addEventListener?.('change',motionChanged);
  const resize=()=>this.cameras.main.setZoom(Math.max(.85,Math.min(1.6,this.scale.width/650)));
  resize();this.scale.on('resize',resize);
  this.reader=createPreviewReader(document);
  this.settings=initPreviewSettings(document,{
   onOpen:()=>{this.audio.clear();this.audio.stopMusic();this.cancelAutoRoute();this.aim=null;this.syncAim();this.clearCombatFeedback();this.ambient.clear();this.heroPilot.reset();},
   onRestart:()=>this.restart(),
   onMainMenu:()=>this.showEntry(),
   onReturnFocus:()=>{if(this.entry?.open){this.entry.focus();return true;}if(this.itemUI?.active()){el('item-options')?.children[this.itemUI.selection]?.focus({preventScroll:true});return true;}return false;},
   onInventoryTab:tab=>renderInventory(document,inventoryProjection(this.run,this.visible),tab,heirloomEnabled(location.search),id=>{this.settings.close();this.perform({type:'PACK_DISCARD',id});},(type,id)=>{this.settings.close();this.perform({type,id});}),
   getAudio:()=>this.audio.prefs,
   onAudioChange:prefs=>{this.audio.setPrefs(prefs);void this.audio.unlock().then(ok=>{if(ok)this.audio?.play(['select']);});},
   getFxLevel:()=>this.fxLevel,
   onFxChange:level=>{this.fxLevel=level;writeFxLevel(storage(),level);this.clearCombatFeedback();this.refreshAmbient();}
  });
  this.entry=createEntry(document,storage(),{onOpen:()=>{this.cancelAutoRoute();this.aim=null;this.audio.clear();this.audio.stopMusic();this.tutorial.hide();},onNew:(seed,seal)=>{this.entryClassSelection=true;this.restart(seed,seal);},cycles:cyclesEnabled(location.search),seals:sealsEnabled(location.search),onContinue:()=>{this.entryClassSelection=false;this.classSelectionOpen=false;this.syncClassPicker();this.sync();el('play-surface')?.focus({preventScroll:true});},onSettings:()=>this.settings.show()});
  const classBack=el('class-back');const onClassBack=()=>{if(this.entryClassSelection){this.entryClassSelection=false;this.classSelectionOpen=false;this.syncClassPicker();this.showEntry();}};classBack?.addEventListener('click',onClassBack);
  const onKey=e=>{
   if(this.reader?.open||this.settings?.open||this.entry?.open)return;
   // Teclas usadas para abrir as crônicas não devem atacar ou passar turnos.
   if(e.target instanceof Element&&e.target.closest('#chronicle,#threat-panel,.pwa-panel'))return;
   if(ignoreGameKey(e))return;
   const key=e.key.toLowerCase();
   const target=e.target instanceof Element?e.target:null;
   if(target?.closest('input,textarea,select,[contenteditable="true"],#fullscreen-toggle,#details-link,.game-manual,.expedition-details'))return;
   if(!this.classSelectionOpen&&!e.repeat&&['i','j','m'].includes(key)){e.preventDefault();this.settings?.showInventory({i:'character',j:'journal',m:'map'}[key]);return;}
   const modal=this.classSelectionOpen||this.run.pendingFinalChoice||this.run.pendingTalentChoices?.length||this.itemUI.active();
   if(e.repeat&&(modal||!keyboardAction(key,true))){if(key!=='tab')e.preventDefault();return;}
   // Native keyboard activation for a genuinely keyboard-focused button; mouse/touch focus does not swallow Space.
   if(!modal&&[' ','enter'].includes(key)&&target?.closest('button,a,input,textarea,select,[contenteditable="true"]')&&target.matches(':focus-visible'))return;
   if(this.classSelectionOpen){
    if(cyclesEnabled(location.search)){
     if(key==='n'){e.preventDefault();this.newSeed();return;}
     if(key==='r'){e.preventDefault();this.repeatSeed();return;}
     if(target?.closest('#expedition-seed')&&['enter',' '].includes(key))return;
    }
    if(spoilsOptIn(location.search)&&(key==='v'||target?.id==='curse-picker'&&['enter',' '].includes(key))){e.preventDefault();this.cycleCurseSelection(e.shiftKey?-1:1);return;}
    if((contractsOptIn(location.search)||(packOptIn(location.search)||spoilsOptIn(location.search)))&&(key==='c'||target?.id==='contract-picker'&&['enter',' '].includes(key))){e.preventDefault();this.cycleContract(1);return;}
    if(key==='escape'&&this.entryClassSelection){e.preventDefault();onClassBack();return;}
    if(target?.id==='class-back'&&[' ','enter'].includes(key))return;
    const cards=[...document.querySelectorAll('[data-preview-class]')];
    if(/^[1-9]$/.test(key)&&cards[Number(key)-1]){e.preventDefault();this.chooseClassCard(cards[Number(key)-1]);return;}
    if(keyDirection(key)){
     e.preventDefault();this.moveClassPicker(keyDirection(key));
    }else if(key==='enter'||key===' '){
     e.preventDefault();this.chooseClassCard(target?.closest('[data-preview-class]')||cards[this.classPickerIndex]);
    }
    return;
   }
   if(this.run.over&&key==='l'&&this.reader?.show('ending')){e.preventDefault();return;}
   if(this.run.pendingFinalChoice){
    if(target?.closest('[data-reader-kind]')&&['enter',' '].includes(key))return;
    if(/^[1-5]$/.test(key)){e.preventDefault();this.chooseEnding(endingOptions(this.run)[Number(key)-1]?.id);}
    else if(keyDirection(key)){
     e.preventDefault();this.selectEnding(keyDirection(key));
    }else if(key==='enter'||key===' '){
     e.preventDefault();this.chooseEnding(document.activeElement?.matches?.('button[data-preview-ending]:not(:disabled)')?document.activeElement.dataset.previewEnding:endingOptions(this.run)[this.finalSelectedIndex]?.id);
    }else if(key!=='tab')e.preventDefault();
    return;
   }
   if(this.run.pendingTalentChoices?.length){
    if(['1','2','3'].includes(key)){
     e.preventDefault();this.chooseTalentAt(Number(key)-1);
    }else if(keyDirection(key)){e.preventDefault();this.moveTalentPicker(keyDirection(key));}
    else if(key==='enter'||key===' '){e.preventDefault();this.chooseTalentAt(this.talentSelectedIndex);}
    else if(key==='tab'){return;}
    else e.preventDefault();
    return;
   }
   if(this.itemUI.active()){
    if(key==='l'&&this.reader?.show('scene')||key==='k'&&this.reader?.show('comparison')){e.preventDefault();return;}
    if(key==='tab'||(target?.id==='item-inventory-toggle'||target?.closest('[data-reader-kind]'))&&[' ','enter'].includes(key))return;
    e.preventDefault();this.itemUI.key(key);return;
   }
   if(key==='escape'){
    e.preventDefault();
    if(this.autoPath.length){this.cancelAutoRoute('Caminhada interrompida.');return;}
    this.aim=null;this.sync();return;
   }
   const action=keyboardAction(key,e.repeat);
   if(action){e.preventDefault();this.command(action);}
  };
  document.addEventListener('keydown',onKey);
  const buttons=[];
  for(const button of document.querySelectorAll('[data-preview-action]')){
   const listener=()=>this.command(button.dataset.previewAction);
   button.addEventListener('click',listener);buttons.push([button,listener]);
  }
  if((loadoutsOptIn(location.search)||(contractsOptIn(location.search)||(packOptIn(location.search)||spoilsOptIn(location.search))))){
   const grid=document.querySelector('.class-cards');
   grid?.querySelectorAll('[data-loadout]').forEach(card=>card.remove());
   for(const d of loadoutOptions(readPreviewHistory(storage())).slice(3)){
    const card=document.createElement('button');card.type='button';card.className='class-card loadout-card';card.dataset.previewClass=d.classId;card.dataset.loadout=d.id;
    const title=document.createElement('strong'),cls=document.createElement('small'),stats=document.createElement('span'),equipment=document.createElement('em'),delta=document.createElement('span'),status=document.createElement('b');
    title.textContent=d.name;cls.textContent=PREVIEW_CLASSES[d.classId].name;stats.textContent=d.stats.hp+' PV · '+d.stats.mana+' FOCO · ATK '+d.stats.atk+' · DEF '+d.stats.def+' · ALC '+d.stats.range+' · ESQ '+d.stats.dodge+'%';
    equipment.textContent=d.weapon+' · '+d.armor;const labels={hp:'PV',mana:'foco',atk:'ATK',def:'DEF',range:'alcance',dodge:'esquiva'};
    delta.textContent=Object.entries(d.delta).map(([k,v])=>(v>0?'+':'')+v+' '+labels[k]).join(' · ');card.append(title,cls,stats,equipment,delta,status);grid?.append(card);
   }
   const warning=el('class-selection')?.querySelector('.class-warning');if(warning)warning.textContent='1–9, setas e Enter · direcional e A · toque. Configurações bloqueadas não podem ser escolhidas. Confirmar substitui a expedição anterior da preview.';
  }
  let contractPicker=null;
  const onContract=()=>this.cycleContract(1);
  if((contractsOptIn(location.search)||(packOptIn(location.search)||spoilsOptIn(location.search)))){
   el('contract-picker')?.remove();this.contractIndex=0;
   contractPicker=document.createElement('button');contractPicker.type='button';contractPicker.id='contract-picker';contractPicker.className='contract-picker';contractPicker.addEventListener('click',onContract);
   document.querySelector('.class-cards')?.before(contractPicker);
  }
  let cursePicker=null,preparationRow=null;
  const onCurse=()=>this.cycleCurseSelection(1);
  if(spoilsOptIn(location.search)){
   this.selectedCurseId=curseOptIn(location.search);
   cursePicker=document.createElement('button');cursePicker.type='button';cursePicker.id='curse-picker';cursePicker.className='contract-picker curse-picker';
   cursePicker.setAttribute('aria-keyshortcuts','V Shift+V');cursePicker.setAttribute('aria-live','polite');cursePicker.addEventListener('click',onCurse);
   preparationRow=document.createElement('div');preparationRow.className='expedition-preparation';
   if(contractPicker){contractPicker.before(preparationRow);preparationRow.append(contractPicker,cursePicker);}
   else {document.querySelector('.class-cards')?.before(preparationRow);preparationRow.append(cursePicker);}
  }
  let seedPanel=null;
  if(cyclesEnabled(location.search)){
   seedPanel=document.createElement('div');seedPanel.id='expedition-seed';seedPanel.className='expedition-seed';
   const field=document.createElement('input');field.id='seed-input';field.type='text';field.maxLength=10;field.autocomplete='off';field.spellcheck=false;field.setAttribute('aria-label','Seed da expedição, decimal ou hexadecimal com prefixo 0x');field.value=formatExpeditionSeed(this.selectedSeed);
   field.addEventListener('input',()=>{this.selectedSeed=parseExpeditionSeed(field.value);this.syncSeedPicker(false);});
   field.addEventListener('blur',()=>{if(this.selectedSeed!==null)field.value=formatExpeditionSeed(this.selectedSeed);});
   const button=(id,label,fn)=>{const b=document.createElement('button');b.type='button';b.id=id;b.textContent=label;b.addEventListener('click',fn);return b;};
   const status=document.createElement('span');status.id='seed-status';status.setAttribute('aria-live','polite');
   seedPanel.append(field,button('seed-new','NOVA · N / L3',()=>this.newSeed()),button('seed-repeat','ÚLTIMA · R / R3',()=>this.repeatSeed()),status);
   document.querySelector('.class-cards')?.before(seedPanel);
  }
  const classButtons=[];
  for(const button of document.querySelectorAll('[data-preview-class]')){
   const listener=()=>this.chooseClassCard(button);
   button.addEventListener('click',listener);classButtons.push([button,listener]);
  }
  const pointerClick=pointer=>{
   if(this.entry?.open||this.settings?.open||this.run.over||this.classSelectionOpen||this.run.pendingTalentChoices?.length||this.itemUI.active())return;
   const x=Math.floor(pointer.worldX/TILE),y=Math.floor(pointer.worldY/TILE);
   if(x<0||y<0||x>=WIDTH||y>=HEIGHT)return;
   this.cancelAutoRoute();
   if(this.aim!==null){this.castAt(x,y);return;}
   const p=this.run.hero,enemy=this.run.enemies.find(e=>e.hp>0&&e.x===x&&e.y===y);
   const distance=Math.abs(x-p.x)+Math.abs(y-p.y);
   if(enemy){
    if(distance<=p.range)return this.perform({type:'ATTACK',enemyId:enemy.id});
    this.report('Inimigo fora do alcance. Aproxime-se para atacar.');return;
   }
   if(distance===0){this.perform({type:'INTERACT'});return;}
   if(distance===1){this.perform({type:'MOVE',dx:x-p.x,dy:y-p.y});return;}
   const path=planPreviewRoute(this.run,x,y);
   if(!path)return this.report('Destino inacessível ou ainda não explorado.');
   if(nearPreviewThreat(this.run,this.visible))
    return this.report('Há um inimigo próximo. Resolva o combate antes de caminhar automaticamente.');
   this.beginAutoRoute(path,x,y);
  };
  this.input.on('pointerdown',pointerClick);
  const talentList=el('talent-options');
  const onTalentClick=event=>{
   const button=event.target.closest('button[data-preview-talent]');
   if(button&&talentList.contains(button))this.chooseTalent(button.dataset.previewTalent);
  };
  talentList?.addEventListener('click',onTalentClick);
  const chronicleToggle=el('chronicle-toggle');
  const onChronicleToggle=()=>{
   const body=el('chronicle-body');
   if(!body)return;
   const open=body.classList.contains('hidden');
   body.classList.toggle('hidden',!open);
   chronicleToggle.setAttribute('aria-expanded',String(open));
   chronicleToggle.firstChild.textContent=open?'OCULTAR HISTÓRICO ':'VER HISTÓRICO ';
   if(open)this.syncHistory();
  };
  chronicleToggle?.addEventListener('click',onChronicleToggle);
  const threatToggle=el('threat-toggle'),threatList=el('threat-list');
  const onThreatToggle=()=>{
   if(!threatToggle||!threatList)return;
   const expanded=threatList.classList.contains('hidden');
   threatList.classList.toggle('hidden',!expanded);
   threatToggle.setAttribute('aria-expanded',String(expanded));
   threatToggle.textContent=expanded?'OCULTAR AMEAÇAS ▴':'VER AMEAÇAS ▾';
   if(expanded)this.syncThreats();
  };
  const onThreatClick=e=>{
   const button=e.target.closest('button[data-preview-enemy-id]');
   if(!button||!threatList?.contains(button)||button.disabled)return;
   if(this.classSelectionOpen||this.run.over||this.aim!==null||
    this.run.pendingTalentChoices?.length||this.itemUI.active())return;
   const id=Number(button.dataset.previewEnemyId);
   const target=previewThreats(this.run,this.visible,30).threats
    .find(t=>t.id===id&&t.canAttack);
   if(!target)return this.report('O alvo não está mais ao alcance ou à vista.');
   this.cancelAutoRoute();
   this.perform({type:'ATTACK',enemyId:id});
  };
  threatToggle?.addEventListener('click',onThreatToggle);
  threatList?.addEventListener('click',onThreatClick);
  const finalChoices=el('ending-choices');
  const onEndingClick=e=>{
   const button=e.target.closest('button[data-preview-ending]');
   if(button&&finalChoices.contains(button))this.chooseEnding(button.dataset.previewEnding);
  };
  finalChoices?.addEventListener('click',onEndingClick);
  this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{
   this.reader?.destroy();this.settings?.destroy();
   this.entry?.destroy();this.tutorial?.destroy();classBack?.removeEventListener('click',onClassBack);
   this.audio?.destroy();this.perf?.destroy();
   document.removeEventListener('keydown',onKey);
   for(const [button,listener] of buttons)button.removeEventListener('click',listener);
   for(const [button,listener] of classButtons)button.removeEventListener('click',listener);
   contractPicker?.removeEventListener('click',onContract);contractPicker?.remove();
   cursePicker?.removeEventListener('click',onCurse);cursePicker?.remove();preparationRow?.remove();seedPanel?.remove();
   this.scale.off('resize',resize);
   this.input.off('pointerdown',pointerClick);
   this.itemUI?.destroy();
   if(stage){delete stage.dataset.lighting;delete stage.dataset.terrain;}
   this.clearCombatFeedback();
   this.combatParticles?.destroy();
   this.arcaneEffects?.destroy();
   this.motionPreference?.removeEventListener?.('change',motionChanged);
   this.ambient?.destroy();
   this.heroPilot?.destroy();
   this.bestiary?.destroy();
   if(stage){delete stage.dataset.objectArt;delete stage.dataset.objectCount;delete stage.dataset.architecture;}
   talentList?.removeEventListener('click',onTalentClick);
   chronicleToggle?.removeEventListener('click',onChronicleToggle);
   threatToggle?.removeEventListener('click',onThreatToggle);
   threatList?.removeEventListener('click',onThreatClick);
   finalChoices?.removeEventListener('click',onEndingClick);
  });
  this.draw();this.sync();
  this.syncClassPicker();
  if(existing)saveWithRecovery(storage(),this.run);
  if(entryEnabled(location.search))this.showEntry();
 }
 showEntry(){this.entry?.show(loadPreview(storage()));}
 command(command){
  if(this.reader?.open||this.settings?.open||this.entry?.open)return;
  if(command==='settings'){this.settings?.show();return;}
  if(command==='cancel-route'){this.cancelAutoRoute('Caminhada interrompida.');return;}
  // REINICIAR sempre abre a seleção, inclusive após morte, epílogo ou
  // durante um modal. O save atual só é trocado ao confirmar outra classe.
  if(command==='restart'){this.restart();return;}
  if(this.classSelectionOpen||this.run.pendingTalentChoices?.length||this.itemUI.active()||this.run.over)return;
  this.cancelAutoRoute();
  const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  if(dirs[command]){
   if(this.aim!==null){this.report('Selecione um alvo para a habilidade, ou Esc para cancelar.');return;}
   this.perform({type:'MOVE',dx:dirs[command][0],dy:dirs[command][1]});
  }
  if(command==='wait')this.perform({type:'WAIT'});
  if(command==='potion')this.perform({type:'POTION'});
  if(command==='interact')this.perform({type:'INTERACT'});
  if(command==='attack'){if(this.aim!==null)this.castNearest();else this.attackNearest();}
  if(command==='skill0'||command==='skill1')this.selectSkill(Number(command.slice(-1)));
 }
 cycleContract(delta){
  if(!this.classSelectionOpen||!(contractsOptIn(location.search)||(packOptIn(location.search)||spoilsOptIn(location.search))))return;
  this.contractIndex=((this.contractIndex||0)+delta+CONTRACTS.length+1)%(CONTRACTS.length+1);this.syncContractPicker();
 }
 syncContractPicker(){
  const button=el('contract-picker');if(!button)return;
  const c=CONTRACTS[(this.contractIndex||0)-1],done=contractCompletions(readPreviewHistory(storage()));
  button.textContent=c?'CONTRATO · '+c.title+(done.includes(c.id)?' (já cumprido)':'')+' — '+c.objective+' · C / LB/RB para alternar':'SEM CONTRATO · Expedição livre. C / LB/RB ou toque para escolher uma missão voluntária.';
 }
 cycleCurseSelection(delta){
  if(!this.classSelectionOpen||!spoilsOptIn(location.search))return;
  this.selectedCurseId=cycleCurse(this.selectedCurseId,delta);this.syncCursePicker();
 }
 syncCursePicker(){
  const b=el('curse-picker');if(!b)return;
  const c=curseById(this.selectedCurseId);b.dataset.curseId=c?.id||'none';
  b.textContent=(c?c.name+' · Descida: '+c.hp+' PV / '+c.mana+' foco':'SEM MALDIÇÃO · Descida: até 5 PV / 6 foco')+' · V / X-Y';
  b.setAttribute('aria-label',(c?c.name+' — '+c.desc:'Sem maldição. Recuperação normal ao descer.')+'; V, X/Y ou toque para alternar.');
 }
 newSeed(){if(!this.classSelectionOpen)return;this.selectedSeed=randomExpeditionSeed();this.syncSeedPicker();}
 repeatSeed(){if(!this.classSelectionOpen)return;const seed=latestExpeditionSeed(readPreviewHistory(storage()));if(seed!==null){this.selectedSeed=seed;this.syncSeedPicker();}}
 syncSeedPicker(updateField=true){
  const field=el('seed-input'),status=el('seed-status'),repeat=el('seed-repeat');if(!field)return;
  if(updateField&&this.selectedSeed!==null)field.value=formatExpeditionSeed(this.selectedSeed);
  field.setAttribute('aria-invalid',String(this.selectedSeed===null));
  status.textContent=this.selectedSeed===null?'Seed inválida. Use 1–4294967295 ou 0x + hexadecimal.':'SEED · '+formatExpeditionSeed(this.selectedSeed);
  repeat.disabled=latestExpeditionSeed(readPreviewHistory(storage()))===null;
 }
 syncClassPicker(){
  if(this.classSelectionOpen){this.syncContractPicker();this.syncCursePicker();this.syncSeedPicker();}
  const picker=el('class-selection');
  if(picker)picker.classList.toggle('hidden',!this.classSelectionOpen);
  const back=el('class-back');if(back)back.hidden=!this.entryClassSelection;
  const cards=[...document.querySelectorAll('[data-preview-class]')];
  if((loadoutsOptIn(location.search)||(contractsOptIn(location.search)||(packOptIn(location.search)||spoilsOptIn(location.search))))&&this.classSelectionOpen){
   const choices=loadoutOptions(readPreviewHistory(storage()));
   for(const [index,button] of cards.entries())if(button.dataset.loadout){
    const choice=choices.find(d=>d.classId===button.dataset.previewClass&&d.id===button.dataset.loadout);
    button.disabled=!choice?.available;button.querySelector('b').textContent=choice?.available?(index+1)+' · ESCOLHER':'BLOQUEADO · '+choice?.requirement;
   }
   if(cards[this.classPickerIndex]?.disabled||!cards[this.classPickerIndex])this.classPickerIndex=0;
  }
  for(const [index,button] of cards.entries()){
   const selected=this.classSelectionOpen&&index===this.classPickerIndex;
   button.classList.toggle('pad-selected',selected);
   button.setAttribute('aria-current',selected?'true':'false');
  }
 }
 moveClassPicker(delta){
  const cards=[...document.querySelectorAll('[data-preview-class]')];
  if(typeof delta==='string'){const i=spatialIndex(cards,this.classPickerIndex,delta);if(i>=0)this.classPickerIndex=i;}else for(let n=0;n<cards.length;n++){this.classPickerIndex=nextClassPickerIndex(this.classPickerIndex,delta,cards.length);if(!cards[this.classPickerIndex].disabled)break;}
  this.syncClassPicker();const chosen=cards[this.classPickerIndex];
  if((loadoutsOptIn(location.search)||(contractsOptIn(location.search)||(packOptIn(location.search)||spoilsOptIn(location.search)))))chosen?.focus({preventScroll:document.documentElement.dataset.zeroScroll==='1'});
  this.report('Classe selecionada: '+(loadoutById(chosen.dataset.previewClass,chosen.dataset.loadout)?.name||PREVIEW_CLASSES[chosen.dataset.previewClass].name)+'. Pressione A ou Enter para iniciar.');
 }
 syncGamepadState(connected){
  if(this.lastPadConnected===connected)return;
  this.lastPadConnected=connected;
  const node=el('gamepad-status');
  if(node)node.textContent=connected?'CONTROLE CONECTADO · LB INTERAGIR · RB ESPERAR · A ATACAR/CONFIRMAR':
   'CONTROLE DESCONECTADO · USE TECLADO OU TOQUE';
 }
 chooseClassCard(card){
  if(!card||card.disabled)return;
  this.chooseClass(card.dataset.previewClass,card.dataset.loadout||'standard');
 }
 chooseClass(classId,loadout='standard'){
  if(this.entry?.open||!PREVIEW_CLASSES[classId])return;
  const enabled=(loadoutsOptIn(location.search)||(contractsOptIn(location.search)||(packOptIn(location.search)||spoilsOptIn(location.search)))),legacyMeta=enabled?readPreviewHistory(storage()):{};
  if(loadout!=='standard'&&(!enabled||!loadoutOptions(legacyMeta).some(d=>d.classId===classId&&d.id===loadout&&d.available)))return;
  if(cyclesEnabled(location.search)&&this.selectedSeed===null){el('seed-input')?.focus({preventScroll:true});return;}
  const next=initialPreviewRun(cyclesEnabled(location.search)?this.selectedSeed:fixedSeed(),startFloor(),classId,{authored:authoredOptIn(location.search),living:livingOptIn(location.search),roomEvents:roomEventsOptIn(location.search),tactics:tacticsOptIn(location.search),elites:elitesOptIn(location.search),guardian:guardianOptIn(location.search),director:directorOptIn(location.search),narrative:narrativeOptIn(location.search),memory:memoryOptIn(location.search),voices:voicesOptIn(location.search),politics:politicsOptIn(location.search),scribe:scribeOptIn(location.search),endings:endingsOptIn(location.search),legacy:legacyOptIn(location.search),loadouts:enabled,loadout,legacyMeta,contracts:(contractsOptIn(location.search)||(packOptIn(location.search)||spoilsOptIn(location.search))),contractId:CONTRACTS[(this.contractIndex||0)-1]?.id??null,pack:(packOptIn(location.search)||spoilsOptIn(location.search)),spoils:spoilsOptIn(location.search),spoilLoot:spoilLootMode(location.search),missionItems:missionItemsOptIn(location.search),curseId:this.selectedCurseId??null});next.previewSessionId=newPreviewSessionId();
  if(!saveWithRecovery(storage(),next,{replace:true})){const warning=document.querySelector('.class-warning');if(warning)warning.textContent='Não foi possível gravar a nova expedição. O save anterior foi preservado; verifique o armazenamento.';return;}
  this.entryClassSelection=false;
  this.tutorial?.reset();this.nextTutorialCheck=0;
  this.audio?.stopMusic();this.musicCombatUntil=0;
  this.clearCombatFeedback();
  if(el('combat-status'))el('combat-status').textContent='Nenhum confronto registrado nesta expedição.';
  this.run=next;
  this.previewRun=this.run;this.visible=previewVisible(this.run);
  this.aim=null;this.classSelectionOpen=false;this.cancelAutoRoute();
  this.talentSelectedIndex=0;this.lastTalentKey='';this.finalSelectedIndex=0;
  this.syncClassPicker();
  this.draw();this.sync();this.audio?.play(['confirm']);
 }
 restart(seed=null,seal=null){
  if(cyclesEnabled(location.search))this.selectedSeed=preparationSeed(location.search,seed);
  this.audio?.clear();this.audio?.stopMusic();this.musicCombatUntil=0;
  this.clearCombatFeedback();
  // Abrir a seleção não apaga a campanha; só escolher uma classe o faz.
  this.cancelAutoRoute();this.aim=null;this.classPickerIndex=0;this.contractIndex=0;this.selectedCurseId=curseOptIn(location.search);
  if(seal&&sealsEnabled(location.search)&&sealAvailable(seal,readPreviewHistory(storage()))){
   this.selectedSeed=seal.seed;this.contractIndex=CONTRACTS.findIndex(c=>c.id===seal.contractId)+1;this.selectedCurseId=seal.curseId;
   const cards=[...document.querySelectorAll('[data-preview-class]')];
   this.classPickerIndex=Math.max(0,cards.findIndex(b=>b.dataset.previewClass===seal.classId&&(b.dataset.loadout||'standard')===seal.loadout));
  }
  this.classSelectionOpen=true;this.syncClassPicker();this.sync();
 }
 selectSkill(which){
  if(this.classSelectionOpen||this.run.over||this.run.pendingTalentChoices?.length||this.itemUI.active())return;
  const skill=PREVIEW_CLASSES[this.run.hero.classId].skills[which];
  if(!skill)return;
  if(this.run.hero.mana<skill.cost){
   this.aim=null;this.report('Foco insuficiente: '+skill.cost+' necessários.');this.syncAim();return;
  }
  if(skill.target){
   this.aim=this.aim===which?null:which;
   this.syncAim();
   this.report(this.aim===null?'Mira cancelada.':'MIRA: '+skill.name+' · toque no mapa ou ESPAÇO para alvo próximo.');
  }else{
   this.aim=null;
   this.perform({type:'SKILL',which});
  }
 }
 castAt(x,y){
  if(this.classSelectionOpen||this.aim===null)return;
  const which=this.aim;
  const result=this.perform({type:'SKILL',which,x,y});
  if(result?.consumesTurn){this.aim=null;this.syncAim();}
 }
 castNearest(){
  if(this.aim===null)return;
  const skill=PREVIEW_CLASSES[this.run.hero.classId].skills[this.aim],p=this.run.hero;
  const dist=e=>Math.abs(e.x-p.x)+Math.abs(e.y-p.y);
  const foe=this.run.enemies.filter(e=>e.hp>0&&this.visible.has(e.y*WIDTH+e.x)&&dist(e)<=skill.range)
   .filter(e=>window.GolzdovNavigation.lineClear(this.run.map,WIDTH,HEIGHT,p.x,p.y,e.x,e.y))
   .sort((a,b)=>dist(a)-dist(b)||a.id-b.id)[0];
  if(foe)this.castAt(foe.x,foe.y);
  else this.report('Nenhum alvo válido para '+skill.name+'. Toque em uma posição visível.');
 }
 syncAim(){
  const hint=el('aim-hint'),aiming=this.aim!==null;
  if(hint){hint.classList.toggle('hidden',!aiming);if(aiming)hint.textContent='✧ MIRANDO '+PREVIEW_CLASSES[this.run.hero.classId].skills[this.aim].name+' · clique no mapa ou ESPAÇO · ESC cancela';}
  for(let which=0;which<2;which++){
   const btn=el('skill'+which+'-button');
   if(btn)btn.classList.toggle('aiming',this.aim===which);
  }
 }
 attackNearest(){
  if(this.classSelectionOpen||this.run.over||this.run.pendingTalentChoices?.length||this.itemUI.active())return;
  const hero=this.run.hero;
  const options=this.run.enemies.filter(e=>e.hp>0&&this.visible.has(e.y*WIDTH+e.x))
   .sort((a,b)=>(Math.abs(a.x-hero.x)+Math.abs(a.y-hero.y))-(Math.abs(b.x-hero.x)+Math.abs(b.y-hero.y)));
  const enemy=options.find(e=>Math.abs(e.x-hero.x)+Math.abs(e.y-hero.y)<=hero.range&&
   window.GolzdovNavigation.lineClear(this.run.map,WIDTH,HEIGHT,hero.x,hero.y,e.x,e.y));
  if(enemy)this.perform({type:'ATTACK',enemyId:enemy.id});
  else this.report('Nenhum inimigo visível ao alcance do ataque.');
 }
 perform(action){
  if(this.settings?.open)return null;
  if(this.entry?.open)return null;
  if(this.classSelectionOpen||
    (this.run.over&&!(this.run.pendingFinalChoice&&action.type==='CHOOSE_ENDING'))||
    (this.run.pendingTalentChoices?.length&&action.type!=='CHOOSE_TALENT')){
   this.report('Resolva a escolha de ascensão antes de continuar.');return null;
  }
  this.clearCombatFeedback();
  const priorHero=snapshotHero(this.run);
  const result=previewAction(this.run,action);
  this.visible=previewVisible(this.run);
  if(result.consumesTurn||result.events.length||[
   'relic-swap-required','relic-swap-pending','relic-back','relic-equipped',
   'relic-skipped','stairs-cancelled','descended','shrine-used','ending-chosen'
  ].includes(result.status)){if(!saveWithRecovery(storage(),this.run,{checkpointTurn:result.consumesTurn}))this.report('Não foi possível salvar. Exporte o progresso anterior antes de fechar.');}
  if(result.status==='blocked')this.report('Uma parede de ossos impede a passagem.');
  if(result.status==='out-of-range')this.report('O inimigo está fora do alcance.');
  this.draw(result.events);this.sync();
  this.heroPilot?.react(priorHero,this.run,action,result,this.currentFxLevel()!=='off');
  this.showCombatFeedback(result.events);
  if(!this.run.over&&this.tutorial?.needsHints)this.tutorial.queue(tutorialCandidates(this.run,this.visible,result));
  if(priorHero.floor!==this.run.floor)this.musicCombatUntil=0;
  if(combatMusicEvent(result.events,this.visible,WIDTH,HEIGHT))this.musicCombatUntil=this.time.now+4500;
  this.musicNextCheck=0;
  this.audio?.play(audioCues(priorHero,this.run,action,result,this.visible,WIDTH,HEIGHT));
  return result;
 }
 beginAutoRoute(path,x,y){
  this.autoPath=path;this.routeTarget={x,y};this.nextAutoAt=0;
  this.syncAutoRoute();
  this.report('Caminhando até o destino. Esc, B ou PARAR interrompem a rota.');
 }
 cancelAutoRoute(message=''){
  const wasActive=this.autoPath.length>0;
  this.autoPath=[];this.routeTarget=null;
  this.syncAutoRoute();
  if(wasActive&&message)this.report(message);
 }
 syncAutoRoute(){
  const active=this.autoPath.length>0&&!this.run.over&&!this.classSelectionOpen;
  const container=el('route-feedback'),text=el('route-text');
  if(container)container.classList.toggle('hidden',!active);
  if(text&&active)text.textContent='ROTA ATIVA · '+this.autoPath.length+
   ' passo(s) · destino '+(this.routeTarget?.x??'?')+','+(this.routeTarget?.y??'?');
  if(!this.routeGraphics)return;
  this.routeGraphics.clear();
  if(!active){if(!this.autoPath.length)this.routeTarget=null;return;}
  const points=routeCoordinates(this.run.hero,this.autoPath);
  this.routeGraphics.lineStyle(2,0xe4be8b,.8);
  this.routeGraphics.fillStyle(0xe4be8b,.35);
  for(const p of points){
   this.routeGraphics.strokeRect((p.x+.15)*TILE,(p.y+.15)*TILE,TILE*.7,TILE*.7);
   this.routeGraphics.fillCircle((p.x+.5)*TILE,(p.y+.5)*TILE,3);
  }
  if(this.routeTarget){
   this.routeGraphics.lineStyle(3,0xf8dd9c,1);
   this.routeGraphics.strokeCircle((this.routeTarget.x+.5)*TILE,
    (this.routeTarget.y+.5)*TILE,TILE*.35);
  }
 }
 clearCombatFeedback(){
  this.combatParticles?.clear();
  this.arcaneEffects?.clear();
  for(const object of this.combatObjects){
   this.tweens.killTweensOf(object);
   object.destroy();
  }
  this.combatObjects.clear();
 }
 showCombatFeedback(events){
  const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches??false;
  const budget=FX_BUDGETS[this.currentFxLevel()];
  this.arcaneEffects?.show(events,this.visible,this.run.map,WIDTH,HEIGHT,reducedMotion,budget.glyphs);
  const cues=visibleCombatCues(combatCues(events),this.visible,WIDTH,HEIGHT);
  if(!cues.length)return;
  const status=el('combat-status');
  if(status)status.textContent=combatAnnouncement(cues);
  this.combatParticles?.emit(cues,this.visible,WIDTH,HEIGHT,reducedMotion,budget.particles);
  for(const [i,cue] of cues.entries()){
   const text=this.add.text((cue.x+.5)*TILE,(cue.y+.23)*TILE-i%3*3,
    cue.text,{
     fontFamily:'monospace',fontSize:cue.critical?'19px':'15px',
     fontStyle:'bold',color:'#'+cue.color.toString(16).padStart(6,'0'),
     stroke:'#100e16',strokeThickness:4,
     backgroundColor:'#100e16c9',padding:{x:4,y:3}
    }).setOrigin(.5,1).setDepth(50);
   this.combatObjects.add(text);
   const done=()=>{if(this.combatObjects.delete(text))text.destroy();};
   if(reducedMotion||budget.particles===0)this.time.delayedCall(1050,done);
   else this.tweens.add({targets:text,y:text.y-22,alpha:0,
    duration:950,ease:'Sine.easeOut',onComplete:done});
  }
 }
 report(message){if(el('scene-status'))el('scene-status').textContent=message;}
 currentFxLevel(){return this.fxQueryOff||this.motionPreference?.matches?'off':this.fxLevel;}
 refreshAmbient(){
  const level=this.currentFxLevel();
  this.ambient?.setPlan(ambientPlan(this.run,this.visible,WIDTH,HEIGHT,level,this.dressedTerrain,this.atmosphereEnabled),level);
 }
 draw(events=[]){
  const drawStart=this.perf?.enabled?performance.now():0;
  this.bestiary?.sync(this.run,this.visible,WIDTH,HEIGHT,events,this.currentFxLevel()!=='off');
  const count=drawClassicMap(this.worldCtx,this.run,this.visible,TILE,this.atmosphereEnabled,this.dressedTerrain,this.bestiary?.available,this.objects,this.architecture);
  const stage=el('phaser-stage');if(stage)stage.dataset.objectCount=String(count);
  this.textures.get('classic-world-p3').refresh();
  drawClassicHero(this.heroCtx,this.run.hero);
  this.textures.get('classic-hero-p3').refresh();
  this.hero.setPosition((this.run.hero.x+.5)*TILE,(this.run.hero.y+.5)*TILE);
  this.heroPilot?.sync(this.run);
  this.refreshAmbient();
  if(this.perf?.enabled)this.perf.draw(performance.now()-drawStart);
 }
 sync(){
  const label=el('inventory-capacity-label');if(label)label.textContent=packEnabled(this.run?.hero)?'MOCHILA':'RELÍQUIAS';
  const g=this.run,p=g.hero;
  if(finishedPreviewRun(g)){
   const archive=archivePreviewRun(storage(),g);
   if(archive.status==='archived')saveWithRecovery(storage(),g);
  }
  this.syncHistory();
  this.syncAutoRoute();
  this.syncThreats();
  const pairs={
   'hero-hp':p.hp+' / '+p.maxhp,
   'hero-focus':p.mana+' / '+p.maxmana,
   'hero-level':String(p.level),
   'run-turn':String(g.turn),
   'run-floor':g.floor+' / 5',
   'hero-potions':String(p.potions),
   'run-kills':String(g.kills),
   'hero-coins':String(p.coins),
   'hero-relic-slots':packOccupied(p)+' / '+packCapacity(p),
   'scene-seed':g.seed.toString(16).toUpperCase().padStart(8,'0')
  };
  for(const [id,value] of Object.entries(pairs))if(el(id))el(id).textContent=value;
  const bars={'hp-fill':p.maxhp>0?p.hp/p.maxhp:0,'focus-fill':p.maxmana>0?p.mana/p.maxmana:0};
  for(const [id,ratio] of Object.entries(bars))if(el(id))el(id).style.width=(Math.max(0,Math.min(1,ratio))*100)+'%';
  const end=el('run-ending');
  if(end){
   end.classList.toggle('hidden',!g.over);
   if(g.over){
    const decision=!!g.pendingFinalChoice;
    const path=PREVIEW_ENDING_COPY[g.previewOutcome];
    const copy=decision?PREVIEW_ENDING_COPY.decision:
     path?.story?path:PREVIEW_ENDING_COPY.death;
    if(el('ending-kicker'))el('ending-kicker').textContent=copy.kicker;
    if(el('ending-title'))el('ending-title').textContent=copy.title;
    if(el('ending-story'))el('ending-story').textContent=decision?
     copy.intro:path?.story||copy.story;
    if(el('ending-substory'))el('ending-substory').textContent=decision?
     copy.question:g.previewOutcome==='death'?'':(path?.after||PREVIEW_ENDING_COPY.sharedVictory)+(g.endingsVersion===1&&endingEpilogue(g)?' '+endingEpilogue(g):'');
    const options=el('ending-choices');
    if(options){
     options.classList.toggle('hidden',!decision);
     const values=endingOptions(g);
     for(const button of [...options.querySelectorAll('[data-preview-ending]')]){
      if(!values.some(v=>v.id===button.dataset.previewEnding))button.remove();
     }
     for(const value of values){
      let button=options.querySelector('[data-preview-ending="'+value.id+'"]');
      if(!button){button=document.createElement('button');button.type='button';button.dataset.previewEnding=value.id;button.append(document.createElement('strong'),document.createElement('span'));options.append(button);}
      const choice=PREVIEW_ENDING_COPY[value.id];
      setBoneLabel(button.querySelector('strong'),choice.icon==='光'?'focus':'thorns',choice.icon+' '+choice.label);
      button.disabled=!value.available;
      button.querySelector('span').textContent=choice.description+(value.available?'':' · Bloqueado: '+value.requirement);
     }
     if(!values[this.finalSelectedIndex]?.available)this.finalSelectedIndex=0;
     if(el('ending-controls'))el('ending-controls').textContent=(g.endingsVersion===1?'1–5 para escolher (opções disponíveis)':'1/2 para escolher')+' · controle: direcional e A';
    }
    if(el('ending-restart'))el('ending-restart').classList.toggle('hidden',decision);
    if(el('ending-controls'))el('ending-controls').classList.toggle('hidden',!decision);
    if(el('ending-summary'))el('ending-summary').textContent=
     'Estrato '+g.floor+' / 5 · Nível '+p.level+' · '+g.turn+' turnos · '+
     g.kills+' abates · ◈ '+g.treasure+' âmbar';
    if(decision)this.highlightEnding();
   }
  }
  const klass=PREVIEW_CLASSES[p.classId]||PREVIEW_CLASSES.vigia;
  if(el('hero-class'))el('hero-class').textContent=klass.name;
  if(el('hero-weapon'))el('hero-weapon').textContent=klass.weapon;
  syncEquipmentPanel(document,p,heirloomEnabled(location.search));
  for(let which=0;which<2;which++){
   const skill=klass.skills[which],btn=el('skill'+which+'-button');
   if(btn){setBoneLabel(btn,skillBoneIcon(p.classId,which),skill.short+' · '+skill.cost+'✧');btn.disabled=g.over||!!g.pendingTalentChoices?.length||p.mana<skill.cost;}
  }
  this.syncAim();
  this.syncTalentPicker();
  this.itemUI?.sync();
  if(el('scene-heading'))el('scene-heading').textContent=title[g.floor-1];
  if(el('scene-status'))el('scene-status').textContent=g.over
   ?g.pendingFinalChoice?'O ESCRIVÃO CAIU — escolha o destino do Nome.':
    VICTORY_ENDINGS.includes(g.previewOutcome)?(['luz','raiz'].includes(g.previewOutcome)?'VITÓRIA · CAMINHO DA '+g.previewOutcome.toUpperCase():PREVIEW_ENDING_COPY[g.previewOutcome].kicker):
    'FIM DA EXPEDIÇÃO — reinicie para tentar novamente.'
   :(g.pendingTalentChoices?.length?'ASCENSÃO: escolha um talento para continuar.':
   this.itemUI.active()?'Escolha uma opção no painel para continuar.':
   (g.previewLog?.at(-1)||'Explore os corredores do osso.'));
  if(el('recent-log'))el('recent-log').textContent=(g.previewLog||[]).slice(-3).join(' · ');
 }
 syncThreats(){
  const list=el('threat-list'),summary=el('threat-summary'),heroStatus=el('hero-condition-summary');
  if(!list||!summary||!heroStatus)return;
  const data=previewThreats(this.run,this.visible);
  summary.textContent=data.total?
   data.total+' ameaça(s) à vista · '+data.threats.filter(e=>e.canAttack).length+
   ' entre as exibidas ao alcance do ataque.':'Nenhum inimigo à vista.';
  heroStatus.textContent=data.hero.length?
   'Seu estado: '+data.hero.map(s=>s.label+
    (s.turns?' '+s.turns+'t':s.stacks?' ×'+s.stacks:'')).join(' · ')+'.':
   'Seu estado: normal.';
  if(list.classList.contains('hidden'))return;
  list.replaceChildren();
  if(!data.threats.length){
   const li=document.createElement('li');
   li.className='threat-empty';li.textContent='A escuridão está silenciosa por enquanto.';
   list.append(li);return;
  }
  for(const target of data.threats){
   const li=document.createElement('li');li.className='threat-row';
   const info=document.createElement('div');info.className='threat-info';
   const heading=document.createElement('strong');
   heading.textContent=(target.boss?'☠ ':'')+target.name+(target.elite?' · '+target.elite:'')+' · '+target.hp+'/'+target.maxhp+' PV';
   const sub=document.createElement('span');sub.className='threat-distance';
   sub.textContent='DISTÂNCIA '+target.distance+' · '+target.x+','+target.y;
   info.append(heading,sub);
   if(target.scribeDescription){const detail=document.createElement('span');detail.className='threat-distance';detail.textContent=target.scribeDescription;info.append(detail);}
   if(target.guardian){const detail=document.createElement('span');detail.className='threat-distance';detail.textContent=target.guardianDescription;info.append(detail);}
   if(target.elite){const detail=document.createElement('span');detail.className='threat-distance';detail.textContent=target.eliteDescription;info.append(detail);}
   if(target.role){const role=document.createElement('span');role.className='threat-distance';role.textContent=target.role+' · '+target.roleDescription;info.append(role);}
   if(target.conditions.length){
    const states=document.createElement('div');states.className='threat-states';
    for(const condition of target.conditions){
     const label=document.createElement('span');
     label.className='threat-state state-'+condition.kind;
     setBoneLabel(label,conditionBoneIcon(condition.kind),condition.label+' · '+condition.turns+'t');
     states.append(label);
    }
    info.append(states);
   }
   const button=document.createElement('button');button.type='button';
   button.dataset.previewEnemyId=String(target.id);
   if(target.canAttack)setBoneLabel(button,'attack','ATACAR');else button.textContent='FORA DE ALCANCE';
   button.disabled=!target.canAttack||this.classSelectionOpen||this.run.over||
    !!this.run.pendingTalentChoices?.length||this.itemUI.active()||this.aim!==null;
   button.setAttribute('aria-label','Atacar '+target.name);
   li.append(info,button);list.append(li);
  }
  if(data.total>data.threats.length){
   const li=document.createElement('li');li.className='threat-empty';
   li.textContent='Exibindo '+data.threats.length+' de '+data.total+' ameaças próximas.';
   list.append(li);
  }
 }
 syncHistory(){
  const body=el('chronicle-body'),stats=el('chronicle-stats'),list=el('chronicle-records');
  if(!body||!stats||!list)return;
  const meta=readPreviewHistory(storage());
  stats.textContent='EXPEDIÇÕES '+meta.runs+' · VITÓRIAS '+meta.wins+
   ' · DERROTAS '+meta.deaths+' · MELHOR ESTRATO '+meta.best+'/5 · ABATES '+meta.kills+
   ' · LUZ 光 '+meta.luz+' · RAIZ 根 '+meta.raiz+(EXTRA_ENDINGS.some(k=>Object.hasOwn(meta,k))?' · SONHO 夢 '+(meta.sonho||0)+' · DECRETO § '+(meta.decreto||0)+' · NOME DESTRUÍDO '+(meta.destruido||0):'');
  // Evita reconstruir a lista em cada turno com o painel fechado.
  if(body.classList.contains('hidden'))return;
  const showLegacy=this.run?.legacyVersion===1||legacyOptIn(location.search)||!!meta.legacy;
  const fingerprint=JSON.stringify([meta.records,showLegacy?legacyProjection(meta):null,meta.contractCompletions,meta.curseCompletions,meta.feats,spoilsOptIn(location.search),this.run?.hero?.spoils?.version,!!this.run?.curseVersion]);
  if(list.dataset.recordsHash===fingerprint)return;
  list.dataset.recordsHash=fingerprint;
  list.replaceChildren();
  let legacyPanel=el('chronicle-legacy');
  if(showLegacy){
   if(!legacyPanel){legacyPanel=document.createElement('section');legacyPanel.id='chronicle-legacy';legacyPanel.className='chronicle-legacy';list.before(legacyPanel);}
   const p=legacyProjection(meta),heading=document.createElement('h3'),summary=document.createElement('p');
   heading.textContent='LEGADO DOS MORTOS · '+p.unlocked+'/'+p.dossiers.length;
   summary.textContent=p.facts.rooms.length+'/6 salas · '+p.facts.events.length+'/5 vozes · '+p.facts.classes.length+'/3 classes vitoriosas · '+p.facts.finals.length+'/5 finais. Registros persistentes, sem bônus de combate.';
   legacyPanel.replaceChildren(heading,summary);
   for(const d of p.dossiers){
    const detail=document.createElement('details'),title=document.createElement('summary'),copy=document.createElement('p');
    title.textContent=(d.unlocked?'DESBLOQUEADO · ':'BLOQUEADO · ')+d.title;copy.textContent=d.unlocked?d.text:d.requirement;
    detail.dataset.legacyDossier=d.id;detail.dataset.unlocked=String(d.unlocked);detail.append(title,copy);legacyPanel.append(detail);
   }
   if(meta.contractCompletions||this.run?.contractVersion===1||(contractsOptIn(location.search)||(packOptIn(location.search)||spoilsOptIn(location.search)))){
    const done=contractCompletions(meta),label=document.createElement('p');label.textContent='CONTRATOS DA RESISTÊNCIA · '+done.length+'/5 cumpridos';legacyPanel.append(label);
    for(const c of CONTRACTS){const p=document.createElement('p');p.textContent=(done.includes(c.id)?'CUMPRIDO · ':'NÃO CUMPRIDO · ')+c.title;legacyPanel.append(p);}
   }
  }else legacyPanel?.remove();
  let cursePanel=el('chronicle-curses');
  if(meta.curseCompletions||meta.records.some(r=>r.curseId)||this.run?.curseVersion===1||spoilsOptIn(location.search)){
   if(!cursePanel){cursePanel=document.createElement('section');cursePanel.id='chronicle-curses';cursePanel.className='chronicle-curses';list.before(cursePanel);}
   const c=curseChronicle(meta),title=document.createElement('h3');title.textContent='VOTOS DOS CONDENADOS · '+c.completed.length+'/3 vencidos';cursePanel.replaceChildren(title);
   for(const entry of c.entries){const p=document.createElement('p');p.dataset.curseAchievement=entry.id;p.textContent=(entry.completed?'VENCIDO · ':'NÃO VENCIDO · ')+entry.name;cursePanel.append(p);}
  }else cursePanel?.remove();
  let featPanel=el('chronicle-feats');
  if(meta.feats||this.run?.hero?.spoils?.version===1||spoilsOptIn(location.search)){
   if(!featPanel){featPanel=document.createElement('section');featPanel.id='chronicle-feats';featPanel.className='chronicle-feats';list.before(featPanel);}
   const f=featChronicle(meta),title=document.createElement('h3');title.textContent='GLÓRIA DOS INSEPULTOS · '+f.completed.length+'/'+f.entries.length;featPanel.replaceChildren(title);
   for(const [category,label] of [['exploration','EXPLORAÇÃO'],['combat','COMBATE'],['survival','SOBREVIVÊNCIA']]){
    const h=document.createElement('h4');h.textContent=label;featPanel.append(h);
    for(const entry of f.entries.filter(e=>e.category===category)){const detail=document.createElement('details'),summary=document.createElement('summary'),copy=document.createElement('p');detail.dataset.feat=entry.id;detail.dataset.unlocked=String(entry.completed);summary.textContent=(entry.completed?'CUMPRIDO · ':'PENDENTE · ')+entry.name;copy.textContent=entry.requirement;detail.append(summary,copy);featPanel.append(detail);}
   }
  }else featPanel?.remove();
  for(const record of meta.records){
   const li=document.createElement('li');
   const title=document.createElement('strong'),details=document.createElement('span');
   const result=record.outcome==='luz'?'光 LUZ':record.outcome==='raiz'?'根 RAIZ':record.outcome==='sonho'?'夢 SONHO':record.outcome==='decreto'?'§ DECRETO':record.outcome==='destruido'?'名 NOME DESTRUÍDO':'† DERROTA';
   const cls=PREVIEW_CLASSES[record.classId]?.name||record.classId;
   title.textContent=result+' · '+cls+' · Estrato '+record.floor+'/5';
   details.textContent=(record.loadout&&record.loadout!=='standard'?(loadoutById(record.classId,record.loadout)?.name||'')+' · ':'')+'Nível '+record.level+' · '+record.turns+' turnos · '+
    record.kills+' abates · ◈ '+record.treasure+' · seed '+record.seed.toString(16).toUpperCase().padStart(8,'0');
   li.append(title,details);
   if(record.contract){const p=document.createElement('span');p.textContent='Contrato: '+contractById(record.contract.id).title+' · '+contractStatusLabel(record.contract.status);li.append(p);}
   if(record.curseId){const p=document.createElement('span');p.textContent='Voto: '+curseById(record.curseId).name;li.append(p);}
   list.append(li);
  }
  if(!meta.records.length){
   const li=document.createElement('li');
   li.textContent='Nenhuma expedição concluída nesta preview.';
   list.append(li);
  }
 }
 chooseEnding(id){
  if(!this.run.pendingFinalChoice)return;
  const result=this.perform({type:'CHOOSE_ENDING',ending:id});
  if(result?.status==='ending-chosen')this.finalSelectedIndex=0;
 }
 selectEnding(direction){
  const values=endingOptions(this.run);
  if(typeof direction==='string'){const i=spatialIndex([...el('ending-choices').querySelectorAll('[data-preview-ending]')],this.finalSelectedIndex,direction);if(i>=0)this.finalSelectedIndex=i;}else for(let n=0;n<values.length;n++){this.finalSelectedIndex=(this.finalSelectedIndex+direction+values.length)%values.length;if(values[this.finalSelectedIndex].available)break;}
  this.highlightEnding();
  el('ending-choices')?.querySelectorAll('[data-preview-ending]')[this.finalSelectedIndex]?.focus({preventScroll:document.documentElement.dataset.zeroScroll==='1'});
 }
 highlightEnding(){
  const buttons=[...(el('ending-choices')?.querySelectorAll('[data-preview-ending]')||[])];
  buttons.forEach((button,i)=>button.classList.toggle('pad-selected',i===this.finalSelectedIndex));
 }
 chooseTalent(id){
  if(!this.run.pendingTalentChoices?.includes(id))return;
  const result=this.perform({type:'CHOOSE_TALENT',talentId:id});
  if(result?.status==='talent-chosen'){
   this.talentSelectedIndex=0;
   this.lastTalentKey='';
   this.sync();
  }
 }
 chooseTalentAt(index){
  const choices=this.run.pendingTalentChoices||[];
  if(choices[index])this.chooseTalent(choices[index]);
 }
 moveTalentPicker(dir){const buttons=[...(el('talent-options')?.children||[])],i=spatialIndex(buttons,this.talentSelectedIndex,dir);if(i>=0)this.talentSelectedIndex=i;buttons.forEach((b,j)=>b.classList.toggle('pad-selected',j===this.talentSelectedIndex));buttons[this.talentSelectedIndex]?.focus({preventScroll:true});}
 syncTalentPicker(){
  const modal=el('talent-selection'),list=el('talent-options');
  if(!modal||!list)return;
  const choices=this.run.pendingTalentChoices||[];
  const open=choices.length>0&&!this.classSelectionOpen&&!this.run.over;
  modal.classList.toggle('hidden',!open);
  if(!open){this.lastTalentKey='';return;}
  this.aim=null;
  const key=this.run.hero.classId+'|'+choices.join(',');
  if(key===this.lastTalentKey)return;
  this.lastTalentKey=key;this.talentSelectedIndex=0;
  if(el('talent-desc'))el('talent-desc').textContent='Nível '+this.run.hero.level+
   '. Escolha um talento; no máximo dois exclusivos da classe por expedição.';
  list.replaceChildren();
  for(const [i,t] of pendingTalents(this.run).entries()){
   const button=document.createElement('button');
   button.type='button';button.className='talent-card';
   button.dataset.previewTalent=t.id;
   const heading=document.createElement('strong');setBoneLabel(heading,talentBoneIcon(t.id),(['光','夢','根'].includes(t.icon)?t.icon+' ':'')+t.title);
   const category=document.createElement('small');
   category.textContent=t.kind==='class'?'TALENTO DE CLASSE':'MELHORIA UNIVERSAL';
   const description=document.createElement('span');description.textContent=t.desc;
   const shortcut=document.createElement('b');shortcut.textContent=(i+1)+' · ESCOLHER';
   button.append(heading,category,description,shortcut);
   list.append(button);
  }
  list.querySelector('button')?.focus({preventScroll:true});
 }
 update(time){
  const modal=document.hidden||this.reader?.open||this.entry?.open||this.settings?.open||this.classSelectionOpen;
  const choice=!!this.run.pendingTalentChoices?.length||this.itemUI.active();
  const tutorialBlocked=modal||this.run.over||choice;
  const quality=this.currentFxLevel(),animate=quality!=='off';
  this.perf?.tick(time,tutorialBlocked,quality,this.game.renderer.type===Phaser.WEBGL?'WebGL':'Canvas');
  this.tutorial?.update(time,tutorialBlocked);
  if(!tutorialBlocked&&this.tutorial?.needsHints&&time>=this.nextTutorialCheck){this.nextTutorialCheck=time+250;this.tutorial.offer(tutorialCandidates(this.run,this.visible),time);}
  if(time>=this.musicNextCheck){
   this.musicNextCheck=time+200;
   const paused=tutorialBlocked;
   this.audio?.updateMusic(this.run.floor,musicMood(this.run,this.visible,time<this.musicCombatUntil,WIDTH,HEIGHT),paused);
  }
  this.bestiary?.update(time,tutorialBlocked,animate);
  this.heroPilot?.update(time,modal||(!this.run.over&&choice),animate);
  this.ambient?.update(time,tutorialBlocked);
  const gamepad=navigator.getGamepads?.()?.find(p=>p&&p.connected);
  this.syncGamepadState(!!gamepad);
  this.padLatch.sample(gamepad,previewInputContext(this));
  if(this.reader?.open){this.reader.pad(this.padLatch);return;}
  if(this.settings?.open){this.settings.pad(this.padLatch,time);return;}
  if(this.entry?.open){this.entry.pad(this.padLatch,time);return;}
  if(this.classSelectionOpen&&this.entryClassSelection&&this.padLatch.consume(1)){this.entryClassSelection=false;this.classSelectionOpen=false;this.syncClassPicker();this.showEntry();return;}
  if(this.padLatch.consume(9)){this.settings?.show();return;}
  if(!this.classSelectionOpen&&this.padLatch.consume(8)){this.settings?.showInventory('character');return;}
  if(this.classSelectionOpen){
   if(!gamepad)return;
   if(cyclesEnabled(location.search)){
    if(this.padLatch.consume(10)){this.newSeed();return;}
    if(this.padLatch.consume(11)){this.repeatSeed();return;}
   }
   if(spoilsOptIn(location.search)){
    if(this.padLatch.consume(2)){this.cycleCurseSelection(-1);this.lastPadAt=time;return;}
    if(this.padLatch.consume(3)){this.cycleCurseSelection(1);this.lastPadAt=time;return;}
   }
   if((contractsOptIn(location.search)||(packOptIn(location.search)||spoilsOptIn(location.search)))){
    if(this.padLatch.consume(4)){this.cycleContract(-1);this.lastPadAt=time;return;}
    if(this.padLatch.consume(5)){this.cycleContract(1);this.lastPadAt=time;return;}
   }
   const dir=this.padLatch.consumeMenuDirection(time);
   if(dir){this.moveClassPicker(dir);return;}
   if(this.padLatch.consume(0)){
    this.waitClassARelease=true;
    if((loadoutsOptIn(location.search)||(contractsOptIn(location.search)||(packOptIn(location.search)||spoilsOptIn(location.search)))))this.chooseClassCard(document.querySelectorAll('[data-preview-class]')[this.classPickerIndex]);
    else this.chooseClass(PREVIEW_CLASS_IDS[this.classPickerIndex]);
   }
   return;
  }
  // Segurar A ao confirmar a classe nunca executa um ataque no primeiro turno.
  if(this.waitClassARelease){
   if(gamepad?.buttons?.[0]?.pressed)return;
   this.waitClassARelease=false;
  }
  if(this.run.over&&this.padLatch.consume(3)&&this.reader?.show('ending'))return;
  if(this.run.pendingFinalChoice){
   const pad=gamepad;
   if(!pad)return;
   const pressed=i=>!!pad.buttons[i]?.pressed,axis=i=>pad.axes[i]||0;
   const dir=this.padLatch.consumeMenuDirection(time);if(dir)this.selectEnding(dir);
   else if(this.padLatch.consume(0))this.chooseEnding(endingOptions(this.run)[this.finalSelectedIndex]?.id);
   else return;
   this.lastPadAt=time;return;
  }
  if(this.run.over)return;
  if(this.itemUI.active()&&!this.run.pendingTalentChoices?.length){
   if(this.padLatch.consume(3)&&this.reader?.show('scene'))return;
   if(this.padLatch.consume(2)&&this.reader?.show('comparison'))return;
   const pad=gamepad;
   if(pad&&this.itemUI.pad(pad,this.padLatch,time))this.lastPadAt=time;
   return;
  }
  // Entradas físicas têm precedência sobre a rota automática. Xbox B
  // interrompe sem ativar a habilidade 2 enquanto permanecer pressionado.
  if(this.routeCancelUntilRelease){
   const pad=gamepad;
   if(pad?.buttons[1]?.pressed)return;
   this.routeCancelUntilRelease=false;
  }
  if(!this.run.pendingTalentChoices?.length&&this.autoPath.length){
   const pad=gamepad;
   if(pad&&time-this.lastPadAt>=175){
    const pressed=i=>!!pad.buttons[i]?.pressed,axis=i=>pad.axes[i]||0;
    if(this.padLatch.consume(1)){
     this.routeCancelUntilRelease=true;this.lastPadAt=time;
     this.cancelAutoRoute('Caminhada interrompida pelo controle.');return;
    }
    let manual=null;
    if(pressed(12)||axis(1)<-.55)manual='up';
    else if(pressed(13)||axis(1)>.55)manual='down';
    else if(pressed(14)||axis(0)<-.55)manual='left';
    else if(pressed(15)||axis(0)>.55)manual='right';
    else if(this.padLatch.consume(4))manual='interact';
    else if(this.padLatch.consume(0))manual='attack';
    if(manual){
     this.lastPadAt=time;this.command(manual);return;
    }
   }
   if(time<this.nextAutoAt)return;
   if(nearPreviewThreat(this.run,this.visible)){
    this.cancelAutoRoute('Ameaça próxima! Caminhada pausada; escolha a próxima ação.');return;
   }
   const [dx,dy]=this.autoPath.shift();
   const result=this.perform({type:'MOVE',dx,dy});
   this.nextAutoAt=time+155;
   if(result?.status!=='applied'||this.itemUI.active()||
    this.run.pendingTalentChoices?.length||this.run.over)
    this.cancelAutoRoute('Caminhada interrompida por combate ou interação.');
   else if(nearPreviewThreat(this.run,this.visible))
    this.cancelAutoRoute('Inimigo avistado! A caminhada foi interrompida.');
   else this.syncAutoRoute();
   return;
  }
  if(!this.run.pendingTalentChoices?.length&&time-this.lastPadAt<175)return;
  const pad=gamepad;
  if(!pad)return;
  const pressed=i=>!!pad.buttons[i]?.pressed;
  const axis=(a)=>pad.axes[a]||0;
  if(this.run.pendingTalentChoices?.length){
   const options=this.run.pendingTalentChoices;
   const dir=this.padLatch.consumeMenuDirection(time);if(dir)this.moveTalentPicker(dir);
   else if(this.padLatch.consume(0))this.chooseTalentAt(this.talentSelectedIndex);
   else return;
   this.lastPadAt=time;
   for(const [i,button] of [...(el('talent-options')?.children||[])].entries())
    button.classList.toggle('pad-selected',i===this.talentSelectedIndex);
   return;
  }
  let cmd=null;
  if(pressed(12)||axis(1)<-.55)cmd='up';
  else if(pressed(13)||axis(1)>.55)cmd='down';
  else if(pressed(14)||axis(0)<-.55)cmd='left';
  else if(pressed(15)||axis(0)>.55)cmd='right';
  else if(this.padLatch.consume(0))cmd='attack';
  else if(this.padLatch.consume(3))cmd='skill0';
  else if(this.padLatch.consume(1))cmd=this.aim===null?'skill1':'cancel-aim';
  else if(this.padLatch.consume(2))cmd='potion';
  else if(this.padLatch.consume(4))cmd='interact';
  else if(this.padLatch.consume(5))cmd='wait';
  if(cmd){this.lastPadAt=time;if(cmd==='cancel-aim'){this.aim=null;this.syncAim();}else this.command(cmd);}
 }
}
