/* P6C.1a — original short synthesized SFX. Presentation only; no gameplay RNG.
 * Direct Web Audio avoids binary sound assets and an additional library.
 * One context, bounded voices, no automatic playback before trusted input. */
import {createMusicLayer} from './preview-music.js';
export const AUDIO_KEY='carcaca_golzdov_phaser_audio_v1';
export const AUDIO_DEFAULT=Object.freeze({master:70,sfx:65,music:35,muted:false});
export const AUDIO_LEVELS=Object.freeze([0,25,50,65,70,75,100]);
export function normalizeAudio(value){
 const v=value||{},clamp=(n,d)=>typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.min(100,Math.round(n))):d;
 return {master:clamp(v.master,70),sfx:clamp(v.sfx,65),music:clamp(v.music,35),muted:v.muted===true};
}
export function readAudio(storage){try{return normalizeAudio(JSON.parse(storage?.getItem(AUDIO_KEY)||'null'));}catch(_){return {...AUDIO_DEFAULT};}}
export function writeAudio(storage,value){try{storage?.setItem(AUDIO_KEY,JSON.stringify(normalizeAudio(value)));}catch(_){}}
export function nextVolume(n){return AUDIO_LEVELS.find(v=>v>n)??0;}
// Each voice: waveform, start Hz, end Hz, seconds, relative peak. Noise has a
// deterministic local sample buffer and a resonant lowpass sweep.
export const SFX=Object.freeze({
 step:[['noise',350,100,.075,.23]],hammer:[['triangle',155,43,.23,.45],['noise',1900,170,.12,.32]],
 staff:[['triangle',430,95,.14,.34]],bow:[['noise',3400,300,.10,.26],['triangle',500,170,.09,.17]],
 hit:[['noise',1300,120,.12,.36]],critical:[['triangle',720,190,.21,.42],['noise',2500,200,.14,.32]],
 miss:[['noise',2700,600,.10,.18]],hurt:[['triangle',130,45,.20,.39],['noise',800,140,.10,.25]],
 dodge:[['sine',600,1080,.11,.23]],death:[['noise',850,75,.29,.28],['triangle',95,34,.35,.28]],
 heroDeath:[['sine',150,36,.65,.42],['triangle',220,54,.55,.20]],
 runeHammer:[['triangle',250,48,.32,.46],['noise',2400,170,.18,.28]],
 bastion:[['sine',180,260,.34,.29],['triangle',320,480,.25,.22]],
 light:[['sine',390,1260,.26,.34],['triangle',820,470,.19,.20]],
 dream:[['sine',270,119,.44,.34],['sine',420,164,.41,.20]],
 arrow:[['noise',4500,1000,.16,.23],['triangle',760,260,.19,.22]],
 roots:[['noise',650,100,.33,.28],['sine',110,200,.25,.25]],
 forbidden:[['sawtooth',94,48,.43,.20],['sine',315,115,.50,.27]],
 coins:[['sine',960,1520,.13,.25],['triangle',1300,1900,.18,.19]],
 potion:[['sine',310,660,.24,.28]],loot:[['triangle',460,720,.20,.25]],
 relic:[['sine',330,660,.48,.29],['triangle',495,990,.41,.18]],
 shrine:[['sine',220,440,.50,.28],['sine',330,660,.45,.20]],
 stairs:[['triangle',160,55,.38,.30]],level:[['triangle',330,660,.35,.30],['sine',495,990,.45,.20]],
 select:[['sine',460,600,.08,.16]],confirm:[['triangle',350,630,.15,.20]]
});
const SKILL={vigia:['runeHammer','bastion'],arcanista:['light','dream'],errante:['arrow','roots']};
export const MAX_CUES=4,MAX_VOICES=12;
export function audioCues(before,run,action,result,visible,w=35,h=35){
 if(!result||!before||!run?.hero)return [];
 const p=run.hero,events=result.events||[],out=[];
 const add=(cue,priority)=>{if(SFX[cue]&&!out.some(v=>v.cue===cue))out.push({cue,priority});};
 const seen=e=>Number.isInteger(e.x)&&Number.isInteger(e.y)&&e.x>=0&&e.y>=0&&e.x<w&&e.y<h&&visible?.has(e.y*w+e.x);
 if(before.hp>0&&p.hp<=0)add('heroDeath',100);
 for(const e of events){
  if(e.type==='arcane-cast')add(SKILL[e.classId]?.[e.which],85);
  if(e.type==='monster-motion'&&e.clip==='forbidden'&&seen(e))add('forbidden',84);
  if(e.type==='combat-feedback'){
   if(e.kind==='hero-hit')add('hurt',70);
   else if(e.kind==='dodge')add('dodge',65);
   else if(seen(e)){if(e.kind==='enemy-defeat')add('death',80);if(e.kind==='enemy-hit')add(e.critical?'critical':'hit',60);if(e.kind==='miss')add('miss',50);}
  }
  if(e.type==='loot-collected')add(e.kind==='coins'?'coins':e.kind==='potion'?'potion':e.kind==='relic'?'relic':e.kind==='trap'?'hurt':'loot',75);
  if(e.type==='talent-choice')add('level',90);
  if(e.type==='arcane-relic'&&e.trigger==='equip')add('relic',90);
 }
 if(result.consumesTurn){
  const moved=before.x!==p.x||before.y!==p.y;
  if(action.type==='ATTACK'||(action.type==='MOVE'&&!moved&&['enemy-hit','miss'].some(k=>events.some(e=>e.type==='combat-feedback'&&e.kind===k))))add(({vigia:'hammer',arcanista:'staff',errante:'bow'})[p.classId],82);
  if(action.type==='MOVE'&&moved)add('step',10);
  if(action.type==='POTION'&&result.status==='applied')add('potion',75);
 }
 const status={descended:'stairs','stairs-opened':'stairs','shrine-opened':'shrine','shrine-used':'shrine','shop-bought':'coins','talent-chosen':'confirm','relic-equipped':'relic','relic-swap-required':'select','relic-swap-pending':'select','shop-opened':'select','ending-chosen':'confirm'};
 add(status[result.status],75);
 return out.sort((a,b)=>b.priority-a.priority).slice(0,MAX_CUES).map(x=>x.cue);
}
export function createPreviewAudio(win,doc,stage,storage){
 let prefs=readAudio(storage),ctx=null,bus=null,noise=null,music=null,closed=false,voices=new Set(),last=0,mode='locked';
 const mark=()=>{if(stage&&!closed){stage.dataset.audioState=mode;stage.dataset.audioVoices=String(voices.size);stage.dataset.audioPlays=String(last);}};
 const clear=()=>{for(const v of voices){try{v.stop();v.disconnect();}catch(_){}}voices.clear();mark();};
 const gain=()=>{if(bus&&ctx)bus.gain.setValueAtTime(prefs.muted?0:prefs.master*prefs.sfx/10000,ctx.currentTime);music?.volume(prefs.muted?0:prefs.master*prefs.music/10000);};
 const unlock=()=>{
  if(closed||doc.hidden||prefs.muted||!prefs.master||(!prefs.sfx&&!prefs.music))return Promise.resolve(false);
  try{
   if(!ctx){const C=win.AudioContext||win.webkitAudioContext;if(!C){mode='unavailable';mark();return Promise.resolve(false);}
    ctx=new C();bus=ctx.createGain();bus.connect(ctx.destination);music=createMusicLayer(ctx,stage);gain();
    noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.7),ctx.sampleRate);
    const data=noise.getChannelData(0);let seed=0x5721b3d7;
    for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed/2147483648-1;}
   }
   return Promise.resolve(ctx.state==='running'?null:ctx.resume()).then(()=>{if(closed)return false;mode=ctx.state==='running'?'ready':'locked';mark();return mode==='ready';}).catch(()=>false);
  }catch(_){mode='unavailable';mark();return Promise.resolve(false);}
 };
 const gesture=e=>{if(e.isTrusted)void unlock();};
 doc.addEventListener('pointerdown',gesture,true);doc.addEventListener('keydown',gesture,true);
 const visibility=()=>{if(doc.hidden){clear();music?.stop();}};
 doc.addEventListener('visibilitychange',visibility);
 mark();
 const play=(cues)=>{
  if(closed||doc.hidden||prefs.muted||!prefs.master||!prefs.sfx||!ctx||ctx.state!=='running')return 0;
  let count=0;
  for(const cue of cues.slice(0,MAX_CUES)){
   if(!SFX[cue])continue;
   let started=false;
   for(const [type,from,to,duration,peak] of SFX[cue]){
    if(voices.size>=MAX_VOICES)break;
    const now=ctx.currentTime,env=ctx.createGain(),source=type==='noise'?ctx.createBufferSource():ctx.createOscillator();
    let filter=null;
    if(type==='noise'){source.buffer=noise;filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.setValueAtTime(from,now);filter.frequency.exponentialRampToValueAtTime(to,now+duration);source.connect(filter);filter.connect(env);}
    else{source.type=type;source.frequency.setValueAtTime(from,now);source.frequency.exponentialRampToValueAtTime(to,now+duration);source.connect(env);}
    env.gain.setValueAtTime(.0001,now);env.gain.linearRampToValueAtTime(peak*.24,now+.009);env.gain.exponentialRampToValueAtTime(.0001,now+duration);env.connect(bus);
    voices.add(source);source.onended=()=>{voices.delete(source);source.disconnect();filter?.disconnect();env.disconnect();mark();};
    source.start(now);source.stop(now+duration+.01);started=true;
   }
   if(started){count++;last++;if(stage)stage.dataset.audioLast=cue;}
  }
  mark();return count;
 };
 return {get prefs(){return {...prefs};},unlock,play,clear,stopMusic(){music?.stop();},updateMusic(floor,mood,blocked){music?.update(floor,mood,!blocked&&!doc.hidden&&!prefs.muted&&prefs.master>0&&prefs.music>0);},setPrefs(value){prefs=normalizeAudio(value);writeAudio(storage,prefs);gain();if(prefs.muted||!prefs.master||!prefs.sfx)clear();if(prefs.muted||!prefs.master||!prefs.music)music?.stop();},
  destroy(){closed=true;clear();music?.destroy();doc.removeEventListener('pointerdown',gesture,true);doc.removeEventListener('keydown',gesture,true);doc.removeEventListener('visibilitychange',visibility);if(ctx)void Promise.resolve(ctx.close()).catch(()=>{});if(stage)for(const k of ['audioState','audioVoices','audioPlays','audioLast'])delete stage.dataset[k];}};
}
