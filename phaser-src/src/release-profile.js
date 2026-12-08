/* Published Phaser route defaults, preserving explicit historical playtest modes. */
export const RELEASE_PROFILE=Object.freeze({authored:'18',ui:'1',spoilsLoot:'2',missionItems:'1',mobileLaunch:'1',cycles:'1'});
export function releaseUrl(href){
 const url=new URL(href);
 if(!/\/phaser\/(?:index\.html)?$/.test(url.pathname)||url.searchParams.has('authored')||url.searchParams.get('release')==='legacy')return url.href;
 for(const [key,value] of Object.entries(RELEASE_PROFILE))if(!url.searchParams.has(key))url.searchParams.set(key,value);
 return url.href;
}
export function applyReleaseProfile(win){
 const href=releaseUrl(win.location.href);
 if(href!==win.location.href)win.history.replaceState(win.history.state,'',href);
 return href;
}
