/* P6B.2a — finite native Phaser emitters. No simulation state or RNG.
 * At TILE=36, speed*life + texture radius < half a cell; effects stay
 * within the visible tile. Text and particles are cleared on new actions.
 */
export const BURST_PROFILES=Object.freeze({
 'enemy-hit':Object.freeze({color:'#bc6b67',count:9,life:280,speed:25}),
 critical:Object.freeze({color:'#e9c58e',count:16,life:340,speed:29}),
 'enemy-defeat':Object.freeze({color:'#b5a38c',count:15,life:350,speed:28}),
 miss:Object.freeze({color:'#aab3bf',count:5,life:220,speed:20}),
 'hero-hit':Object.freeze({color:'#e07580',count:12,life:300,speed:26}),
 dodge:Object.freeze({color:'#8cc6b9',count:6,life:240,speed:22})
});
export const PARTICLE_CAP=72;
export function particlesEnabled(search='',reducedMotion=false){
 return !reducedMotion&&new URLSearchParams(search).get('particles')!=='0';
}
export function visibleCombatCues(cues,visible,width,height){
 if(!Array.isArray(cues)||!(visible instanceof Set))return [];
 return cues.filter(c=>Number.isInteger(c.x)&&Number.isInteger(c.y)&&c.x>=0&&c.y>=0&&c.x<width&&c.y<height&&visible.has(c.y*width+c.x));
}
export function burstPlan(cues,visible,width,height,tile,budget=PARTICLE_CAP){
 let remaining=Math.max(0,Math.min(PARTICLE_CAP,Math.floor(budget)||0));
 const plan=[];
 for(const cue of visibleCombatCues(cues,visible,width,height)){
  const key=cue.kind==='enemy-hit'&&cue.critical?'critical':cue.kind;
  const profile=BURST_PROFILES[key];if(!profile||!remaining)continue;
  const count=Math.min(profile.count,remaining);remaining-=count;
  plan.push({key,count,x:(cue.x+.5)*tile,y:(cue.y+.5)*tile});
 }
 return plan;
}
export function createCombatParticles(scene,doc,stage,tile,enabled){
 const emitters=new Map(),textures=[];
 let mode=enabled?'ready':'off';
 const keyFor=name=>'golzdov-burst-'+name;
 const mark=(count=0)=>{if(stage){stage.dataset.particles=mode;stage.dataset.particleCount=String(count);}};
 const clear=()=>{for(const e of emitters.values())e.killAll();mark();};
 const dispose=()=>{for(const e of emitters.values())e.destroy();emitters.clear();for(const key of textures)scene.textures.remove(key);textures.length=0;};
 if(enabled){
  try{
   for(const [name,p] of Object.entries(BURST_PROFILES)){
    const canvas=doc.createElement('canvas');canvas.width=6;canvas.height=6;
    const c=canvas.getContext('2d');c.fillStyle=p.color;c.fillRect(1,1,4,4);
    c.fillStyle='#fff1cf';c.fillRect(1,1,2,1);
    const key=keyFor(name);scene.textures.addCanvas(key,canvas);textures.push(key);
    const e=scene.add.particles(0,0,key,{emitting:false,frequency:-1,
     lifespan:p.life,speed:{min:p.speed*.4,max:p.speed},angle:{min:0,max:360},
     scale:{start:1,end:.35},alpha:{start:1,end:0},maxParticles:24,maxAliveParticles:24});
    emitters.set(name,e);e.setDepth(20);
   }
  }catch(_){dispose();mode='fallback';}
 }
 mark();
 return {clear,emit(cues,visible,width,height,reducedMotion=false,budget=PARTICLE_CAP){
  if(mode!=='ready'||reducedMotion||budget<=0)return 0;
  const alive=()=>[...emitters.values()].reduce((n,e)=>n+e.getAliveParticleCount(),0);
  const before=alive();
  for(const burst of burstPlan(cues,visible,width,height,tile,Math.min(PARTICLE_CAP,budget)-before)){
   emitters.get(burst.key).explode(burst.count,burst.x,burst.y);
  }
  const count=alive();mark(count);return count-before;
 },destroy(){dispose();if(stage){delete stage.dataset.particles;delete stage.dataset.particleCount;}}};
}
