'use strict';
// Original authored indexed pixel art, reproducible without external tools.
function makeClassAtlas(id){
 const S=40,W=160,H=280,px=new Uint8Array(W*H),mage=id==='arcanista';
 const colors=['000000','13121a','282831','344153','4b6278','758b9e','a8b7bf','d4d7cd','61454f','a58b6c','d6b79a','f0d6b0','37534a','56765b','80956b','b9bc85','704e38','ac8051','e0ba79','17151b','6bc3d0','d1f5ef','997bc0','d7b5ef','b75560','e0efb2'];
 const names=['idle','walk','attack',mage?'light':'arrow',mage?'dream':'roots','hurt','death'];
 for(let row=0;row<7;row++)for(let f=0;f<4;f++){
  const mode=names[row],ox=f*S,oy=row*S;
  const p=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<S&&y>=0&&y<S)px[(oy+y)*W+ox+x]=c;};
  const rect=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)p(x+i,y+j,c);};
  const poly=(pts,c)=>{for(let y=0;y<S;y++)for(let x=0;x<S;x++){let inside=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [a,b]=pts[i],[d,e]=pts[j];if((b>y+.5)!==(e>y+.5)&&x+.5<(d-a)*(y+.5-b)/(e-b)+a)inside=!inside;}if(inside)p(x,y,c);}};
  const line=(a,b,d,e,c,t=1)=>{let n=Math.max(Math.abs(d-a),Math.abs(e-b),1);for(let i=0;i<=n;i++)rect(Math.round(a+(d-a)*i/n)-Math.floor(t/2),Math.round(b+(e-b)*i/n)-Math.floor(t/2),t,t,c);};
  for(let y=-3;y<=3;y++)for(let x=-11;x<=11;x++)if(x*x/121+y*y/9<=1)p(19+x,33+y,19);
  const dark=mage?3:12,mid=mage?4:13,hi=mage?5:14;
  if(mode==='death'&&f>=2){poly([[5,30],[9,25],[17,25],[25,28],[31,26],[35,30],[32,34],[9,34]],1);poly([[8,29],[12,26],[22,28],[25,32],[10,32]],dark);rect(12,28,9,3,mid);rect(23,25,7,7,dark);rect(25,25,4,3,hi);rect(28,29,3,2,10);line(6,33,33,32,16,2);if(mage){rect(32,30,3,3,20);}else{line(6,29,12,35,17);line(6,29,12,35,9);}if(f===3)rect(18,33,6,1,24);continue;}
  const casting=row===3||row===4,bob=mode==='idle'?[0,-1,-1,0][f]:mode==='walk'?[0,-1,0,-1][f]:mode==='hurt'?[0,1,1,0][f]:mode==='death'?f*3:0;
  const lean=mode==='hurt'?[-1,-2,-1,0][f]:mode==='death'?-f*3:mode==='attack'?[0,-1,2,1][f]:0;
  const R=(a,b,w,h,c)=>rect(a+lean,b+bob,w,h,c),P=(pts,c)=>poly(pts.map(([x,y])=>[x+lean,y+bob]),c),L=(a,b,d,e,c,t=1)=>line(a+lean,b+bob,d+lean,e+bob,c,t);
  // Distinct robe and tapered leather silhouette, not a palette swap.
  P(mage?[[10,14],[24,13],[28,22],[31,32],[23,35],[9,33],[7,29]]:[[11,13],[24,12],[27,18],[28,27],[22,32],[9,30],[7,24]],1);
  P(mage?[[11,15],[23,14],[26,23],[29,31],[22,33],[10,32],[9,29]]:[[12,14],[23,13],[25,19],[26,26],[21,30],[10,29],[9,24]],dark);
  P(mage?[[12,18],[17,17],[15,29],[11,31],[10,29]]:[[12,15],[17,15],[14,25],[11,27],[10,24]],mid);
  L(22,20,25,31,mid);L(17,22,17,31,hi);R(15,22,8,2,16);R(18,22,2,2,18);
  const steps=mode==='walk'?[f%2*2,(1-f%2)*2]:[0,0];
  for(let i=0;i<2;i++){let x=13+i*8,y=29+steps[i];R(x,y,5,5,1);R(x+1,y,3,3,mage?3:16);R(x,y+3,5,1,mage?5:17);}
  if(mage){
   // Tall lacquer hood, ivory mask, blue layered sleeves.
   P([[12,8],[15,3],[19,1],[24,5],[27,10],[25,16],[13,16],[10,12]],1);
   P([[13,8],[16,4],[19,3],[23,6],[25,10],[24,15],[14,15],[12,12]],4);
   P([[16,6],[19,4],[23,8],[23,13],[20,15],[15,12],[15,8]],7);
   R(16,9,2,1,1);R(21,9,2,1,1);R(19,10,1,3,5);R(18,13,3,1,8);
   P([[10,16],[14,15],[16,19],[13,24],[8,23]],1);P([[11,17],[14,17],[14,21],[10,22]],5);R(10,22,4,2,10);
   P([[23,16],[27,17],[29,22],[25,24],[22,21]],1);R(24,18,3,4,5);
   R(17,17,5,2,6);R(18,19,2,3,20);
   const pose=mode==='attack'?[[28,23,29,7],[26,22,24,5],[29,22,35,16],[28,23,31,9]][f]:casting?[[28,23,29,7],[27,21,31,4],[29,20,35,8],[28,23,31,7]][f]:[28,23,30,7];
   const [hx,hy,tx,ty]=pose;L(hx-1,hy+9,tx,ty,1,3);L(hx-1,hy+9,tx,ty,17,2);L(hx-1,hy+8,tx,ty,18);R(hx-1,hy-1,3,3,10);
   P([[tx,ty-4],[tx+4,ty],[tx,ty+4],[tx-4,ty]],1);P([[tx,ty-3],[tx+3,ty],[tx,ty+3],[tx-3,ty]],mode==='dream'?22:20);R(tx,ty-1,1,2,mode==='dream'?23:21);
   if(casting&&f>0){R(tx-5,ty,1,2,mode==='dream'?23:21);R(tx+4,ty-3,2,1,mode==='dream'?22:20);R(10,20-f,2,2,mode==='dream'?22:20);}
  }else{
   // pointed woodland hood, scarf, quiver and yew bow.
   L(8,25,11,5,1,5);L(9,24,12,6,16,3);L(11,8,12,2,17);R(10,3,2,3,15);L(8,12,8,5,17);R(7,5,2,2,15);
   P([[11,9],[15,4],[22,2],[26,7],[27,13],[23,16],[13,15],[10,12]],1);
   P([[12,9],[16,5],[22,4],[25,8],[25,12],[22,14],[14,14],[12,11]],13);
   P([[16,8],[21,7],[24,10],[22,13],[17,13]],10);R(18,9,2,1,1);R(22,9,1,1,1);
   P([[12,14],[21,13],[26,15],[23,19],[14,18]],14);R(14,16,7,2,12);L(13,18,23,25,16,2);R(21,24,3,3,17);
   R(10,18,5,5,1);R(11,19,3,3,17);R(11,21,3,2,10);
   const draw=(mode==='attack'||mode==='arrow')?[0,4,1,0][f]:0;
   const bx=29+(f===2&&row===3?1:0),by=18;
   L(bx-4,by-10,bx+2,by-6,1,3);L(bx+2,by-6,bx+4,by,1,3);L(bx+4,by,bx+2,by+7,1,3);L(bx+2,by+7,bx-4,by+11,1,3);
   L(bx-4,by-10,bx+2,by-6,17,2);L(bx+2,by-6,bx+4,by,18,2);L(bx+4,by,bx+2,by+7,17,2);L(bx+2,by+7,bx-4,by+11,17,2);
   L(bx-4,by-10,bx-4-draw,by,11);L(bx-4-draw,by,bx-4,by+11,11);
   R(bx+2,by-1,3,3,10);if(mode==='attack'||mode==='arrow'){L(bx-9-draw,by,bx+7,by,mode==='arrow'?25:18);R(bx+6,by-1,2,3,mode==='arrow'?25:7);}
   if(mode==='roots'&&f>0){L(7,29,10,25-f,14);L(10,25-f,6,22,15);L(26,33,30,25-f,14);L(30,25-f,34,24,15);}
  }
  if(mode==='hurt'&&f===1){R(14,18,2,2,24);R(22,7,2,1,24);}
 }
 const u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];
 const crc=bytes=>{let c=0xffffffff;for(const v of bytes){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
 const chunk=(name,data)=>{const d=[...name].map(c=>c.charCodeAt(0)).concat([...data]);return [...u32(data.length),...d,...u32(crc(d))];};
 const raw=[];for(let y=0;y<H;y++){raw.push(0);for(let x=0;x<W;x++)raw.push(px[y*W+x]);}
 const z=[0x78,0x01];for(let i=0;i<raw.length;i+=65535){const block=raw.slice(i,i+65535),n=block.length;z.push(i+n===raw.length?1:0,n&255,n>>>8,(~n)&255,((~n)>>>8)&255,...block);}
 let a=1,b=0;for(const v of raw){a=(a+v)%65521;b=(b+a)%65521;}z.push(...u32((b<<16)|a));
 const pal=colors.flatMap(c=>[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]);
 const png=[137,80,78,71,13,10,26,10,...chunk('IHDR',[...u32(W),...u32(H),8,3,0,0,0]),...chunk('PLTE',pal),...chunk('tRNS',colors.map((_,i)=>i===0?0:i===19?100:255)),...chunk('IDAT',z),...chunk('IEND',[])];
 const frames={};for(let y=0;y<7;y++)for(let x=0;x<4;x++)frames[names[y]+'-'+x]={frame:{x:x*S,y:y*S,w:S,h:S},rotated:false,trimmed:false,spriteSourceSize:{x:0,y:0,w:S,h:S},sourceSize:{w:S,h:S}};
 return {png,atlas:{frames,meta:{app:'Golzdov original class atlas generator',version:'1',image:id+'.png',format:'RGBA8888',size:{w:W,h:H},scale:'1'}}};
}
const fs=require('node:fs'),path=require('node:path');const dir=path.resolve(__dirname,'../phaser-src/public/art');fs.mkdirSync(dir,{recursive:true});for(const id of ['arcanista','errante']){const {png,atlas}=makeClassAtlas(id);fs.writeFileSync(path.join(dir,id+'.png'),Buffer.from(png));fs.writeFileSync(path.join(dir,id+'.json'),JSON.stringify(atlas,null,2)+'\n');}
