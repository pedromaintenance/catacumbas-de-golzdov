/* Fullscreen only on explicit user gesture. CSS viewport layout remains
 * available even when the browser rejects native fullscreen/orientation. */
import {mobileLaunchEnabled,installedDisplay} from './preview-pwa.js';
export function initImmersiveLayout(win=window,doc=document){
 const root=doc.getElementById('game-app'),button=doc.getElementById('fullscreen-toggle');
 const status=doc.getElementById('fullscreen-status');
 if(!root||!button||!status)return {destroy(){}};
 const touch=()=>win.matchMedia?.('(pointer: coarse)')?.matches===true;
 const orientation=win.screen?.orientation;
 let locked=false,busy=false;
 const update=()=>{
  const full=doc.fullscreenElement===root;
  button.setAttribute('aria-pressed',String(full));
  button.textContent=full?'SAIR DA TELA CHEIA':'TELA CHEIA';
  if(!full&&locked){try{orientation?.unlock?.();}catch(_){}locked=false;}
 };
 const toggle=async(enterOnly=false)=>{
  if(busy||enterOnly&&(doc.fullscreenElement===root||installedDisplay(win)))return;
  busy=true;
  try{
   // Closing the native modal before fullscreen keeps it from covering the viewport.
   const dialog=doc.getElementById('settings-dialog');if(dialog?.open)dialog.close();
   if(doc.fullscreenElement===root){
    await doc.exitFullscreen();status.textContent='';return;
   }
   if(typeof root.requestFullscreen!=='function'){
    status.textContent=touch()?'Gire o aparelho para jogar em paisagem. Tela cheia nativa indisponível.':'Tela cheia nativa indisponível; modo janela maximizado.';
    return;
   }
   await root.requestFullscreen();
   if(touch()){
    try{
     if(typeof orientation?.lock!=='function')throw Error('unsupported');
     await orientation.lock('landscape');locked=true;
     if(doc.fullscreenElement!==root){orientation.unlock?.();locked=false;}
     status.textContent='';
    }catch(_){status.textContent='Gire o aparelho para jogar em paisagem.';}
   }else status.textContent='';
  }catch(_){
   status.textContent=touch()?'Gire o aparelho para jogar em paisagem. Tela cheia não autorizada.':'Tela cheia não autorizada pelo navegador.';
  }finally{busy=false;update();doc.getElementById('play-surface')?.focus?.({preventScroll:true});}
 };
 const onToggle=()=>toggle(false);
 const mobile=mobileLaunchEnabled(win,doc),launch=doc.getElementById('mobile-fullscreen');
 const enter=()=>toggle(true);
 const onEntryClick=e=>{if(mobile&&['entry-new','entry-continue'].includes(e.target?.closest?.('button')?.id))void enter();};
 button.addEventListener('click',onToggle);
 launch?.addEventListener('click',enter);
 if(mobile)doc.addEventListener('click',onEntryClick);
 doc.addEventListener('fullscreenchange',update);
 update();
 return {destroy(){button.removeEventListener('click',onToggle);launch?.removeEventListener('click',enter);if(mobile)doc.removeEventListener('click',onEntryClick);doc.removeEventListener('fullscreenchange',update);if(locked){try{orientation?.unlock?.();}catch(_){}locked=false;}}};
}
