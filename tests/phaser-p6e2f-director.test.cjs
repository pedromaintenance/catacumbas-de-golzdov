'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const load=async()=>({...await import('../phaser-src/src/preview-director.js'),...await import('../phaser-src/src/preview-engine.js'),...await import('../phaser-src/src/preview-authored.js'),...await import('../phaser-src/src/preview-save.js'),...await import('../phaser-src/src/preview-backup.js'),...await import('../phaser-src/src/preview-talents.js'),...await import('../phaser-src/src/preview-classes.js')});
const fs=require('node:fs'),path=require('node:path');
function evidence(name,data){if(process.env.QA_REPORT_DIR){fs.mkdirSync(process.env.QA_REPORT_DIR,{recursive:true});fs.writeFileSync(path.join(process.env.QA_REPORT_DIR,name+'.json'),JSON.stringify(data,null,2)+'\n');}}
const d=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
test('P6E.2f: 1000 directed floors, deterministic budgets, safe placement and unchanged original RNG',async()=>{
 const m=await load();const stats={floors:0,rooms:0,arenas:0,eligible:0,removed:0,moved:0,elites:0,converted:0};
 for(let s=1;s<=200;s++)for(let f=1;f<=5;f++){
  const a=m.initialPreviewRun(s,f,'vigia',{director:true}),b=m.initialPreviewRun(s,f,'vigia',{director:true}),old=m.initialPreviewRun(s,f,'vigia',{guardian:true});
  assert.deepEqual(a,b);assert.ok(m.validatePreviewRun(a));assert.equal(a.rngState,old.rngState);
  assert.deepEqual(a.hero,old.hero);assert.deepEqual(a.stairs,old.stairs);assert.deepEqual(a.shrine,old.shrine);
  assert.deepEqual(a.enemies.find(e=>e.type==='boss'),old.enemies.find(e=>e.type==='boss'));
  const visible=globalThis.GolzdovNavigation.visibleCells(a.map,35,35,a.hero);assert.deepEqual(a.seen,Array.from({length:1225},(_,i)=>visible.has(i)));
  assert.equal(a.items.length,old.items.length);assert.ok(m.allFloorConnected(a.map,35,35,a.hero));
  assert.ok(m.initialRoomLoads(a).every(n=>n<=m.ROOM_BUDGETS[f-1]));
  const foes=a.enemies.filter(e=>e.type!=='boss'),boss=a.enemies.find(e=>e.type==='boss');
  for(const e of foes){
   assert.ok(d(e,a.hero)>=5);assert.equal(a.map[e.y*35+e.x],1);
   assert.ok(foes.filter(q=>d(q,e)<=2).length<=(f<=2?2:3));
   assert.ok(!a.items.some(i=>d(i,e)===0));assert.ok(!boss||d(boss,e)>=4);
  }
  assert.equal(new Set(foes.map(e=>e.y*35+e.x)).size,foes.length);
  const h=a.directorHistory[0];assert.equal(h.placed,foes.length);assert.equal(h.initial,old.enemies.filter(e=>e.type!=='boss').length);
  const snap=structuredClone(a);assert.equal(m.directFloor(a),null);assert.deepEqual(a,snap);
  stats.floors++;stats.rooms+=Number(!!h.room);stats.eligible+=Number(f>=2&&f<=4);stats.arenas+=Number(h.room==='bone-arena'&&f>=2&&f<=4);stats.removed+=h.removed;stats.moved+=h.moved;stats.elites+=Number(!!h.elite);stats.converted+=Number(h.supplyConverted);
 }
 assert.ok(stats.arenas>0&&stats.rooms>0);console.log('P6E.2f generation:',JSON.stringify(stats));evidence('p6e-generation',stats);
});
test('P6E.2f: actual descent, backup, invalid report and previous modes',async()=>{
 const m=await load(),r=m.initialPreviewRun(42,1,'vigia',{director:true});
 for(let f=2;f<=5;f++){
  Object.assign(r.hero,r.stairs);r.pendingStairs=true;
  assert.equal(m.previewAction(r,{type:'STAIRS_DESCEND'}).status,'descended');
  assert.equal(r.directorHistory.length,f);assert.ok(m.validatePreviewRun(r));
 }
 const payload={game:m.BACKUP_FORMAT,version:m.BACKUP_VERSION,run:r,history:null};
 assert.deepEqual(m.parseBackup(JSON.stringify(payload)).run,r);
 const bad=structuredClone(r);bad.directorHistory[0].maxRoomLoad=100;assert.equal(m.validatePreviewRun(bad),false);
 assert.throws(()=>m.parseBackup(JSON.stringify({...payload,run:bad})));
 for(const options of [{},{authored:true},{living:true},{roomEvents:true},{tactics:true},{elites:true},{guardian:true}]){
  const a=m.initialPreviewRun(42,2,'vigia',options);assert.equal(a.directorVersion,undefined);assert.ok(m.validatePreviewRun(a));
 }
 assert.equal(m.directorOptIn('?authored=7'),true);assert.equal(m.directorOptIn('?authored=6'),false);
});
// Controlled combat matrix: real talents and actions, no claim of natural campaign balance.
function duel(m,cls,talents,seed,scenario){
 const r=m.initialPreviewRun(seed,3,cls,{director:true});
 r.map.fill(1);r.seen.fill(true);r.rooms=[];r.items=[];r.visitedRooms=[];r.stairs=null;r.shrine=null;
 r.hero.x=15;r.hero.y=15;
 for(const id of talents){r.pendingTalentChoices=[id];assert.ok(m.choosePreviewTalent(r,id));}
 const foe=(id,type,x,y,hp,atk,def)=>({id,type,x,y,hp,maxhp:hp,atk,def,stun:0,root:0,cd:0});
 r.enemies=scenario==='elite'?[{...foe(1,'knight',15,18,32,8,2),eliteAffix:'spectral',eliteWard:true}]:
 [foe(1,'guard',15,17,21,7,2),foe(2,'archer',17,17,19,7,1),foe(3,'kappa',14,18,23,8,1)];
 r.enemyId=3;const skills=m.PREVIEW_CLASSES[cls].skills;
 for(let turn=0;turn<80&&!r.over&&r.enemies.length;turn++){
  if(r.pendingTalentChoices?.length){m.previewAction(r,{type:'CHOOSE_TALENT',talentId:r.pendingTalentChoices[0]});continue;}
  const p=r.hero,e=r.enemies.slice().sort((a,b)=>d(a,p)-d(b,p)||a.id-b.id)[0],range=d(e,p);
  let action;
  if(p.hp<=p.maxhp*.35&&p.potions>0)action={type:'POTION'};
  else if(cls==='vigia'&&p.mana>=skills[1].cost&&p.hp<=p.maxhp*.6)action={type:'SKILL',which:1};
  else if(cls==='arcanista'&&p.mana>=skills[1].cost&&range<=4&&r.enemies.filter(q=>Math.hypot(q.x-e.x,q.y-e.y)<=1.6).length>=2)action={type:'SKILL',which:1,x:e.x,y:e.y};
  else if(cls==='errante'&&p.mana>=skills[1].cost&&r.enemies.filter(q=>d(q,p)<=2).length>=2)action={type:'SKILL',which:1};
  else if(p.mana>=skills[0].cost&&range<=skills[0].range)action={type:'SKILL',which:0,x:e.x,y:e.y};
  else if(range<=p.range)action={type:'ATTACK',enemyId:e.id};
  else if(cls==='arcanista'&&p.mana<skills[0].cost&&range>1)action={type:'WAIT'};
  else{
   const step=[[0,-1],[1,0],[0,1],[-1,0]].find(([dx,dy])=>p.x+dx>0&&p.x+dx<34&&p.y+dy>0&&p.y+dy<34&&d({x:p.x+dx,y:p.y+dy},e)<range&&!r.enemies.some(q=>q.x===p.x+dx&&q.y===p.y+dy));
   action=step?{type:'MOVE',dx:step[0],dy:step[1]}:{type:'WAIT'};
  }
  const out=m.previewAction(r,action);if(!out.consumesTurn&&!r.over)m.previewAction(r,{type:'WAIT'});
 }
 return {outcome:r.over?'death':r.enemies.length?'timeout':'win',hp:r.hero.hp,turn:r.turn,rng:r.rngState};
}
test('P6E.2f: 9 two-talent builds × 2 controlled encounters × 12 seeds, deterministic outcomes',async()=>{
 const m=await load(),rows=[];
 for(const [cls,ts] of Object.entries(m.PREVIEW_CLASS_TALENTS))for(const [i,j] of [[0,1],[0,2],[1,2]]){
  const ids=[ts[i].id,ts[j].id],row={cls,ids,win:0,death:0,timeout:0,turns:0,scenarios:{elite:{win:0,death:0,timeout:0},mixed:{win:0,death:0,timeout:0}}};
  for(let seed=1;seed<=12;seed++)for(const scenario of ['elite','mixed']){
   const result=duel(m,cls,ids,seed,scenario);assert.deepEqual(result,duel(m,cls,ids,seed,scenario));
   row[result.outcome]++;row.scenarios[scenario][result.outcome]++;row.turns+=result.turn;assert.ok(result.hp>=0);
  }
  assert.equal(row.win+row.death+row.timeout,24);rows.push(row);
 }
 assert.equal(rows.length,9);console.log('P6E.2f controlled build matrix:',JSON.stringify(rows));evidence('p6e-build-matrix',{kind:'controlled-duels-not-natural-campaigns',seeds:12,scenarios:['elite','mixed'],rows});
});

test('P6E.QA: arena before eligible floors does not consume guardian priority',async()=>{
 const m=await load(),ids=m.AUTHORED_IDS;
 assert.notEqual(m.directorRoomOrder(1,null,[],ids)[0],'bone-arena');
 assert.equal(m.directorRoomOrder(2,null,[{floor:1,room:'bone-arena'}],ids)[0],'bone-arena');
 assert.notEqual(m.directorRoomOrder(3,{status:'defeated'},[{floor:2,room:'bone-arena'}],ids)[0],'bone-arena');
});
