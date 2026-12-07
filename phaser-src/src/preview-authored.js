/* P6E.1 — Tiled data only; no editor/library in the runtime. */
import raw from './rooms/chamber-of-echoes.json' with {type:'json'};
const ID='chamber-of-echoes';
export const AUTHORED_ROOM_NAME='Câmara dos Ecos Sepultados';
const key=(x,y,w)=>y*w+x;
const inside=(r,p)=>p&&p.x>=r.x&&p.y>=r.y&&p.x<r.x+r.w&&p.y<r.y+r.h;
export function compileAuthoredRoom(data){
 if(data?.type!=='map'||data.orientation!=='orthogonal'||data.infinite!==false||
  data.width!==7||data.height!==7||data.tilewidth!==32||data.tileheight!==32||
  !Array.isArray(data.layers)||data.layers.length!==2||
  data.properties?.find(p=>p.name==='roomId')?.value!==ID)throw Error('Template de sala inválido');
 const seen=new Set();
 function layer(name,type){
  const l=data.layers.find(x=>x.name===name);
  if(!l||l.type!=='objectgroup'||l.x!==0||l.y!==0||l.offsetx||l.offsety||!Array.isArray(l.objects)||!l.objects.length)throw Error('Camada inválida: '+name);
  return Object.freeze(l.objects.map(o=>{
   const x=(o.x-16)/32,y=(o.y-16)/32,k=key(x,y,7);
   if(o.type!==type||o.point!==true||o.rotation!==0||!Number.isInteger(x)||!Number.isInteger(y)||
    x<1||y<1||x>5||y>5||seen.has(k))throw Error('Marcador inválido: '+name);
   seen.add(k);return Object.freeze({x,y});
  }));
 }
 return Object.freeze({id:ID,width:7,height:7,blocks:layer('Collision','pillar'),decor:layer('Decoration','seal')});
}
const template=compileAuthoredRoom(raw);
const origin=r=>({x:r.x+Math.floor((r.w-template.width)/2),y:r.y+Math.floor((r.h-template.height)/2)});
const translate=(r,points)=>{const o=origin(r);return points.map(p=>({x:o.x+p.x,y:o.y+p.y}));};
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
export function tryAuthoredRoom(run,w=35,h=35){
 if(run.rooms.some(r=>r.authored===ID))return null;
 const occupied=[run.hero,run.stairs,run.shrine,...run.enemies,...run.items].filter(Boolean);
 const candidates=run.rooms.filter((r,i)=>i>0&&r.w>=7&&r.h>=7&&
  ![run.hero,run.stairs,run.shrine,...run.enemies.filter(e=>e.type==='boss')].some(p=>inside(r,p)));
 const shift=((run.seed>>>0)+run.floor)%Math.max(1,candidates.length);
 for(let i=0;i<candidates.length;i++){
  const r=candidates[(i+shift)%candidates.length],blocks=translate(r,template.blocks);
  if(blocks.some(p=>run.map[key(p.x,p.y,w)]!==1||occupied.some(q=>q.x===p.x&&q.y===p.y)))continue;
  const proposed=run.map.slice();
  for(const p of blocks)proposed[key(p.x,p.y,w)]=0;
  if(!allFloorConnected(proposed,w,h,run.hero))continue;
  run.map=proposed;r.authored=ID;return r;
 }
 return null;
}
export function authoredDecorations(run,w=35,h=35){
 return (run.rooms||[]).filter(r=>r.authored===ID&&Number.isInteger(r.x)&&Number.isInteger(r.y)&&
  Number.isInteger(r.w)&&Number.isInteger(r.h)&&r.w>=7&&r.h>=7&&r.x>=0&&r.y>=0&&r.x+r.w<=w&&r.y+r.h<=h)
  .flatMap(r=>translate(r,template.decor)).filter(p=>run.map[key(p.x,p.y,w)]===1);
}
export function authoredOptIn(search=''){return new URLSearchParams(search).get('authored')==='1';}
export function paintAuthoredDecor(c,run,visible,tile){
 for(const p of authoredDecorations(run)){
  const k=key(p.x,p.y,35);
  if(!run.seen[k]||!visible.has(k))continue;
  const x=(p.x+.5)*tile,y=(p.y+.5)*tile;
  c.save();c.strokeStyle='#b58c65';c.lineWidth=Math.max(1,tile*.055);
  c.beginPath();c.arc(x,y,tile*.31,0,Math.PI*2);c.stroke();
  c.strokeRect(x-tile*.13,y-tile*.13,tile*.26,tile*.26);c.restore();
 }
}
