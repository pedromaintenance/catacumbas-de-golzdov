import Phaser from 'phaser';
import {rexHudEnabled} from '../preview-rex-hud.js';

// Sem carregamento por CDN: arte provisória é desenhada via Graphics.
export class BootScene extends Phaser.Scene{
  constructor(){super('BootScene');}
  create(){
    this.scene.start('DungeonScene');
    if(rexHudEnabled(window.location.search))this.scene.launch('RexHudScene');
  }
}
