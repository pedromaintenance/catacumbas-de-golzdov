/* Text reader: measured pages, no scroll, no changes to the run. */
import {zeroScrollActive} from './preview-zero-scroll.js';
export function paginateReaderText(text,fits){
 const words=String(text).match(/\S+\s*|^\s+/gu)||[''];
 const pages=[];let i=0;
 while(i<words.length){
  let lo=i+1,hi=words.length,best=i;
  while(lo<=hi){const mid=(lo+hi)>>1;if(fits(words.slice(i,mid).join(''))){best=mid;lo=mid+1;}else hi=mid-1;}
  if(best===i){ // A single long token must never be lost.
   const points=Array.from(words[i]);let l=1,h=points.length,n=0;
   while(l<=h){const mid=(l+h)>>1;if(fits(points.slice(0,mid).join(''))){n=mid;l=mid+1;}else h=mid-1;}
   n=Math.max(1,n);pages.push(points.slice(0,n).join(''));words[i]=points.slice(n).join('');if(!words[i])i++;
  }else{pages.push(words.slice(i,best).join(''));i=best;}
 }
 return pages.length?pages:[''];
}
export function readerSource(doc,kind){
 const t=id=>doc.getElementById(id)?.textContent||'';
 if(kind==='scene'){const selected=doc.querySelector('#item-options .pad-selected');return {title:t('item-title'),text:[t('item-desc'),selected?'OPÇÃO SELECIONADA\n'+[...selected.children].map(n=>n.textContent).join('\n'):''].filter(Boolean).join('\n\n')};}
 if(kind==='comparison'){const root=doc.getElementById('relic-comparison');if(!root||root.hidden)return null;return {title:'Comparação de relíquias',text:[...root.children].map(n=>n.textContent).join('\n\n')};}
 if(kind==='ending')return {title:t('ending-title'),text:[t('ending-story'),t('ending-substory'),t('ending-summary')].filter(Boolean).join('\n\n')};
 return null;
}
export function createPreviewReader(doc,win=doc.defaultView){
 const dialog=doc.getElementById('reader-dialog'),body=doc.getElementById('reader-body'),title=doc.getElementById('reader-title'),prev=doc.getElementById('reader-prev'),next=doc.getElementById('reader-next'),label=doc.getElementById('reader-page'),closeButton=doc.getElementById('reader-close');
 let content='',pages=[''],index=0,returnFocus=null,frame=0;
 const listeners=[],listen=(el,t,fn)=>{el?.addEventListener(t,fn);listeners.push([el,t,fn]);};
 const paint=()=>{
  const focused=doc.activeElement;
  body.textContent=pages[index];prev.disabled=index===0;next.disabled=index===pages.length-1;label.textContent=(index+1)+' / '+pages.length;
  if(focused===prev&&prev.disabled)(next.disabled?closeButton:next).focus({preventScroll:true});
  else if(focused===next&&next.disabled)(prev.disabled?closeButton:prev).focus({preventScroll:true});
 };
 const paginate=()=>{
  if(!dialog?.open)return;
  const offset=pages.slice(0,index).join('').length;
  pages=paginateReaderText(content,text=>{body.textContent=text;return body.scrollHeight<=body.clientHeight+1&&body.scrollWidth<=body.clientWidth+1;});
  let total=0;index=0;
  for(let n=0;n<pages.length;n++){if(total<=offset)index=n;total+=pages[n].length;}
  paint();
 };
 const resize=()=>{if(dialog?.open&&!frame)frame=win.requestAnimationFrame(()=>{frame=0;paginate();});};
 const move=delta=>{index=Math.max(0,Math.min(pages.length-1,index+delta));paint();};
 const restoreFocus=()=>{
  const target=returnFocus;returnFocus=null;
  if(target?.isConnected&&target.getClientRects().length&&!target.disabled)target.focus({preventScroll:true});
  else doc.querySelector('#item-options .pad-selected:not(.game-offpage),#ending-choices .pad-selected:not(.game-offpage)')?.focus({preventScroll:true});
 };
 const close=()=>{if(dialog?.open){dialog.close();restoreFocus();}};
 const showText=(heading,text,source=null)=>{
  if(!dialog||dialog.open||!zeroScrollActive(doc)||!text)return false;
  returnFocus=source||doc.activeElement;content=String(text);pages=[''];index=0;title.textContent=heading||'Leitura';dialog.showModal();paginate();closeButton.focus({preventScroll:true});return true;
 };
 const show=kind=>{const data=readerSource(doc,kind);return data?showText(data.title,data.text):false;};
 listen(prev,'click',()=>move(-1));listen(next,'click',()=>move(1));listen(closeButton,'click',close);
 listen(dialog,'close',()=>{if(!dialog.open&&returnFocus)restoreFocus();});
 listen(dialog,'cancel',e=>{e.preventDefault();close();});
 listen(dialog,'keydown',e=>{const key=e.key.toLowerCase();if(['arrowleft','arrowup','pageup'].includes(key)){e.preventDefault();move(-1);}else if(['arrowright','arrowdown','pagedown'].includes(key)){e.preventDefault();move(1);}else if(key==='escape'){e.preventDefault();close();}});
 for(const b of doc.querySelectorAll('[data-reader-kind]'))listen(b,'click',()=>show(b.dataset.readerKind));
 listen(doc,'golzdov-read',e=>showText(e.detail?.title,e.detail?.text,e.detail?.source));
 listen(win,'resize',resize);listen(win.visualViewport,'resize',resize);
 doc.fonts?.ready?.then(resize);
 return {get open(){return !!dialog?.open;},show,close,pad(latch){if(latch.consume(1)||latch.consume(9)){close();return;}const dir=latch.consumeDirection();if(dir==='up'||dir==='left'||latch.consume(4)){move(-1);return;}if(dir==='down'||dir==='right'||latch.consume(5)){move(1);return;}if(latch.consume(0)){if(index<pages.length-1)move(1);else close();}},destroy(){close();if(frame)win.cancelAnimationFrame(frame);for(const [el,t,f] of listeners)el?.removeEventListener(t,f);}};
}
