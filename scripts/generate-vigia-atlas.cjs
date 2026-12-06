'use strict';
// Original authored pixel art. Regenerate with Node; no external assets.
function makeVigiaAtlas(){
 const size=40,cols=4,rows=7,W=size*cols,H=size*rows,px=new Uint8Array(W*H);
 const colors=['000000','13121a','29232c','47313b','683743','a14e54','c2695b','3b414b','59616b','85868a','b7b4ac','e0d4bc','715039','a27a4d','d3ab6d','f1d3a0','704644','bc826a','f0b89a','3f343b','684f50','e9ae72','a5d6ce','753c4a'];
 const names=['idle','walk','attack','hammer','bastion','hurt','death'];
 for(let row=0;row<rows;row++)for(let frame=0;frame<4;frame++){
  const ox=frame*size,oy=row*size;const mode=names[row],f=frame;
  const p=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<size&&y>=0&&y<size)px[(oy+y)*W+ox+x]=c;};
  const rect=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)p(x+i,y+j,c);};
  const poly=(pts,c)=>{for(let y=0;y<size;y++)for(let x=0;x<size;x++){let inside=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){let [a,b]=pts[i],[d,e]=pts[j];if((b>y+.5)!==(e>y+.5)&&x+.5<(d-a)*(y+.5-b)/(e-b)+a)inside=!inside;}if(inside)p(x,y,c);}};
  const line=(x0,y0,x1,y1,c,th=1)=>{let n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n);rect(x-Math.floor(th/2),y-Math.floor(th/2),th,th,c);}};
  const ellipse=(x,y,rx,ry,c)=>{for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++)if(i*i/(rx*rx)+j*j/(ry*ry)<=1)p(x+i,y+j,c);};
  // A translucent ground shadow is represented with an indexed alpha palette.
  ellipse(19,33,12,3,19);
  if(mode==='death'&&f>=2){
   poly([[7,28],[12,23],[20,24],[25,27],[33,27],[35,31],[31,34],[12,34],[6,32]],1);
   poly([[9,28],[15,25],[22,27],[26,31],[12,33]],4);
   rect(12,27,9,4,5);rect(23,25,7,7,7);rect(24,25,5,2,9);rect(29,26,3,5,10);
   rect(7,29,5,3,8);rect(7,29,4,1,10);rect(17,28,7,4,8);
   line(23,33,34,29,12,2);rect(31,26,6,5,7);rect(31,26,6,1,10);
   if(f===3){rect(14,32,4,1,23);rect(18,33,5,1,23);}
   continue;
  }
  const bob=mode==='idle'?[0,0,-1,0][f]:mode==='walk'?[0,-1,0,-1][f]:mode==='hurt'?[0,1,1,0][f]:mode==='death'?f*3:0;
  const lean=mode==='attack'?[0,-1,2,1][f]:mode==='hammer'?[0,-1,1,0][f]:mode==='hurt'?[-1,-2,-1,0][f]:mode==='death'?-f*3:0;
  const x=lean,y=bob;
  const R=(a,b,w,h,c)=>rect(a+x,b+y,w,h,c),P=(pts,c)=>poly(pts.map(([a,b])=>[a+x,b+y]),c),L=(a,b,d,e,c,t=1)=>line(a+x,b+y,d+x,e+y,c,t);
  // Cloak, broad iron shoulders, armored boots. Cape and armor outlines.
  P([[10,12],[18,10],[25,13],[29,29],[25,33],[18,31],[11,34],[7,30]],1);
  P([[11,13],[18,12],[24,14],[27,29],[24,31],[18,29],[12,32],[9,29]],4);
  P([[11,15],[15,14],[14,27],[12,30],[10,27]],5);
  L(22,18,25,29,3);L(15,18,15,28,3);
  const leg=mode==='walk'?[[0,2],[2,0],[0,2],[2,0]][f]:[0,0];
  for(let i=0;i<2;i++){const xx=i===0?13:21,yy=28+leg[i];R(xx-1,yy-1,7,6,1);R(xx,yy,5,4,7);R(xx,yy,4,1,10);R(xx,yy+3,6,2,2);R(xx+1,yy+3,4,1,8);}
  P([[10,16],[14,13],[24,13],[29,17],[27,25],[24,28],[14,28],[11,23]],1);
  P([[13,16],[17,14],[23,14],[26,17],[25,24],[23,26],[15,26],[13,23]],8);
  P([[14,17],[18,15],[22,16],[24,19],[22,22],[15,22]],9);
  R(16,16,6,1,11);R(15,18,2,4,10);R(23,19,2,4,7);
  R(14,24,11,2,12);R(18,24,3,2,14);R(19,24,1,1,15);
  // Pauldrons with bevels and rivets.
  P([[7,16],[10,13],[14,14],[16,18],[13,22],[7,21]],1);
  P([[8,16],[10,14],[13,15],[14,18],[12,20],[8,20]],9);
  R(9,15,4,1,11);R(8,18,1,1,14);
  P([[23,14],[27,13],[31,16],[31,21],[25,22],[23,19]],1);
  P([[25,15],[27,14],[30,17],[30,20],[26,20]],9);R(26,15,3,1,11);R(29,18,1,1,14);
  R(9,21,5,5,1);R(10,21,3,4,8);R(10,24,3,2,10);
  // Helmet: dark visor, golden eye slits, nose ridge, etched brass rim.
  P([[13,5],[17,2],[23,3],[27,7],[28,12],[25,16],[15,16],[11,12],[11,8]],1);
  P([[14,5],[18,3],[22,4],[25,7],[26,11],[24,14],[15,14],[12,11],[12,8]],8);
  P([[14,6],[18,4],[22,5],[24,8],[23,9],[14,9]],10);
  R(17,5,5,1,11);R(13,8,2,3,9);R(24,8,2,3,7);
  R(14,10,11,3,1);R(15,10,3,1,15);R(21,10,3,1,15);R(19,9,2,5,9);
  R(15,13,3,1,13);R(22,13,2,1,13);R(17,14,6,1,7);
  // Warhammer: separate silhouette, angular pose across frames.
  const pose=mode==='attack'?[[30,23,29,10],[28,22,23,5],[31,23,36,21],[30,23,34,14]][f]:
    mode==='hammer'?[[29,23,29,10],[28,19,19,3],[29,24,34,28],[30,23,33,15]][f]:
    mode==='bastion'?[[30,23,30,9],[30,23,30,9],[30,23,30,9],[30,23,30,9]][f]:
    [29,23+(mode==='walk'?f%2:0),30,9+(mode==='walk'?f%2:0)];
  const [hx,hy,tx,ty]=pose;
  L(hx,hy,tx,ty,1,3);L(hx,hy,tx,ty,12,2);L(hx,hy-1,tx,ty,13,1);
  R(hx-2,hy-2,5,5,1);R(hx-1,hy-1,3,3,10);
  // Hammer head is perpendicular to handle, squared steel with brass band.
  const vx=tx-hx,vy=ty-hy,n=Math.hypot(vx,vy)||1,ax=vx/n,ay=vy/n,bx=-ay,by=ax;
  const head=(length,width,c)=>P([[tx+bx*length+ax*width,ty+by*length+ay*width],[tx-bx*length+ax*width,ty-by*length+ay*width],[tx-bx*length-ax*width,ty-by*length-ay*width],[tx+bx*length-ax*width,ty+by*length-ay*width]],c);
  head(6,3.7,1);head(5,2.7,9);head(2,2.5,13);L(tx-bx*4+ax*1.5,ty-by*4+ay*1.5,tx+bx*4+ax*1.5,ty+by*4+ay*1.5,11);
  if(mode==='hammer'&&f===2){R(33,26,2,2,15);R(36,30,2,1,14);R(31,31,1,2,21);}
  if(mode==='bastion'&&f>0){for(let j=0;j<8;j++){const q=j*Math.PI/4;const radius=14+f%2;p(19+Math.cos(q)*radius,19+Math.sin(q)*radius,14);}}
  if(mode==='hurt'&&f===1){R(12,16,2,2,6);R(24,20,3,1,6);R(18,6,2,1,21);}
 }
 const u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];
 const crc=(bytes)=>{let c=0xffffffff;for(const v of bytes){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
 const chunk=(name,data)=>{let d=[...name].map(c=>c.charCodeAt(0)).concat([...data]);return [...u32(data.length),...d,...u32(crc(d))];};
 const raw=[];for(let y=0;y<H;y++){raw.push(0);for(let x=0;x<W;x++)raw.push(px[y*W+x]);}
 const z=[0x78,0x01];for(let i=0;i<raw.length;i+=65535){const block=raw.slice(i,i+65535),n=block.length;z.push(i+n===raw.length?1:0,n&255,n>>>8,(~n)&255,((~n)>>>8)&255,...block);}
 let a=1,b=0;for(const v of raw){a=(a+v)%65521;b=(b+a)%65521;}z.push(...u32((b<<16)|a));
 const pal=colors.flatMap(c=>[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]);
 const alpha=colors.map((_,i)=>i===0?0:i===19?100:255);
 const png=[137,80,78,71,13,10,26,10,...chunk('IHDR',[...u32(W),...u32(H),8,3,0,0,0]),...chunk('PLTE',pal),...chunk('tRNS',alpha),...chunk('IDAT',z),...chunk('IEND',[])];
 const frames={};for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)frames[names[y]+'-'+x]={frame:{x:x*size,y:y*size,w:size,h:size},rotated:false,trimmed:false,spriteSourceSize:{x:0,y:0,w:size,h:size},sourceSize:{w:size,h:size}};
 const atlas={frames,meta:{app:'Golzdov original pixel atlas generator',version:'1',image:'vigia.png',format:'RGBA8888',size:{w:W,h:H},scale:'1'}};
 return {png,atlas};
}
const fs=require('node:fs'),path=require('node:path');
const {png,atlas}=makeVigiaAtlas();const dir=path.resolve(__dirname,'../phaser-src/public/art');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'vigia.png'),Buffer.from(png));fs.writeFileSync(path.join(dir,'vigia.json'),JSON.stringify(atlas,null,2)+'\n');
