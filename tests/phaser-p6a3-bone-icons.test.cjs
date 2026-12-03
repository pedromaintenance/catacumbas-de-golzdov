'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const load=()=>import('../phaser-src/src/preview-bone-icons.js');
test('P6A.3: 21 SVG locais de autores e blobs rastreáveis, sem markup externo',async()=>{
 const {BONE_ICONS}=await load();
 assert.equal(Object.keys(BONE_ICONS).length,21);
 for(const icon of Object.values(BONE_ICONS)){
  assert.ok(['Lorc','Delapouite'].includes(icon.author));
  assert.match(icon.sha,/^[a-f0-9]{40}$/);
  assert.match(icon.path,/^(lorc|delapouite)\/[a-z0-9-]+\.svg$/);
  assert.ok(icon.paths.length);
  for(const p of icon.paths)assert.match(p,/^[0-9a-zA-Z.,+\-\s]+$/);
 }
 assert.match(read('phaser-src/index.html'),/Icons made by Lorc and Delapouite/);
 assert.match(read('phaser-src/index.html'),/creativecommons\.org\/licenses\/by\/3\.0/);
});
test('P6A.3: todas as habilidades, talentos, itens e condições recebem glifo conhecido',async()=>{
 const m=await load();
 const {PREVIEW_CLASSES}=await import('../phaser-src/src/preview-classes.js');
 const {PREVIEW_CLASS_TALENTS,PREVIEW_UNIVERSAL_TALENTS}=await import('../phaser-src/src/preview-talents.js');
 const {PREVIEW_SHOP_GOODS}=await import('../phaser-src/src/preview-shop.js');
 const {PREVIEW_STATUS_LABELS}=await import('../phaser-src/src/preview-status.js');
 for(const [id,c] of Object.entries(PREVIEW_CLASSES)){
  assert.ok(m.BONE_ICONS[m.CLASS_ICONS[id]]);
  for(let i=0;i<c.skills.length;i++)assert.ok(m.BONE_ICONS[m.skillBoneIcon(id,i)]);
 }
 for(const t of [...Object.values(PREVIEW_CLASS_TALENTS).flat(),...PREVIEW_UNIVERSAL_TALENTS])assert.ok(m.BONE_ICONS[m.talentBoneIcon(t.id)]);
 for(const g of PREVIEW_SHOP_GOODS)assert.ok(m.BONE_ICONS[m.itemBoneIcon({type:'SHOP_BUY',id:g.id})]);
 for(const id of Object.keys(PREVIEW_STATUS_LABELS))assert.ok(m.BONE_ICONS[m.conditionBoneIcon(id)]);
});
test('P6A.3: SVG decorativo usa namespace, cor local e não captura foco',async()=>{
 const {makeBoneIcon}=await load();
 const doc={createElementNS(ns,tag){assert.equal(ns,'http://www.w3.org/2000/svg');return {tag,attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v;},append(n){this.children.push(n);}};}};
 const svg=makeBoneIcon(doc,'hammer');
 assert.equal(svg.attrs['aria-hidden'],'true');
 assert.equal(svg.attrs.focusable,'false');
 assert.equal(svg.attrs.viewBox,'0 0 512 512');
 assert.ok(svg.children.length);
 assert.equal(svg.children[0].attrs.fill,'currentColor');
 assert.equal(makeBoneIcon(doc,'missing'),null);
 const src=read('phaser-src/src/preview-bone-icons.js');
 assert.doesNotMatch(src,/innerHTML|fetch\(|localStorage|previewAction|Math\.random/);
});
