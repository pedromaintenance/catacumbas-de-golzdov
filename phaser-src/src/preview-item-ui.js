import {keyDirection,spatialIndex,eligible} from './preview-spatial-nav.js';
import {SPOILS,spoilsById,spoilsEnabled,ownsSpoil,spoilRarityName} from './preview-spoils.js';
/* P3B.1 — interface de escolhas para item/relicário/altar/escada.
 * DOM é somente um adaptador: escolhas e transações acontecem no previewAction.
 */
import {activeRoomEvent,roomEventChoices} from './preview-room-events.js';
import {purificationChoice} from './preview-politics.js';
import {availablePreviewRelics,relicById,relicComparison} from './preview-relics.js';
import {PREVIEW_SHOP_GOODS,spoilSalePrice} from './preview-shop.js';
import {packEnabled,packOccupied,packCapacity,packCanGain,packCanFitRelic} from './preview-pack.js';
import {previewBackChoiceIndex} from './preview-pad-latch.js';
import {setBoneLabel,itemBoneIcon} from './preview-bone-icons.js';
import {choiceHeirloom,makeHeirloomArt,heirloomEnabled} from './preview-heirlooms.js';
const el=id=>document.getElementById(id);
export class PreviewItemUI{
 constructor(scene){
  this.scene=scene;this.items=[];this.selection=0;this.cache='';
  this.list=el('item-options');
  this.onClick=event=>{
   const button=event.target.closest('button[data-preview-interaction]');
   if(button&&this.list?.contains(button))
    this.choose(Number(button.dataset.previewInteraction));
  };
  this.onFocus=event=>{
   const button=event.target.closest('button[data-preview-interaction]');
   if(button&&this.list?.contains(button)&&!button.disabled){this.selection=Number(button.dataset.previewInteraction);this.highlight();}
  };
  this.list?.addEventListener('focusin',this.onFocus);
  this.list?.addEventListener('click',this.onClick);
 }
 destroy(){this.list?.removeEventListener('click',this.onClick);this.list?.removeEventListener('focusin',this.onFocus);}
 active(){
  const run=this.scene.run;
  return !!(run?.pendingRelicOffer||run?.pendingShrineChoice||run?.pendingShop||run?.pendingStairs||run?.pendingRoomEvent);
 }
 choices(run){
  const hero=run.hero,pending=run.pendingRelicOffer,rules=window.GolzdovRelicOffers;
  if(pending){
   if(!pending.selection)return [
    ...availablePreviewRelics(run).map(relic=>{
     const info=rules.info(relic.id);
     return {type:'RELIC_SELECT',id:relic.id,title:relic.icon+' '+relic.name+' · '+info.name,
      desc:relic.desc+' Ocupa '+info.slots+' espaço(s).'};
    }),
    {type:'RELIC_SKIP',title:'× RECUSAR',desc:'Abandonar o relicário, sem mudar equipamentos.'}
   ];
   const wanted=relicById(pending.selection),removing=pending.removing||[];
   const options=hero.relics.map(id=>{
    const relic=relicById(id),checked=removing.includes(id);
    return {type:'RELIC_TOGGLE',id,title:(checked?'☑ ':'□ ')+(relic?.name||id),
      desc:(relic?.desc||'Descrição indisponível.')+' · Libera '+(rules.info(id)?.slots||1)+' espaço(s) ao confirmar. '+(checked?'Marcada para remoção.':'Toque para marcar.')};
   });
   const potions=packEnabled(hero)?(pending.removingPotions||0):0;
   if(packEnabled(hero)&&hero.potions){
    options.push({type:'RELIC_POTION_REMOVE',title:'− MARCAR UMA POÇÃO',desc:potions+'/'+hero.potions+' marcadas para descarte na confirmação.',available:potions<hero.potions});
    options.push({type:'RELIC_POTION_KEEP',title:'+ MANTER UMA POÇÃO',desc:'Desfazer a marca de uma poção.',available:potions>0});
   }
   const cargo=spoilsEnabled(hero)?(pending.removingCargo||[]):[];
   if(spoilsEnabled(hero))for(const id of hero.spoils.carried){const d=spoilsById(id);options.push({type:'RELIC_CARGO_TOGGLE',id,title:(cargo.includes(id)?'☑ ':'□ ')+d.name,desc:d.desc+' · 1 espaço.'});}
   if(wanted&&packCanFitRelic(hero,wanted.id,removing,potions,cargo))
    options.push({type:'RELIC_CONFIRM',title:'✥ CONFIRMAR EQUIPAMENTO',
     desc:'Remover somente os itens marcados e equipar '+wanted.name+'.'+(potions?' Descarte de '+potions+' poção(ões).':'')});
   options.push({type:'RELIC_BACK',title:'← VOLTAR',desc:'Desfazer marcas sem modificar equipamentos.'});
   options.push({type:'RELIC_SKIP',title:'× RECUSAR',desc:'Cancelar a escolha de relíquias.'});
   return options;
  }
  if(run.pendingShrineChoice)return [
   {type:'CHOOSE_SHRINE',id:'heal',title:'♥ BEIJO DE RAIZ 根',desc:'Recupera até 20 PV.'},
   {type:'CHOOSE_SHRINE',id:'focus',title:'✧ CLAREZA DE LUZ 光',desc:'Recupera todo o foco.'},
   {type:'CHOOSE_SHRINE',id:'relic',title:'✥ TRIBUTO DE OSSO',desc:'Duas inscrições de relíquias à escolha.'},
   ...[purificationChoice(run)].filter(Boolean)
  ];
  if(run.pendingShop){
   return [
    ...PREVIEW_SHOP_GOODS.map(g=>({
     type:g.id==='relic'?'SHOP_RELIC':'SHOP_BUY',
     id:g.id,title:g.icon+' '+g.name+' · ◈ '+g.cost,
     ...(g.id==='potion'&&!packCanGain(hero)?{available:false}:{}),
     desc:g.desc+(g.id==='potion'&&!packCanGain(hero)?' (Mochila cheia.)':'')+(hero.coins<g.cost?' (Âmbar insuficiente: faltam '+(g.cost-hero.coins)+'.)':'')+
      (g.id==='relic'&&Array.isArray(run.shopOffers)&&
       !run.shopOffers.some(id=>!hero.relics.includes(id))?' (Estoque esgotado.)':'')
    })),
    ...(spoilsEnabled(hero)?SPOILS.map(d=>({type:'SHOP_BUY',id:d.id,title:d.name+' · ◈ '+d.cost,desc:(run.spoilLootVersion===2?spoilRarityName(d.id)+' · ':'')+d.desc+' · 1 espaço'+(ownsSpoil(hero,d.id)?' · Já possui.':!packCanGain(hero)?' · Mochila cheia.':''),available:!ownsSpoil(hero,d.id)&&packCanGain(hero)&&hero.coins>=d.cost})):[]),
    ...(spoilsEnabled(hero)?hero.spoils.carried.map(id=>{const d=spoilsById(id);return {type:'SHOP_SELL',id,title:'VENDER '+d.name+' · ◈ +'+spoilSalePrice(id),desc:(run.spoilLootVersion===2?spoilRarityName(id)+' · ':'')+'Venda imediata; libera 1 espaço. Recomprar custa ◈ '+d.cost+'.'};}):[]),
    {type:'SHOP_CLOSE',title:'← VOLTAR À ESCADA',
     desc:'Sair do mercador sem gastar outro turno.'}
   ];
  }
  if(run.pendingStairs)return [
   ...(run.floor<5?[{type:'STAIRS_DESCEND',title:'↓ DESCER',
    desc:'Seguir ao estrato '+(run.floor+1)+' e deixar este andar para trás.'},
    {type:'SHOP_OPEN',title:'◈ MERCADOR',
     desc:'Comprar provisões, aprimoramentos ou relíquias com âmbar ósseo.'}]:[]),
   {type:'STAIRS_CANCEL',title:'← CONTINUAR EXPLORANDO',
    desc:run.floor===5?'O selo exige vencer o Escrivão Sem Nome.':
    'Ficar aqui. Pressione 3 quando quiser abrir a escadaria novamente.'}
  ];
  if(run.pendingRoomEvent)return roomEventChoices(run);
  return [];
 }
 sync(){
  const scene=this.scene,run=scene.run,modal=el('item-selection');
  if(!modal||!this.list)return;
  const open=this.active()&&!scene.classSelectionOpen&&!run.pendingTalentChoices?.length&&!run.over;
  modal.classList.toggle('hidden',!open);
  if(!open){this.cache='';this.items=[];return;}
  const pending=run.pendingRelicOffer;
  const encounter=activeRoomEvent(run);
  const title=encounter?encounter.title:pending?(pending.selection?'BOLSA DE RELÍQUIAS':'O RELICÁRIO'):
   run.pendingShrineChoice?'ALTAR ESQUECIDO':run.pendingShop?'OS COMERCIANTES NÃO MORREM':'A ESCADARIA';
  const desc=encounter?encounter.text:pending?(pending.selection?'Marque os itens que deseja remover antes de confirmar. ':
   'Escolha uma inscrição para sua bolsa. ')+
   packOccupied(run.hero)+'/'+packCapacity(run.hero)+
   ' espaços ocupados.'+(pending.source==='mercador'?' Preço: ◈ '+(pending.cost??54)+' na confirmação.':''):
   run.pendingShrineChoice?'O altar oferece uma única bênção.':
   run.pendingShop?'Uma figura envolta em peles oferece bens recuperados dos mortos. Seu âmbar: ◈ '+run.hero.coins+'.':
   'Decida se deseja prosseguir ou continuar explorando.';
  const items=this.choices(run),key=JSON.stringify([title,desc,items]);
  if(key===this.cache)return;
  const previous=this.items[this.selection];this.cache=key;this.items=items;this.selection=0;
  const comparison=el('relic-comparison'),preview=relicComparison(run);
  const compareButton=el('read-comparison');if(compareButton)compareButton.hidden=!preview;
  if(comparison){comparison.hidden=!preview;comparison.replaceChildren();if(preview){
   const add=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;comparison.append(n);};
   add('h3','NOVA RELÍQUIA · '+preview.wanted.name);add('p',preview.wanted.desc+' · '+preview.wanted.info.slots+' espaço(s)');
   if(preview.potions)add('p','Poções marcadas para descarte: '+preview.potions);
   if(preview.cargo?.length)add('p','Espólios marcados: '+preview.cargo.map(id=>spoilsById(id).name).join(', '));
   add('p','Ocupação: '+preview.used+'/'+preview.capacity+' → '+preview.projected+'/'+preview.capacity+(preview.fits?' · cabe na bolsa':' · marque mais itens para remover'));
   for(const s of preview.stats)add('p',s.label+': '+s.before+' → '+s.after);
   for(const s of preview.lost)add('p','PERDE SINERGIA: '+s.name+' — '+s.desc);
   for(const s of preview.gained)add('p','GANHA SINERGIA: '+s.name+' — '+s.desc);
  }}
  el('item-title').textContent=title;el('item-desc').textContent=desc;
  el('item-kicker').textContent=encounter?'OS ECOS DOS MORTOS':pending?'INSCRIÇÕES GRAVADAS NO OSSO':
   run.pendingShrineChoice?'O OSSO CONCEDE UMA BÊNÇÃO':
   run.pendingShop?'TROCAS NO ESCURO':'UM CAMINHO PARA O ESCURO';
  this.list.replaceChildren();
  for(const [i,item] of items.entries()){
   const button=document.createElement('button');
   button.type='button';button.className='item-card';
   button.dataset.previewInteraction=String(i);
   button.dataset.interactionType=item.type;
   if(item.id!=null)button.dataset.interactionId=item.id;
   if(item.available===false){button.disabled=true;button.setAttribute('aria-disabled','true');}
   const strong=document.createElement('strong');
   setBoneLabel(strong,itemBoneIcon(item),item.title.replace(/^[✚♥✧⚔◆✥×←↓◈] /u,''));
   const summary=document.createElement('span');summary.textContent=item.desc;
   const number=document.createElement('b');number.textContent=(i+1)+' · ESCOLHER';
   const visual=choiceHeirloom(item,run);
   if(visual){
    const art=makeHeirloomArt(document,visual.id,heirloomEnabled(window.location.search));
    if(art)strong.prepend(art);
    if(visual.info){
     button.dataset.rarity=visual.info.rarity;
     const rarity=document.createElement('small');rarity.className='heirloom-rarity';
     rarity.textContent=visual.info.name+' · '+visual.info.slots+' espaço(s)';
     button.append(rarity);
    }
   }
   button.append(strong,summary,number);this.list.append(button);
  }
  if(encounter||pending||(run.pendingShop&&spoilsEnabled(run.hero)))this.selection=Math.max(0,items.findIndex(item=>item.available!==false));
  if(pending?.selection&&previous&&['RELIC_TOGGLE','RELIC_POTION_REMOVE','RELIC_POTION_KEEP','RELIC_CARGO_TOGGLE'].includes(previous.type)){const i=items.findIndex(x=>x.type===previous.type&&x.id===previous.id&&x.available!==false);if(i>=0)this.selection=i;}
  this.highlight();
  this.list.children[this.selection]?.focus({preventScroll:true});
 }
 highlight(){
  for(const [i,button] of [...(this.list?.children||[])].entries()){
   const selected=i===this.selection;
   button.classList.toggle('pad-selected',selected);
   button.setAttribute('aria-current',selected?'true':'false');
   if(selected&&this.gamepadNavigation&&document.documentElement.dataset.zeroScroll!=='1')button.scrollIntoView?.({block:'nearest',inline:'nearest'});
  }
 }
 move(dir,fromGamepad=false){
  if(!this.items.length)return;
  this.gamepadNavigation=fromGamepad;
  const next=spatialIndex([...this.list.children],this.selection,dir);
  if(next>=0)this.selection=next;
  this.highlight();this.list.children[this.selection]?.focus({preventScroll:true});
  this.gamepadNavigation=false;
 }
 choose(index){
  const item=this.items[index];if(!item||item.available===false)return;
  this.scene.cancelAutoRoute();
  this.cache='';if(!['RELIC_TOGGLE','RELIC_POTION_REMOVE','RELIC_POTION_KEEP','RELIC_CARGO_TOGGLE'].includes(item.type))this.selection=0;
  this.scene.perform({type:item.type,id:item.id});
 }
 confirmVisible(index){
  if(document.documentElement.dataset.zeroScroll==='1'&&!eligible(this.list?.children[index])){
   // An explicit second confirmation is required after recovering focus.
   const visible=[...(this.list?.children||[])].findIndex(eligible);
   if(visible>=0){this.selection=visible;this.highlight();this.list.children[visible].focus({preventScroll:true});}
   return;
  }
  this.choose(index);
 }
 key(key){
  if(/^[1-9]$/.test(key)){this.confirmVisible(Number(key)-1);return;}
  const dir=keyDirection(key);if(dir)this.move(dir);
  if(key==='enter'||key===' ')this.confirmVisible(this.selection);
  if(key==='escape'){
   const back=this.items.findIndex(item=>item.type==='RELIC_BACK');if(back>=0){this.choose(back);return;}
   const i=this.items.findIndex(item=>item.type==='RELIC_SKIP'||item.type==='SHOP_CLOSE'||item.type==='STAIRS_CANCEL'||item.type==='ROOM_EVENT_SKIP');
   if(i>=0)this.choose(i);
  }
 }
 pad(pad,latch,time){
  const dir=latch.consumeMenuDirection(time);
  if(dir)this.move(dir,true);
  else if(latch.consume(1)){
   const back=previewBackChoiceIndex(this.items);
   if(back<0)return false;
   this.choose(back);
  }else if(latch.consume(0))this.confirmVisible(this.selection);
  else return false;
  return true;
 }
}
