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
export function drawDressedFloor(c,run,x,y,tile,theme,seenNow){
 const u=tile,cx=x*u,cy=y*u,f=run.floor,seed=run.seed||0;
 const q=terrainHash(x,y,f,seed,3);
 c.fillStyle=theme.floor;c.fillRect(cx,cy,u,u);
 // Offset slabs, subtle texture patches and erosion rather than a cell outline.
 c.fillStyle=q>.5?'#b7a9a209':'#08090d13';
 c.fillRect(cx+u*.09,cy+u*.12,u*.71,u*.59);
 if(q>.36){
  c.fillStyle='#0a0b0f35';c.fillRect(cx+u*.08,cy+u*.68,u*.72,1);
  c.fillStyle='#b8a99c16';c.fillRect(cx+u*.12,cy+u*.70,u*.48,1);
 }
 if(q>.88){c.strokeStyle='#0b0c1050';c.lineWidth=1;c.strokeRect(cx+u*.2,cy+u*.14,u*.51,u*.45);}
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
export function drawDressedWall(c,run,x,y,tile,theme,seenNow,w,h){
 const u=tile,cx=x*u,cy=y*u,q=terrainHash(x,y,run.floor,run.seed||0,7);
 const edge=terrainEdges(run.map,w,h,x,y,run.seen);
 c.fillStyle=theme.wall;c.fillRect(cx,cy,u,u);
 // Only exposed boundaries receive a continuous ledge and shadow.
 if(edge.north){c.fillStyle='#13131a';c.fillRect(cx,cy,u,u*.05);}
 if(edge.south){c.fillStyle='#14141b';c.fillRect(cx,cy+u*.73,u,u*.27);c.fillStyle=theme.light;c.fillRect(cx,cy+u*.67,u,u*.055);}
 if(edge.west){c.fillStyle='#12131a80';c.fillRect(cx,cy,u*.065,u);}
 if(edge.east){c.fillStyle='#12131a80';c.fillRect(cx+u*.935,cy,u*.065,u);}
 c.fillStyle='#17171c32';c.fillRect(cx,cy+u*.32,u,1);c.fillRect(cx+u*(y%2?.28:.71),cy+u*.04,1,u*.28);
 if(q>.74){c.fillStyle='#bca69225';c.fillRect(cx+u*.16,cy+u*.42,u*.23,u*.07);}
 if(!seenNow){c.fillStyle='#050608bb';c.fillRect(cx,cy,u,u);}
}
export function dressedTerrainEnabled(search=''){return new URLSearchParams(search).get('terrain')!=='classic';}
