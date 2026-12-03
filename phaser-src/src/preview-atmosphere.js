/* P6B.1 — luz exclusivamente de apresentação. Não modifica run/seen/visible,
 * não usa RNG, não cria objetos de jogo e não toca armazenamento.
 */
export const STRATUM_LIGHT=Object.freeze([
 Object.freeze({shadow:'#100d17',ambient:.25,tint:'#d4a374',hero:'#f2c07d'}),
 Object.freeze({shadow:'#0c1521',ambient:.29,tint:'#7398b5',hero:'#e4c998'}),
 Object.freeze({shadow:'#1f0d16',ambient:.29,tint:'#c45d6c',hero:'#f4af84'}),
 Object.freeze({shadow:'#191319',ambient:.27,tint:'#c4a271',hero:'#f0c98b'}),
 Object.freeze({shadow:'#190f23',ambient:.31,tint:'#be77af',hero:'#efb6ad'})
]);
const HERO_LIGHT=Object.freeze({arcanista:'#8dd6de',errante:'#c2d89a'});
const inside=(p,w,h)=>p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.y>=0&&p.x<w&&p.y<h;
const key=(p,w)=>p.y*w+p.x;
export function lightingEnabled(search=''){
 return new URLSearchParams(search).get('lighting')!=='0';
}
export function lightPlan(run,visible,width,height){
 const palette=STRATUM_LIGHT[run?.floor-1]||STRATUM_LIGHT[0];
 const cells=[];
 if(!run||!(visible instanceof Set))return {palette,cells,sources:[]};
 // The exact same visibility gate as the terrain renderer.
 for(const i of visible){
  if(Number.isInteger(i)&&i>=0&&i<width*height&&run.seen?.[i])cells.push(i);
 }
 cells.sort((a,b)=>a-b);
 const allowed=new Set(cells),sources=[];
 const add=(p,color,radius,alpha,kind)=>{
  if(inside(p,width,height)&&allowed.has(key(p,width))){
   sources.push({x:p.x+.5,y:p.y+.5,color,radius,alpha,kind});
  }
 };
 add(run.hero,HERO_LIGHT[run.hero?.classId]||palette.hero,4.2,.30,'hero');
 if(!run.altarUsed)add(run.shrine,'#81d9c9',2.1,.27,'shrine');
 add(run.stairs,'#d9ae68',1.8,.19,'stairs');
 // Bound light work; hidden or collected objects never emit.
 let count=0;
 for(const it of run.items||[]){
  if(count>=8)break;
  if(!['relic','mana'].includes(it.kind)||!inside(it,width,height)||!allowed.has(key(it,width)))continue;
  add(it,it.kind==='relic'?'#d6a2df':'#83bcd8',1.45,.18,it.kind);count++;
 }
 return {palette,cells,sources};
}
function rgba(hex,alpha){
 const n=parseInt(hex.slice(1),16);
 return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+alpha+')';
}
export function paintAtmosphere(ctx,plan,width,height,tile){
 if(!plan.cells.length)return;
 ctx.save();
 try{
  // This clip is an explicit intersection with the seen/current FOV.
  // No gradient writes outside it, even across a wall or unexplored cell.
  ctx.beginPath();
  for(const i of plan.cells)ctx.rect((i%width)*tile,Math.floor(i/width)*tile,tile,tile);
  ctx.clip();
  ctx.globalCompositeOperation='source-over';
  ctx.fillStyle=rgba(plan.palette.shadow,plan.palette.ambient);
  ctx.fillRect(0,0,width*tile,height*tile);
  ctx.globalCompositeOperation='screen';
  ctx.fillStyle=rgba(plan.palette.tint,.045);
  ctx.fillRect(0,0,width*tile,height*tile);
  for(const source of plan.sources){
   const x=source.x*tile,y=source.y*tile,r=source.radius*tile;
   const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
   gradient.addColorStop(0,rgba(source.color,source.alpha));
   gradient.addColorStop(.42,rgba(source.color,source.alpha*.48));
   gradient.addColorStop(1,rgba(source.color,0));
   ctx.fillStyle=gradient;
   ctx.fillRect(x-r,y-r,r*2,r*2);
  }
 }finally{ctx.restore();}
}
// Phaser 4.2.1 native WebGL filter: black vignette only darkens the final
// camera image. No camera or gameplay changes; Canvas retains the terrain pass.
export function installAtmosphereFilter(camera,webgl,enabled){
 if(!enabled)return {mode:'off',filter:null};
 const list=camera?.filters?.internal;
 if(!webgl||typeof list?.addVignette!=='function')return {mode:'canvas',filter:null};
 try{
  return {mode:'webgl',filter:list.addVignette(.5,.5,1,.12,0x000000)};
 }catch(_){
  return {mode:'canvas',filter:null};
 }
}
