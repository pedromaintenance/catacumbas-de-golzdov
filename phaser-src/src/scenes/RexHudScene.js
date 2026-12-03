import Phaser from 'phaser';
import Label from 'phaser4-rex-plugins/templates/ui/label/Label.js';
import {readRexHud} from '../preview-rex-hud.js';

/* Cena paralela opcional: câmera independente da câmera do mundo.
 * Nenhum botão, input, turno, save, RNG ou regra é criado aqui.
 */
export class RexHudScene extends Phaser.Scene{
 constructor(){super('RexHudScene');}
 create(){
  this.stageElement=document.getElementById('phaser-stage');
  this.label=null;
  this.lastText='';
  try{
   const background=this.add.rectangle(0,0,1,1,0x17131c,.94).setStrokeStyle(1,0xa78360);
   this.caption=this.add.text(0,0,'ESTRATO 1/5',{
    fontFamily:'monospace',fontSize:'13px',color:'#f0d7a7'
   });
   this.label=new Label(this,{
    orientation:0,background,text:this.caption,
    space:{left:12,right:12,top:7,bottom:7}
   });
   this.add.existing(this.label);
   this.label.layout();
   this.label.setVisible(false);
   this.reposition=()=>this.label.setPosition(this.scale.width/2,22);
   this.reposition();
   this.scale.on('resize',this.reposition);
   this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{
    this.scale.off('resize',this.reposition);
    if(this.stageElement){
     delete this.stageElement.dataset.rexui;
     delete this.stageElement.dataset.rexuiVisible;
    }
   });
   if(this.stageElement)this.stageElement.dataset.rexui='ready';
   this.update();
  }catch(error){
   if(this.stageElement)this.stageElement.dataset.rexui='failed';
   console.error('Piloto RexUI não inicializado',error);
   this.scene.stop();
  }
 }
 update(){
  if(!this.label)return;
  const view=readRexHud(document);
  if(view.text&&view.text!==this.lastText){
   this.lastText=view.text;
   this.caption.setText(view.text);
   this.label.layout();
   this.reposition();
  }
  if(this.label.visible!==view.visible)this.label.setVisible(view.visible);
  if(this.stageElement){
   const value=String(view.visible);
   if(this.stageElement.dataset.rexuiVisible!==value)this.stageElement.dataset.rexuiVisible=value;
  }
 }
}
