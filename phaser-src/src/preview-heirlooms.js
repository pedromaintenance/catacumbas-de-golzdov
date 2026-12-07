/* P6B.3b.6 — read-only artwork and equipment projection. */
import {PREVIEW_CLASSES} from './preview-classes.js';
import {relicById} from './preview-relics.js';
import '../../relic-effects.js';
export const HEIRLOOM_IDS=Object.freeze(['fang','heart','chalice','moss','mirror','crown','rune','ash','chain','eye','omen','vigia-weapon','vigia-armor','arcanista-weapon','arcanista-armor','errante-weapon','errante-armor','weapon','armor','relic']);
const host=typeof window!=='undefined'?window:globalThis;
export function heirloomFrame(id){
 const i=HEIRLOOM_IDS.indexOf(id);return i<0?null:{column:i%5,row:Math.floor(i/5)};
}
export function heirloomEnabled(search=''){return new URLSearchParams(search).get('sprites')!=='classic';}
export function choiceHeirloom(item,run){
 if(['RELIC_SELECT','RELIC_TOGGLE','RELIC_CONFIRM'].includes(item.type)){
  const id=item.type==='RELIC_CONFIRM'?run.pendingRelicOffer?.selection:item.id;
  if(!relicById(id))return null;
  return {id,info:host.GolzdovRelicOffers.info(id)};
 }
 if(item.type==='SHOP_BUY'&&['attack','defense'].includes(item.id)){
  const cls=Object.hasOwn(PREVIEW_CLASSES,run.hero.classId)?run.hero.classId:'vigia';
  return {id:cls+(item.id==='attack'?'-weapon':'-armor'),info:null};
 }
 if(item.type==='SHOP_RELIC'||(item.type==='CHOOSE_SHRINE'&&item.id==='relic'))return {id:'relic',info:null};
 return null;
}
export function makeHeirloomArt(doc,id,enabled=true){
 const frame=heirloomFrame(id);
 if(!enabled||!frame)return null;
 const art=doc.createElement('span');
 art.className='heirloom-art';art.dataset.heirloomArt=id;
 art.setAttribute('aria-hidden','true');
 art.style.backgroundPosition=(frame.column*25)+'% '+(frame.row*100/3)+'%';
 return art;
}
export function equipmentProjection(hero){
 const cls=Object.hasOwn(PREVIEW_CLASSES,hero.classId)?hero.classId:'vigia',klass=PREVIEW_CLASSES[cls];
 const rules=host.GolzdovRelicOffers;
 return {equipment:[{id:cls+'-weapon',name:hero.startingLoadout&&hero.startingLoadout!=='standard'?hero.weapon:klass.weapon,label:'ARMA · ATAQUE '+hero.atk},{id:cls+'-armor',name:hero.startingLoadout&&hero.startingLoadout!=='standard'?hero.armor:klass.armor,label:'ARMADURA · DEFESA '+hero.def}],
  slots:rules.occupied(hero)+' / '+rules.capacity(hero),
  relics:[...new Set(hero.relics||[])].map(id=>{const r=relicById(id);return {id,name:r?.name||id,desc:r?.desc||'Relíquia de um save anterior.',info:rules.info(id)};}),
  synergies:(host.GolzdovRelicEffects?.synergiesFor(hero)||[]).map(({id,name,desc})=>({id,name,desc}))};
}
function node(doc,tag,cls,text){
 const n=doc.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;
}
export function syncEquipmentPanel(doc,hero,enabled=true){
 const root=doc.getElementById('heirloom-panel-body');if(!root)return;
 const data=equipmentProjection(hero),key=JSON.stringify([data,enabled]);
 if(root.dataset.projection===key)return;
 root.dataset.projection=key;
 const section=(title)=>{const heading=node(doc,'h4','heirloom-subheading',title);root.append(heading);};
 const card=(item,rarity=null)=>{
  const row=node(doc,'div','heirloom-entry');
  if(rarity)row.dataset.rarity=rarity;
  const art=makeHeirloomArt(doc,item.id,enabled);if(art)row.append(art);
  const copy=node(doc,'div','heirloom-copy');
  copy.append(node(doc,'strong',null,item.name),node(doc,'span','heirloom-meta',item.label||''));
  if(item.desc)copy.append(node(doc,'p',null,item.desc));
  row.append(copy);root.append(row);
 };
 root.replaceChildren();
 section('EQUIPAMENTO DE CLASSE');
 for(const e of data.equipment)card(e);
 section('RELÍQUIAS EQUIPADAS · '+data.slots+' ESPAÇOS');
 if(!data.relics.length)root.append(node(doc,'p','heirloom-empty','Nenhuma relíquia equipada.'));
 for(const r of data.relics)card({...r,label:r.info?r.info.name+' · '+r.info.slots+' espaço(s)':'RARIDADE NÃO REGISTRADA'},r.info?.rarity);
 section('SINERGIAS ATIVAS');
 if(!data.synergies.length)root.append(node(doc,'p','heirloom-empty','Nenhuma sinergia ativa.'));
 for(const s of data.synergies){const row=node(doc,'div','heirloom-synergy');row.dataset.synergy=s.id;row.append(node(doc,'strong',null,s.name),node(doc,'p',null,s.desc));root.append(row);}
}
