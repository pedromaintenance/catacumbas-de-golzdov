import Phaser from 'phaser';
import {VIGIA_ATLAS,vigiaEnabled} from '../preview-vigia.js';
import {rexHudEnabled} from '../preview-rex-hud.js';

// Sem carregamento por CDN: arte provisória é desenhada via Graphics.
export class BootScene extends Phaser.Scene{
  constructor(){super('BootScene');}
  preload(){if(vigiaEnabled(window.location.search))this.load.atlas(VIGIA_ATLAS,'./art/vigia.png','./art/vigia.json');}
  create(){
    this.scene.start('DungeonScene');
    if(rexHudEnabled(window.location.search))this.scene.launch('RexHudScene');
  }
}
