/* P6C.1b — original procedural ambient score, shared AudioContext.
 * A sound bank has three audible oscillators and one amplitude LFO.
 * Two banks maximum during a crossfade; no timers, asset fetches or game RNG. */
export const MUSIC_THEMES=Object.freeze([
 {name:'Costelas do Silêncio',root:55,ratios:[1,1.5,2.01],waves:['sine','triangle','sine'],pulse:.13},
 {name:'Medula Fraturada',root:49,ratios:[1,2.03,3.17],waves:['sine','triangle','sine'],pulse:.21},
 {name:'Veias Petrificadas',root:65.41,ratios:[1,1.333,1.89],waves:['triangle','sine','sine'],pulse:.39},
 {name:'Salão das Vértebras',root:43.65,ratios:[1,1.498,2.52],waves:['sine','triangle','triangle'],pulse:.16},
 {name:'O Nome Sepultado',root:46.25,ratios:[1,1.414,2.09],waves:['triangle','sine','sine'],pulse:.29}
]);
export const MUSIC_MODES=Object.freeze({
 explore:{ratio:1,pulse:1,level:.53,detune:0},
 threat:{ratio:1,pulse:2,level:.67,detune:13},
 combat:{ratio:1,pulse:5,level:.85,detune:27},
 critical:{ratio:.89,pulse:7,level:.87,detune:35},
 boss:{ratio:.84,pulse:4,level:1,detune:49}
});
export const FADE_SECONDS=1.25,MAX_BANKS=2;
export function musicMood(run,visible,combat=false,w=35,h=35){
 const p=run?.hero;if(!p||run.over||p.hp<=0)return 'silent';
 const known=(e)=>e.hp>0&&Number.isInteger(e.x)&&Number.isInteger(e.y)&&e.x>=0&&e.y>=0&&e.x<w&&e.y<h&&visible?.has(e.y*w+e.x);
 const foes=(run.enemies||[]).filter(known);
 if(foes.some(e=>e.type==='boss'))return 'boss';
 if(p.maxhp>0&&p.hp/p.maxhp<=.25)return 'critical';
 if(combat)return 'combat';
 return foes.length?'threat':'explore';
}
export function combatMusicEvent(events,visible,w=35,h=35){
 return (events||[]).some(e=>e.type==='combat-feedback'&&(
  ['hero-hit','dodge'].includes(e.kind)||(['enemy-hit','enemy-defeat','miss'].includes(e.kind)&&
  Number.isInteger(e.x)&&Number.isInteger(e.y)&&e.x>=0&&e.y>=0&&e.x<w&&e.y<h&&visible?.has(e.y*w+e.x))));
}
export function musicSpec(floor,mood){
 const t=MUSIC_THEMES[Math.max(0,Math.min(4,Math.trunc(floor||1)-1))],m=MUSIC_MODES[mood];
 if(!m)return null;
 return {name:t.name,voices:t.ratios.map((ratio,i)=>({frequency:t.root*ratio*m.ratio,wave:t.waves[i],detune:i===2?m.detune:0,level:[.15,.075,.045][i]*m.level})),pulse:t.pulse*m.pulse,depth:mood==='explore'?.12:.25};
}
export function createMusicLayer(ctx,stage){
 const output=ctx.createGain();output.gain.value=0;output.connect(ctx.destination);
 let banks=[],active=null,mode='silent',floor=0,disposed=false,transitions=0;
 const mark=()=>{if(stage&&!disposed){stage.dataset.musicMode=mode;stage.dataset.musicFloor=String(floor);stage.dataset.musicBanks=String(banks.length);stage.dataset.musicTransitions=String(transitions);}};
 const remove=b=>{if(!b)return;for(const n of b.oscs){try{n.stop();}catch(_){}try{n.disconnect();}catch(_){}}for(const n of b.nodes)try{n.disconnect();}catch(_){}banks=banks.filter(x=>x!==b);if(active===b)active=null;};
 const stop=()=>{for(const b of [...banks])remove(b);mode='silent';floor=0;mark();};
 const volume=(value)=>{if(disposed)return;output.gain.setTargetAtTime(Math.max(0,Math.min(1,value)),ctx.currentTime,.04);};
 function start(spec,key){
  const now=ctx.currentTime,g=ctx.createGain(),pulseGain=ctx.createGain(),lfo=ctx.createOscillator(),lfoDepth=ctx.createGain();
  g.gain.value=0;pulseGain.gain.value=.75;pulseGain.connect(g);g.connect(output);
  lfo.type='sine';lfo.frequency.value=spec.pulse;lfoDepth.gain.value=spec.depth;lfo.connect(lfoDepth);lfoDepth.connect(pulseGain.gain);
  const oscs=[lfo],nodes=[g,pulseGain,lfoDepth];lfo.start(now);
  for(const v of spec.voices){
   const osc=ctx.createOscillator(),amp=ctx.createGain();osc.type=v.wave;osc.frequency.value=v.frequency;osc.detune.value=v.detune;amp.gain.value=v.level;osc.connect(amp);amp.connect(pulseGain);osc.start(now);oscs.push(osc);nodes.push(amp);
  }
  g.gain.linearRampToValueAtTime(1,now+FADE_SECONDS);
  return {key,g,oscs,nodes,retire:Infinity,born:now};
 }
 mark();
 return {volume,stop,update(f,mood,allowed=true){
  if(disposed)return;
  const now=ctx.currentTime;
  let retired=false;for(const b of [...banks])if(now>=b.retire){remove(b);retired=true;}
  if(!allowed||ctx.state!=='running'||mood==='silent'){if(banks.length||mode!=='silent')stop();return;}
  const key=f+':'+mood;if(active?.key===key){if(retired)mark();return;}
  const spec=musicSpec(f,mood);if(!spec){stop();return;}
  // Keep only the current bank before introducing a new one.
  for(const b of [...banks])if(b!==active)remove(b);
  if(active){const g=active.g.gain;
   const level=Math.max(0,Math.min(1,(now-active.born)/FADE_SECONDS));
   g.cancelScheduledValues(now);g.setValueAtTime(level,now);g.linearRampToValueAtTime(0,now+FADE_SECONDS);active.retire=now+FADE_SECONDS;
   // Stop scheduled in audio time even if the render loop stops temporarily.
   for(const osc of active.oscs)try{osc.stop(active.retire+.02);}catch(_){}
  }
  active=start(spec,key);banks.push(active);mode=mood;floor=f;transitions++;mark();
 },destroy(){if(disposed)return;stop();disposed=true;output.disconnect();if(stage)for(const k of ['musicMode','musicFloor','musicBanks','musicTransitions'])delete stage.dataset[k];}};
}
