'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const load=()=>import('../phaser-src/src/preview-rex-hud.js');
test('P6A.2: piloto somente quando query explícita rexui=1',async()=>{
 const {rexHudEnabled}=await load();
 for(const q of ['', '?rexui=0','?rexui=true','?seed=9'])assert.equal(rexHudEnabled(q),false);
 assert.equal(rexHudEnabled('?seed=9&rexui=1'),true);
});
test('P6A.2: placa usa estrato visível e esconde durante qualquer modal, sem alterar dados',async()=>{
 const {readRexHud,REX_MODAL_IDS}=await load();
 const nodes=Object.fromEntries(REX_MODAL_IDS.map(id=>[id,{hidden:true,classList:{contains(){return nodes[id].hidden;}}}]));
 nodes['run-floor']={textContent:'2 / 5'};
 const doc={getElementById:id=>nodes[id]};
 assert.deepEqual(readRexHud(doc),{text:'ESTRATO 2/5',visible:true});
 for(const id of REX_MODAL_IDS){nodes[id].hidden=false;assert.equal(readRexHud(doc).visible,false);nodes[id].hidden=true;}
 nodes['run-floor'].textContent='invalid';
 assert.deepEqual(readRexHud(doc),{text:'',visible:false});
});
test('P6A.2: importação seletiva do RexUI 4, cena paralela sem inputs ou regras',()=>{
 const p=JSON.parse(read('phaser-src/package.json')),l=JSON.parse(read('phaser-src/package-lock.json'));
 assert.equal(p.dependencies['phaser4-rex-plugins'],'4.2.0');
 assert.equal(l.packages[''].dependencies['phaser4-rex-plugins'],'4.2.0');
 assert.equal(l.packages['node_modules/phaser4-rex-plugins'].version,'4.2.0');
 const s=read('phaser-src/src/scenes/RexHudScene.js'),b=read('phaser-src/src/scenes/BootScene.js');
 assert.match(s,/phaser4-rex-plugins\/templates\/ui\/label\/Label\.js/);
 assert.match(s,/new Label\(/);
 assert.doesNotMatch(s,/localStorage|previewAction|Math\.random|setInteractive\(|\.input\./);
 assert.match(b,/if\(rexHudEnabled\(window\.location\.search\)\)this\.scene\.launch/);
});
