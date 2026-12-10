import {validChallenges} from './preview-challenges.js';
import {validFeats} from './preview-feats.js';
import {curseById,validCurseCompletions} from './preview-curses.js';
/* P6D.5 — local, versioned backup; no network or gameplay RNG. */
import {PREVIEW_SAVE_KEY,validatePreviewRun,savePreview} from './preview-save.js';
import {PREVIEW_HISTORY_KEY} from './preview-history.js';
import {PREVIEW_CLASSES} from './preview-classes.js';
import {relicById} from './preview-relics.js';
import {talentById} from './preview-talents.js';
import {ENEMIES} from './world.js';
import {AUTHORED_IDS} from './preview-authored.js';
import {EXTRA_ENDINGS,TERMINAL_OUTCOMES} from './preview-conditional-endings.js';
import {validLegacyHistory} from './preview-legacy.js';
import {loadoutById} from './preview-loadouts.js';
import {validContractRecord,validContractCompletions} from './preview-contracts.js';
export const BACKUP_FORMAT='CATACUMBAS_DE_GOLZDOV_PHASER',BACKUP_VERSION=1,MAX_BACKUP_BYTES=512*1024;
export const RECOVERY_KEY='carcaca_golzdov_phaser_recovery_v1',TX_KEY='carcaca_golzdov_phaser_restore_transaction_v1';
const integer=(n,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const str=(v,max=500)=>typeof v==='string'&&v.length<=max;
const arr=(v,max,fn)=>Array.isArray(v)&&v.length<=max&&v.every(x=>fn(x));
const point=v=>obj(v)&&integer(v.x,0,34)&&integer(v.y,0,34);
const bool=v=>typeof v==='boolean',optional=(v,fn)=>v==null||fn(v),relic=id=>typeof id==='string'&&!!relicById(id);
const fail=m=>{throw Error(m);};
function safeTree(v,depth=0){
 if(depth>20)fail('Estrutura profunda demais.');
 if(v===null||typeof v==='boolean'||typeof v==='string')return;
 if(typeof v==='number'){if(!Number.isFinite(v))fail('Número inválido.');return;}
 if(!v||typeof v!=='object')fail('Valor inválido.');
 for(const k of Object.keys(v)){if(['__proto__','constructor','prototype'].includes(k))fail('Chave reservada.');safeTree(v[k],depth+1);}
}
function strictRun(r){
 if(!validatePreviewRun(r)||!obj(r.hero)||!Object.hasOwn(PREVIEW_CLASSES,r.hero.classId))fail('Expedição ou classe inválida.');
 const p=r.hero,walk=q=>point(q)&&r.map[q.y*35+q.x]===1;
 if(!r.map.every(n=>n===0||n===1)||!r.seen.every(bool)||!walk(p)||!walk(r.stairs)||!optional(r.shrine,walk))fail('Mapa ou posição inválida.');
 if(!integer(r.seed,1,0xffffffff)||!integer(r.rngState,1,0xffffffff)||!['turn','kills','steps','treasure','enemyId'].every(k=>integer(r[k]))||!bool(r.over)||!bool(r.altarUsed)||!bool(r.chainUsed))fail('Contadores ou RNG inválidos.');
 if(!['hp','maxhp','mana','maxmana','atk','def','range','dodge','crit','level','xp','nextXP','coins','potions','buff','riposte'].every(k=>integer(p[k]))||p.hp>p.maxhp||p.maxhp<1||p.mana>p.maxmana||p.level<1||p.nextXP<1||p.range<1||p.range>35||!bool(p.lastOathUsed)||!bool(p.oathWeakened)||!str(p.weapon)||!str(p.armor))fail('Atributos do personagem inválidos.');
 const t=id=>typeof id==='string'&&!!talentById(id,p.classId);
 if(!arr(p.talents,3,t)||!arr(p.upgrades,200,t)||!arr(p.relics,11,relic)||new Set(p.relics).size!==p.relics.length||!obj(p.relicState)||!integer(p.relicState.echo)||!integer(p.relicState.ward)||!integer(p.relicState.fangTurn,-1))fail('Talentos ou relíquias inválidos.');
 if(!arr(r.enemies,1225,e=>obj(e)&&walk(e)&&integer(e.id,1)&&Object.hasOwn(ENEMIES,e.type)&&['maxhp','atk','def','stun','root','cd'].every(k=>integer(e[k]))&&integer(e.hp,-1000000)&&e.hp<=e.maxhp&&['smolder','exposed'].every(k=>optional(e[k],integer)))||new Set(r.enemies.map(e=>e.id)).size!==r.enemies.length)fail('Criaturas inválidas.');
 if(!arr(r.items,1225,e=>walk(e)&&['coins','potion','mana','heal','relic','weapon','armor','trap','spoil','mission'].includes(e.kind)&&integer(e.value)))fail('Itens inválidos.');
 if(!arr(r.rooms,1225,q=>point(q)&&integer(q.w,1,35)&&integer(q.h,1,35)&&q.x+q.w<=35&&q.y+q.h<=35&&point({x:q.cx,y:q.cy}))||!arr(r.visitedRooms,1225,i=>integer(i,0,1224)))fail('Salas inválidas.');
 if(!optional(r.livingRoomsVersion,v=>v===1)||r.rooms.some(q=>!optional(q.authored,v=>AUTHORED_IDS.includes(v)))||r.rooms.filter(q=>q.authored).length>1)fail('Versão ou sala autoral inválida.');
 if(!arr(r.previewLog,7,v=>str(v,2000))||!Array.isArray(r.logs)||r.logs.length>70)fail('Diário inválido.');
 if(!optional(r.pendingTalentChoices,v=>arr(v,3,t))||!['pendingShrineChoice','pendingStairs','pendingShop','pendingFinalChoice'].every(k=>bool(r[k]))||!optional(r.previewOutcome,v=>['decision',...TERMINAL_OUTCOMES].includes(v)))fail('Escolha pendente inválida.');
 const o=r.pendingRelicOffer;
 if(!optional(r.shopOffers,v=>arr(v,11,relic))||!optional(o,v=>obj(v)&&['altar','mercador','relicario'].includes(v.source)&&optional(v.offers,a=>arr(a,11,relic))&&optional(v.selection,relic)&&optional(v.removing,a=>arr(a,11,relic))&&optional(v.cost,integer)))fail('Oferta de relíquia inválida.');
 if(!optional(r.previewSessionId,v=>str(v,200))||!optional(r.previewArchivedId,v=>str(v,200)))fail('Identificador inválido.');
 return r;
}
function strictHistory(h){
 if(!obj(h)||h.schemaVersion!==1||!['best','runs','wins','kills','luz','raiz','deaths'].every(k=>integer(h[k]))||h.best>5||!EXTRA_ENDINGS.every(k=>!Object.hasOwn(h,k)||integer(h[k]))||!arr(h.records,20,v=>obj(v)&&str(v.id,200)&&TERMINAL_OUTCOMES.includes(v.outcome)&&Object.hasOwn(PREVIEW_CLASSES,v.classId)&&integer(v.floor,1,5)&&['level','turns','kills','treasure','seed'].every(k=>integer(v[k]))&&str(v.at,100)&&(!Object.hasOwn(v,'loadout')||!!loadoutById(v.classId,v.loadout))&&(!Object.hasOwn(v,'contract')||validContractRecord(v.contract))&&(!Object.hasOwn(v,'curseId')||!!curseById(v.curseId))))fail('Crônicas inválidas.');
 if(Object.hasOwn(h,'legacy')&&!validLegacyHistory(h.legacy))fail('Legado inválido.');
 if(Object.hasOwn(h,'contractCompletions')&&!validContractCompletions(h.contractCompletions))fail('Contratos inválidos.');
 if(Object.hasOwn(h,'challenges')&&!validChallenges(h.challenges))fail('Desafios inválidos.');
 if(Object.hasOwn(h,'feats')&&!validFeats(h.feats))fail('Feitos inválidos.');
 if(Object.hasOwn(h,'curseCompletions')&&!validCurseCompletions(h.curseCompletions))fail('Votos concluídos inválidos.');
 return h;
}
function migrateRun(run,classic=false){
 if(!obj(run)||run.schemaVersion!==2||(!classic&&run.previewVersion!==1))fail('Versão de expedição incompatível.');
 if(classic&&(run.curseVersion!==undefined||run.curseId!==undefined))fail('Maldições experimentais não pertencem a um save clássico.');
 if(classic&&(run.spoilLootVersion!==undefined||run.missionItemVersion!==undefined||run.missionItemFloor!==undefined||run.items?.some?.(i=>['spoil','mission'].includes(i?.kind))))fail('Espólios experimentais não pertencem a um save clássico.');
 if(classic&&(run.over||run.hero?.hp<=0))fail('O arquivo clássico deve conter uma expedição em andamento.');
 const r=JSON.parse(JSON.stringify(run));
 if(classic){
  r.previewVersion=1;r.previewLog=(r.logs||[]).slice(0,7).reverse().map(v=>typeof v?.msg==='string'?v.msg:'Registro clássico');
  r.previewOutcome=null;r.pendingTalentChoices=null;r.pendingShrineChoice=false;r.pendingStairs=false;r.pendingShop=false;r.pendingFinalChoice=false;
  delete r.previewSessionId;delete r.previewArchivedId;delete r.livingRoomsVersion;delete r.roomEventsVersion;delete r.roomEventHistory;delete r.pendingRoomEvent;delete r.tacticsVersion;delete r.elitesVersion;delete r.guardianVersion;delete r.guardianOutcome;delete r.directorVersion;delete r.directorHistory;delete r.narrativeVersion;delete r.inkState;delete r.memoryVersion;delete r.memoryDiscoveries;delete r.voicesVersion;delete r.voiceState;delete r.politicsVersion;delete r.purifications;delete r.scribeVersion;delete r.scribeState;delete r.endingsVersion;delete r.legacyVersion;delete r.loadoutVersion;delete r.hero.startingLoadout;delete r.contractVersion;delete r.contractId;delete r.hero.packVersion;delete r.hero.spoils;if(r.pendingRelicOffer)delete r.pendingRelicOffer.removingCargo;if(r.pendingRelicOffer)delete r.pendingRelicOffer.removingPotions;
  if(Array.isArray(r.enemies))for(const e of r.enemies)if(obj(e)){delete e.tacticalReadyTurn;delete e.eliteAffix;delete e.eliteWard;delete e.guardian;delete e.guardianReadyTurn;delete e.guardianWarning;}
  if(Array.isArray(r.rooms))for(const room of r.rooms)if(obj(room))delete room.authored;
  if(r.pendingRelicOffer?.source==='mercador')r.pendingShop=true;
 }
 r.previewLog??=[];r.previewOutcome??=null;r.pendingTalentChoices??=null;
 for(const k of ['pendingShrineChoice','pendingStairs','pendingShop','pendingFinalChoice'])r[k]??=false;
 return strictRun(r);
}
export function parseBackup(text){
 if(typeof text!=='string'||new TextEncoder().encode(text).length>MAX_BACKUP_BYTES)fail('Arquivo excede 512 KiB.');
 const v=JSON.parse(text);safeTree(v);
 if(v?.game==='CATACUMBAS_DE_GOLZDOV'&&v.version===2)return {run:migrateRun(v.run,true),history:null,source:'classic'};
 if(v?.game!==BACKUP_FORMAT||v.version!==BACKUP_VERSION)fail('Formato ou versão de backup incompatível.');
 if(v.run===null&&v.history===null)fail('Backup vazio.');
 return {run:v.run===null?null:migrateRun(v.run),history:v.history===null?null:strictHistory(v.history),source:'preview'};
}
const read=(s,k)=>s.getItem(k);
export function captureBackup(storage){
 const runRaw=read(storage,PREVIEW_SAVE_KEY),historyRaw=read(storage,PREVIEW_HISTORY_KEY);
 const raw=JSON.stringify({game:BACKUP_FORMAT,version:BACKUP_VERSION,run:runRaw===null?null:JSON.parse(runRaw),history:historyRaw===null?null:JSON.parse(historyRaw)});
 const p=parseBackup(raw);return JSON.stringify({game:BACKUP_FORMAT,version:BACKUP_VERSION,run:p.run,history:p.history});
}
function captureRecoverable(storage){
 let run=null,history=null;
 try{const raw=read(storage,PREVIEW_SAVE_KEY);if(raw!==null){const value=JSON.parse(raw);safeTree(value);run=migrateRun(value);}}catch(_){}
 try{const raw=read(storage,PREVIEW_HISTORY_KEY);if(raw!==null){const value=JSON.parse(raw);safeTree(value);history=strictHistory(value);}}catch(_){}
 if(!run&&!history)fail('Nenhum dado válido para recuperação.');
 return JSON.stringify({game:BACKUP_FORMAT,version:BACKUP_VERSION,run,history});
}
export function checkpoint(storage){
 try{const raw=captureRecoverable(storage);storage.setItem(RECOVERY_KEY,raw);return true;}catch(_){return false;}
}
export function readRecovery(storage){try{const raw=read(storage,RECOVERY_KEY);return raw?parseBackup(raw):null;}catch(_){return null;}}
function writeRaw(s,key,raw){if(raw===null)s.removeItem(key);else s.setItem(key,raw);}
export function recoverInterruptedRestore(s){
 try{const raw=read(s,TX_KEY);if(raw===null)return true;const tx=JSON.parse(raw);
  if(!obj(tx)||!['run','history'].every(k=>tx[k]===null||typeof tx[k]==='string'))return false;
  writeRaw(s,PREVIEW_SAVE_KEY,tx.run);writeRaw(s,PREVIEW_HISTORY_KEY,tx.history);s.removeItem(TX_KEY);return true;
 }catch(_){return false;}
}
export function restoreBackup(s,payload){
 const p=parseBackup(JSON.stringify({game:BACKUP_FORMAT,version:BACKUP_VERSION,run:payload.run,history:payload.history}));
 if(!recoverInterruptedRestore(s))fail('Recuperação de transação pendente falhou.');
 const previous={run:read(s,PREVIEW_SAVE_KEY),history:read(s,PREVIEW_HISTORY_KEY)};
 if(previous.run!==null||previous.history!==null){
  let valid=null;try{valid=captureRecoverable(s);}catch(_){}
  if(valid)s.setItem(RECOVERY_KEY,valid);
 }
 s.setItem(TX_KEY,JSON.stringify(previous));
 try{
  if(p.run!==null)s.setItem(PREVIEW_SAVE_KEY,JSON.stringify(p.run));
  if(p.history!==null)s.setItem(PREVIEW_HISTORY_KEY,JSON.stringify(p.history));
  s.removeItem(TX_KEY);
 }catch(e){if(!recoverInterruptedRestore(s))fail('Falha de armazenamento; recuperação pendente. Não limpe os dados do navegador.');throw e;}
 return p;
}
export function saveWithRecovery(s,run,{replace=false,checkpointTurn=false}={}){
 try{if(!s||read(s,TX_KEY)!==null)return false;
  if(replace&&read(s,PREVIEW_SAVE_KEY)!==null){let old=null;try{old=captureRecoverable(s);}catch(_){}if(old)s.setItem(RECOVERY_KEY,old);}
  if(!savePreview(s,run))return false;
  if(!replace&&checkpointTurn&&run.turn>0&&run.turn%5===0){const prior=readRecovery(s);if(prior?.run?.previewSessionId!==run.previewSessionId||prior?.run?.turn!==run.turn)checkpoint(s);}
  return true;
 }catch(_){return false;}
}
export function createBackupPanel(doc,storage,{reload=()=>location.reload()}={}){
 const root=doc.createElement('div');root.className='backup-panel';
 const add=(tag,text)=>{const n=doc.createElement(tag);if(text)n.textContent=text;root.append(n);return n;};
 add('p','Exporte uma cópia local da expedição e crônicas. Importar substitui apenas os dados presentes no arquivo; a edição clássica não é modificada.');
 const message=add('p','');message.setAttribute('role','status');message.id='backup-message';
 const button=(id,title,fn)=>{const b=add('button',title);b.type='button';b.id=id;b.addEventListener('click',fn);return b;};
 const say=t=>{message.textContent=t;};
 let pending=null,generation=0;
 button('backup-export','EXPORTAR JSON',()=>{try{const raw=captureBackup(storage),url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));const a=doc.createElement('a');a.href=url;a.download='golzdov-phaser-backup.json';doc.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);say('Backup preparado para download. Guarde o arquivo fora do navegador.');}catch(e){say('Exportação indisponível: '+e.message);}});
 const label=add('label','IMPORTAR ARQUIVO JSON');label.htmlFor='backup-file';
 const file=add('input');file.id='backup-file';file.type='file';file.accept='.json,application/json';
 button('backup-pick','ESCOLHER ARQUIVO',()=>file.click());
 const restore=button('backup-recovery','USAR CÓPIA LOCAL DE RECUPERAÇÃO',()=>{generation++;const p=readRecovery(storage);if(p)preview(p,'Cópia local');else say('Nenhuma cópia válida disponível.');});
 restore.disabled=!readRecovery(storage);
 button('backup-checkpoint','CRIAR CÓPIA LOCAL AGORA',()=>{const ok=checkpoint(storage);restore.disabled=!readRecovery(storage);say(ok?'Cópia local criada.':'Não foi possível criar a cópia.');});
 const confirm=button('backup-confirm','CONFIRMAR SUBSTITUIÇÃO E RECARREGAR',()=>{if(!pending)return;try{restoreBackup(storage,pending);pending=null;confirm.disabled=true;cancel.disabled=true;reload();}catch(e){say('Importação não concluída: '+e.message);}});
 const cancel=button('backup-cancel','CANCELAR IMPORTAÇÃO',()=>{generation++;pending=null;confirm.disabled=true;cancel.disabled=true;file.value='';say('Importação cancelada.');});
 confirm.disabled=true;cancel.disabled=true;
 function preview(p,source){pending=p;confirm.disabled=false;cancel.disabled=false;say(source+' · '+(p.run?PREVIEW_CLASSES[p.run.hero.classId].name+' · Estrato '+p.run.floor+' · Turno '+p.run.turn:'Sem expedição')+' · '+(p.history?p.history.runs+' crônicas acumuladas':'Crônicas atuais mantidas')+'. Confira antes de confirmar.');}
 file.addEventListener('change',async()=>{const id=++generation;pending=null;confirm.disabled=true;cancel.disabled=true;const f=file.files?.[0];if(!f)return;try{if(f.size>MAX_BACKUP_BYTES)fail('Arquivo excede 512 KiB.');const p=parseBackup(await f.text());if(id===generation)preview(p,p.source==='classic'?'Cópia da edição clássica':'Backup da prévia');}catch(e){if(id===generation)say('Arquivo rejeitado: '+e.message);}});
 return root;
}
