'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
test('P6B.1b: reiniciar somente por configurações ou encerramento, confirmação explícita',()=>{
 const html=read('phaser-src/index.html');
 const actions=html.match(/<div class="actions">([\s\S]*?)<\/div>/)[1];
 assert.equal((actions.match(/data-preview-action=/g)||[]).length,6);
 assert.doesNotMatch(actions,/restart|REINICIAR/);
 assert.match(html,/<dialog id="settings-dialog"/);
 assert.match(html,/id="settings-confirm"[^>]*hidden/);
 assert.match(html,/id="settings-confirm-restart"/);
 assert.match(html,/id="ending-restart"/);
 const scene=read('phaser-src/src/scenes/DungeonScene.js');
 assert.match(scene,/if\(this.settings\?\.open\)return null;/);
 assert.match(scene,/if\(this.settings\?\.open\)\{this.settings.pad\(this.padLatch,time\);return;\}/);
});
test('P6B.1b: contexto de pausa bloqueia borda de A antes de retornar à exploração',async()=>{
 const {PreviewPadLatch,previewInputContext}=await import('../phaser-src/src/preview-pad-latch.js');
 const scene={settings:{open:true},run:{over:false},autoPath:[]};
 const p={connected:true,buttons:[{pressed:true}]},l=new PreviewPadLatch();
 assert.equal(previewInputContext(scene),'settings');
 l.sample(p,previewInputContext(scene));assert.equal(l.consume(0),true);
 scene.settings.open=false;l.sample(p,previewInputContext(scene));assert.equal(l.consume(0),false);
 const {keyboardAction}=await import('../phaser-src/src/preview-keyboard.js');
 assert.equal(keyboardAction('4'),'settings');assert.equal(keyboardAction('r'),'settings');
});
