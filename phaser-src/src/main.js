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
import {initZeroScroll,zeroScrollOptIn} from './preview-zero-scroll.js';
import './zero-scroll.css';
import {applyReleaseProfile} from './release-profile.js';

applyReleaseProfile(window);

// Sem alterações na rota principal, SW ou localStorage.
// No P2A Phaser apresenta o mapa; os turnos não são executados pelo render.
if(zeroScrollOptIn(location.search)||document.documentElement.dataset.zeroScrollDefault==='1')document.documentElement.dataset.zeroScroll='1';
initPreviewPwa();
const mobileHud=initMobileHud();
const zeroScroll=initZeroScroll();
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
window.addEventListener('pagehide',()=>{zeroScroll.destroy();immersive.destroy();mobileHud.destroy();menuMotion.destroy();game.destroy(true);},{once:true});

}
void boot();
