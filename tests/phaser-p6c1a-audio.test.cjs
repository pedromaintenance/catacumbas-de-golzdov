'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
test('P6C.1a: separate persistent audio preferences, valid ranges',async()=>{
 const m=await import('../phaser-src/src/preview-audio.js'),data=new Map(),s={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 assert.deepEqual(m.readAudio(s),m.AUDIO_DEFAULT);m.writeAudio(s,{master:200,sfx:-1,muted:true});assert.deepEqual(m.readAudio(s),{master:100,sfx:0,music:35,muted:true});assert.deepEqual([...data.keys()],[m.AUDIO_KEY]);assert.equal(m.nextVolume(100),0);
 assert.deepEqual(m.normalizeAudio({master:NaN,sfx:'50'}),m.AUDIO_DEFAULT);
});
test('P6C.1a: sound plan uses actual visible events, no RNG or state mutation',async()=>{
 const m=await import('../phaser-src/src/preview-audio.js'),before={x:1,y:1,hp:10},run={hero:{classId:'vigia',x:2,y:1,hp:10}},result={consumesTurn:true,status:'applied',events:[{type:'loot-collected',kind:'coins'},{type:'monster-motion',clip:'forbidden',x:20,y:20}]};
 const state=JSON.stringify(run);assert.deepEqual(m.audioCues(before,run,{type:'MOVE'},result,new Set([37])),['coins','step']);assert.equal(JSON.stringify(run),state);
 assert.deepEqual(m.audioCues(before,run,{type:'SKILL'},{consumesTurn:false,status:'no-focus',events:[]},new Set()),[]);
 const cues=m.audioCues(before,run,{type:'SKILL'},{consumesTurn:true,events:[{type:'arcane-cast',classId:'arcanista',which:0},{type:'combat-feedback',kind:'enemy-hit',critical:true,x:2,y:1},{type:'combat-feedback',kind:'enemy-defeat',x:2,y:1}]},new Set([37]));
 assert.deepEqual(cues,['light','death','critical']);assert.ok(cues.length<=m.MAX_CUES);
 for(const def of Object.values(m.SFX))for(const [type,from,to,duration,peak] of def){assert.ok(from>0&&to>0&&duration>0&&duration<=.7&&peak<=.5);assert.ok(['noise','sine','triangle','sawtooth'].includes(type));}
});
test('P6C.1a: real loot generates structured audio event only after collection',async()=>{
 const m=await import('../phaser-src/src/preview-engine.js');const run=m.initialPreviewRun(77,1,'vigia');run.map.fill(1);run.enemies=[];run.items=[{kind:'coins',value:7,x:16,y:15}];run.shrine=null;run.stairs={x:30,y:30};Object.assign(run.hero,{x:15,y:15,coins:0});
 const result=m.previewAction(run,{type:'MOVE',dx:1,dy:0});assert.equal(run.hero.coins,7);assert.ok(result.events.some(e=>e.type==='loot-collected'&&e.kind==='coins'));assert.equal(run.turn,1);
});
