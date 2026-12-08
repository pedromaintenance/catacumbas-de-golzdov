/* Mobile playtest: fixed viewport, explicit local panel paging. No gameplay state. */
import {mobileLaunchEnabled} from './preview-pwa.js';
export function initMobileHud(win=window,doc=document){
 if(!mobileLaunchEnabled(win,doc))return {destroy(){}};
 const root=doc.documentElement;root.dataset.mobileHud='1';
 const listeners=[],observers=[],bars=[];
 const listen=(el,type,fn)=>{el?.addEventListener(type,fn);listeners.push([el,type,fn]);};
 const viewport=()=>{const h=win.visualViewport?.height||win.innerHeight;root.style.setProperty('--game-height',Math.floor(h)+'px');};
 viewport();listen(win,'resize',viewport);listen(win.visualViewport,'resize',viewport);listen(doc,'fullscreenchange',viewport);
 for(const [id,text] of [['inventory-toggle','MOCHILA'],['settings-toggle','MENU']]){
  const b=doc.getElementById(id);if(b){b.setAttribute('aria-label',b.textContent);b.textContent=text;}
 }
 function paging(host,active){
  if(!host||root.dataset.zeroScroll==='1')return;
  const bar=doc.createElement('nav');bar.className='mobile-pager';bar.setAttribute('aria-label','Páginas do painel');
  const prev=doc.createElement('button'),next=doc.createElement('button'),label=doc.createElement('span');
  for(const b of [prev,next])b.type='button';
  prev.textContent='◀ ANTERIOR';next.textContent='PRÓXIMA ▶';label.setAttribute('aria-live','polite');
  bar.append(prev,label,next);host.append(bar);bars.push(bar);
  let content=null;
  const update=()=>{
   const el=active();if(!el){bar.hidden=true;return;}
   if(bar.hidden)bar.hidden=false;
   if(content!==el){content?.removeEventListener('scroll',update);content=el;content.addEventListener('scroll',update,{passive:true});}
   const max=Math.max(0,el.scrollHeight-el.clientHeight),step=Math.max(1,el.clientHeight-20);
   prev.disabled=el.scrollTop<=2;next.disabled=el.scrollTop>=max-2;
   const text='PÁGINA '+(Math.min(Math.ceil(max/step),Math.ceil(el.scrollTop/step))+1)+' / '+(Math.ceil(max/step)+1);
   if(label.textContent!==text)label.textContent=text;
   // Keep reserved footer height stable, including on short panels.
   bar.dataset.needed=String(max>2);
  };
  const turn=delta=>{const el=active();if(el){el.scrollTop+=delta*Math.max(1,el.clientHeight-20);update();}};
  listen(prev,'click',()=>turn(-1));listen(next,'click',()=>turn(1));
  let queued=false;
  const observer=new win.MutationObserver(()=>{if(!queued){queued=true;win.requestAnimationFrame(()=>{queued=false;update();});}});
  observer.observe(host,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','open','data-inventory-tab']});observers.push(observer);
  const ro=new win.ResizeObserver(update);ro.observe(host);observers.push(ro);
  listen(win,'resize',update);win.requestAnimationFrame(update);
  listeners.push([{removeEventListener(){content?.removeEventListener('scroll',update);}},'cleanup',()=>{}]);
 }
 const visible=id=>{const e=doc.getElementById(id);return e&&!e.hidden?e:null;};
 paging(doc.getElementById('entry-dialog'),()=>visible('entry-menu')||visible('entry-page-body'));
 paging(doc.getElementById('settings-dialog'),()=>visible('settings-secondary-body')&&visible('settings-secondary')?visible('settings-secondary-body'):visible('settings-inventory-view')?visible('inventory-content'):visible('settings-confirm')||visible('settings-menu'));
 for(const [id,selector] of [['class-selection','.class-selection-content'],['talent-selection','.talent-selection-content'],['item-selection','.item-selection-content'],['run-ending','.ending-content']]){
  const host=doc.getElementById(id);paging(host,()=>host?.querySelector(selector));
 }
 // Prevent the browser from scrolling the root on focus or overscroll.
 const pin=()=>{if(win.scrollX||win.scrollY)win.scrollTo(0,0);};listen(win,'scroll',pin);
 return {destroy(){for(const o of observers)o.disconnect();for(const [el,t,f] of listeners)el?.removeEventListener(t,f);for(const b of bars)b.remove();delete root.dataset.mobileHud;root.style.removeProperty('--game-height');}};
}
