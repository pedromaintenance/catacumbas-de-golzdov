'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-scribe.js'),...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js'),...await import('../phaser-src/src/preview-status.js')});
function fixture(m,cls='vigia'){
 const r=m.initialPreviewRun(77,5,cls,{scribe:true}),e=r.enemies.find(q=>q.type==='boss');
 r.map.fill(1);r.seen.fill(true);r.items=[];r.hero.x=15;r.hero.y=15;r.hero.maxhp=100;r.hero.hp=100;r.hero.def=0;r.hero.dodge=0;r.hero.nextXP=99999;
 r.hero.buff=0;r.hero.relics=[];r.enemies=[e];e.x=15;e.y=13;e.stun=0;e.root=0;e.cd=0;return [r,e];
}
const ctx=r=>({lineClear:()=>true,enemyAt:(x,y)=>r.enemies.find(e=>e.hp>0&&e.x===x&&e.y===y)});
test('P6F.2d: reactive profile, debt and relic priority, independent of rendering and RNG',async()=>{
 const m=await load(),[r,e]=fixture(m);assert.equal(m.scribeProfile(r).pattern,'light');
 r.roomEventHistory=[{floor:1,id:'erased-name',choice:'restore'}];assert.equal(m.scribeProfile(r).pattern,'root');assert.match(m.scribeProfile(r).lines.join(' '),/testemunhos/);
 r.roomEventHistory=[{floor:1,id:'erased-name',choice:'erase'}];assert.equal(m.scribeProfile(r).pattern,'decree');assert.equal(m.scribeProfile(r).power,1);
 r.roomEventHistory.push({floor:2,id:'marrow-memory',choice:'absorb'});assert.equal(m.scribeProfile(r).pattern,'claim');assert.equal(m.scribeProfile(r).power,2);
 r.hero.relics=['omen'];assert.equal(m.scribeProfile(r).power,3);
 r.roomEventHistory=[];r.hero.relics=['rune'];assert.equal(m.scribeProfile(r).pattern,'root');
 r.hero.relics=[];r.roomEventHistory=[{floor:1,id:'shadowless-prisoner',choice:'release'}];assert.equal(m.scribeProfile(r).pattern,'decree');
 const snapshot=structuredClone(r);m.scribeProfile(r);m.scribeThreat(r,e);assert.deepEqual(r,snapshot);
});
test('P6F.2d: actual boss combat all classes, telegraph, evasion, interruption, recovery, two phases',async()=>{
 const m=await load();
 for(const cls of ['vigia','arcanista','errante']){
  const [r,e]=fixture(m,cls),hp=r.hero.hp,rng=r.rngState;
  m.previewAction(r,{type:'WAIT'});assert.equal(r.scribeState.warning.pattern,'word');assert.equal(r.hero.hp,hp);
  assert.deepEqual(m.scribeWarnings(r,new Set([e.y*35+e.x,15*35+15])),[{x:15,y:15}]);
  assert.deepEqual(m.scribeWarnings(r,new Set([15*35+15])),[]);
  m.previewAction(r,{type:'MOVE',dx:1,dy:0});assert.equal(r.hero.hp,hp);assert.equal(r.scribeState.warning,null);
  m.previewAction(r,{type:'WAIT'});assert.equal(r.scribeState.warning,null);
  m.previewAction(r,{type:'WAIT'});assert.equal(r.scribeState.warning.pattern,'word');
  m.previewAction(r,{type:'WAIT'});assert.equal(r.hero.hp,hp-9);
  m.previewAction(r,{type:'WAIT'});e.hp=Math.floor(e.maxhp/2);
  m.previewAction(r,{type:'WAIT'});assert.equal(r.scribeState.warning.pattern,'light');assert.equal(r.scribeState.warning.phase,2);
  e.stun=1;m.previewAction(r,{type:'WAIT'});assert.equal(r.scribeState.warning,null);assert.equal(r.hero.hp,hp-9);assert.equal(e.stun,0);assert.equal(r.rngState,rng);
 }
});
test('P6F.2d: pattern geometry always leaves an escape, stale charge cannot hit, debt power is locked at announcement',async()=>{
 const m=await load();
 for(const mode of ['root','claim','decree','light']){
  const [r,e]=fixture(m);e.hp=Math.floor(e.maxhp/2);
  if(mode==='root')r.hero.relics=['rune'];
  if(mode==='claim')r.hero.relics=['omen'];
  if(mode==='decree')r.roomEventHistory=[{floor:1,id:'shadowless-prisoner',choice:'release'}];
  r.turn=1;const action=m.scribeStep(r,e,ctx(r));assert.equal(action.kind,'charge');assert.equal(action.pattern,mode);
  const w=r.scribeState.warning;assert.ok(w.cells.length>=2&&w.cells.length<=3);
  assert.ok([[0,-1],[1,0],[0,1],[-1,0]].some(([dx,dy])=>!w.cells.some(p=>p.x===r.hero.x+dx&&p.y===r.hero.y+dy)));
  r.hero.relics=[];r.turn=2;assert.equal(m.scribeStep(r,e,ctx(r)).damage,12+(mode==='claim'?1:0));
 }
 const [r,e]=fixture(m);r.turn=1;m.scribeStep(r,e,ctx(r));r.turn=4;assert.equal(m.scribeStep(r,e,ctx(r)).kind,'evaded');
 const [q,b]=fixture(m);q.map[14*35+15]=q.map[16*35+15]=q.map[15*35+14]=q.map[15*35+16]=0;assert.equal(m.scribeStep(q,b,ctx(q)),null);assert.equal(q.scribeState,null);
});
test('P6F.2d: valid backup mid-telegraph, reject forged warning, actual final kill preserves Luz/Raiz',async()=>{
 const m=await load(),[r,e]=fixture(m,'arcanista');r.hero.mana=15;
 m.previewAction(r,{type:'WAIT'});assert.ok(m.validatePreviewRun(r));
 const payload={game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:null};
 assert.deepEqual(m.parseBackup(JSON.stringify(payload)).run,r);
 assert.equal(m.previewThreats(r,new Set()).total,0);assert.match(m.previewThreats(r,new Set([e.y*35+e.x])).threats[0].scribeDescription,/ATAQUE ANUNCIADO/);
 for(const mutate of [x=>x.scribeState.warning.power=99,x=>x.scribeState.warning.cells.push({x:0,y:0}),x=>x.scribeState.warning.pattern='fake',x=>x.scribeVersion=9]){
  const bad=structuredClone(r);mutate(bad);assert.equal(m.validatePreviewRun(bad),false);assert.throws(()=>m.parseBackup(JSON.stringify({...payload,run:bad})));
 }
 e.hp=1;const coins=r.hero.coins;assert.equal(m.previewAction(r,{type:'SKILL',which:0,x:e.x,y:e.y}).consumesTurn,true);
 assert.equal(r.bossDown,true);assert.equal(r.pendingFinalChoice,true);assert.equal(r.scribeState.warning,null);assert.equal(r.hero.coins-coins,90);
 for(const ending of ['luz','raiz']){const q=structuredClone(r);m.previewAction(q,{type:'CHOOSE_ENDING',ending});assert.equal(q.previewOutcome,ending);assert.ok(m.validatePreviewRun(q));}
});
test('P6F.2d: opt-in preserves procedural floor and baseline attributes, no changes in modes 1–11',async()=>{
 const m=await load();
 for(let seed=1;seed<=200;seed++)for(let floor=1;floor<=5;floor++){
  const a=m.initialPreviewRun(seed,floor,'vigia',{scribe:true}),b=m.initialPreviewRun(seed,floor,'vigia',{politics:true});
  assert.ok(m.validatePreviewRun(a));assert.equal(a.scribeState,null);delete a.scribeVersion;delete a.scribeState;assert.deepEqual(a,b);
 }
 assert.equal(m.scribeOptIn('?authored=12'),true);assert.equal(m.scribeOptIn('?authored=11'),false);
});

test('P6F.2d: generated boss arenas preserve a safe escape at announcement',async()=>{
 const m=await load();let sampled=0;
 for(let seed=1;seed<=100;seed++){
  const r=m.initialPreviewRun(seed,5,'vigia',{scribe:true}),e=r.enemies.find(q=>q.type==='boss');if(!e)continue;
  const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  e.hp=Math.floor(e.maxhp/2);r.enemies=[e];r.hero.relics=['omen'];r.items=[];
  for(let y=Math.max(1,e.y-3);y<=Math.min(33,e.y+3);y++)for(let x=Math.max(1,e.x-3);x<=Math.min(33,e.x+3);x++){
   if(r.map[y*35+x]!==1||distance({x,y},e)<1||distance({x,y},e)>3)continue;
   const a=structuredClone(r);a.hero.x=x;a.hero.y=y;a.turn=1;
   const result=m.scribeStep(a,a.enemies[0],{lineClear:(x0,y0,x1,y1)=>globalThis.GolzdovNavigation.lineClear(a.map,35,35,x0,y0,x1,y1),enemyAt:(x,y)=>a.enemies.find(q=>q.x===x&&q.y===y)});
   if(result?.kind!=='charge')continue;
   const w=a.scribeState.warning;
   assert.ok([[0,-1],[1,0],[0,1],[-1,0]].some(([dx,dy])=>a.map[(y+dy)*35+x+dx]===1&&distance({x:x+dx,y:y+dy},e)>0&&!w.cells.some(p=>p.x===x+dx&&p.y===y+dy)));
   assert.ok(m.validatePreviewRun(a));sampled++;
  }
 }
 assert.ok(sampled>100);console.log('SCRIBE_GENERATED_TELEGRAPHS',sampled);
});
