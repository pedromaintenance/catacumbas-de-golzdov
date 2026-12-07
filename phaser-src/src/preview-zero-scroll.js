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
   const nodes=[...el.children].filter(n=>!n.hidden&&!n.classList.contains('hidden'));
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
   s.nodes=nodes;s.selected=selected;s.bar.hidden=false;
   for(const n of nodes)n.classList.remove('game-offpage');
   const rows=[];
   for(const n of nodes){const b=n.getBoundingClientRect();if(!b.height)continue;const row=rows.at(-1);
    if(row&&Math.abs(row.top-b.top)<3){row.nodes.push(n);row.bottom=Math.max(row.bottom,b.bottom);}else rows.push({top:b.top,bottom:b.bottom,nodes:[n]});
   }
   const available=Math.max(1,el.clientHeight-10);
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
 return {destroy(){dead=true;mo.disconnect();if(frame)win.cancelAnimationFrame(frame);for(const [el,t,f] of listeners)el?.removeEventListener(t,f);for(const s of states.values()){s.bar.remove();s.el.classList.remove('game-page-root');s.nodes.forEach(n=>n.classList.remove('game-offpage'));}delete root.dataset.zeroScroll;}};
}
export function visibleMenuButtons(scope,selector='button:not([disabled]),a[href]'){
 return [...scope.querySelectorAll(selector)].filter(b=>b.getClientRects().length>0);
}
