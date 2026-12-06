/* Original local object sheet, visual-only. Unknown kinds retain old rendering. */
export const OBJECT_KEY='objects-pilot';
export const OBJECT_KINDS=Object.freeze(['coins','potion','mana','heal','relic','weapon','armor','trap','stairs','shrine']);
export const OBJECT_SIZE=32;
export function objectFrame(kind){
 const i=OBJECT_KINDS.indexOf(kind);if(i<0)return null;
 return {x:i%5*OBJECT_SIZE,y:Math.floor(i/5)*OBJECT_SIZE,w:OBJECT_SIZE,h:OBJECT_SIZE};
}
export function objectSheet(scene,enabled){
 if(!enabled||!scene.textures.exists(OBJECT_KEY))return null;
 const image=scene.textures.get(OBJECT_KEY).getSourceImage();
 return image&&image.width===160&&image.height===64?image:null;
}
export function drawObject(ctx,sheet,kind,cx,cy,tile){
 const f=objectFrame(kind);
 if(!sheet||!f)return false;
 const size=Math.round(tile*(kind==='stairs'||kind==='shrine'?.96:kind==='trap'?.78:.88));
 ctx.drawImage(sheet,f.x,f.y,f.w,f.h,Math.round(cx-size/2),Math.round(cy-size/2),size,size);
 return true;
}
