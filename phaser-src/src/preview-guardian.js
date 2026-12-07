/* P6E.2e — optional guardian, one action per enemy turn, no additional RNG. */
export const GUARDIAN_NAME='Custódio dos Juramentos Mortos';
export const GUARDIAN_REWARD=Object.freeze({xp:42,gold:26});
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const same=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y;
const inside=(r,p)=>p&&p.x>=r.x&&p.x<r.x+r.w&&p.y>=r.y&&p.y<r.y+r.h;
const point=p=>p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>0&&p.x<34&&p.y>0&&p.y<34;
const walk=(r,p)=>point(p)&&r.map[p.y*35+p.x]===1;
const host=typeof window!=='undefined'?window:globalThis;
export function guardianOptIn(search=''){return new URLSearchParams(search).get('authored')==='6';}
export function isGuardian(run,e){return run?.guardianVersion===1&&e?.guardian===true&&e.type==='knight';}
export function guardianSpawn(run){
 if(run.guardianVersion!==1||run.guardianOutcome||run.floor<2||run.floor>4||run.over)return null;
 const room=run.rooms.find(r=>r.authored==='bone-arena'&&inside(r,run.hero));
 if(!room||run.enemies.some(e=>e.hp>0&&(inside(room,e)||dist(e,run.hero)<=3)))return null;
 const occupied=[run.hero,run.stairs,run.shrine,...run.enemies,...run.items].filter(Boolean);
 const cells=[];
 for(let y=room.y;y<room.y+room.h;y++)for(let x=room.x;x<room.x+room.w;x++){
  const q={x,y},d=dist(q,run.hero);
  if(d>=3&&d<=5&&walk(run,q)&&!occupied.some(p=>same(p,q))&&
   host.GolzdovNavigation.lineClear(run.map,35,35,run.hero.x,run.hero.y,x,y))cells.push(q);
 }
 cells.sort((a,b)=>dist(a,run.hero)-dist(b,run.hero)||a.y-b.y||a.x-b.x);
 return cells[0]||null;
}
export function summonGuardian(run){
 const q=guardianSpawn(run);if(!q)return null;
 const hp=34+(run.floor-2)*4;
 const e={id:++run.enemyId,type:'knight',...q,hp,maxhp:hp,atk:7+Math.floor((run.floor-2)/2),def:2,stun:0,root:0,cd:0,
  guardian:true,guardianReadyTurn:run.turn,guardianWarning:null};
 run.enemies.push(e);run.guardianOutcome={floor:run.floor,status:'active'};
 return e;
}
export function guardianDefinitions(run,e,defs){
 return isGuardian(run,e)?{...defs,knight:{...defs.knight,name:GUARDIAN_NAME,...GUARDIAN_REWARD}}:defs;
}
export function finishGuardian(run,e){
 if(isGuardian(run,e)&&e.hp<=0&&run.guardianOutcome?.status==='active')run.guardianOutcome.status='defeated';
}
export function abandonGuardian(run){
 if(run.guardianOutcome?.status==='active')run.guardianOutcome.status='abandoned';
}
export function guardianStep(run,e,ctx){
 if(!isGuardian(run,e)||e.hp<=0||run.hero.hp<=0||run.over)return null;
 const p=run.hero;
 if(e.guardianWarning){
  const warning=e.guardianWarning;e.guardianWarning=null;e.guardianReadyTurn=run.turn+2;
  if(e.stun>0||e.root>0){if(e.stun>0)e.stun--;else e.root--;return {kind:'interrupted'};}
  const hit=warning.turn===run.turn-1&&warning.cells.some(q=>same(q,p))&&ctx.lineClear(e.x,e.y,p.x,p.y);
  return {kind:hit?'strike':'evaded',damage:warning.phase===2?11:8};
 }
 if(e.stun>0||e.root>0)return null;
 if(run.turn<e.guardianReadyTurn)return {kind:'recover'};
 if(dist(e,p)>3||dist(e,p)<1||!ctx.lineClear(e.x,e.y,p.x,p.y)||!ctx.lineClear(p.x,p.y,e.x,e.y))return null;
 const phase=e.hp*2<=e.maxhp?2:1,cells=[{x:p.x,y:p.y}];
 if(phase===2){
  const dx=p.x-e.x,dy=p.y-e.y;
  const q={x:p.x+(Math.abs(dx)>=Math.abs(dy)?Math.sign(dx):0),y:p.y+(Math.abs(dx)<Math.abs(dy)?Math.sign(dy):0)};
  if(walk(run,q)&&ctx.lineClear(p.x,p.y,q.x,q.y))cells.push(q);
 }
 e.guardianWarning={turn:run.turn,phase,cells};
 return {kind:'charge',phase};
}
export function guardianWarnings(run,visible){
 return run.enemies.filter(e=>isGuardian(run,e)&&e.hp>0&&visible.has(e.y*35+e.x)&&e.guardianWarning?.turn===run.turn)
  .flatMap(e=>e.guardianWarning.cells.filter(p=>visible.has(p.y*35+p.x)));
}
export function validGuardianState(run){
 const special=run.enemies.filter(e=>e?.guardian!==undefined||e?.guardianReadyTurn!==undefined||e?.guardianWarning!==undefined);
 if(run.guardianVersion===undefined)return run.guardianOutcome===undefined&&!special.length;
 if(run.guardianVersion!==1||run.elitesVersion!==1||special.length>1)return false;
 const o=run.guardianOutcome,history=run.roomEventHistory.filter(h=>h.choice==='challenge');
 if(o===null)return !special.length&&!history.length;
 if(!o||!Number.isInteger(o.floor)||o.floor<2||o.floor>4||o.floor>run.floor||
  !['active','defeated','abandoned'].includes(o.status)||history.length!==1||history[0].floor!==o.floor||history[0].id!=='broken-oath')return false;
 if(o.status!=='active')return !special.length;
 if(o.floor!==run.floor||special.length!==1)return false;
 const e=special[0],w=e.guardianWarning;
 if(!isGuardian(run,e)||e.eliteAffix!==undefined||e.hp<=0||!Number.isSafeInteger(e.guardianReadyTurn)||
  e.guardianReadyTurn<0||e.guardianReadyTurn>run.turn+2)return false;
 return w===null||!!(w&&Number.isSafeInteger(w.turn)&&w.turn>=0&&w.turn<=run.turn&&
  [1,2].includes(w.phase)&&Array.isArray(w.cells)&&w.cells.length>=1&&w.cells.length<=w.phase&&
  w.cells.every(p=>walk(run,p)&&dist(p,e)<=4)&&new Set(w.cells.map(p=>p.y*35+p.x)).size===w.cells.length);
}
