/* P6A.1 — animação de apresentação, independente do núcleo e dos controles.
 * A visibilidade dos quatro diálogos pertence à UI existente.
 * O GSAP anima exclusivamente os títulos e marcadores, nunca os botões.
 * O adaptador recebe as dependências para permitir testes Node sem DOM/GSAP.
 */
const DIALOGS=['class-selection','talent-selection','item-selection','run-ending'];
export function initPreviewMenuMotion({document:doc,window:win,gsap}){
 const media=win.matchMedia?.('(prefers-reduced-motion: reduce)');
 const entries=DIALOGS.map(id=>doc.getElementById(id)).filter(Boolean)
  .map(el=>({el,open:false,context:null}));
 let stopped=false;
 function revert(entry){
  entry.context?.revert();
  entry.context=null;
 }
 function sync(){
  if(stopped)return;
  for(const entry of entries){
   const open=!entry.el.classList.contains('hidden');
   if(open===entry.open)continue;
   entry.open=open;
   revert(entry);
   if(!open||media?.matches)continue;
   const targets=[...entry.el.querySelectorAll('.marker,h2')];
   if(!targets.length)continue;
   entry.context=gsap.context(()=>{
    gsap.fromTo(targets,{y:6,opacity:.72},{
     y:0,opacity:1,duration:.28,stagger:.035,ease:'power2.out',
     clearProps:'transform,opacity'
    });
   },entry.el);
  }
 }
 function onPreference(){if(media?.matches)for(const entry of entries)revert(entry);}
 const observer=new win.MutationObserver(sync);
 for(const {el} of entries)observer.observe(el,{attributes:true,attributeFilter:['class']});
 media?.addEventListener?.('change',onPreference);
 sync();
 return {destroy(){
  if(stopped)return;
  stopped=true;
  observer.disconnect();
  media?.removeEventListener?.('change',onPreference);
  for(const entry of entries)revert(entry);
 }};
}
