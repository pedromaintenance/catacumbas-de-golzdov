/* P6B.2c: bounded ambient scene graphics, no simulation mutation.
 * Deterministic samples stay inside visible cells. No full-map texture refresh per frame. */
import {terrainHash,wallProp} from './preview-terrain.js';
import {FX_BUDGETS} from './preview-graphics.js';
export const AMBIENT_THEMES=Object.freeze([
 {kind:'dust',color:0xd1b895},{kind:'motes',color:0x91becd},
 {kind:'embers',color:0xd38170},{kind:'dust',color:0xd9c091},{kind:'spores',color:0xc6a0de}
]);
export function ambientPlan(run,visible,w,h,level,dressed=true,lighting=true){
 const cap=FX_BUDGETS[level]?.ambient||0;
 if(!cap||!run||!(visible instanceof Set))return [];
 const theme=AMBIENT_THEMES[run.floor-1]||AMBIENT_THEMES[0],seed=run.seed||0,lights=[],dust=[];
 for(const i of visible){
  if(!Number.isInteger(i)||i<0||i>=w*h||!run.seen?.[i])continue;
  const x=i%w,y=Math.floor(i/w),phase=terrainHash(x,y,run.floor,seed,97)*6.283;
  if(lighting&&dressed&&wallProp(run,x,y,w,h)==='candle')
   lights.push({x,y,kind:'candle',color:0xf1c17d,phase,rank:terrainHash(x,y,run.floor,seed,101)});
  if(run.map[i]===1) {
   const altar=lighting&&!run.altarUsed&&run.shrine?.x===x&&run.shrine?.y===y;
   if(altar)lights.push({x,y,kind:'altar',color:0x8bdac8,phase,rank:-1});
   else dust.push({x,y,...theme,phase,rank:terrainHash(x,y,run.floor,seed,103)});
  }
 }
 const order=(a,b)=>a.rank-b.rank||a.y-b.y||a.x-b.x;
 const sources=lights.sort(order).slice(0,Math.ceil(cap/3));
 return sources.concat(dust.sort(order).slice(0,cap-sources.length));
}
export function ambientSample(p,time,tile){
 const phase=p.phase+time*.0012;
 const light=p.kind==='candle'||p.kind==='altar';
 return {x:(p.x+(p.kind==='candle'?.545:.5)+(light?0:Math.sin(phase)*.26))*tile,
 y:(p.y+(p.kind==='candle'?.195:.5)+(light?0:Math.cos(phase*.8)*.27))*tile,
 radius:light?tile*(p.kind==='candle'?.09:.20):Math.max(1,tile*.035),
 alpha:light?.12+.035*Math.sin(phase*2.1):.19+.09*Math.sin(phase)};
}
export function createAmbientLayer(scene,stage,tile){
 const g=scene.add.graphics().setDepth(2);
 let plan=[],last=-Infinity,level='off',tick=0,paused=true;
 const mark=()=>{if(stage){stage.dataset.ambientCount=String(paused?0:plan.length);stage.dataset.ambientTick=String(tick);stage.dataset.ambientLevel=level;}};
 const clear=()=>{g.clear();paused=true;last=-Infinity;mark();};
 mark();
 return {setPlan(next,quality){plan=next;level=quality;clear();},
  update(time,blocked){
   if(blocked||!plan.length||level==='off'){if(!paused)clear();return;}
   if(time-last<(FX_BUDGETS[level]?.interval||Infinity))return;
   paused=false;last=time;g.clear();
   for(const p of plan){
    const s=ambientSample(p,time,tile);
    g.fillStyle(p.color,s.alpha);g.fillCircle(s.x,s.y,s.radius);
    if(p.kind==='candle'||p.kind==='altar'){g.fillStyle(p.color,s.alpha*.65);g.fillCircle(s.x,s.y,s.radius*.55);}
   }
   tick++;mark();
  },clear,destroy(){g.destroy();if(stage){delete stage.dataset.ambientCount;delete stage.dataset.ambientTick;delete stage.dataset.ambientLevel;}}};
}
