import Phaser from 'phaser';
import {HERO_ATLASES,vigiaEnabled} from '../preview-vigia.js';
import {BESTIARY_KEY} from '../preview-bestiary.js';
import {rexHudEnabled} from '../preview-rex-hud.js';

// Sem carregamento por CDN: arte provisória é desenhada via Graphics.
export class BootScene extends Phaser.Scene{
  constructor(){super('BootScene');}
  preload(){if(vigiaEnabled(window.location.search)){for(const [id,key] of Object.entries(HERO_ATLASES))this.load.atlas(key,'./art/'+id+'.png','./art/'+id+'.json');this.load.atlas(BESTIARY_KEY,'./art/bestiary.png','./art/bestiary.json');}}
  create(){
    this.scene.start('DungeonScene');
    if(rexHudEnabled(window.location.search))this.scene.launch('RexHudScene');
  }
}
