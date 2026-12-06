/* P6B.2b — projection of structured events. No timers or RNG in the plan.
 * Cells are clipped logically: every glyph lies wholly inside one visible,
 * walkable cell (no line stretching across unknown cells or walls).
 */
export const SPELL_STYLES=Object.freeze({
 'vigia:0':{kind:'hammer',color:0xe3bb79},
 'vigia:1':{kind:'shield',color:0xe5cd9e},
 'arcanista:0':{kind:'light',color:0x8fe5ef},
 'arcanista:1':{kind:'dream',color:0xc1a0ec},
 'errante:0':{kind:'arrow',color:0xc3efac},
 'errante:1':{kind:'roots',color:0x91cf89}
});
const STATE_STYLES={stun:{kind:'stun',color:0xf0dc9b},root:{kind:'root',color:0x8ad09a},
 smolder:{kind:'flame',color:0xee875d},exposed:{kind:'exposed',color:0xe2b6e5}};
const RELIC_STYLE={kind:'relic',color:0xdcb0eb};
export const GLYPH_CAP=32;
export function arcanePlan(events,visible,map,w,h){
 if(!Array.isArray(events)||!(visible instanceof Set)||!Array.isArray(map))return [];
 const out=[],seen=new Set();
 const allowed=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<w&&y<h&&visible.has(y*w+x)&&map[y*w+x]===1;
 const add=(style,x,y,dx=0,dy=0)=>{
  if(!style||out.length>=GLYPH_CAP||!allowed(x,y))return;
  const key=style.kind+':'+x+':'+y;if(seen.has(key))return;seen.add(key);
  out.push({kind:style.kind,color:style.color,x,y,dx,dy});
 };
 // First draw cast signatures, then state and relic cues; a noisy combat
 // cannot starve the actual spell of its presentation budget.
 for(const e of events){
  if(e?.type!=='arcane-cast')continue;
  const s=SPELL_STYLES[e.classId+':'+e.which],o=e.origin;
  if(!s||!o||!allowed(o.x,o.y)||!allowed(e.x,e.y))continue;
  if(s.kind==='light'||s.kind==='arrow'){
   const dx=e.x-o.x,dy=e.y-o.y,n=Math.max(Math.abs(dx),Math.abs(dy));
   // A succession of short cell-local dashes, not an uncropped projectile.
   for(let i=1;i<n;i++){
    const x=Math.round(o.x+dx*i/n),y=Math.round(o.y+dy*i/n);
    if(!allowed(x,y))break;
    add({...s,kind:s.kind+'-trail'},x,y,dx,dy);
   }
   add(s,e.x,e.y,dx,dy);
  }else if(s.kind==='dream'||s.kind==='roots'){
   add(s,e.x,e.y);
   const radius=s.kind==='dream'?1:2;
   for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){
    if(!dx&&!dy)continue;
    if(s.kind==='dream'?Math.hypot(dx,dy)<=1.6:Math.abs(dx)+Math.abs(dy)<=2)
     add({...s,kind:s.kind+'-field'},e.x+dx,e.y+dy);
   }
  }else add(s,e.x,e.y);
 }
 for(const e of events){
  if(e?.type==='arcane-state')add(STATE_STYLES[e.state],e.x,e.y);
  if(e?.type==='arcane-relic')add(RELIC_STYLE,e.x,e.y);
 }
 return out;
}
function paint(g,p,tile){
 const x=(p.x+.5)*tile,y=(p.y+.5)*tile,u=tile/36;
 const line=(a,b,c,d)=>g.lineBetween(x+a*u,y+b*u,x+c*u,y+d*u);
 const circle=(r)=>g.strokeCircle(x,y,r*u);
 const dot=(a,b,r=2)=>g.fillCircle(x+a*u,y+b*u,r*u);
 g.lineStyle(2*u,p.color,.92);g.fillStyle(p.color,.9);
 switch(p.kind){
  case 'hammer':circle(12);line(-9,-9,9,9);line(-12,3,-3,-6);line(3,12,12,3);dot(0,0,3);break;
  case 'shield':circle(13);circle(9);line(-7,-5,0,-10);line(0,-10,7,-5);line(7,-5,5,5);line(5,5,0,9);line(0,9,-5,5);line(-5,5,-7,-5);break;
  case 'light':circle(11);line(-12,0,12,0);line(0,-12,0,12);dot(0,0,4);break;
  case 'dream':circle(12);circle(7);dot(-5,-3,3);dot(5,3,3);break;
  case 'dream-field':g.fillStyle(p.color,.22);g.fillCircle(x,y,13*u);circle(7);break;
  case 'arrow':case 'arrow-trail':case 'light-trail':{
   const n=Math.hypot(p.dx,p.dy)||1,a=p.dx/n,b=p.dy/n;
   line(-10*a,-10*b,10*a,10*b);
   if(p.kind==='arrow'){line(10*a,10*b,2*a-5*b,2*b+5*a);line(10*a,10*b,2*a+5*b,2*b-5*a);}
   else dot(0,0,p.kind==='light-trail'?3:2);
   break;
  }
  case 'roots':case 'roots-field':case 'root':line(-11,11,-4,1);line(-4,1,-8,-8);line(-4,1,4,-4);line(4,-4,10,-11);line(4,-4,10,3);if(p.kind==='roots')circle(13);break;
  case 'stun':for(let i=0;i<5;i++)dot(Math.cos(i*1.256)*11,Math.sin(i*1.256)*11);break;
  case 'flame':line(-7,10,-9,2);line(-9,2,-1,-11);line(-1,-11,3,0);line(3,0,9,-5);line(9,-5,8,9);line(8,9,-7,10);break;
  case 'exposed':line(-12,0,0,-8);line(0,-8,12,0);line(12,0,0,8);line(0,8,-12,0);dot(0,0,3);break;
  case 'relic':line(0,-13,10,0);line(10,0,0,13);line(0,13,-10,0);line(-10,0,0,-13);circle(5);break;
 }
}
export function createArcaneEffects(scene,stage,tile,enabled){
 let graphic=null,tween=null;
 const mark=(plan=[])=>{if(stage){stage.dataset.arcaneCount=String(plan.length);stage.dataset.arcaneKinds=[...new Set(plan.map(p=>p.kind))].join(',');}};
 const clear=()=>{if(tween){tween.stop();tween=null;}if(graphic){graphic.destroy();graphic=null;}mark();};
 mark();
 return {clear,show(events,visible,map,w,h,reducedMotion=false,budget=GLYPH_CAP){
  clear();
  if(!enabled||reducedMotion)return;
  const plan=arcanePlan(events,visible,map,w,h).slice(0,Math.max(0,Math.min(GLYPH_CAP,budget)));if(!plan.length)return;
  graphic=scene.add.graphics().setDepth(22);
  for(const p of plan)paint(graphic,p,tile);
  mark(plan);
  tween=scene.tweens.add({targets:graphic,alpha:0,duration:520,ease:'Sine.easeOut',
   onComplete:()=>{tween=null;clear();}});
 },destroy(){clear();if(stage){delete stage.dataset.arcaneCount;delete stage.dataset.arcaneKinds;}}};
}
