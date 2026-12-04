import Phaser from 'phaser';
import {gsap} from 'gsap';
import {initPreviewMenuMotion} from './preview-menu-motion.js';
import {BootScene} from './scenes/BootScene.js';
import {DungeonScene} from './scenes/DungeonScene.js';
import {RexHudScene} from './scenes/RexHudScene.js';
import './typography.css';
import './style.css';
import {initBoneIcons} from './preview-bone-icons.js';
import {initPreviewPwa} from './preview-pwa.js';
import {initImmersiveLayout} from './preview-immersive.js';

// Sem alterações na rota principal, SW ou localStorage.
// No P2A Phaser apresenta o mapa; os turnos não são executados pelo render.
initPreviewPwa();
initBoneIcons(document);
const immersive=initImmersiveLayout();
const menuMotion=initPreviewMenuMotion({document,window,gsap});
const game=new Phaser.Game({
  type:new URLSearchParams(location.search).get('renderer')==='canvas'?Phaser.CANVAS:Phaser.AUTO,
  parent:'phaser-canvas',
  width:900,
  height:600,
  backgroundColor:'#0b0c11',
  render:{pixelArt:true,antialias:false},
  scale:{mode:Phaser.Scale.RESIZE,autoCenter:Phaser.Scale.CENTER_BOTH},
  scene:[BootScene,DungeonScene,RexHudScene]
});
window.addEventListener('pagehide',()=>{immersive.destroy();menuMotion.destroy();game.destroy(true);},{once:true});
