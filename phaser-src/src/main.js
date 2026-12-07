import Phaser from 'phaser';
import {gsap} from 'gsap';
import {initPreviewMenuMotion} from './preview-menu-motion.js';
import {BootScene} from './scenes/BootScene.js';
import {DungeonScene} from './scenes/DungeonScene.js';
import {rexHudEnabled} from './preview-rex-hud.js';
import './typography.css';
import './style.css';
import {initBoneIcons} from './preview-bone-icons.js';
import {initPreviewPwa} from './preview-pwa.js';
import {initImmersiveLayout} from './preview-immersive.js';
import {initMobileHud} from './preview-mobile-hud.js';

// Sem alterações na rota principal, SW ou localStorage.
// No P2A Phaser apresenta o mapa; os turnos não são executados pelo render.
initPreviewPwa();
const mobileHud=initMobileHud();
initBoneIcons(document);
const immersive=initImmersiveLayout();
const menuMotion=initPreviewMenuMotion({document,window,gsap});
async function boot(){
const scenes=[BootScene,DungeonScene];
if(rexHudEnabled(location.search)){const {RexHudScene}=await import('./scenes/RexHudScene.js');scenes.push(RexHudScene);}
const game=new Phaser.Game({
  type:new URLSearchParams(location.search).get('renderer')==='canvas'?Phaser.CANVAS:Phaser.AUTO,
  parent:'phaser-canvas',
  width:900,
  height:600,
  backgroundColor:'#0b0c11',
  render:{pixelArt:true,antialias:false},
  scale:{mode:Phaser.Scale.RESIZE,autoCenter:Phaser.Scale.CENTER_BOTH},
  scene:scenes
});
window.addEventListener('pagehide',()=>{immersive.destroy();mobileHud.destroy();menuMotion.destroy();game.destroy(true);},{once:true});

}
void boot();
