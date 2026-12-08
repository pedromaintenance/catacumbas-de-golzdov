/* P6G.3b — typed catalog; one slot per carried specimen. */
export const SPOIL_RARITIES=Object.freeze({common:Object.freeze({name:'Comum',color:'#d0c8b8'}),uncommon:Object.freeze({name:'Incomum',color:'#83c79a'}),rare:Object.freeze({name:'Raro',color:'#b7a1ed'})});
const rareIds=new Set(['long-spear','woven-mantle','book-echo']);
const item=(id,name,kind,cost,desc,delta={})=>Object.freeze({id,name,kind,cost,desc,delta:Object.freeze(delta),slots:1,rarity:kind==='scroll'?'common':rareIds.has(id)?'rare':'uncommon'});
export const SPOILS=Object.freeze([
 item('bone-blade','Lâmina de Medula','weapon',36,'Ataque +2; esquiva −2 p.p.',{atk:2,dodge:-2}),
 item('long-spear','Lança de Vandar','weapon',40,'Ataque +1; alcance básico +1; esquiva −3 p.p.',{atk:1,range:1,dodge:-3}),
 item('bone-mail','Cota de Ossos','armor',36,'Defesa +1; esquiva −3 p.p.',{def:1,dodge:-3}),
 item('woven-mantle','Manto de Ironwood','armor',38,'Esquiva +5 p.p.; ataque −1.',{dodge:5,atk:-1}),
 item('scroll-root','Pergaminho da Raiz 根','scroll',16,'Recupera até 12 PV; consumido ao usar.'),
 item('scroll-light','Pergaminho da Luz 光','scroll',16,'Recupera até 6 foco; consumido ao usar.'),
 item('book-echo','Grimório do Eco','grimoire',32,'Converte 2 PV em até 3 foco. Reutilizável, exige mais de 2 PV.')
]);
export const spoilsById=id=>SPOILS.find(x=>x.id===id)||null;
export const spoilRarityName=id=>SPOIL_RARITIES[spoilsById(id)?.rarity]?.name||'Espólio';
export const spoilsOptIn=(search='')=>new URLSearchParams(search).get('authored')==='18';
export const spoilsEnabled=p=>p?.spoils?.version===1;
export function initSpoils(p){p.spoils={version:1,carried:[],equipped:{weapon:null,armor:null},original:{weapon:p.weapon,armor:p.armor}};}
export function ownsSpoil(p,id){return !!(spoilsEnabled(p)&&(p.spoils.carried.includes(id)||Object.values(p.spoils.equipped).includes(id)));}
export function validSpoils(p){
 if(p.spoils===undefined)return true;
 const s=p.spoils;
 if(!s||s.version!==1||p.packVersion!==1||!Array.isArray(s.carried)||s.carried.length>8||new Set(s.carried).size!==s.carried.length||!s.carried.every(id=>!!spoilsById(id)))return false;
 if(!s.equipped||!s.original||Object.keys(s.equipped).length!==2||Object.keys(s.original).length!==2)return false;
 for(const kind of ['weapon','armor']){
  const id=s.equipped[kind],d=spoilsById(id);
  if(typeof s.original[kind]!=='string'||!s.original[kind]||s.original[kind].length>100||id!==null&&(!d||d.kind!==kind||s.carried.includes(id))||p[kind]!== (d?.name||s.original[kind]))return false;
 }
 return true;
}
export function spoilActions(p){
 if(!spoilsEnabled(p))return [];
 const s=p.spoils,items=s.carried.map(spoilsById);
 return [...items.map(d=>({id:d.id,name:d.name,desc:d.desc,action:['weapon','armor'].includes(d.kind)?'SPOIL_EQUIP':'SPOIL_USE',label:['weapon','armor'].includes(d.kind)?'Equipar':'Usar',available:d.kind==='scroll'?(d.id==='scroll-root'?p.hp<p.maxhp:p.mana<p.maxmana):d.kind==='grimoire'?p.hp>2&&p.mana<p.maxmana:canChangeGear(p,d.kind,d)})),
 ...Object.entries(s.equipped).filter(([,id])=>id).map(([kind,id])=>({id:kind,name:spoilsById(id).name,desc:'Retorna à mochila e restaura o equipamento de partida.',action:'SPOIL_UNEQUIP',label:'Desequipar',available:canChangeGear(p,kind,null)}))];
}
function canChangeGear(p,kind,d){
 const old=spoilsById(p.spoils.equipped[kind]);
 // Do not rely on removable relic bonuses to keep equipment legal.
 const bonuses={atk:(p.relics.includes('fang')?2:0)+(p.relics.includes('omen')?4:0),def:p.relics.includes('crown')?2:0,dodge:p.relics.includes('mirror')?12:0};
 return ['atk','def','dodge','range'].every(k=>p[k]-(bonuses[k]||0)-(old?.delta[k]||0)+(d?.delta[k]||0)>=(k==='atk'||k==='range'?1:0));
}
export function changeGear(p,kind,d){
 if(!spoilsEnabled(p)||!['weapon','armor'].includes(kind)||d&&(d.kind!==kind||!p.spoils.carried.includes(d.id))||!canChangeGear(p,kind,d))return false;
 const s=p.spoils,old=spoilsById(s.equipped[kind]);
 if(d)s.carried=s.carried.filter(id=>id!==d.id);
 if(old)s.carried.push(old.id);
 for(const k of ['atk','def','dodge','range'])p[k]+=(d?.delta[k]||0)-(old?.delta[k]||0);
 s.equipped[kind]=d?.id??null;p[kind]=d?.name||s.original[kind];return true;
}
export function useSpoil(p,id){
 if(!spoilsEnabled(p)||!p.spoils.carried.includes(id))return false;
 if(id==='scroll-root'&&p.hp<p.maxhp)p.hp=Math.min(p.maxhp,p.hp+12);
 else if(id==='scroll-light'&&p.mana<p.maxmana)p.mana=Math.min(p.maxmana,p.mana+6);
 else if(id==='book-echo'&&p.hp>2&&p.mana<p.maxmana){p.hp-=2;p.mana=Math.min(p.maxmana,p.mana+3);return true;}
 else return false;
 p.spoils.carried=p.spoils.carried.filter(x=>x!==id);return true;
}
