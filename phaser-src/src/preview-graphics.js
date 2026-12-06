/* Graphics preferences are separate from the run, and do not affect rules. */
export const FX_KEY='carcaca_golzdov_phaser_graphics_v1';
export const FX_LEVELS=Object.freeze(['off','low','high']);
export const FX_LABELS=Object.freeze({off:'DESLIGADOS',low:'BAIXOS',high:'ALTOS'});
export function readFxLevel(storage){
 try{const v=storage?.getItem(FX_KEY);return FX_LEVELS.includes(v)?v:'high';}catch(_){return 'high';}
}
export function writeFxLevel(storage,level){
 if(!FX_LEVELS.includes(level))return false;
 try{if(!storage)return false;storage.setItem(FX_KEY,level);return true;}catch(_){return false;}
}
export function nextFxLevel(level){return FX_LEVELS[(FX_LEVELS.indexOf(level)+1)%FX_LEVELS.length];}
export function effectiveFxLevel(level,search='',reduced=false){
 return reduced||new URLSearchParams(search).get('particles')==='0'?'off':FX_LEVELS.includes(level)?level:'high';
}
export const FX_BUDGETS=Object.freeze({
 off:Object.freeze({particles:0,glyphs:0,ambient:0,interval:Infinity}),
 low:Object.freeze({particles:36,glyphs:16,ambient:8,interval:180}),
 high:Object.freeze({particles:72,glyphs:32,ambient:20,interval:100})
});
