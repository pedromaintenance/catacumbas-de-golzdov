import {paintArchitecture} from './preview-architecture.js';
/* P6B.2a: static visual dressing, never a new map entity.
 * A coordinate hash is independent of the simulation RNG and save. */
export const TERRAIN_DETAILS=Object.freeze(['bones','rubble','roots','ash','shards','masonry']);
export function terrainHash(x,y,floor,seed=0,salt=0){
 let n=(Math.imul(x+17,73856093)^Math.imul(y+31,19349663)^Math.imul(floor+salt,83492791)^seed)>>>0;
 n^=n>>>13;n=Math.imul(n,1274126177);return ((n^(n>>>16))>>>0)/4294967296;
}
export function terrainDetail(x,y,floor,seed=0){
 const q=terrainHash(x,y,floor,seed,11);
 if(q<.78)return null;
 const weights=[['bones','rubble','masonry'],['shards','bones','rubble'],['bones','roots','ash'],['masonry','rubble','bones'],['shards','roots','ash']];
 const list=weights[floor-1]||weights[0];
 return {kind:list[Math.min(2,Math.floor(terrainHash(x,y,floor,seed,23)*3))],
  ox:.16+terrainHash(x,y,floor,seed,37)*.44,
  oy:.18+terrainHash(x,y,floor,seed,51)*.42};
}
export function terrainEdges(map,w,h,x,y,seen=null){
 const open=(x,y)=>x>=0&&x<w&&y>=0&&y<h&&map[y*w+x]===1&&(!seen||seen[y*w+x]);
 return {north:open(x,y-1),south:open(x,y+1),west:open(x-1,y),east:open(x+1,y)};
}
export function drawDressedFloor(c,run,x,y,tile,theme,seenNow,sheet=null){
 const u=tile,cx=x*u,cy=y*u,f=run.floor,seed=run.seed||0;
 const q=terrainHash(x,y,f,seed,3);
 if(!paintArchitecture(c,sheet,run,x,y,tile,false)){
 c.fillStyle=theme.floor;c.fillRect(cx,cy,u,u);
 // Offset slabs, subtle texture patches and erosion rather than a cell outline.
 c.fillStyle=q>.5?'#b7a9a209':'#08090d13';
 c.fillRect(cx+u*.09,cy+u*.12,u*.71,u*.59);
 if(q>.36){
  c.fillStyle='#0a0b0f35';c.fillRect(cx+u*.08,cy+u*.68,u*.72,1);
  c.fillStyle='#b8a99c16';c.fillRect(cx+u*.12,cy+u*.70,u*.48,1);
 }
 if(q>.88){c.strokeStyle='#0b0c1050';c.lineWidth=1;c.strokeRect(cx+u*.2,cy+u*.14,u*.51,u*.45);}
 }
 const d=terrainDetail(x,y,f,seed);
 if(d){
  const ox=cx+u*d.ox,oy=cy+u*d.oy;
  const rect=(dx,dy,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(ox+u*dx),Math.round(oy+u*dy),Math.max(1,Math.round(w*u)),Math.max(1,Math.round(h*u)));};
  rect(-.04,.09,.28,.12,'#090a0e70');
  switch(d.kind){
   case 'bones':rect(0,0,.045,.17,'#8f8473');rect(-.035,-.015,.11,.055,'#a39a87');rect(-.035,.145,.11,.055,'#8b806e');rect(.13,.09,.12,.045,'#71695f');break;
   case 'rubble':rect(0,0,.16,.11,'#565052');rect(.02,0,.12,.035,'#77716b');rect(.17,.12,.08,.07,'#494347');break;
   case 'roots':rect(0,0,.05,.2,'#545645');rect(.04,.12,.19,.04,'#605947');rect(.17,.05,.04,.11,'#71634d');break;
   case 'ash':rect(0,0,.21,.13,'#14141970');rect(.05,.04,.04,.04,'#6f5751');rect(.14,.09,.04,.04,'#574546');break;
   case 'shards':rect(0,0,.08,.16,'#63596a');rect(.02,0,.035,.10,'#928092');rect(.13,.08,.08,.08,'#59515d');break;
   case 'masonry':rect(0,0,.22,.13,'#575052');rect(.02,.01,.18,.025,'#807167');rect(.12,.03,.025,.09,'#29272c');break;
  }
 }
 if(!seenNow){c.fillStyle='#06070ab3';c.fillRect(cx,cy,u,u);}
}
export function drawDressedWall(c,run,x,y,tile,theme,seenNow,w,h,sheet=null){
 const u=tile,cx=x*u,cy=y*u,q=terrainHash(x,y,run.floor,run.seed||0,7);
 const edge=terrainEdges(run.map,w,h,x,y,run.seen);
 const textured=paintArchitecture(c,sheet,run,x,y,tile,true);
 if(!textured){c.fillStyle=theme.wall;c.fillRect(cx,cy,u,u);}
 // Only exposed boundaries receive a continuous ledge and shadow.
 if(edge.north){c.fillStyle='#13131a';c.fillRect(cx,cy,u,u*.05);}
 if(edge.south){c.fillStyle='#14141b';c.fillRect(cx,cy+u*.73,u,u*.27);c.fillStyle=theme.light;c.fillRect(cx,cy+u*.67,u,u*.055);}
 if(edge.west){c.fillStyle='#12131a80';c.fillRect(cx,cy,u*.065,u);}
 if(edge.east){c.fillStyle='#12131a80';c.fillRect(cx+u*.935,cy,u*.065,u);}
 if(!textured){c.fillStyle='#17171c32';c.fillRect(cx,cy+u*.32,u,1);c.fillRect(cx+u*(y%2?.28:.71),cy+u*.04,1,u*.28);
 if(q>.74){c.fillStyle='#bca69225';c.fillRect(cx+u*.16,cy+u*.42,u*.23,u*.07);}}
 const prop=wallProp(run,x,y,w,h);if(prop)paintWallProp(c,prop,x,y,tile);
 if(!seenNow){c.fillStyle='#050608bb';c.fillRect(cx,cy,u,u);}
}
export function dressedTerrainEnabled(search=''){return new URLSearchParams(search).get('terrain')!=='classic';}

// P6B.2c: reliefs and funerary objects recessed into wall tiles, not obstacles.
const WALL_PROPS=[
 ['sarcophagus','candle','urn'],
 ['chain','urn','candle'],
 ['roots','sarcophagus','candle'],
 ['statue','chain','urn'],
 ['inscription','statue','candle']
];
export function wallProp(run,x,y,w,h){
 const i=y*w+x;
 if(!run.seen?.[i]||run.map[i]===1)return null;
 const edge=terrainEdges(run.map,w,h,x,y,run.seen);
 if(!edge.south)return null;
 const q=terrainHash(x,y,run.floor,run.seed||0,61);
 if(q<.59)return null;
 const pool=WALL_PROPS[run.floor-1]||WALL_PROPS[0];
 return pool[Math.min(2,Math.floor(terrainHash(x,y,run.floor,run.seed||0,73)*3))];
}
export function paintWallProp(c,kind,x,y,tile){
 const u=tile,cx=x*u,cy=y*u;
 const r=(a,b,w,h,color)=>{c.fillStyle=color;c.fillRect(cx+u*a,cy+u*b,u*w,u*h);};
 switch(kind){
 case 'sarcophagus':
  r(.16,.13,.68,.50,'#201e25');r(.21,.12,.58,.46,'#77716b');r(.27,.17,.46,.37,'#514d50');r(.31,.20,.38,.065,'#a19583');r(.47,.30,.06,.18,'#95836d');r(.38,.35,.24,.055,'#95836d');break;
 case 'candle':
  r(.22,.52,.56,.09,'#2b2328');r(.29,.32,.09,.22,'#b7a68a');r(.49,.24,.10,.30,'#d3c0a1');r(.67,.37,.07,.17,'#a9987d');r(.31,.25,.05,.07,'#eab66b');r(.52,.15,.05,.09,'#ffe0a0');r(.68,.30,.05,.07,'#e3ab65');break;
 case 'urn':
  r(.31,.19,.38,.08,'#96806b');r(.35,.27,.30,.10,'#695249');r(.26,.37,.48,.21,'#765b50');r(.32,.58,.36,.06,'#9a7c64');r(.29,.41,.42,.06,'#b49a79');break;
 case 'chain':
  for(let i=0;i<5;i++){r(.38+(i%2)*.08,.09+i*.10,.16,.08,'#958b80');r(.42+(i%2)*.08,.11+i*.10,.08,.04,'#302c32');}r(.38,.59,.22,.06,'#666063');break;
 case 'statue':
  r(.22,.54,.56,.09,'#888079');r(.29,.45,.42,.09,'#635d61');r(.36,.22,.28,.23,'#88817d');r(.41,.10,.17,.14,'#a49b90');r(.39,.21,.25,.04,'#29272e');r(.31,.29,.07,.16,'#a1998c');break;
 case 'roots':
  r(.21,.04,.08,.32,'#625e48');r(.28,.26,.26,.06,'#7e7354');r(.51,.29,.07,.30,'#635943');r(.57,.43,.18,.06,'#897d5a');break;
 case 'inscription':
  r(.23,.13,.54,.47,'#34303c');r(.29,.18,.42,.04,'#a47c91');r(.47,.18,.06,.34,'#b18ca2');r(.32,.30,.36,.045,'#98718b');r(.33,.43,.34,.045,'#b18ca2');break;
 }
}
