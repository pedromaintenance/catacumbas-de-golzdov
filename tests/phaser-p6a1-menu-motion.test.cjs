'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const load=()=>import('../phaser-src/src/preview-menu-motion.js');
function fixture(reduced=false){
 const ids=['class-selection','talent-selection','item-selection','run-ending'];
 const panels=new Map(ids.map(id=>[id,{id,hidden:true,targets:[{id:id+'-marker'},{id:id+'-title'}],
  classList:{contains(name){return name==='hidden'&&panels.get(id).hidden;}},
  querySelectorAll(selector){assert.equal(selector,'.marker,h2');return this.targets;}}]));
 const calls={animations:[],reverts:0,observed:[],disconnected:0,removed:0};
 let observer,listener;
 const media={matches:reduced,addEventListener(type,fn){assert.equal(type,'change');listener=fn;},
  removeEventListener(type,fn){assert.equal(fn,listener);calls.removed++;}};
 const win={matchMedia(query){assert.equal(query,'(prefers-reduced-motion: reduce)');return media;},
  MutationObserver:class{constructor(fn){observer=fn;}observe(el,opt){calls.observed.push([el.id,opt]);}disconnect(){calls.disconnected++;}}};
 const doc={getElementById:id=>panels.get(id)};
 const gsap={context(fn,el){fn();return {revert(){calls.reverts++;}};},
  fromTo(targets,from,to){calls.animations.push({targets,from,to});}};
 return {doc,win,gsap,panels,calls,open(id){panels.get(id).hidden=false;observer();},
  close(id){panels.get(id).hidden=true;observer();},flush(){observer();},
  reduce(value){media.matches=value;listener();}};
}
test('P6A.1: GSAP anima somente títulos e marcadores ao abrir cada diálogo, uma vez por abertura',async()=>{
 const {initPreviewMenuMotion}=await load();const f=fixture(),motion=initPreviewMenuMotion({document:f.doc,window:f.win,gsap:f.gsap});
 assert.equal(f.calls.animations.length,0);
 assert.equal(f.calls.observed.length,4);
 for(const [id,opt] of f.calls.observed)assert.deepEqual(opt,{attributes:true,attributeFilter:['class']});
 for(const id of f.panels.keys()){
  f.open(id);f.flush();
  assert.deepEqual(f.calls.animations.at(-1).targets,f.panels.get(id).targets);
  assert.equal(f.calls.animations.at(-1).to.clearProps,'transform,opacity');
  f.close(id);
 }
 assert.equal(f.calls.animations.length,4);assert.equal(f.calls.reverts,4);
 f.open('class-selection');assert.equal(f.calls.animations.length,5);
 motion.destroy();assert.equal(f.calls.reverts,5);assert.equal(f.calls.disconnected,1);assert.equal(f.calls.removed,1);
 f.flush();motion.destroy();assert.equal(f.calls.disconnected,1);
});
test('P6A.1: movimento reduzido evita animações e cancela efeito já ativo',async()=>{
 const {initPreviewMenuMotion}=await load();const f=fixture(true);
 const motion=initPreviewMenuMotion({document:f.doc,window:f.win,gsap:f.gsap});
 f.open('class-selection');assert.equal(f.calls.animations.length,0);
 f.reduce(false);f.flush();assert.equal(f.calls.animations.length,0);
 f.close('class-selection');f.open('class-selection');
 assert.equal(f.calls.animations.length,1);f.reduce(true);
 assert.equal(f.calls.reverts,1);f.close('class-selection');f.open('item-selection');
 assert.equal(f.calls.animations.length,1);motion.destroy();
});
test('P6A.1: GSAP fixado no manifest e lock; UI não acessa regras, storage ou ações',()=>{
 const p=JSON.parse(read('phaser-src/package.json')),l=JSON.parse(read('phaser-src/package-lock.json'));
 assert.equal(p.dependencies.gsap,'3.13.0');assert.equal(l.packages[''].dependencies.gsap,p.dependencies.gsap);
 assert.equal(l.packages['node_modules/gsap'].version,p.dependencies.gsap);
 assert.match(l.packages['node_modules/gsap'].integrity,/^sha512-/);
 const src=read('phaser-src/src/preview-menu-motion.js'),main=read('phaser-src/src/main.js');
 assert.doesNotMatch(src,/localStorage|Math\.random|previewAction|\.focus\(|\.click\(|addEventListener\(['"]key/);
 assert.match(main,/import \{gsap\} from 'gsap'/);
 assert.match(main,/menuMotion\.destroy\(\)/);
});
