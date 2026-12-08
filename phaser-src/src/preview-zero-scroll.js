/* P6G.UI.1 — viewport shell and actual DOM pages, not scroll offsets. */
export const zeroScrollOptIn=(search='')=>new URLSearchParams(search).get('ui')==='1';
export const zeroScrollActive=doc=>doc?.documentElement?.dataset?.zeroScroll==='1';
export function pageRows(rows,available){
 const pages=[];let group=[],start=0;
 for(const row of rows){if(group.length&&row.bottom-start>available){pages.push(group);group=[];}
  if(!group.length)start=row.top;
  group.push(...row.nodes);
 }
 if(group.length)pages.push(group);
 return pages.length?pages:[[]];
}
// Only known layout wrappers are flattened; the original live controls are never cloned.
const PAGE_GROUPS='.expedition-details,.game-manual,.masthead,.pwa-panel,.pwa-panel>div,.note,.threat-panel,.threat-list,.heirloom-panel,#heirloom-panel-body,.log,.chronicle,#chronicle-body,.chronicle-records,.chronicle-curses,.chronicle-feats,.inventory-journal,.backup-panel,.bone-credits,.font-credits';
function pageNodes(el){
 const result=[];
 function visit(n){
  if(n.hidden||n.classList.contains('hidden'))return;
  if(n.matches(PAGE_GROUPS)&&(!n.matches('details')||n.open)){
   n.dataset.gamePageGroup='1';for(const child of n.children)visit(child);
  }else{delete n.dataset.gamePageGroup;result.push(n);}
 }
 for(const n of el.children)visit(n);return result;
}
export function initZeroScroll(win=window,doc=document){
 if(!zeroScrollActive(doc))return {destroy(){}};
 const root=doc.documentElement,states=new Map(),listeners=[];
 let frame=0,dead=false;
 const listen=(el,t,fn)=>{el?.addEventListener(t,fn);listeners.push([el,t,fn]);};
 const schedule=()=>{if(!frame&&!dead)frame=win.requestAnimationFrame(()=>{frame=0;refresh();});};
 const resize=()=>{root.style.setProperty('--zero-height',Math.floor(win.visualViewport?.height||win.innerHeight)+'px');schedule();};
 const specs=['#settings-menu','#settings-confirm','#entry-menu','#entry-page-body','#inventory-content:not([data-contextual="1"])','.class-cards','#item-options','#talent-options','#ending-choices','#settings-secondary-body'];
 function make(el){
  const bar=doc.createElement('nav');bar.className='game-pager';bar.setAttribute('aria-label','Páginas do painel');
  const prev=doc.createElement('button'),next=doc.createElement('button'),label=doc.createElement('span');
  prev.type=next.type='button';prev.textContent='◀ ANTERIOR';next.textContent='PRÓXIMA ▶';label.setAttribute('aria-live','polite');bar.append(prev,label,next);el.after(bar);
  const s={el,bar,prev,next,label,page:0,pages:[],nodes:[],signature:'',selected:null};
  const turn=delta=>{s.page=Math.min(s.pages.length-1,Math.max(0,s.page+delta));paint(s);};
  prev.addEventListener('click',()=>turn(-1));next.addEventListener('click',()=>turn(1));el.classList.add('game-page-root');states.set(el,s);return s;
 }
 function paint(s){
  const active=new Set(s.pages[s.page]||[]);
  for(const n of s.nodes)n.classList.toggle('game-offpage',!active.has(n));
  s.label.textContent=(s.page+1)+' / '+s.pages.length;
  s.prev.disabled=s.page===0;s.next.disabled=s.page>=s.pages.length-1;
  if(doc.activeElement===s.prev&&s.prev.disabled&&!s.next.disabled)s.next.focus({preventScroll:true});
  else if(doc.activeElement===s.next&&s.next.disabled&&!s.prev.disabled)s.prev.focus({preventScroll:true});
  s.bar.hidden=s.pages.length<=1;s.el.scrollTop=0;s.el.scrollLeft=0;
 }
 function refresh(){
  for(const s of states.values())if(!s.el.isConnected||s.el.dataset.contextual==='1'){
   s.nodes.forEach(n=>n.classList.remove('game-offpage'));s.el.classList.remove('game-page-root');s.bar.remove();states.delete(s.el);
  }
  for(const s of states.values())if(!s.el.getClientRects().length){s.bar.hidden=true;s.signature='';}
  for(const selector of specs){
   const el=doc.querySelector(selector);if(!el||!el.getClientRects().length)continue;
   const s=states.get(el)||make(el);
   const nodes=pageNodes(el);
   const selected=nodes.find(n=>n.classList.contains('pad-selected'));
   const signature=[el.clientWidth,el.clientHeight,...nodes.map(n=>n.textContent)].join('\u0001');
   const changed=signature!==s.signature||nodes.length!==s.nodes.length||nodes.some((n,i)=>n!==s.nodes[i]);
   if(!changed){
    s.bar.hidden=s.pages.length<=1;
    if(selected&&selected!==s.selected){const p=s.pages.findIndex(v=>v.includes(selected));if(p>=0){s.page=p;paint(s);}}
    s.selected=selected;continue;
   }
   const replaced=nodes.length>0&&!nodes.some(n=>s.nodes.includes(n));
   if(replaced)s.page=0;
   const anchor=nodes.find(n=>n.contains(doc.activeElement))||selected||s.pages[s.page]?.[0];
   for(const n of s.nodes)n.classList.remove('game-offpage');
   s.nodes=nodes;s.selected=selected;s.bar.hidden=false;
   for(const n of nodes)n.classList.remove('game-offpage');
   const rows=[];
   for(const n of nodes){const b=n.getBoundingClientRect();if(!b.height)continue;const row=rows.at(-1);
    if(row&&Math.abs(row.top-b.top)<3){row.nodes.push(n);row.bottom=Math.max(row.bottom,b.bottom);}else rows.push({top:b.top,bottom:b.bottom,nodes:[n]});
   }
   const available=Math.max(1,el.clientHeight-10);
   // Text-only oversized leaves become a dedicated reader, preserving their full text.
   let converted=false;
   for(const row of rows)if(row.bottom-row.top>available+1)for(const n of row.nodes){
    if(!n.matches('p,li')||n.querySelector('a,button,input,select,textarea,canvas')||n.dataset.readerConverted==='1'||!n.textContent.trim())continue;
    const text=n.textContent,source=doc.createElement('span'),b=doc.createElement('button');source.hidden=true;source.textContent=text;b.type='button';b.textContent='LER · '+text.trim().slice(0,70)+(text.trim().length>70?'…':'');
    b.addEventListener('click',()=>doc.dispatchEvent(new win.CustomEvent('golzdov-read',{detail:{title:'Registro',text:source.textContent,source:b}})));
    n.replaceChildren(source,b);n.dataset.readerConverted='1';converted=true;
   }
   if(converted){s.signature='';schedule();continue;}
   s.pages=pageRows(rows,available);
   el.dataset.pageOversize=String(rows.some(row=>row.bottom-row.top>available+1));
   const p=s.pages.findIndex(v=>v.includes(anchor));s.page=p>=0?p:Math.min(s.page,s.pages.length-1);
   paint(s);s.signature=[el.clientWidth,el.clientHeight,...nodes.map(n=>n.textContent)].join('\u0001');
  }
 }
 const mo=new win.MutationObserver(rs=>{if(rs.some(x=>!x.target.closest?.('.game-pager')&&!(x.type==='attributes'&&x.attributeName==='class'&&x.target.classList.contains('game-offpage'))))schedule();});
 mo.observe(doc.getElementById('game-app'),{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','open','data-inventory-tab','data-contextual']});
 const focus=e=>{for(const s of states.values()){const n=s.nodes.find(n=>n.contains(e.target)),p=s.pages.findIndex(v=>v.includes(n));if(p>=0&&p!==s.page){s.page=p;paint(s);}}};
 listen(doc,'focusin',focus);listen(win,'resize',resize);listen(win.visualViewport,'resize',resize);listen(doc,'fullscreenchange',resize);resize();
 return {destroy(){dead=true;mo.disconnect();if(frame)win.cancelAnimationFrame(frame);for(const [el,t,f] of listeners)el?.removeEventListener(t,f);for(const s of states.values()){s.bar.remove();s.el.classList.remove('game-page-root');s.nodes.forEach(n=>n.classList.remove('game-offpage'));}for(const n of doc.querySelectorAll('[data-game-page-group]'))delete n.dataset.gamePageGroup;delete root.dataset.zeroScroll;}};
}
export function visibleMenuButtons(scope,selector='button:not([disabled]),a[href],summary,input[type=file]:not([disabled])'){
 return [...scope.querySelectorAll(selector)].filter(b=>b.getClientRects().length>0&&b.getAttribute('aria-disabled')!=='true');
}
