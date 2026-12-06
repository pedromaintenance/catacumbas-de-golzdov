'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
test('P6B.3b.2 atlas covers all 140 frames',async()=>{
 const m=await import('../phaser-src/src/preview-bestiary.js'),a=JSON.parse(fs.readFileSync(path.join(__dirname,'../phaser-src/public/art/bestiary.json')));
 assert.equal(Object.keys(a.frames).length,140);
 for(const t of m.MONSTER_TYPES)for(const k of Object.keys(m.MONSTER_CLIPS))for(let i=0;i<4;i++){const f=a.frames[m.monsterFrame(t,k,i)].frame;assert.equal(f.w,40);assert.equal(f.h,40);assert.ok(f.x>=0&&f.y>=0&&f.x+40<=800&&f.y+40<=280);}
});
test('P6B.3b.2 visible-only plan and event priority',async()=>{
 const m=await import('../phaser-src/src/preview-bestiary.js'),run={enemies:[{id:1,type:'rat',x:1,y:1,hp:2},{id:2,type:'guard',x:2,y:2,hp:2},{id:3,type:'boss',x:0,y:0,hp:9}]};
 assert.deepEqual(m.monsterPlan(run,new Set([0,4]),3,3,new Set(m.MONSTER_TYPES)).map(e=>e.id),[1]);
 assert.equal(m.monsterMotions([{type:'combat-feedback',kind:'enemy-defeat',id:1},{type:'monster-motion',clip:'attack',id:1}]).get(1).clip,'death');
});
