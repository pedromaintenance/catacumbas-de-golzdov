/* P6B.3a — local atlas frames; presentation-only.
 * Never interpolates logical tile position or schedules game actions. */
export const VIGIA_ATLAS='vigia-pilot';
export const VIGIA_CLIPS=Object.freeze({
 idle:{ms:220,loop:true},walk:{ms:80,loop:false},attack:{ms:85,loop:false},
 hammer:{ms:115,loop:false},bastion:{ms:125,loop:false},hurt:{ms:100,loop:false},death:{ms:150,loop:false}
});
export const HERO_ATLASES=Object.freeze({vigia:VIGIA_ATLAS,arcanista:'arcanista-pilot',errante:'errante-pilot'});
export const HERO_SKILL_CLIPS=Object.freeze({vigia:['hammer','bastion'],arcanista:['light','dream'],errante:['arrow','roots']});
const commonClips={idle:VIGIA_CLIPS.idle,walk:VIGIA_CLIPS.walk,attack:VIGIA_CLIPS.attack,hurt:VIGIA_CLIPS.hurt,death:VIGIA_CLIPS.death};
export const HERO_CLIPS=Object.freeze({vigia:VIGIA_CLIPS,arcanista:Object.freeze({...commonClips,light:{ms:115,loop:false},dream:{ms:125,loop:false}}),errante:Object.freeze({...commonClips,arrow:{ms:115,loop:false},roots:{ms:125,loop:false}})});
export const vigiaFrame=(clip,frame)=>clip+'-'+frame;
export const vigiaEnabled=(search='')=>new URLSearchParams(search).get('sprites')!=='classic';
export function snapshotHero(run){
 const h=run.hero;return {x:h.x,y:h.y,hp:h.hp,floor:run.floor};
}
export function heroMotion(before,run,action,result){
 if(!before||!result||!Object.hasOwn(HERO_CLIPS,run.hero.classId))return null;
 const h=run.hero,events=result.events||[];
 if(before.hp>0&&h.hp<=0)return {clip:'death',facing:0};
 if(!result.consumesTurn||before.floor!==run.floor)return null;
 const cast=events.find(e=>e.type==='arcane-cast'&&e.classId===h.classId);
 const hit=events.find(e=>e.type==='combat-feedback'&&['enemy-hit','miss'].includes(e.kind));
 const facing=Math.sign((cast?.x??hit?.x??h.x)-before.x);
 if(cast)return {clip:HERO_SKILL_CLIPS[h.classId][cast.which],facing};
 if(action.type==='ATTACK'||(action.type==='MOVE'&&before.x===h.x&&before.y===h.y&&hit))return {clip:'attack',facing};
 if(h.hp<before.hp)return {clip:'hurt',facing:0};
 if(before.x!==h.x||before.y!==h.y)return {clip:'walk',facing:Math.sign(h.x-before.x)};
 return null;
}
export function vigiaMotion(before,run,action,result){return run.hero.classId==='vigia'?heroMotion(before,run,action,result):null;}
export function createVigiaPilot(scene,hero,stage,tile,enabled){return createHeroPilot(scene,hero,stage,tile,enabled,['vigia']);}
export function createHeroPilot(scene,hero,stage,tile,enabled,ids=Object.keys(HERO_ATLASES)){
 const available=new Set(ids.filter(id=>{
  if(!enabled||!scene.textures.exists(HERO_ATLASES[id]))return false;
  const texture=scene.textures.get(HERO_ATLASES[id]);
  return Object.keys(HERO_CLIPS[id]).every(k=>[0,1,2,3].every(i=>texture.has(vigiaFrame(k,i))));
 }));
 const guard=scene.add.graphics().setDepth(11);
 let active=false,classId=null,runRef=null,floor=0,dead=false,clip='idle',frame=0,start=null,facing=1,shown=null;
 const mark=()=>{if(stage){stage.dataset.vigiaAtlas=active?'ready':'classic';stage.dataset.vigiaMotion=active?clip:'classic';stage.dataset.vigiaFrame=active?vigiaFrame(clip,frame):'classic';stage.dataset.heroAtlas=active?classId:'classic';stage.dataset.heroMotion=active?clip:'classic';stage.dataset.heroFrame=active?vigiaFrame(clip,frame):'classic';}};
 const show=()=>{
  if(active){
   const name=vigiaFrame(clip,frame);
   const key=HERO_ATLASES[classId]+':'+name;
   if(shown!==key){hero.setTexture(HERO_ATLASES[classId],name).setDisplaySize(tile*1.38,tile*1.38);shown=key;}
   hero.setFlipX(facing<0);
  }else if(shown!=='classic'){hero.setTexture('classic-hero-p3').setDisplaySize(tile*1.38,tile*1.38);hero.setFlipX(false);shown='classic';}
  mark();
 };
 const reset=()=>{clip=dead?'death':'idle';frame=dead?3:0;start=null;show();};
 return {
  sync(run){
   const next=available.has(run.hero.classId);
   const changed=runRef!==run||floor!==run.floor||active!==next||classId!==run.hero.classId;
   active=next;classId=run.hero.classId;runRef=run;floor=run.floor;dead=run.hero.hp<=0;
   if(changed){facing=1;reset();}
   else if(dead&&clip!=='death'){clip='death';frame=3;start=null;show();}
   else show();
   guard.clear();
   if(active&&!dead&&run.hero.buff>0){guard.lineStyle(1.4,0xd8b277,.8);guard.strokeCircle((run.hero.x+.5)*tile,(run.hero.y+.5)*tile,tile*.43);}
  },
  react(before,run,action,result,animate=true){
   if(!active)return;
   const m=heroMotion(before,run,action,result);
   if(!m)return;
   if(m.facing)facing=m.facing;
   if(!animate){reset();return;}
   clip=m.clip;frame=0;start=null;show();
  },
  update(time,blocked,animate){
   if(!active)return;
   if(blocked||!animate){if(clip!==(dead?'death':'idle')||frame!==(dead?3:0))reset();else start=null;return;}
   if(dead&&clip==='death'&&frame===3)return;
   if(start===null)start=time;
   const spec=HERO_CLIPS[classId][clip],n=Math.floor(Math.max(0,time-start)/spec.ms);
   if(!spec.loop&&n>=4){if(dead){frame=3;show();}else reset();return;}
   const next=spec.loop?n%4:Math.min(3,n);
   if(next!==frame){frame=next;show();}
  },
  reset,destroy(){guard.destroy();if(stage){delete stage.dataset.vigiaAtlas;delete stage.dataset.vigiaMotion;delete stage.dataset.vigiaFrame;delete stage.dataset.heroAtlas;delete stage.dataset.heroMotion;delete stage.dataset.heroFrame;}}
 };
}
