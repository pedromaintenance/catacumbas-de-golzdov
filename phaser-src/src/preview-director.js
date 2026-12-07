/* P6E.2f — deterministic generation-time encounter director, never adjusts live combat. */
import {AUTHORED_IDS,tryAuthoredRoom} from './preview-authored.js';
import {assignFloorElite} from './preview-elites.js';
import {contractPriority} from './preview-contracts.js';
export const ROOM_BUDGETS=Object.freeze([6,8,10,12,14]);
const WEIGHTS=Object.freeze({rat:1,guard:2,slime:2,archer:2,kappa:3,specter:3,knight:3});
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const inside=(r,p)=>p&&p.x>=r.x&&p.x<r.x+r.w&&p.y>=r.y&&p.y<r.y+r.h;
const same=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y;
const cost=e=>(WEIGHTS[e.type]??3)+(e.eliteAffix?2:0);
const supply=i=>['potion','mana','heal'].includes(i.kind);
const hash=n=>{n=(n^(n>>>16))>>>0;n=Math.imul(n,0x7feb352d)>>>0;n=(n^(n>>>15))>>>0;return n;};
export function directorOptIn(search=''){return new URLSearchParams(search).get('authored')==='7';}
export function initialRoomLoads(run){
 return run.rooms.map(r=>run.enemies.filter(e=>e.hp>0&&e.type!=='boss'&&!e.guardian&&inside(r,e)).reduce((n,e)=>n+cost(e),0));
}
// An arena outside floors 2–4 cannot exhaust the eligible encounter opportunity.
export function directorRoomOrder(floor,outcome,history,ids){
 const used=new Set(history.map(h=>h.room).filter(Boolean));
 const eligible=floor>=2&&floor<=4&&!outcome;
 const priority=eligible&&!history.some(h=>h.floor>=2&&h.floor<=4&&h.room==='bone-arena')?['bone-arena']:[];
 const order=[...new Set([...priority,...ids.filter(id=>id!=='chamber-of-echoes'&&!used.has(id)),...ids.filter(id=>!used.has(id)),...ids])];
 return eligible?order:[...order.filter(id=>id!=='bone-arena'),...order.filter(id=>id==='bone-arena')];
}
export function directFloor(run){
 if(run.directorVersion!==1||run.directorHistory.some(h=>h.floor===run.floor))return null;
 if(run.rooms.some(r=>r.authored)||run.enemies.some(e=>e.eliteAffix||e.guardian))throw Error('Director requires a fresh procedural floor');
 const budget=ROOM_BUDGETS[run.floor-1],base=budget-(run.floor>=2?2:0);
 const clusterLimit=run.floor<=2?2:3;
 const boss=run.enemies.find(e=>e.type==='boss'),bossRoom=boss&&run.rooms.find(r=>inside(r,boss));
 const reserved=[run.hero,run.stairs,run.shrine,boss,...run.items].filter(Boolean);
 const accepted=[],loads=run.rooms.map(()=>0);
 const original=run.enemies.filter(e=>e.type!=='boss').sort((a,b)=>a.id-b.id);
 const rooms=run.rooms.map((room,i)=>({room,i})).filter(({room,i})=>i>0&&room!==bossRoom);
 const tiles=rooms.flatMap(({room,i})=>{
  const out=[];
  for(let y=room.y+1;y<room.y+room.h-1;y++)for(let x=room.x+1;x<room.x+room.w-1;x++){
   const p={x,y,i};
   if(run.map[y*35+x]===1&&dist(p,run.hero)>=5&&(!boss||dist(p,boss)>=4)&&!reserved.some(q=>same(q,p)))out.push(p);
  }return out;
 });
 let moved=0,removed=0;
 function legal(p,e){
  if(loads[p.i]+cost(e)>base||accepted.some(q=>same(q,p)))return false;
  const neighbors=accepted.filter(q=>dist(q,p)<=2);
  return neighbors.length<=clusterLimit-1&&neighbors.every(q=>accepted.filter(a=>dist(a,q)<=2).length<clusterLimit);
 }
 for(const e of original){
  const old=tiles.find(p=>same(p,e)&&legal(p,e));
  const candidates=old?[]:tiles.filter(p=>legal(p,e)).sort((a,b)=>loads[a.i]-loads[b.i]||dist(a,e)-dist(b,e)||a.y-b.y||a.x-b.x);
  const p=old||candidates[0];
  if(!p){removed++;continue;}
  if(!same(p,e))moved++;
  e.x=p.x;e.y=p.y;loads[p.i]+=cost(e);accepted.push(e);
 }
 run.enemies=run.enemies.filter(e=>e.type==='boss'||accepted.includes(e));
 // Favor new narrative rooms; prioritize a first arena in the eligible strata.
 const rotation=hash((run.seed^Math.imul(run.floor,0x9e3779b9))>>>0)%AUTHORED_IDS.length;
 const ids=AUTHORED_IDS.map((_,i)=>AUTHORED_IDS[(i+rotation)%AUTHORED_IDS.length]);
 const regular=directorRoomOrder(run.floor,run.guardianOutcome,run.directorHistory,ids),priority=contractPriority(run);
 const order=priority?[priority,...regular.filter(id=>id!==priority)]:regular;
 let room=null;
 for(const id of order){room=tryAuthoredRoom(run,35,35,id);if(room)break;}
 const elite=assignFloorElite(run);
 // Preserve the item count: replace one trap (or coin pile) only if no consumable exists.
 let supplyConverted=false;
 if(!run.items.some(supply)){
  const item=run.items.find(i=>i.kind==='trap')||run.items.find(i=>i.kind==='coins');
  if(item){item.kind='potion';item.value=0;supplyConverted=true;}
 }
 const report={floor:run.floor,room:room?.authored??null,initial:original.length,placed:accepted.length,moved,removed,
  maxRoomLoad:Math.max(0,...initialRoomLoads(run)),elite:elite?.eliteAffix??null,supplyConverted};
 run.directorHistory.push(report);return report;
}
export function validDirectorState(run){
 if(run.directorVersion===undefined)return run.directorHistory===undefined;
 if(run.directorVersion!==1||run.guardianVersion!==1||!Array.isArray(run.directorHistory)||!run.directorHistory.length||run.directorHistory.length>5)return false;
 let last=0;
 for(const h of run.directorHistory){
  if(!h||!Number.isInteger(h.floor)||h.floor<=last||h.floor>run.floor||
   !(h.room===null||AUTHORED_IDS.includes(h.room))||
   !['initial','placed','moved','removed','maxRoomLoad'].every(k=>Number.isInteger(h[k])&&h[k]>=0&&h[k]<=1225)||
   h.initial!==h.placed+h.removed||h.moved>h.placed||h.maxRoomLoad>ROOM_BUDGETS[h.floor-1]||
   !(h.elite===null||['armored','bloodthirsty','spectral','defiled'].includes(h.elite))||typeof h.supplyConverted!=='boolean')return false;
  last=h.floor;
 }
 return last===run.floor&&run.directorHistory.at(-1).room===(run.rooms.find(r=>r.authored)?.authored??null);
}
