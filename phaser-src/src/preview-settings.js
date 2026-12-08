import {focusDirection,keyDirection} from './preview-spatial-nav.js';
import {zeroScrollActive,visibleMenuButtons} from './preview-zero-scroll.js';
import {FX_LABELS,nextFxLevel} from './preview-graphics.js';
import {AUDIO_DEFAULT,nextVolume} from './preview-audio.js';
/* P6B.1b: native modal, no access to save/RNG. Scene owns pause/restart. */
export function initPreviewSettings(doc,{onOpen=()=>{},onRestart=()=>{},onFxChange=()=>{},getFxLevel=()=> 'high',getAudio=()=>AUDIO_DEFAULT,onAudioChange=()=>{},onInventoryTab=()=>{},onMainMenu=()=>{},onReturnFocus=()=>false}={}){
 const dialog=doc.getElementById('settings-dialog');
 const toggle=doc.getElementById('settings-toggle');
 const menu=doc.getElementById('settings-menu');
 const confirm=doc.getElementById('settings-confirm');
 const resume=doc.getElementById('settings-resume');
 const restart=doc.getElementById('settings-restart');
 const back=doc.getElementById('settings-back');
 const yes=doc.getElementById('settings-confirm-restart');
 const manual=doc.getElementById('settings-help');
 const panels=doc.getElementById('settings-panels');
 const surface=doc.getElementById('play-surface');
 const inventory=doc.getElementById('settings-inventory-view'),inventoryButton=doc.getElementById('settings-inventory'),inventoryBack=doc.getElementById('inventory-back'),inventoryResume=doc.getElementById('inventory-resume'),title=doc.getElementById('settings-title');
 const fx=doc.getElementById('settings-fx');
 const master=doc.getElementById('settings-audio-master'),sfx=doc.getElementById('settings-audio-sfx'),mute=doc.getElementById('settings-audio-mute'),music=doc.getElementById('settings-audio-music');
 const syncAudio=()=>{const p=getAudio();if(master)master.textContent='VOLUME GERAL: '+p.master+'%';if(sfx)sfx.textContent='EFEITOS SONOROS: '+p.sfx+'%';if(music)music.textContent='MÚSICA: '+p.music+'%';if(mute){mute.textContent=p.muted?'SOM: SILENCIADO':'SOM: ATIVO';mute.setAttribute('aria-pressed',String(p.muted));}};
 const syncFx=()=>{if(fx)fx.textContent='EFEITOS VISUAIS: '+FX_LABELS[getFxLevel()];};
 if(!dialog||!toggle||!menu||!confirm)return {open:false,show(){},close(){},destroy(){},pad(){}};
 let destination=null,secondaryNode=null,secondaryParent=null,secondaryNext=null;
 const secondary=doc.getElementById('settings-secondary'),secondaryBody=doc.getElementById('settings-secondary-body');
 const mobile=()=>doc.documentElement?.dataset?.mobileHud==='1'||zeroScrollActive(doc);
 const restoreSecondary=()=>{if(secondaryNode&&secondaryParent){secondaryParent.insertBefore(secondaryNode,secondaryNext);secondaryNode=null;secondaryParent=null;secondaryNext=null;}if(secondary)secondary.hidden=true;};
 const listeners=[];
 const listen=(el,type,fn)=>{if(el){el.addEventListener(type,fn);listeners.push([el,type,fn]);}};
 const focus=node=>node?.focus?.({preventScroll:true});
 const reset=()=>{restoreSecondary();menu.hidden=false;confirm.hidden=true;if(inventory)inventory.hidden=true;dialog.classList.remove('inventory-open');if(title)title.textContent='Configurações';};
 const selectInventory=tab=>{for(const b of inventory?.querySelectorAll('[data-inventory-tab]')||[])b.setAttribute('aria-pressed',String(b.dataset.inventoryTab===tab));onInventoryTab(tab);};
 const openInventory=(tab='character')=>{if(!inventory)return;menu.hidden=true;confirm.hidden=true;inventory.hidden=false;dialog.classList.add('inventory-open');if(title)title.textContent='O Inventário dos Mortos';selectInventory(tab);focus(inventory.querySelector('[data-inventory-tab="'+tab+'"]'));};
 const backInventory=()=>{reset();focus(inventoryButton);};
 const showSecondary=(node,label)=>{if(!node||!secondary||!secondaryBody)return;restoreSecondary();secondaryNode=node;secondaryParent=node.parentNode;secondaryNext=node.nextSibling;menu.hidden=true;confirm.hidden=true;if(inventory)inventory.hidden=true;secondary.hidden=false;secondaryBody.append(node);if(title)title.textContent=label;focus(doc.getElementById('settings-secondary-back'));};
 const show=()=>{
  if(dialog.open)return;
  destination=null;reset();syncFx();syncAudio();dialog.showModal();
  toggle.setAttribute('aria-expanded','true');onOpen();focus(resume);
 };
 const showInventory=(tab='character')=>{if(!dialog.open)show();openInventory(tab);};
 const close=()=>{if(dialog.open)dialog.close();};
 const onClose=()=>{
  if(dialog.open)return;
  reset();toggle.setAttribute('aria-expanded','false');
  const dest=destination;destination=null;
  if(dest){focus(dest);dest.scrollIntoView?.({block:'start'});}else if(!onReturnFocus())focus(surface);
 };
 listen(toggle,'click',show);
 listen(resume,'click',close);
 listen(doc.getElementById('settings-main-menu'),'click',()=>{close();onMainMenu();});
 listen(fx,'click',()=>{onFxChange(nextFxLevel(getFxLevel()));syncFx();});
 listen(master,'click',()=>{const p=getAudio();onAudioChange({...p,master:nextVolume(p.master)});syncAudio();});
 listen(sfx,'click',()=>{const p=getAudio();onAudioChange({...p,sfx:nextVolume(p.sfx)});syncAudio();});
 listen(music,'click',()=>{const p=getAudio();onAudioChange({...p,music:nextVolume(p.music)});syncAudio();});
 listen(mute,'click',()=>{const p=getAudio();onAudioChange({...p,muted:!p.muted});syncAudio();});
 listen(dialog,'close',onClose);
 listen(inventoryButton,'click',()=>openInventory());
 listen(doc.getElementById('inventory-toggle'),'click',()=>showInventory());
 listen(doc.getElementById('mobile-map'),'click',()=>showInventory('map'));
 listen(doc.getElementById('mobile-journal'),'click',()=>showInventory('journal'));
 listen(doc.getElementById('settings-secondary-back'),'click',()=>{reset();focus(panels);});
 listen(doc.getElementById('item-inventory-toggle'),'click',()=>showInventory('equipment'));
 listen(inventoryBack,'click',backInventory);
 listen(inventoryResume,'click',close);
 for(const b of inventory?.querySelectorAll('[data-inventory-tab]')||[])listen(b,'click',()=>selectInventory(b.dataset.inventoryTab));
 listen(dialog,'cancel',e=>{if(inventory&&!inventory.hidden){e.preventDefault();backInventory();}});
 listen(dialog,'keydown',e=>{if(e.repeat&&[' ','Enter'].includes(e.key))e.preventDefault();const dir=keyDirection(e.key.toLowerCase());if(dir&&!e.target?.closest('input,textarea,select,[contenteditable]')){e.preventDefault();focusDirection(visibleMenuButtons(dialog),doc.activeElement,dir);}});
 listen(restart,'click',()=>{menu.hidden=true;confirm.hidden=false;focus(back);});
 listen(back,'click',()=>{reset();focus(restart);});
 listen(yes,'click',()=>{if(!dialog.open||confirm.hidden)return;close();onRestart();});
 listen(manual,'click',()=>{destination=doc.querySelector('.game-manual');if(destination)destination.open=true;if(mobile()){showSecondary(destination,'Ajuda e controles');destination=null;}else close();});
 listen(panels,'click',()=>{destination=doc.getElementById('expedition-details');if(mobile()){showSecondary(destination,'Crônicas e sinais');destination=null;}else close();});
 const pad=(latch,time)=>{
  if(!dialog.open)return;
  if(latch.consume(9)){close();return;}
  const inInventory=inventory&&!inventory.hidden;
  if(latch.consume(1)){if(inInventory)backInventory();else if(secondary&&!secondary.hidden){reset();focus(panels);}else close();return;}
  if(zeroScrollActive(doc)){const pager=[...dialog.querySelectorAll('.game-pager')].find(b=>!b.hidden&&b.getClientRects().length);if(latch.consume(4)){pager?.firstElementChild?.click();return;}if(latch.consume(5)){pager?.lastElementChild?.click();return;}}
  if(inInventory&&!zeroScrollActive(doc)){const body=doc.getElementById('inventory-content');if(latch.consume(4)){body?.scrollBy({top:-150});return;}if(latch.consume(5)){body?.scrollBy({top:150});return;}}
  const buttons=zeroScrollActive(doc)?visibleMenuButtons(dialog):[...(inInventory?inventory:secondary&&!secondary.hidden?secondary:confirm.hidden?menu:confirm).querySelectorAll('button:not([disabled]),a[href]')];
  if(!buttons.length)return;
  const i=buttons.indexOf(doc.activeElement);
  const dir=latch.consumeMenuDirection(time);if(dir){focusDirection(buttons,doc.activeElement,dir);return;}
  if(latch.consume(0)&&i>=0)buttons[i].click();
 };
 return {get open(){return dialog.open;},show,showInventory,close,pad,destroy(){close();for(const [el,type,fn] of listeners)el.removeEventListener(type,fn);}};
}
