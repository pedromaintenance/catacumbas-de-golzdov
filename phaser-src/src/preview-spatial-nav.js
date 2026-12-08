/* Directional navigation follows actual screen rectangles, never a linear list. */
export const DIRECTIONS=['up','down','left','right'];
export function keyDirection(key){return ({arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right'})[key]||null;}
export function padDirection(pad){
 if(!pad?.connected)return null;
 for(const [i,d] of [[12,'up'],[13,'down'],[14,'left'],[15,'right']])if(pad.buttons?.[i]?.pressed)return d;
 const x=pad.axes?.[0]||0,y=pad.axes?.[1]||0;
 if(Math.max(Math.abs(x),Math.abs(y))<=.55)return null;
 return Math.abs(y)>=Math.abs(x)?(y<0?'up':'down'):(x<0?'left':'right');
}
export function directionalNeighbor(rects,current,dir){
 const a=rects[current];if(!a||!DIRECTIONS.includes(dir))return -1;
 const vertical=dir==='up'||dir==='down',sign=dir==='up'||dir==='left'?-1:1;
 const center=(r,v)=>v?(r.top+r.bottom)/2:(r.left+r.right)/2;
 let best=-1,rank=null;
 for(let i=0;i<rects.length;i++){
  const b=rects[i];if(i===current||!b||b.disabled)continue;
  const forward=(center(b,vertical)-center(a,vertical))*sign;
  if(forward<2)continue;
  // Cards with unequal heights in the same grid row are not vertical neighbors.
  // Likewise differently sized cards in the same column are not horizontal neighbors.
  const [aStart,aEnd,bStart,bEnd]=vertical?[a.top,a.bottom,b.top,b.bottom]:[a.left,a.right,b.left,b.right];
  if(Math.abs(aStart-bStart)<3||Math.abs(aEnd-bEnd)<3)continue;
  const [a0,a1,b0,b1]=vertical?[a.left,a.right,b.left,b.right]:[a.top,a.bottom,b.top,b.bottom];
  const cross=Math.abs(center(b,!vertical)-center(a,!vertical)),gap=Math.max(0,b0-a1,a0-b1);
  // Prefer neighbors sharing the same row/column; otherwise nearest directional candidate.
  const score=[gap>0?1:0,forward+cross*1.5,gap,cross,i];
  if(!rank||score.some((v,j)=>v<rank[j]&&score.slice(0,j).every((w,k)=>w===rank[k]))){rank=score;best=i;}
 }
 return best;
}
export function eligible(b){return !!b&&!b.disabled&&b.getAttribute('aria-disabled')!=='true'&&b.getClientRects().length>0;}
export function spatialIndex(buttons,index,dir){
 const current=buttons[index],rects=buttons.map(b=>eligible(b)?b.getBoundingClientRect():null);
 const visible=buttons.findIndex(eligible);
 if(!rects[index]&&visible>=0)return visible;
 const next=directionalNeighbor(rects,index,dir);
 if(next>=0)return next;
 // Skip pages containing only disabled choices; never confirm a hidden card.
 if(dir!=='up'&&dir!=='down')return rects[index]?index:-1;
 const root=(current||buttons[0])?.parentElement,bar=root?.nextElementSibling;
 if(!bar?.classList.contains('game-pager')||bar.hidden)return rects[index]?index:-1;
 const control=dir==='up'?bar.firstElementChild:bar.lastElementChild;
 const reverse=dir==='up'?bar.lastElementChild:bar.firstElementChild;
 const old=rects[index],cx=old?(old.left+old.right)/2:0;
 let candidates=[],steps=0;
 while(eligible(control)&&steps<buttons.length+1){
  control.click();steps++;
  candidates=buttons.map((b,i)=>({i,r:eligible(b)?b.getBoundingClientRect():null})).filter(x=>x.r);
  if(candidates.length)break;
 }
 if(!candidates.length){
  // Restore the original page if no enabled choice exists in this direction.
  while(steps-->0&&eligible(reverse))reverse.click();
  return rects[index]?index:-1;
 }
 const edge=dir==='down'?Math.min(...candidates.map(x=>x.r.top)):Math.max(...candidates.map(x=>x.r.bottom));
 const row=candidates.filter(x=>Math.abs((dir==='down'?x.r.top:x.r.bottom)-edge)<8);
 row.sort((a,b)=>Math.abs((a.r.left+a.r.right)/2-cx)-Math.abs((b.r.left+b.r.right)/2-cx)||a.i-b.i);
 return row[0]?.i??index;
}
export function focusDirection(buttons,current,dir){
 const i=spatialIndex(buttons,buttons.indexOf(current),dir);
 if(i>=0)buttons[i].focus({preventScroll:true});
 return i;
}
