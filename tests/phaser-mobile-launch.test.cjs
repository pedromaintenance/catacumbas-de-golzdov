'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
function fixture({mobile=true,installed=false,enabled=true,unsupported=false}={}){
 const handlers={},nodes={};
 for(const id of ['game-app','fullscreen-toggle','fullscreen-status','mobile-launch','mobile-install','mobile-fullscreen','mobile-install-guide','install-preview','pwa-status','pwa-guide']){
  nodes[id]={hidden:true,disabled:false,textContent:'',setAttribute(){},addEventListener(t,f){this[t]=f;},removeEventListener(){}};
 }
 const doc={documentElement:{dataset:{mobileLaunch:enabled?'1':'0'}},getElementById:id=>nodes[id],fullscreenElement:null,addEventListener(t,f){handlers[t]=f;},removeEventListener(){},async exitFullscreen(){this.fullscreenElement=null;handlers.fullscreenchange?.();}};
 let locks=0,requests=0;
 if(!unsupported)nodes['game-app'].requestFullscreen=async()=>{requests++;doc.fullscreenElement=nodes['game-app'];};
 const win={location:{search:''},screen:{width:mobile?412:1440,orientation:{async lock(m){assert.equal(m,'landscape');locks++;},unlock(){}}},navigator:{maxTouchPoints:mobile?1:0},isSecureContext:false,matchMedia:q=>({matches:q==='(pointer: coarse)'?mobile:q==='(display-mode: fullscreen)'&&installed}),addEventListener(t,f){handlers[t]=f;}};
 return {win,doc,nodes,handlers,requests:()=>requests,locks:()=>locks};
}
test('mobile install banner: manual fallback, native prompt and installed display',async()=>{
 const {initPreviewPwa}=await import('../phaser-src/src/preview-pwa.js'),f=fixture();
 initPreviewPwa(f.win,f.doc);assert.equal(f.nodes['mobile-launch'].hidden,false);
 await f.nodes['mobile-install'].click();assert.equal(f.nodes['mobile-install-guide'].hidden,false);assert.match(f.nodes['mobile-install-guide'].textContent,/Chrome/);
 let prompted=0;f.handlers.beforeinstallprompt({preventDefault(){},async prompt(){prompted++;},userChoice:Promise.resolve({outcome:'accepted'})});
 assert.equal(prompted,0);await f.nodes['mobile-install'].click();assert.equal(prompted,1);
 f.handlers.appinstalled();assert.equal(f.nodes['mobile-launch'].hidden,true);
 const g=fixture({installed:true});initPreviewPwa(g.win,g.doc);assert.equal(g.nodes['mobile-launch'].hidden,true);
 const desktop=fixture({mobile:false});initPreviewPwa(desktop.win,desktop.doc);assert.equal(desktop.nodes['mobile-launch'].hidden,true);
});
test('mobile fullscreen uses explicit start gesture, never toggles out on continuing, fallback does not block',async()=>{
 const {initImmersiveLayout}=await import('../phaser-src/src/preview-immersive.js'),f=fixture();
 initImmersiveLayout(f.win,f.doc);assert.equal(f.requests(),0);
 f.handlers.click({target:{closest:()=>({id:'entry-new'})}});await new Promise(setImmediate);
 assert.equal(f.requests(),1);assert.equal(f.locks(),1);
 f.handlers.click({target:{closest:()=>({id:'entry-continue'})}});await new Promise(setImmediate);assert.equal(f.requests(),1);
 const g=fixture({unsupported:true});initImmersiveLayout(g.win,g.doc);await g.nodes['mobile-fullscreen'].click();assert.match(g.nodes['fullscreen-status'].textContent,/indisponível/);
 const h=fixture({installed:true});initImmersiveLayout(h.win,h.doc);await h.nodes['mobile-fullscreen'].click();assert.equal(h.requests(),0);
});
