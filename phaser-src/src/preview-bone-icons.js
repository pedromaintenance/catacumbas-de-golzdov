/* P6A.3 — pure icon selection and presentation only. */
import {CORE_BONE_ICONS} from './bone-icons-core.js';
import {EXTRA_BONE_ICONS} from './bone-icons-extra.js';
export const BONE_ICONS=Object.freeze({...CORE_BONE_ICONS,...EXTRA_BONE_ICONS});
const NS='http://www.w3.org/2000/svg';
export const CLASS_ICONS=Object.freeze({vigia:'hammer',arcanista:'focus',errante:'bow'});
const SKILL_ICONS={vigia:['hammer','shield'],arcanista:['focus','dream'],errante:['arrow','thorns']};
export const skillBoneIcon=(id,index)=>SKILL_ICONS[id]?.[index]||'focus';
const TALENT_ICONS={v_muralha:'shield',v_runa:'hammer',v_juramento:'health',a_ricochete:'focus',a_faminto:'focus',a_sonho:'dream',e_predador:'eye',e_drenante:'thorns',e_tiro:'arrow',u_vida:'health',u_dano:'attack',u_foco:'focus'};
export const talentBoneIcon=id=>TALENT_ICONS[id]||'relic';
const GOODS={potion:'potion',heal:'health',focus:'focus',attack:'attack',defense:'shield',relic:'relic'};
export function itemBoneIcon(item){
 if(item.type==='ROOM_EVENT_CHOOSE')return 'relic';
 if(['SHOP_BUY','CHOOSE_SHRINE'].includes(item.type))return GOODS[item.id]||'relic';
 if(['RELIC_SELECT','RELIC_TOGGLE','RELIC_CONFIRM','SHOP_RELIC'].includes(item.type))return 'relic';
 if(item.type==='STAIRS_DESCEND')return 'stairs';
 if(item.type==='SHOP_OPEN')return 'amber';
 return 'restart';
}
const CONDITIONS={stun:'stun',root:'thorns',smolder:'flame',cooldown:'wait',guarded:'shield',riposte:'attack',weakened:'danger'};
export const conditionBoneIcon=id=>CONDITIONS[id]||'danger';
export function makeBoneIcon(doc,id){
 const data=BONE_ICONS[id];
 if(!data)return null;
 const svg=doc.createElementNS(NS,'svg');
 svg.setAttribute('viewBox','0 0 512 512');
 svg.setAttribute('class','bone-icon');
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('focusable','false');
 svg.setAttribute('data-bone-glyph',id);
 for(const d of data.paths){
  const path=doc.createElementNS(NS,'path');
  path.setAttribute('d',d);
  path.setAttribute('fill','currentColor');
  svg.append(path);
 }
 return svg;
}
export function setBoneLabel(node,id,label){
 if(!node)return;
 if(node.firstElementChild?.getAttribute('data-bone-glyph')===id&&node.textContent===label)return;
 const svg=makeBoneIcon(node.ownerDocument,id);
 if(svg)node.replaceChildren(svg,node.ownerDocument.createTextNode(label));
 else node.textContent=label;
}
// Marked static nodes may have nested text (HUD values): prepend without replacing them.
export function initBoneIcons(doc){
 for(const node of doc.querySelectorAll('[data-bone-icon]')){
  if(node.firstElementChild?.classList.contains('bone-icon'))continue;
  const svg=makeBoneIcon(doc,node.dataset.boneIcon);
  if(svg)node.prepend(svg);
 }
}
