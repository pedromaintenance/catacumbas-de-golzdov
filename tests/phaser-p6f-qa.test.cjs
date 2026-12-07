'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const load=async()=>({...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-room-events.js'),...await import('../phaser-src/src/preview-politics.js'),...await import('../phaser-src/src/preview-conditional-endings.js'),...await import('../phaser-src/src/preview-scribe.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js'),...await import('../phaser-src/src/preview-classes.js'),...await import('../phaser-src/src/preview-talents.js')});
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const evidence=(name,data)=>{if(process.env.QA_REPORT_DIR){fs.mkdirSync(process.env.QA_REPORT_DIR,{recursive:true});fs.writeFileSync(path.join(process.env.QA_REPORT_DIR,name+'.json'),JSON.stringify(data,null,2)+'\n');}console.log(name,JSON.stringify(data));};
const CHOICES={
 preserve:{'erased-name':'restore','shadowless-prisoner':'testify','root-offering':'remember','broken-oath':'witness','marrow-memory':'preserve'},
 court:{'erased-name':'erase','shadowless-prisoner':'question','root-offering':'remember','broken-oath':'blood','marrow-memory':'distill'},
 debt:{'erased-name':'erase','shadowless-prisoner':'question','root-offering':'remember','broken-oath':'blood','marrow-memory':'absorb'},
 purify:{'erased-name':'erase','shadowless-prisoner':'question','root-offering':'remember','broken-oath':'blood','marrow-memory':'absorb'}
};
const inspect=new Set(['testify','remember','witness','preserve']);
const COIN_DELTA={restore:12,erase:-8,testify:6,question:9,remember:-4,witness:6,blood:15,distill:12,absorb:0,preserve:6,skip:0};
function runStory(m,seed,cls,policy){
 const r=m.initialPreviewRun(seed,1,cls,{endings:true});
 // Controlled narrative corridor: no combat or pathfinding, initial stipend only.
 // Missing focus simulates combat expenditure and is accounted separately.
 r.hero.coins=30;r.hero.nextXP=999999;let spent=0,earned=0,support=0,purified=0,events=0,focusSpent=0,blocked=0;
 const rooms=[];
 for(let f=1;f<=5;f++){
  assert.equal(r.floor,f);assert.ok(m.validatePreviewRun(r));
  const room=r.rooms.find(q=>q.authored);
  rooms.push(room?.authored??null);
  const id=Object.keys(m.ROOM_EVENTS).find(k=>m.ROOM_EVENTS[k].room===room?.authored);
  r.enemies=r.enemies.filter(e=>e.type==='boss');r.items=[];
  if(id){
   const tile=Array.from({length:room.w*room.h},(_,i)=>({x:room.x+i%room.w,y:room.y+Math.floor(i/room.w)})).find(p=>r.map[p.y*35+p.x]===1&&(!r.shrine||dist(p,r.shrine)>0)&&dist(p,r.stairs)>0&&r.enemies.every(e=>dist(e,p)>3));
   if(tile){
    Object.assign(r.hero,tile);
    const oldMana=r.hero.mana;r.hero.mana=Math.min(r.hero.mana,Math.floor(r.hero.maxmana/2));focusSpent+=oldMana-r.hero.mana;
    const open=m.previewAction(r,{type:'INTERACT'});
    if(open.status==='room-event-opened'){
     let wanted=CHOICES[policy][id],choices=m.roomEventChoices(r);
     if(inspect.has(wanted)){
      assert.equal(m.previewAction(r,{type:'ROOM_EVENT_CHOOSE',id:'inspect'}).status,'room-event-advanced');choices=m.roomEventChoices(r);
     }
     if(!choices.some(c=>c.id===wanted&&c.available)){blocked++;wanted='skip';}
     const consequence=m.decisionConsequences(r,id,wanted),before=r.hero.coins,turn=r.turn,rng=r.rngState;
     const out=m.previewAction(r,wanted==='skip'?{type:'ROOM_EVENT_SKIP'}:{type:'ROOM_EVENT_CHOOSE',id:wanted});
     assert.equal(out.status,'room-event-resolved');assert.equal(r.turn,turn);assert.equal(r.rngState,rng);
     const change=COIN_DELTA[wanted];assert.equal(r.hero.coins-before,change+consequence.bonus);
     spent+=Math.max(0,-change);earned+=Math.max(0,change);support+=consequence.bonus;events++;
     assert.ok(m.validatePreviewRun(r));
    }
   }
  }
  if(policy==='purify'&&r.shrine&&!r.altarUsed&&m.politicsProjection(r).debt>0&&r.hero.coins>=12){
   Object.assign(r.hero,r.shrine);
   if(m.previewAction(r,{type:'INTERACT'}).status==='shrine-opened'){
    const debt=m.politicsProjection(r).debt,before=r.hero.coins;
    assert.equal(m.previewAction(r,{type:'CHOOSE_SHRINE',id:'purify'}).status,'shrine-used');
    assert.equal(r.hero.coins,before-12);assert.equal(m.politicsProjection(r).debt,Math.max(0,debt-2));spent+=12;purified++;
   }
  }
  assert.equal(r.hero.coins,30+earned+support-spent);assert.ok(r.hero.coins>=0);
  const p=m.politicsProjection(r);assert.ok(p.debt>=0&&p.debt<=6);assert.ok(Object.values(p.relations).every(v=>v>=-3&&v<=3));
  assert.ok(m.validatePreviewRun(r));
  if(f<5){Object.assign(r.hero,r.stairs);r.pendingStairs=true;assert.equal(m.previewAction(r,{type:'STAIRS_DESCEND'}).status,'descended');}
 }
 const p=m.politicsProjection(r),options=m.endingOptions(r).filter(o=>o.available).map(o=>o.id),profile=m.scribeProfile(r);
 const report={seed,cls,policy,rooms,options,events,blocked,debt:p.debt,relations:p.relations,pattern:profile.pattern,coins:r.hero.coins,spent,earned,support,purified,focusSpent};
 assert.deepEqual(m.endingOptions(r).filter(o=>o.available).map(o=>o.id),options);assert.ok(options.includes('luz')&&options.includes('raiz'));
 const payload={game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:null};
 assert.deepEqual(m.parseBackup(JSON.stringify(payload)).run,r);
 return report;
}
test('P6F.QA sequential generated expeditions: availability, actual choices, resources and backup',async()=>{
 const m=await load(),rows=[];
 for(let seed=1;seed<=120;seed++)for(const policy of Object.keys(CHOICES)){
  const cls=['vigia','arcanista','errante'][(seed-1)%3];rows.push(runStory(m,seed,cls,policy));
 }
 const counts=Object.fromEntries(m.VICTORY_ENDINGS.map(id=>[id,rows.filter(x=>x.options.includes(id)).length]));
 for(const id of m.VICTORY_ENDINGS)assert.ok(counts[id]>0,'unreachable '+id);
 const byPolicy=Object.fromEntries(Object.keys(CHOICES).map(k=>{const subset=rows.filter(x=>x.policy===k);return [k,{runs:subset.length,availability:Object.fromEntries(m.VICTORY_ENDINGS.map(id=>[id,subset.filter(x=>x.options.includes(id)).length])),...Object.fromEntries(['events','blocked','debt','coins','spent','earned','support','purified','focusSpent'].map(key=>[key,subset.reduce((n,r)=>n+r[key],0)]))}];}));
 const summary={scope:'controlled narrative corridor; no combat, traversal or natural survival; 30 initial coins; simulated missing focus; real generated floors and choices',expeditions:rows.length,floors:rows.length*5,counts,byPolicy,patterns:Object.fromEntries(['word','claim','root','decree','light'].map(p=>[p,rows.filter(r=>r.pattern===p).length]))};
 evidence('p6f-narrative-reachability',summary);
 if(process.env.QA_REPORT_DIR)fs.writeFileSync(path.join(process.env.QA_REPORT_DIR,'p6f-narrative-rows.json'),JSON.stringify(rows,null,2));
});
test('P6F.QA unknown terminal outcomes rejected in mode 13',async()=>{
 const m=await load(),r=m.initialPreviewRun(42,1,'vigia',{endings:true});assert.ok(m.validatePreviewRun(r));r.previewOutcome='unknown';assert.equal(m.validatePreviewRun(r),false);
});
function duel(m,seed,cls,talents,scenario){
 const r=m.initialPreviewRun(seed,5,cls,{endings:true}),e=r.enemies.find(x=>x.type==='boss');
 r.map.fill(1);r.seen.fill(true);r.items=[];r.enemies=[e];Object.assign(r.hero,{x:15,y:15,nextXP:999999});e.x=15;e.y=18;
 // Fixed level-up budget for comparison, actual talent implementation; no max-HP or boss edits.
 for(const id of [...talents,'u_vida','u_dano','u_foco']){r.pendingTalentChoices=[id];assert.ok(m.choosePreviewTalent(r,id));}
 r.hero.hp=r.hero.maxhp;r.hero.mana=r.hero.maxmana;
 if(scenario==='claim')r.hero.relics=['omen'];else if(scenario==='root')r.hero.relics=['rune'];
 const skills=m.PREVIEW_CLASSES[cls].skills;let announced=0,avoided=0,damage=0,used=0;
 for(let n=0;n<120&&!r.over;n++){
  const p=r.hero,w=r.scribeState?.warning,range=dist(p,e),before=p.hp,po=p.potions;let action;
  if(w?.turn===r.turn){
   announced++;
   const step=[[0,-1],[1,0],[0,1],[-1,0]].find(([dx,dy])=>{const q={x:p.x+dx,y:p.y+dy};return dist(q,e)>0&&q.x>1&&q.x<33&&q.y>1&&q.y<33&&!w.cells.some(c=>dist(c,q)===0);});
   if(step)action={type:'MOVE',dx:step[0],dy:step[1]};
  }
  if(!action){
   if(p.hp<=p.maxhp*.35&&p.potions>0)action={type:'POTION'};
   else if(cls==='vigia'&&p.mana>=skills[1].cost&&p.hp<=p.maxhp*.6)action={type:'SKILL',which:1};
   else if(p.mana>=skills[0].cost&&range<=skills[0].range)action={type:'SKILL',which:0,x:e.x,y:e.y};
   else if(range<=p.range)action={type:'ATTACK',enemyId:e.id};
   else if(cls==='arcanista'&&p.mana<skills[0].cost)action={type:'WAIT'};
   else{const step=[[0,-1],[1,0],[0,1],[-1,0]].find(([dx,dy])=>dist({x:p.x+dx,y:p.y+dy},e)<range&&dist({x:p.x+dx,y:p.y+dy},e)>0);action=step?{type:'MOVE',dx:step[0],dy:step[1]}:{type:'WAIT'};}
  }
  const out=m.previewAction(r,action);if(!out.consumesTurn&&!r.over)m.previewAction(r,{type:'WAIT'});
  if(w&&r.hero.hp>=before&&r.scribeState?.warning===null)avoided++;
  damage+=Math.max(0,before-r.hero.hp);used+=Math.max(0,po-r.hero.potions);
 }
 return {outcome:r.bossDown?'win':r.over?'death':'timeout',turn:r.turn,hp:r.hero.hp,netHpLoss:damage,potionsUsed:used,announced,avoided};
}
test('P6F.QA isolated full-health Scribe benchmark across nine builds and three profiles',async()=>{
 const m=await load(),rows=[];
 for(const [cls,ts] of Object.entries(m.PREVIEW_CLASS_TALENTS))for(const [i,j] of [[0,1],[0,2],[1,2]])for(const scenario of ['light','root','claim']){
  const talents=[ts[i].id,ts[j].id],row={cls,talents,scenario,win:0,death:0,timeout:0,turn:0,hp:0,netHpLoss:0,potionsUsed:0,announced:0,avoided:0};
  for(let seed=1;seed<=8;seed++){const x=duel(m,seed,cls,talents,scenario);assert.deepEqual(x,duel(m,seed,cls,talents,scenario));row[x.outcome]++;for(const k of ['turn','hp','netHpLoss','potionsUsed','announced','avoided'])row[k]+=x[k];}
  assert.equal(row.win+row.death+row.timeout,8);rows.push(row);
 }
 evidence('p6f-scribe-matrix',{scope:'isolated full-health boss, open map, fixed talents, scripted policy; net observed HP decreases not gross incoming damage; no campaign win-rate',duels:216,rows});
});
