/* P6E.2d — bounded elite modifiers, independent of simulation RNG. */
export const ELITE_AFFIXES=Object.freeze({
 armored:Object.freeze({label:'ENCOURAÇADO',symbol:'▣',color:'#c8bda2',description:'+4 PV máximos e +2 defesa. Magias que ignoram defesa continuam eficazes.'}),
 bloodthirsty:Object.freeze({label:'SANGUINÁRIO',symbol:'▲',color:'#e27c68',description:'+2 dano bruto nos ataques quando está com metade dos PV ou menos.'}),
 spectral:Object.freeze({label:'ESPECTRAL',symbol:'◇',color:'#b6a4ed',description:'Reduz à metade (mínimo 1) o primeiro golpe direto ou habilidade que causar dano.'}),
 defiled:Object.freeze({label:'PROFANADO',symbol:'✣',color:'#85c7af',description:'Ao morrer, drena até 2 foco de quem estiver a uma célula ortogonal.'})
});
const ids=Object.freeze(Object.keys(ELITE_AFFIXES));
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const mix=n=>{n=(n^(n>>>16))>>>0;n=Math.imul(n,0x7feb352d)>>>0;n=(n^(n>>>15))>>>0;n=Math.imul(n,0x846ca68b)>>>0;return (n^(n>>>16))>>>0;};
export function elitesOptIn(search=''){return new URLSearchParams(search).get('authored')==='5';}
export function eliteInfo(run,e){
 return run?.elitesVersion===1&&e?.type!=='boss'&&Object.hasOwn(ELITE_AFFIXES,e?.eliteAffix)?ELITE_AFFIXES[e.eliteAffix]:null;
}
export function assignFloorElite(run){
 if(run.elitesVersion!==1||run.floor<2||run.enemies.some(e=>e.eliteAffix!==undefined))return null;
 const candidates=run.enemies.filter(e=>e.type!=='boss'&&e.hp>0&&distance(e,run.hero)>=6).sort((a,b)=>a.id-b.id);
 if(!candidates.length)return null;
 const hash=mix((run.seed^Math.imul(run.floor,0x9e3779b9))>>>0);
 const e=candidates[hash%candidates.length],id=ids[mix(hash^0x85ebca6b)%ids.length];
 e.eliteAffix=id;
 if(id==='armored'){e.maxhp+=4;e.hp+=4;e.def+=2;}
 if(id==='spectral')e.eliteWard=true;
 return e;
}
// All changes below occur only during a resolved hit, never on render.
export function eliteIncoming(run,e,damage,source){
 if(!eliteInfo(run,e)||e.hp<=0||e.eliteAffix!=='spectral'||e.eliteWard!==true||
  damage<=0||!['basic','skill'].includes(source))return {damage,wardBroken:false};
 e.eliteWard=false;
 return {damage:Math.max(1,Math.ceil(damage/2)),wardBroken:true};
}
export function eliteOutgoing(run,e,damage){
 return eliteInfo(run,e)&&e.eliteAffix==='bloodthirsty'&&e.hp>0&&e.hp*2<=e.maxhp?damage+2:damage;
}
export function eliteDeath(run,e){
 if(!eliteInfo(run,e)||e.hp>0||e.eliteAffix!=='defiled'||distance(run.hero,e)!==1)return 0;
 const lost=Math.min(2,Math.max(0,run.hero.mana));run.hero.mana-=lost;return lost;
}
export function eliteRewardDefinitions(run,e,definitions){
 return eliteInfo(run,e)?{...definitions,[e.type]:{...definitions[e.type],gold:definitions[e.type].gold+4}}:definitions;
}
export function validEliteState(run){
 const marked=run.enemies.filter(e=>e?.eliteAffix!==undefined);
 if(run.elitesVersion===undefined)return marked.length===0&&run.enemies.every(e=>e&&e.eliteWard===undefined);
 if(run.elitesVersion!==1||run.tacticsVersion!==1||marked.length>(run.floor>=2?1:0))return false;
 return run.enemies.every(e=>e&&(e.eliteAffix===undefined?e.eliteWard===undefined:
  e.type!=='boss'&&Object.hasOwn(ELITE_AFFIXES,e.eliteAffix)&&
  (e.eliteAffix==='spectral'?typeof e.eliteWard==='boolean':e.eliteWard===undefined)));
}
