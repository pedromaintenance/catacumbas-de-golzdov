'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
test('P6B.1a: teclado novo, sem repetição de ações, movimento repetível',async()=>{
 const {keyboardAction,ignoreGameKey}=await import('../phaser-src/src/preview-keyboard.js');
 for(const [key,action] of Object.entries({' ':'attack',q:'skill0',e:'skill1','1':'wait','2':'potion','3':'interact','4':'settings'})){
  assert.equal(keyboardAction(key),action);assert.equal(keyboardAction(key,true),null);
 }
 assert.equal(keyboardAction('w',true),'up');assert.equal(keyboardAction('arrowleft',true),'left');
 assert.equal(keyboardAction('x'),null);assert.equal(ignoreGameKey({ctrlKey:true}),true);
 assert.equal(ignoreGameKey({}),undefined);
});
test('P6B.1a: atalhos visíveis no rodapé, uma instância dos botões, orientação da preview',()=>{
 const html=read('phaser-src/index.html');
 for(const [id,key] of Object.entries({attack:'ESPAÇO',skill0:'Q',skill1:'E',wait:'1',potion:'2',interact:'3'}))
  assert.ok(html.includes('data-preview-action="'+id+'" data-key="'+key+'"'));
 assert.equal((html.match(/id="skill0-button"/g)||[]).length,1);
 assert.equal(JSON.parse(read('phaser-src/public/manifest.webmanifest')).orientation,'landscape');
 assert.match(html,/id="fullscreen-toggle"/);
 assert.match(html,/id="settings-toggle"[^>]*aria-keyshortcuts="4"/);
});
test('P6B.1a: tela cheia pede paisagem somente por gesto e fallback é jogável',async()=>{
 const {initImmersiveLayout}=await import('../phaser-src/src/preview-immersive.js');
 let lock=0,unlock=0,click,listener;
 const button={setAttribute(){},addEventListener(_,f){click=f;},removeEventListener(){}},status={};
 const root={async requestFullscreen(){doc.fullscreenElement=root;}};
 const doc={fullscreenElement:null,getElementById(id){return {'game-app':root,'fullscreen-toggle':button,'fullscreen-status':status}[id];},addEventListener(_,f){listener=f;},removeEventListener(){},async exitFullscreen(){this.fullscreenElement=null;listener();}};
 const win={matchMedia:()=>({matches:true}),screen:{orientation:{async lock(mode){assert.equal(mode,'landscape');lock++;},unlock(){unlock++;}}}};
 const api=initImmersiveLayout(win,doc);
 assert.equal(lock,0);await click();assert.equal(lock,1);assert.equal(button.textContent,'SAIR DA TELA CHEIA');
 await click();assert.equal(unlock,1);
 root.requestFullscreen=undefined;await click();assert.match(status.textContent,/indisponível/);
 api.destroy();
});
