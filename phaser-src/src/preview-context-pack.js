/* P6G.UI.1 — one contextual inspector, all eight slots always rendered. */
import {makeHeirloomArt} from './preview-heirlooms.js';
const make=(doc,tag,text,cls)=>{const e=doc.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
export function packItemDetails(data,slot){
 const r=data.equipment.relics.find(r=>r.id===slot.id),cargo=data.spoils?.find(x=>x.id===slot.id);
 if(slot.kind==='relic')return {id:slot.id,name:r?.name||slot.id,desc:r?.desc||'Relíquia',meta:(r?.info?.name||'Relíquia')+' · '+(slot.size||1)+' espaço(s)',art:slot.id};
 if(slot.kind==='potion')return {id:'potion',name:'Poção de seiva',desc:'Consumível de recuperação de vida. Use o comando Poção durante a exploração.',meta:'Consumível · 1 espaço'};
 if(slot.kind==='cargo')return {id:slot.id,name:cargo?.name||slot.name,desc:cargo?.desc||'',meta:'Espólio · 1 espaço',action:cargo};
 return {name:'Espaço vazio',desc:'Disponível para um novo item.',meta:'Sem item'};
}
export function renderContextualPack(doc,root,data,artEnabled,onDiscard,onSpoil){
 const e=data.equipment,wrap=make(doc,'div',null,'context-pack');root.append(wrap);
 const gear=make(doc,'section',null,'context-gear'),bag=make(doc,'section',null,'context-bag'),inspect=make(doc,'section',null,'context-inspector');
 wrap.append(gear,bag,inspect);
 const title=(parent,t)=>parent.append(make(doc,'h3',t));
 const button=(parent,t,fn,cls)=>{const b=make(doc,'button',t,cls);b.type='button';b.addEventListener('click',fn);parent.append(b);return b;};
 title(gear,'Equipamento');
 const grid=make(doc,'div',null,'pack-grid');grid.setAttribute('aria-label','Oito espaços da mochila');
 title(bag,'Mochila · '+data.pack.used+'/'+data.pack.capacity);bag.append(grid);
 const tools=make(doc,'div',null,'context-tools');bag.append(tools);
 const gearItems=e.equipment.map((g,i)=>({...g,desc:g.label,meta:i===0?'Arma equipada':'Armadura equipada',art:g.id,action:data.spoils?.find(x=>x.action==='SPOIL_UNEQUIP'&&x.id===(i===0?'weapon':'armor'))}));
 let selected=null;
 function show(d,key){
  selected=key;wrap.dataset.inspecting='1';
  for(const b of wrap.querySelectorAll('[data-inspect-key]'))b.setAttribute('aria-pressed',String(b.dataset.inspectKey===key));
  inspect.replaceChildren();title(inspect,d.name);if(d.art){const art=makeHeirloomArt(doc,d.art,artEnabled);if(art)inspect.append(art);}
  if(d.meta)inspect.append(make(doc,'p',d.meta,'context-meta'));if(d.desc)inspect.append(make(doc,'p',d.desc,'context-desc'));
  const action=d.action;
  if(data.canDiscard&&onSpoil&&action){const b=button(inspect,action.label+' · 1 turno',()=>onSpoil(action.action,action.id),'spoil-action');b.disabled=!action.available;b.dataset.spoilAction=action.action;b.dataset.spoilId=action.id;}
  if(data.canDiscard&&onDiscard&&d.id&&key.startsWith('slot-')){
   const drop=button(inspect,'Descartar item',()=>{if(drop.dataset.confirm==='true'){onDiscard(d.id);return;}drop.dataset.confirm='true';drop.textContent='CONFIRMAR DESCARTE';},'context-drop');drop.dataset.packDiscard=d.id;
  }else if(d.id&&!data.canDiscard)inspect.append(make(doc,'p','Consulta: ações indisponíveis durante uma escolha.'));
  button(inspect,'VOLTAR AOS SLOTS',()=>{wrap.dataset.inspecting='0';grid.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});},'context-back');
  if(!inspect.contains(doc.activeElement)&&!bag.getClientRects().length)inspect.querySelector('button:not([disabled])')?.focus({preventScroll:true});
 }
 for(const [i,g] of gearItems.entries()){
  const b=button(gear,g.name,()=>show(g,'gear-'+i),'context-gear-item');b.dataset.inspectKey='gear-'+i;
  const art=makeHeirloomArt(doc,g.id,artEnabled);if(art)b.prepend(art);b.append(make(doc,'small',g.label));
 }
 const stats=make(doc,'dl',null,'context-stats');for(const [k,v] of data.stats.filter(([k])=>['Vida','Foco','Ataque','Defesa','Esquiva','Crítico'].includes(k))){const row=make(doc,'div');row.append(make(doc,'dt',k),make(doc,'dd',String(v)));stats.append(row);}gear.append(stats);
 for(const [i,slot] of data.pack.slots.entries()){
  const d=packItemDetails(data,slot),b=button(grid,null,()=>show(d,'slot-'+i),'pack-slot');b.dataset.packKind=slot.kind;b.dataset.packIndex=String(i);b.dataset.inspectKey='slot-'+i;
  const art=d.art&&makeHeirloomArt(doc,d.art,artEnabled);if(art)b.append(art);else b.append(make(doc,'span',slot.kind==='potion'?'✚':slot.kind==='cargo'?'◆':'·','context-icon'));
  b.append(make(doc,'strong',(i+1)+' · '+d.name));if(slot.size>1)b.append(make(doc,'small',slot.part+'/'+slot.size));
 }
 let gearIndex=0,synergyIndex=0;
 button(tools,'EQUIPAMENTO',()=>{show(gearItems[gearIndex%gearItems.length],'gear-'+(gearIndex%gearItems.length));gearIndex++;},'context-small-gear');
 button(tools,'SINERGIAS · '+e.synergies.length,()=>{
  if(!e.synergies.length){show({name:'Sinergias',desc:'Nenhuma sinergia ativa.'},'synergy');return;}
  const i=synergyIndex%e.synergies.length,x=e.synergies[i];show({name:x.name,desc:x.desc,meta:'Sinergia ativa · '+(i+1)+'/'+e.synergies.length},'synergy');synergyIndex++;
  button(inspect,'PRÓXIMA SINERGIA',()=>tools.querySelector('[data-synergies]').click(),'context-next-synergy');
 },'context-synergies').dataset.synergies='1';
 const i=Math.max(0,data.pack.slots.findIndex(s=>s.kind!=='empty'));show(packItemDetails(data,data.pack.slots[i]),'slot-'+i);wrap.dataset.inspecting='0';
}
