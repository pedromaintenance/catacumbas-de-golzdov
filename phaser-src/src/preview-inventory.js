import {curseProjection} from './preview-curses.js';
import {missionItemProjection} from './preview-mission-items.js';
import {renderContextualPack} from './preview-context-pack.js';
import {zeroScrollActive} from './preview-zero-scroll.js';
import {spoilsById,spoilsEnabled,spoilActions,spoilRarityName} from './preview-spoils.js';
/* P6D.2: read-only character journal. No simulation, storage or RNG writes. */
import {PREVIEW_CLASSES} from './preview-classes.js';
import {talentById} from './preview-talents.js';
import {heroPreviewConditions} from './preview-status.js';
import {equipmentProjection,makeHeirloomArt} from './preview-heirlooms.js';
import {WIDTH,HEIGHT} from './world.js';
import {packSlots,canDiscardPack} from './preview-pack.js';
import {memoryProjection} from './preview-memory.js';
import {politicsProjection,FACTIONS} from './preview-politics.js';
import {contractProjection,contractStatusLabel} from './preview-contracts.js';
export const INVENTORY_TABS=Object.freeze(['character','equipment','skills','journal','map']);
const statusCopy={guarded:'Guarda rúnica: reduz o dano recebido.',riposte:'Muralha Viva: +3 de dano por carga no próximo ataque.',weakened:'Último Juramento: −1 de defesa efetiva até descer.'};
export function exploredMap(run,visible){
 const cells=Array.from({length:WIDTH*HEIGHT},(_,i)=>{
  if(!run.seen?.[i])return 0;
  return run.map[i]===1?(visible?.has(i)?3:2):1;
 });
 const x=run.hero.x,y=run.hero.y,hero=Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<WIDTH&&y<HEIGHT&&cells[y*WIDTH+x]!==0?y*WIDTH+x:null;
 const markers=[['stairs',run.stairs],['shrine',run.shrine]].filter(([,p])=>p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.x<WIDTH&&p.y>=0&&p.y<HEIGHT&&cells[p.y*WIDTH+p.x]>=2).map(([kind,p])=>({kind,index:p.y*WIDTH+p.x}));
 return {width:WIDTH,height:HEIGHT,cells,hero,markers,explored:cells.filter(v=>v!==0).length};
}
export function inventoryProjection(run,visible){
 const p=run.hero,cls=PREVIEW_CLASSES[p.classId]||PREVIEW_CLASSES.vigia;
 const talents=[...(p.talents||[]),...(p.upgrades||[])],counts=new Map();
 for(const id of talents)counts.set(id,(counts.get(id)||0)+1);
 return {name:cls.name,origin:cls.origin,description:cls.desc,level:p.level,floor:run.floor,turn:run.turn,
  stats:[['Vida',p.hp+' / '+p.maxhp],['Foco',p.mana+' / '+p.maxmana],['XP',p.xp+' / '+p.nextXP],['Ataque',p.atk],['Defesa',p.def],['Defesa efetiva',Math.max(0,p.def-(p.oathWeakened?1:0))],['Alcance básico',p.range+' casas'],['Esquiva',p.dodge+'%'],['Crítico',p.crit+'%'],['Âmbar',p.coins],['Poções',p.potions]],
  conditions:heroPreviewConditions(p).map(c=>({...c,desc:statusCopy[c.kind]})),
  talents:[...counts].map(([id,count])=>{const t=talentById(id,p.classId);return {id,title:t?.title||id,desc:t?.desc||'Talento de um save anterior.',count};}),
  skills:cls.skills.map((s,i)=>({name:s.name,desc:s.desc,key:i===0?'Q':'E',cost:s.cost,target:s.target,range:s.target?s.range:p.classId==='errante'?2:null,affordable:p.mana>=s.cost})),
  equipment:equipmentProjection(p),pack:packSlots(p),canDiscard:canDiscardPack(run),spoils:spoilsEnabled(p)?spoilActions(p).map(d=>({...d,desc:run.spoilLootVersion===2?spoilRarityName(d.action==='SPOIL_UNEQUIP'?p.spoils.equipped[d.id]:d.id)+' · '+d.desc:d.desc,available:d.available&&(d.action!=='SPOIL_UNEQUIP'||packSlots(p).used<packSlots(p).capacity)})):null,
  journal:{...(run.curseVersion===1?{curse:curseProjection(run)}:{}),...(run.missionItemVersion===1?{missionItem:missionItemProjection(run)}:{}),entries:[...(run.previewLog||[])].slice(-7).reverse(),kills:run.kills,steps:run.steps,treasure:run.treasure,...(run.memoryVersion===1?{memory:memoryProjection(run)}:{}),...(run.politicsVersion===1?{politics:politicsProjection(run)}:{}),...(run.contractVersion===1?{contract:contractProjection(run)}:{})},
  map:exploredMap(run,visible)};
}
function node(doc,tag,text,cls){const n=doc.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;}
export function renderInventory(doc,data,tab,artEnabled=true,onDiscard=null,onSpoil=null){
 const root=doc.getElementById('inventory-content');if(!root||!data||!INVENTORY_TABS.includes(tab))return;
 root.replaceChildren();root.dataset.inventoryTab=tab;root.scrollTop=0;delete root.dataset.contextual;
 if(tab==='equipment'&&data.pack&&zeroScrollActive(doc)){root.dataset.contextual='1';renderContextualPack(doc,root,data,artEnabled,onDiscard,onSpoil);return;}
 const heading=t=>root.append(node(doc,'h3',t));
 const para=t=>root.append(node(doc,'p',t));
 const card=(title,desc,meta,art,rarity)=>{
  const row=node(doc,'div',null,'inventory-entry');
  if(rarity)row.dataset.rarity=rarity;
  const sprite=art&&makeHeirloomArt(doc,art,artEnabled);if(sprite)row.append(sprite);
  const copy=node(doc,'div',null,'heirloom-copy');copy.append(node(doc,'strong',title));
  if(meta)copy.append(node(doc,'span',meta,'heirloom-meta'));
  if(desc)copy.append(node(doc,'p',desc));row.append(copy);root.append(row);
 };
 if(tab==='character'){
  heading(data.name+' · Nível '+data.level);para(data.origin+' — '+data.description);
  const stats=node(doc,'dl',null,'inventory-stats');
  for(const [label,value] of data.stats){const item=node(doc,'div');item.append(node(doc,'dt',label),node(doc,'dd',String(value)));stats.append(item);}root.append(stats);
  heading('Estados ativos');if(!data.conditions.length)para('Nenhum estado temporário.');
  for(const c of data.conditions)card(c.label,c.desc,c.turns?c.turns+' turno(s)':c.stacks?c.stacks+' carga(s)':'Até descer');
  heading('Talentos e aprimoramentos');if(!data.talents.length)para('Nenhum talento adquirido.');
  for(const t of data.talents)card(t.title,t.desc,t.count>1?'Adquirido '+t.count+' vezes':'Adquirido');
 }else if(tab==='equipment'){
  const e=data.equipment;heading('Equipamentos');for(const item of e.equipment)card(item.name,null,item.label,item.id);
  if(data.pack){
   heading('Mochila · '+data.pack.used+'/'+data.pack.capacity+' espaços');para('Relíquias carregadas estão ativas. Cada poção ocupa um espaço. Arma e armadura equipadas ficam fora da mochila.');
   const grid=node(doc,'div',null,'pack-grid');grid.setAttribute('aria-label','Oito espaços da mochila');
   for(const [i,s] of data.pack.slots.entries()){
    const slot=node(doc,'div',null,'pack-slot');slot.dataset.packKind=s.kind;slot.dataset.packIndex=String(i);
    const relic=e.relics.find(r=>r.id===s.id),label=s.kind==='relic'?relic?.name||s.id:s.kind==='potion'?'Poção de seiva':s.kind==='cargo'?s.name:'Vazio';
    const sprite=s.kind==='relic'?makeHeirloomArt(doc,s.id,artEnabled):null;if(sprite)slot.append(sprite);
    slot.append(node(doc,'strong',String(i+1)+' · '+label));if(s.size>1)slot.append(node(doc,'small',s.part+'/'+s.size));grid.append(slot);
   }root.append(grid);
   if(data.spoils){heading('Espólios e equipamento alternativo');for(const d of data.spoils){card(d.name,d.desc,d.action==='SPOIL_UNEQUIP'?'Equipado':'Na mochila');if(data.canDiscard&&onSpoil){const b=node(doc,'button',d.label+' · 1 turno','spoil-action');b.type='button';b.disabled=!d.available;b.dataset.spoilAction=d.action;b.dataset.spoilId=d.id;b.addEventListener('click',()=>onSpoil(d.action,d.id));root.append(b);}}}
   if(data.canDiscard&&onDiscard){
    para('Descartar é permanente. Selecione o item e confirme antes de perder o conteúdo.');
    const actions=node(doc,'div',null,'pack-actions'),ids=[...e.relics.map(r=>[r.id,r.name]),...data.pack.slots.filter(s=>s.kind==='cargo').map(s=>[s.id,s.name]),...(data.pack.slots.some(s=>s.kind==='potion')?[['potion','uma poção']]:[])];
    for(const [id,name] of ids){const b=node(doc,'button','Descartar '+name);b.type='button';b.dataset.packDiscard=id;b.addEventListener('click',()=>{if(b.dataset.confirm==='true'){onDiscard(id);return;}for(const other of actions.querySelectorAll('button')){other.dataset.confirm='false';other.textContent=other.dataset.label;}b.dataset.label='Descartar '+name;b.dataset.confirm='true';b.textContent='CONFIRMAR descarte: '+name;});b.dataset.label=b.textContent;actions.append(b);}root.append(actions);
   }else if(!data.canDiscard)para('Consulta durante decisão: descarte manual disponível na exploração livre.');
  }
  heading(data.pack?'Relíquias ativas':'Relíquias · '+e.slots+' espaços');if(!e.relics.length)para('Nenhuma relíquia equipada.');
  for(const item of e.relics)card(item.name,item.desc,item.info?item.info.name+' · '+item.info.slots+' espaço(s)':'Raridade não registrada',item.id,item.info?.rarity);
  heading('Sinergias ativas');if(!e.synergies.length)para('Nenhuma sinergia ativa.');
  for(const s of e.synergies){card(s.name,s.desc,'ATIVA');root.lastElementChild.dataset.synergy=s.id;}
 }else if(tab==='skills'){
  heading('Habilidades de '+data.name);
  for(const s of data.skills)card(s.key+' · '+s.name,s.desc,s.cost+' foco · '+(s.target?'Alvo até '+s.range+' casas':s.range?'Área até '+s.range+' casas':'Pessoal')+' · '+(s.affordable?'Foco suficiente':'Foco insuficiente'));
  para('O alcance e o foco não garantem um alvo válido. A conjuração respeita as regras de combate.');
 }else if(tab==='journal'){
  heading('Diário · Estrato '+data.floor+' · Turno '+data.turn);
  para('Abates: '+data.journal.kills+' · Passos: '+data.journal.steps+' · Tesouro: '+data.journal.treasure);
  const log=node(doc,'ol',null,'inventory-journal');for(const e of data.journal.entries)log.append(node(doc,'li',String(e)));root.append(log);
  para('Até sete registros recentes, conforme o diário já salvo. As crônicas de expedições concluídas continuam nos painéis.');
  if(data.journal.curse){const c=data.journal.curse;heading('Maldição voluntária');card(c.name,c.desc,'Ativa durante toda a expedição');}
  if(data.journal.contract){const c=data.journal.contract;heading('Contrato da Resistência');card(c.title,c.objective,contractStatusLabel(c.status));}
  if(data.journal.missionItem){const m=data.journal.missionItem;heading('Dossiê de vestígios · '+(m.acquired?'1':'0')+'/1');card(m.name,m.acquired?m.desc:'Vestígio opcional ligado ao contrato. Explore sem revelar a localização.',m.acquired?'Recuperado no estrato '+m.floor:'Não recuperado');}
  if(data.journal.politics){
   const p=data.journal.politics;heading('Relações e compromissos');
   for(const [k,v] of Object.entries(p.relations))card(FACTIONS[k],v>=1?'Apoio em decisões relacionadas.':v<=-1?'Relação desfavorável.':'Sem compromisso registrado.',(v>0?'+':'')+v+' / 3');
   heading('Dívida do Nome · '+p.debt+'/6');para(p.name+' · Habilidades: +'+p.bonus+' dano por acerto; ataques recebidos de Kappa e Ecos: +'+p.bonus+' dano bruto.');
   for(const c of p.causes)card(c.cause,[...Object.entries(c.relations).filter(([,v])=>v).map(([k,v])=>FACTIONS[k]+' '+(v>0?'+':'')+v),...(c.debt?['Dívida '+(c.debt>0?'+':'')+c.debt]:[])].join(' · '),'Estrato '+c.floor);
  }
  if(data.journal.memory){
   const m=data.journal.memory;heading('Memória dos Ossos');para(m.discoveries.length+' salas descobertas · '+m.decisions+' decisões registradas nesta expedição.');
   if(!m.discoveries.length)para('Nenhuma sala especial descoberta. Explore as Catacumbas para registrar suas memórias.');
   for(const d of m.discoveries){
    card(d.title,d.description,'Estrato '+d.floor+' · Turno '+d.turn);
    if(d.encounter)card(d.encounter,[d.investigated?'Investigou o vestígio.':'',d.decision||'Decisão pendente.'].filter(Boolean).join(' '),d.status==='resolved'?'Resolvido':'Pendente');
   }
   if(m.guardian)card(m.guardian.title,m.guardian.description,'Estrato '+m.guardian.floor);
  }
 }else{
  heading('Mapa explorado · Estrato '+data.floor);
  const canvas=node(doc,'canvas',null,'inventory-map');canvas.width=data.map.width*6;canvas.height=data.map.height*6;
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Minimapa: '+data.map.explored+' células descobertas; posição do herói marcada em dourado.');
  const c=canvas.getContext('2d'),colors=['#14121b','#5c5058','#8d8379','#c2b29b'];
  if(c){for(let i=0;i<data.map.cells.length;i++){c.fillStyle=i===data.map.hero?'#ffe095':colors[data.map.cells[i]];c.fillRect(i%data.map.width*6,Math.floor(i/data.map.width)*6,6,6);}}
  if(c){for(const m of data.map.markers||[]){if(m.index===data.map.hero)continue;c.fillStyle=m.kind==='stairs'?'#7dc5df':'#8bc6a3';c.fillRect(m.index%data.map.width*6+1,Math.floor(m.index/data.map.width)*6+1,4,4);}}
  root.append(canvas);para('Dourado: herói · azul: escada descoberta · verde: altar descoberto · claro: visível · cinza: explorado · escuro: desconhecido. Nenhum inimigo ou item é marcado.');
  para(data.map.explored+' de '+data.map.cells.length+' células descobertas (inclui paredes).');
 }
}
