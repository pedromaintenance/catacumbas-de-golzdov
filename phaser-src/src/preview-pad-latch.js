import {padDirection} from './preview-spatial-nav.js';
/* P5B.2 — ações de botão (borda de pressionamento) vs. movimento contínuo.
 * O estado é efêmero da interface, sem escrita no save ou no RNG.
 */
export class PreviewPadLatch{
 constructor(){this.previous=new Set();this.pending=new Set();this.context='';this.connected=false;this.menuHeld=null;this.menuRepeatAt=0;}
 sample(pad,context){
  if(!pad?.connected){
   this.reset();
   return;
  }
  const current=new Set();
  for(const [index,button] of (pad.buttons||[]).entries())
   if(button?.pressed)current.add(index);
  const dir=padDirection(pad);if(dir)current.add('menu:'+dir);
  const changed=this.connected&&context!==this.context;
  if(changed||!dir||!current.has('menu:'+this.menuHeld)){this.menuHeld=null;this.menuRepeatAt=0;}
  // Keep a sampled short press until consumed; context transitions clear it.
  if(dir)for(const k of this.pending)if(typeof k==='string'&&k.startsWith('menu:')&&k!=='menu:'+dir)this.pending.delete(k);
  // Discard stale edges, but keep a genuinely new press sampled at a context boundary.
  // A button held from the previous context is still excluded by previous.
  if(changed||!this.connected)this.pending.clear();
  for(const index of current)
   if(!this.previous.has(index)&&(!changed||this.connected))this.pending.add(index);
  this.previous=current;this.context=context;this.connected=true;
 }
 consume(button){
  if(!this.pending.has(button))return false;
  this.pending.delete(button);return true;
 }
 consumeDirection(){for(const d of ['up','down','left','right'])if(this.consume('menu:'+d))return d;return null;}
 consumeMenuDirection(time){const fresh=this.consumeDirection();if(fresh){this.menuHeld=this.previous.has('menu:'+fresh)?fresh:null;this.menuRepeatAt=time+400;return fresh;}
  if(this.menuHeld&&this.previous.has('menu:'+this.menuHeld)&&time>=this.menuRepeatAt){this.menuRepeatAt=time+170;return this.menuHeld;}return null;}
 reset(){this.previous.clear();this.pending.clear();this.context='';this.connected=false;this.menuHeld=null;this.menuRepeatAt=0;}
}
export function previewInputContext(scene){
 if(scene.reader?.open)return 'reader';
 if(scene.settings?.open)return 'settings';
 if(scene.entry?.open)return 'entry';
 if(scene.classSelectionOpen)return 'class';
 if(scene.run?.pendingFinalChoice)return 'ending';
 if(scene.run?.over)return 'ended';
 if(scene.run?.pendingTalentChoices?.length)return 'talent';
 if(scene.itemUI?.active())return 'item';
 if(scene.autoPath?.length)return 'route';
 return 'exploration';
}

export function previewBackChoiceIndex(items){
 if(!Array.isArray(items))return -1;
 for(const type of ['RELIC_BACK','RELIC_SKIP','SHOP_CLOSE','STAIRS_CANCEL','ROOM_EVENT_SKIP']){
  const index=items.findIndex(item=>item?.type===type);
  if(index>=0)return index;
 }
 return -1;
}
