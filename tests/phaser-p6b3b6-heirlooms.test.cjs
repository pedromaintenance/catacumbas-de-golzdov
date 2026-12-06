'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
test('P6B.3b.6: distinct transparent frames for eleven relics and equipment',async()=>{
 const m=await import('../phaser-src/src/preview-heirlooms.js'),{PREVIEW_RELICS}=await import('../phaser-src/src/preview-relics.js');
 const png=fs.readFileSync(path.join(__dirname,'../phaser-src/public/art/heirlooms.png'));assert.equal(png.readUInt32BE(16),160);assert.equal(png.readUInt32BE(20),128);
 const chunks=[];for(let pos=8;pos<png.length;){const n=png.readUInt32BE(pos);chunks.push([png.toString('ascii',pos+4,pos+8),png.subarray(pos+8,pos+8+n)]);pos+=12+n;}
 assert.equal(chunks.find(c=>c[0]==='tRNS')[1][0],0);
 const raw=zlib.inflateSync(Buffer.concat(chunks.filter(c=>c[0]==='IDAT').map(c=>c[1])));const frames=[];
 assert.deepEqual(m.HEIRLOOM_IDS.slice(0,11).sort(),PREVIEW_RELICS.map(r=>r.id).sort());
 for(const id of m.HEIRLOOM_IDS){const {column,row}=m.heirloomFrame(id);const b=Buffer.concat(Array.from({length:32},(_,j)=>raw.subarray((row*32+j)*161+column*32+1,(row*32+j)*161+column*32+33)));assert.ok(b.includes(0)&&b.some(v=>v!==0));frames.push(b.toString('hex'));}
 assert.equal(new Set(frames).size,20);assert.equal(m.heirloomFrame('unknown'),null);
});
test('P6B.3b.6: canonical rarity, shop class gear, no new mechanics',async()=>{
 const m=await import('../phaser-src/src/preview-heirlooms.js'),run={hero:{classId:'errante',relics:['fang','ash'],atk:9,def:2},pendingRelicOffer:{selection:'chain'}};
 const before=JSON.stringify(run);
 assert.equal(m.choiceHeirloom({type:'RELIC_CONFIRM'},run).info.slots,2);
 assert.equal(m.choiceHeirloom({type:'RELIC_SELECT',id:'omen'},run).info.rarity,'cursed');
 assert.equal(m.choiceHeirloom({type:'SHOP_BUY',id:'attack'},run).id,'errante-weapon');
 assert.equal(m.choiceHeirloom({type:'SHOP_BUY',id:'defense'},run).id,'errante-armor');
 assert.equal(m.choiceHeirloom({type:'RELIC_SKIP'},run),null);
 const p=m.equipmentProjection(run.hero);assert.equal(p.slots,'2 / 4');assert.equal(p.equipment[0].name,'Arco de Teixo');assert.equal(p.synergies[0].id,'presa-das-cinzas');
 assert.equal(JSON.stringify(run),before);assert.equal(m.heirloomEnabled('?sprites=classic'),false);
});
