'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
test('P6C.1b: five original themes, five tension modes, valid bounded synthesis',async()=>{
 const m=await import('../phaser-src/src/preview-music.js');
 assert.equal(m.MUSIC_THEMES.length,5);assert.equal(Object.keys(m.MUSIC_MODES).length,5);
 const signatures=new Set();
 for(let f=1;f<=5;f++)for(const mood of Object.keys(m.MUSIC_MODES)){
  const s=m.musicSpec(f,mood);assert.equal(s.voices.length,3);assert.ok(s.pulse>0&&s.pulse<4);
  assert.ok(s.voices.every(v=>v.frequency>20&&v.frequency<500&&v.level<=.15));signatures.add(JSON.stringify(s));
 }assert.equal(signatures.size,25);assert.equal(m.musicSpec(1,'silent'),null);
});
test('P6C.1b: mood from known enemies only, critical and combat priority, no simulation writes',async()=>{
 const m=await import('../phaser-src/src/preview-music.js'),r={floor:5,hero:{x:1,y:1,hp:10,maxhp:10},enemies:[{type:'boss',hp:10,x:3,y:3},{type:'rat',hp:1,x:2,y:1}]};
 const before=JSON.stringify(r);assert.equal(m.musicMood(r,new Set()),'explore');assert.equal(m.musicMood(r,new Set([37])),'threat');assert.equal(m.musicMood(r,new Set([37]),true),'combat');assert.equal(m.musicMood(r,new Set([108])),'boss');assert.equal(JSON.stringify(r),before);
 r.hero.hp=2;assert.equal(m.musicMood(r,new Set(),true),'critical');r.over=true;assert.equal(m.musicMood(r,new Set([108]),true),'silent');
 assert.equal(m.combatMusicEvent([{type:'combat-feedback',kind:'enemy-hit',x:3,y:3}],new Set()),false);assert.equal(m.combatMusicEvent([{type:'combat-feedback',kind:'hero-hit'}],new Set()),true);
});
test('P6C.1b: bounded crossfades, unchanged key, retire, pause and dispose',async()=>{
 const m=await import('../phaser-src/src/preview-music.js'),stage={dataset:{}},param=()=>({value:0,setTargetAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){},setValueAtTime(){}});
 let active=0;const node=()=>({gain:param(),frequency:param(),detune:param(),connect(){},disconnect(){}});
 const ctx={state:'running',currentTime:0,destination:{},createGain:node,createOscillator(){const n=node();let live=false;n.start=()=>{live=true;active++;};n.stop=(when)=>{if(when==null&&live){active--;live=false;}};return n;}};
 const l=m.createMusicLayer(ctx,stage);l.volume(.3);l.update(1,'explore');assert.equal(active,4);l.update(1,'explore');assert.equal(stage.dataset.musicTransitions,'1');
 ctx.currentTime=.1;l.update(1,'threat');assert.equal(active,8);ctx.currentTime=.2;l.update(1,'combat');assert.equal(active,8);assert.equal(stage.dataset.musicBanks,'2');
 ctx.currentTime=2;l.update(1,'combat');assert.equal(active,4);l.update(1,'combat',false);assert.equal(active,0);assert.equal(stage.dataset.musicBanks,'0');
 l.destroy();assert.equal(stage.dataset.musicMode,undefined);
});
test('P6C.1b: migration keeps old volumes and independent music preference',async()=>{
 const a=await import('../phaser-src/src/preview-audio.js');assert.deepEqual(a.normalizeAudio({master:50,sfx:0,muted:true}),{master:50,sfx:0,music:35,muted:true});
 assert.equal(a.normalizeAudio({music:0}).music,0);assert.equal(a.normalizeAudio({music:140}).music,100);
});
