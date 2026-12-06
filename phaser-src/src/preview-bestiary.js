import {setDataset} from './preview-performance.js';
/* P6B.3b.2: visible-only monster animation, no simulation writes. */
export const BESTIARY_KEY='bestiary-pilot';
export const SCRIBE_KEY='scribe-pilot';
export const MONSTER_TYPES=Object.freeze(['rat','guard','slime','archer','kappa','specter','knight']);
export const MONSTER_CLIPS=Object.freeze({idle:230,walk:85,attack:100,hurt:90,death:140});
export const SCRIBE_CLIPS=Object.freeze({...MONSTER_CLIPS,forbidden:150});
const textureFor=type=>type==='boss'?SCRIBE_KEY:BESTIARY_KEY;
const clipsFor=type=>type==='boss'?SCRIBE_CLIPS:MONSTER_CLIPS;
export const monsterFrame=(type,clip,i)=>type+'-'+clip+'-'+i;
export function monsterPlan(run,visible,w,h,available){
 return run.enemies.filter(e=>e.hp>0&&available.has(e.type)&&e.x>=0&&e.y>=0&&e.x<w&&e.y<h&&visible.has(e.y*w+e.x)).map(e=>({id:e.id,type:e.type,x:e.x,y:e.y}));
}
export function monsterMotions(events){
 const motions=new Map();
 const priority={walk:1,attack:2,hurt:3,forbidden:4,death:5};
 for(const e of events||[]){
  const clip=e.type==='monster-motion'?e.clip:e.type==='combat-feedback'?({'enemy-hit':'hurt','enemy-defeat':'death'}[e.kind]):null;
  if(!priority[clip]||e.id==null)continue;
  if(!motions.has(e.id)||priority[clip]>=priority[motions.get(e.id).clip])motions.set(e.id,{...e,clip});
 }
 return motions;
}
export function createBestiary(scene,stage,tile,enabled,baseline=false){
 const available=new Set([...MONSTER_TYPES,'boss'].filter(t=>{
  const key=textureFor(t);
  if(!enabled||!scene.textures.exists(key))return false;
  const texture=scene.textures.get(key);
  return Object.keys(clipsFor(t)).every(k=>[0,1,2,3].every(i=>texture.has(monsterFrame(t,k,i))));
 }));
 const live=new Map();let floor=null,runRef=null;
 let dirty=true;
 const mark=()=>{if(!stage||(!dirty&&!baseline))return;dirty=false;const values=[...live.values()],boss=values.find(v=>v.type==='boss');for(const [key,value] of Object.entries({bestiary:available.size?'ready':'classic',monsterCount:live.size,monsterMotions:values.map(v=>v.clip).join(','),scribe:available.has('boss')?'ready':'classic',scribeMotion:boss?.clip||'hidden'}))setDataset(stage,key,value,baseline);};
 function remove(id){live.get(id)?.sprite.destroy();live.delete(id);dirty=true;}
 function clear(){for(const id of live.keys())remove(id);mark();}
 function frame(v,i){if(v.frame!==i){v.sprite.setFrame(monsterFrame(v.type,v.clip,i));v.frame=i;}}
 function pose(v,clip){if(v.clip!==clip)dirty=true;v.clip=clip;v.start=null;v.frame=-1;frame(v,0);}
 function create(e){const sprite=scene.add.image((e.x+.5)*tile,(e.y+.5)*tile,textureFor(e.type),monsterFrame(e.type,'idle',0)).setDisplaySize(tile*(e.type==='boss'?1:.92),tile*(e.type==='boss'?1:.92)).setDepth(3);const v={...e,sprite,clip:'idle',frame:0,start:null};live.set(e.id,v);dirty=true;return v;}
 mark();
 return {available,clear,sync(run,visible,w,h,events=[],animate=true){
  if(runRef!==run||floor!==run.floor){clear();runRef=run;floor=run.floor;}
  const plan=monsterPlan(run,visible,w,h,available),keep=new Set(plan.map(e=>e.id)),motions=monsterMotions(events);
  for(const id of live.keys())if(!keep.has(id))remove(id);
  for(const e of plan){
   let v=live.get(e.id);if(v&&v.type!==e.type){remove(e.id);v=null;}if(!v)v=create(e);
   const dx=e.x-v.x;v.x=e.x;v.y=e.y;v.sprite.setPosition((e.x+.5)*tile,(e.y+.5)*tile);if(dx)v.sprite.setFlipX(dx<0);
   pose(v,animate?(motions.get(e.id)?.clip==='death'?'hurt':motions.get(e.id)?.clip||'idle'):'idle');
  }
  if(animate)for(const e of motions.values())if(e.clip==='death'&&available.has(e.enemyType)&&!keep.has(e.id)&&e.x>=0&&e.y>=0&&e.x<w&&e.y<h&&visible.has(e.y*w+e.x)){const v=create({id:e.id,type:e.enemyType,x:e.x,y:e.y});pose(v,'death');}
  mark();
 },update(time,blocked,animate){
  for(const [id,v] of live){
   if(blocked||!animate){if(v.clip==='death'){remove(id);continue;}if(v.clip!=='idle'||v.frame!==0)pose(v,'idle');v.start=null;continue;}
   if(v.start===null)v.start=time;const n=Math.floor((time-v.start)/clipsFor(v.type)[v.clip]);
   if(v.clip==='death'&&n>=4){remove(id);continue;}
   if(v.clip!=='idle'&&n>=4){pose(v,'idle');continue;}
   frame(v,n%4);
  }mark();
 },destroy(){clear();if(stage){delete stage.dataset.bestiary;delete stage.dataset.monsterCount;delete stage.dataset.monsterMotions;delete stage.dataset.scribe;delete stage.dataset.scribeMotion;}}};
}
