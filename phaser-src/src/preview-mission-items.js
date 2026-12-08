/* Optional physical evidence of Resistance contracts; independent of the original objectives. */
import {contractById} from './preview-contracts.js';
export const MISSION_ITEMS=Object.freeze({
 names:Object.freeze({name:'Tábua dos Nomes Riscados',desc:'Uma cópia das inscrições que a Corte tentou apagar.'}),
 chains:Object.freeze({name:'Grilhão do Prisioneiro',desc:'Um elo rompido, testemunho material do cárcere.'}),
 jailer:Object.freeze({name:'Selo do Carcereiro',desc:'Uma marca dos juramentos impostos pelo Custódio.'}),
 ancestors:Object.freeze({name:'Inscrição da Raiz Silente',desc:'Fragmento de uma liturgia anterior à ocupação.'}),
 monopoly:Object.freeze({name:'Fragmento do Registro da Corte',desc:'Parte do arquivo que sustenta o monopólio dos Nomes.'})
});
export const missionItemsOptIn=(search='')=>{const q=new URLSearchParams(search);return q.get('authored')==='18'&&q.get('spoilsLoot')==='2'&&q.get('missionItems')==='1';};
const same=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y;
const inside=(r,p)=>p&&p.x>=r.x&&p.x<r.x+r.w&&p.y>=r.y&&p.y<r.y+r.h;
const eligibleRooms=(run,c)=>c.room?run.rooms.filter(r=>r.authored===c.room):run.rooms.slice(1).filter(r=>!r.authored);
export function placeMissionItem(run){
 const c=contractById(run.contractId);
 if(run.missionItemVersion!==1||!c||run.missionItemFloor!==null||run.floor<c.first||run.floor>c.last||run.items.some(i=>i.kind==='mission'))return null;
 const occupied=[run.hero,run.stairs,run.shrine,...run.items,...run.enemies].filter(Boolean),cells=[];
 for(const room of eligibleRooms(run,c)){
  for(let y=room.y+1;y<room.y+room.h-1;y++)for(let x=room.x+1;x<room.x+room.w-1;x++){
   const p={x,y};if(run.map[y*35+x]===1&&!(x===room.cx&&y===room.cy)&&!occupied.some(q=>same(p,q)))cells.push(p);
  }
 }
 if(!cells.length)return null;
 const p=cells[((run.seed^Math.imul(run.floor,0x9e3779b9))>>>0)%cells.length];
 const item={x:p.x,y:p.y,kind:'mission',value:0,missionId:c.id};run.items.push(item);return item;
}
export function collectMissionItem(run,item){
 const c=contractById(run.contractId);
 if(run.missionItemVersion!==1||!c||run.missionItemFloor!==null||item?.kind!=='mission'||item.missionId!==c.id||!run.items.includes(item)||!same(item,run.hero))return null;
 run.missionItemFloor=run.floor;run.items.splice(run.items.indexOf(item),1);return MISSION_ITEMS[c.id];
}
export function missionItemProjection(run){
 if(run.missionItemVersion!==1||!contractById(run.contractId))return null;
 const d=MISSION_ITEMS[run.contractId];
 return {...d,acquired:run.missionItemFloor!==null,floor:run.missionItemFloor};
}
export function validMissionItems(run){
 const items=run.items.filter(i=>i?.kind==='mission');
 if(run.missionItemVersion===undefined)return run.missionItemFloor===undefined&&items.length===0;
 if(run.missionItemVersion!==1||run.spoilLootVersion!==2||run.contractVersion!==1||items.length>1)return false;
 const c=contractById(run.contractId),f=run.missionItemFloor;
 if(!c)return run.contractId===null&&f===null&&items.length===0;
 if(f!==null)return Number.isInteger(f)&&f>=c.first&&f<=c.last&&f<=run.floor&&items.length===0;
 return items.every(i=>run.floor>=c.first&&run.floor<=c.last&&i.missionId===c.id&&i.value===0&&Number.isInteger(i.x)&&Number.isInteger(i.y)&&i.x>0&&i.x<34&&i.y>0&&i.y<34&&run.map[i.y*35+i.x]===1&&eligibleRooms(run,c).some(r=>inside(r,i))&&!same(i,run.stairs)&&!same(i,run.shrine)&&!run.items.some(q=>q!==i&&same(q,i)));
}
