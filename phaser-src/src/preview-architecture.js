/* P6B.3b.5: continuous world-aligned masonry, independent of gameplay. */
export const ARCHITECTURE_KEY='architecture-pilot';
export const ARCHITECTURE_PERIOD=96;
export const ARCHITECTURE_CELL=32;
export function architectureEnabled(search=''){
 const terrain=new URLSearchParams(search).get('terrain');return terrain!=='classic'&&terrain!=='dressed';
}
export function architectureSheet(scene,enabled){
 if(!enabled||!scene.textures.exists(ARCHITECTURE_KEY))return null;
 const image=scene.textures.get(ARCHITECTURE_KEY).getSourceImage();
 return image&&image.width===96&&image.height===960?image:null;
}
const mod=(n,m)=>(n%m+m)%m;
export function architectureFrame(x,y,floor,wall=false,seed=0){
 if(!Number.isInteger(floor)||floor<1||floor>5||!Number.isInteger(x)||!Number.isInteger(y))return null;
 // One seed-dependent translation per map; neighboring cells sample adjacent
 // thirds of the same repeating texture, not independent random tiles.
 const u=(seed>>>0)%3,v=((seed>>>8)>>>0)%3;
 return {x:mod(x+u,3)*32,y:((floor-1)*2+(wall?1:0))*96+mod(y+v,3)*32,w:32,h:32};
}
export function paintArchitecture(c,sheet,run,x,y,tile,wall=false){
 if(!sheet)return false;
 const f=architectureFrame(x,y,run.floor,wall,run.seed);
 if(!f)return false;
 c.drawImage(sheet,f.x,f.y,f.w,f.h,x*tile,y*tile,tile,tile);
 return true;
}
