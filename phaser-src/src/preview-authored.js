/* P6E.1 — Tiled data only; no editor/library in the runtime. */
import raw from './rooms/chamber-of-echoes.json' with {type:'json'};
import raw0 from './rooms/funerary-archive.json' with {type:'json'};
import raw1 from './rooms/sealed-prison.json' with {type:'json'};
import raw2 from './rooms/root-sanctuary.json' with {type:'json'};
import raw3 from './rooms/bone-arena.json' with {type:'json'};
import raw4 from './rooms/fractured-ossuary.json' with {type:'json'};
const ID='chamber-of-echoes';
const meta=Object.freeze({
  "chamber-of-echoes": {
    "name": "Câmara dos Ecos Sepultados",
    "w": 7,
    "h": 7,
    "color": "#b58c65",
    "shape": "seal",
    "desc": "Inscrições funerárias preservam ecos de nomes esquecidos."
  },
  "funerary-archive": {
    "name": "Biblioteca dos Nomes Riscados",
    "w": 7,
    "h": 5,
    "color": "#b8a1d3",
    "shape": "book",
    "desc": "Estantes ósseas guardam registros raspados da memória da Corte."
  },
  "sealed-prison": {
    "name": "Cárcere das Costelas",
    "w": 5,
    "h": 7,
    "color": "#c17c75",
    "shape": "bars",
    "desc": "Grades entre costelas preservam a memória dos que foram aprisionados."
  },
  "root-sanctuary": {
    "name": "Santuário da Raiz Silente",
    "w": 5,
    "h": 5,
    "color": "#8ebd9f",
    "shape": "root",
    "desc": "Raízes gravadas no osso lembram uma liturgia anterior à ocupação."
  },
  "bone-arena": {
    "name": "Arena dos Juramentos Partidos",
    "w": 7,
    "h": 7,
    "color": "#d4ab6f",
    "shape": "ring",
    "desc": "Marcas circulares delimitam o lugar onde antigos juramentos eram disputados."
  },
  "fractured-ossuary": {
    "name": "Ossuário da Medula Fraturada",
    "w": 5,
    "h": 5,
    "color": "#c9b8a3",
    "shape": "crack",
    "desc": "Fragmentos de medula petrificada atravessam um antigo depósito funerário."
  }
});
export const AUTHORED_ROOM_NAME='Câmara dos Ecos Sepultados';
const key=(x,y,w)=>y*w+x;
const inside=(r,p)=>p&&p.x>=r.x&&p.y>=r.y&&p.x<r.x+r.w&&p.y<r.y+r.h;
export function compileAuthoredRoom(data){
 const id=data?.properties?.find(p=>p.name==='roomId')?.value;
 const info=Object.hasOwn(meta,id)?meta[id]:null;
 if(!info)throw Error('ID de sala inválido');
 if(data?.type!=='map'||data.orientation!=='orthogonal'||data.infinite!==false||
  data.width!==info.w||data.height!==info.h||data.tilewidth!==32||data.tileheight!==32||
  !Array.isArray(data.layers)||data.layers.length!==2)throw Error('Template de sala inválido');
 const seen=new Set();
 function layer(name,type){
  const l=data.layers.find(x=>x.name===name);
  if(!l||l.type!=='objectgroup'||l.x!==0||l.y!==0||l.offsetx||l.offsety||!Array.isArray(l.objects)||!l.objects.length)throw Error('Camada inválida: '+name);
  return Object.freeze(l.objects.map(o=>{
   const x=(o.x-16)/32,y=(o.y-16)/32,k=key(x,y,info.w);
   if(o.type!==type||o.point!==true||o.rotation!==0||!Number.isInteger(x)||!Number.isInteger(y)||
    x<1||y<1||x>=info.w-1||y>=info.h-1||seen.has(k))throw Error('Marcador inválido: '+name);
   seen.add(k);return Object.freeze({x,y});
  }));
 }
 return Object.freeze({id,width:info.w,height:info.h,blocks:layer('Collision','pillar'),decor:layer('Decoration','seal')});
}
const templates=Object.freeze(Object.fromEntries([raw,raw0,raw1,raw2,raw3,raw4].map(d=>{const t=compileAuthoredRoom(d);return [t.id,t];})));
export const AUTHORED_IDS=Object.freeze(Object.keys(templates));
export function authoredRoomInfo(id){return Object.hasOwn(meta,id)?meta[id]:null;}
const origin=(r,t)=>({x:r.x+Math.floor((r.w-t.width)/2),y:r.y+Math.floor((r.h-t.height)/2)});
const translate=(r,t,points)=>{const o=origin(r,t);return points.map(p=>({x:o.x+p.x,y:o.y+p.y}));};
export function allFloorConnected(map,w,h,hero){
 const k=key(hero.x,hero.y,w);
 if(map[k]!==1)return false;
 const visited=new Set([k]),queue=[k];
 for(let i=0;i<queue.length;i++){
  const n=queue[i],x=n%w,y=Math.floor(n/w);
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=x+dx,ny=y+dy,j=key(nx,ny,w);
   if(nx<0||ny<0||nx>=w||ny>=h||map[j]!==1||visited.has(j))continue;
   visited.add(j);queue.push(j);
  }
 }
 return visited.size===map.filter(n=>n===1).length;
}
// Transactional overlay on an already generated floor: no RNG calls, no
// corridor carving, no relocations, no touching hero/stairs/shrine/boss.
export function tryAuthoredRoom(run,w=35,h=35,id=ID){
 const template=Object.hasOwn(templates,id)?templates[id]:null;
 if(!template||run.rooms.some(r=>r.authored))return null;
 const occupied=[run.hero,run.stairs,run.shrine,...run.enemies,...run.items].filter(Boolean);
 const candidates=run.rooms.filter((r,i)=>i>0&&r.w>=template.width&&r.h>=template.height&&
  ![run.hero,run.stairs,run.shrine,...run.enemies.filter(e=>e.type==='boss')].some(p=>inside(r,p)));
 const shift=((run.seed>>>0)+run.floor)%Math.max(1,candidates.length);
 for(let i=0;i<candidates.length;i++){
  const r=candidates[(i+shift)%candidates.length],blocks=translate(r,template,template.blocks);
  if(blocks.some(p=>run.map[key(p.x,p.y,w)]!==1||occupied.some(q=>q.x===p.x&&q.y===p.y)))continue;
  const proposed=run.map.slice();
  for(const p of blocks)proposed[key(p.x,p.y,w)]=0;
  if(!allFloorConnected(proposed,w,h,run.hero))continue;
  run.map=proposed;r.authored=id;return r;
 }
 return null;
}
// Rotate the catalogue by seed/floor; fall back to other templates, then unchanged floor.
export function tryLivingRoom(run,w=35,h=35){
 const start=((run.seed>>>0)+run.floor-1)%AUTHORED_IDS.length;
 for(let i=0;i<AUTHORED_IDS.length;i++){
  const result=tryAuthoredRoom(run,w,h,AUTHORED_IDS[(start+i)%AUTHORED_IDS.length]);
  if(result)return result;
 }
 return null;
}
export function authoredDecorations(run,w=35,h=35){
 return (run.rooms||[]).flatMap(r=>{
  const t=Object.hasOwn(templates,r.authored)?templates[r.authored]:null;
  if(!t||!Number.isInteger(r.x)||!Number.isInteger(r.y)||!Number.isInteger(r.w)||!Number.isInteger(r.h)||
   r.w<t.width||r.h<t.height||r.x<0||r.y<0||r.x+r.w>w||r.y+r.h>h)return [];
  return translate(r,t,t.decor).map(p=>({...p,roomId:t.id}));
 }).filter(p=>run.map[key(p.x,p.y,w)]===1);
}
export function authoredOptIn(search=''){return new URLSearchParams(search).get('authored')==='1';}
export function livingOptIn(search=''){return new URLSearchParams(search).get('authored')==='2';}
export function paintAuthoredDecor(c,run,visible,tile){
 for(const p of authoredDecorations(run)){
  const k=key(p.x,p.y,35);
  if(!run.seen[k]||!visible.has(k))continue;
  const x=(p.x+.5)*tile,y=(p.y+.5)*tile,d=tile*.23,info=meta[p.roomId];
  c.save();c.strokeStyle=info.color;c.lineWidth=Math.max(1,tile*.055);
  c.beginPath();
  if(info.shape==='seal'||info.shape==='ring'){
   c.arc(x,y,tile*.31,0,Math.PI*2);c.stroke();
   c.strokeRect(x-tile*.13,y-tile*.13,tile*.26,tile*.26);
  }else if(info.shape==='book'){
   c.strokeRect(x-d,y-d,2*d,2*d);c.moveTo(x,y-d);c.lineTo(x,y+d);c.stroke();
  }else if(info.shape==='bars'){
   for(let i=-1;i<=1;i++){c.moveTo(x+i*d,y-d);c.lineTo(x+i*d,y+d);}c.stroke();
  }else if(info.shape==='root'){
   c.moveTo(x,y-d);c.lineTo(x,y+d);c.moveTo(x,y);c.lineTo(x-d,y+d);c.moveTo(x,y);c.lineTo(x+d,y+d);c.stroke();
  }else{
   c.moveTo(x-d,y-d);c.lineTo(x,y);c.lineTo(x-d/2,y+d/2);c.lineTo(x+d,y+d);c.stroke();
  }
  c.restore();
 }
}
