'use strict';
// Original art, deterministic and reproducible.
function makeObjects(){
 const S=32,W=160,H=64,px=new Uint8Array(W*H);
 const kinds=['coins','potion','mana','heal','relic','weapon','armor','trap','stairs','shrine'];
 const colors=['000000','16131c','3c3038','67535a','a09488','d8c9ac','f1e0bc','765139','b08748','e3bc68','fff0a7','38564d','63997d','a5d6a6','3a576d','6cacc6','b9e9ed','763f4b','c96870','f2a6a0','56416c','9d72b7','e3b6ec','596570','8d9da6','cfdae0','34292d','4b7771','8fe0cb'];
 for(let k=0;k<kinds.length;k++){
  const ox=k%5*S,oy=Math.floor(k/5)*S;
  const p=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<S&&y>=0&&y<S)px[(oy+y)*W+ox+x]=c;};
  const R=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)p(x+i,y+j,c);};
  const P=(pts,c)=>{for(let y=0;y<S;y++)for(let x=0;x<S;x++){let b=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){let [a,d]=pts[i],[e,f]=pts[j];if((d>y+.5)!==(f>y+.5)&&x+.5<(e-a)*(y+.5-d)/(f-d)+a)b=!b;}if(b)p(x,y,c);}};
  const L=(x,y,a,b,c,t=1)=>{let n=Math.max(Math.abs(a-x),Math.abs(b-y),1);for(let i=0;i<=n;i++)R(Math.round(x+(a-x)*i/n)-Math.floor(t/2),Math.round(y+(b-y)*i/n)-Math.floor(t/2),t,t,c);};
  const E=(x,y,rx,ry,c)=>{for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++)if(i*i/(rx*rx)+j*j/(ry*ry)<=1)p(x+i,y+j,c);};
  E(16,26,11,3,26);
  switch(kinds[k]){
  case 'coins':
   for(const [x,y] of [[9,21],[20,22],[15,17],[21,13],[10,12]]){E(x,y,6,4,1);E(x,y-1,5,3,8);E(x,y-2,4,2,9);R(x-2,y-3,3,1,10);R(x-1,y-1,2,2,7);}break;
  case 'potion':case 'mana':
   {const m=kinds[k]==='mana',dark=m?14:11,mid=m?15:12,hi=m?16:13;
   P([[12,6],[20,6],[20,12],[25,18],[24,24],[20,27],[12,27],[7,23],[7,18],[12,12]],1);
   P([[13,8],[19,8],[19,13],[23,18],[23,23],[19,25],[13,25],[9,22],[9,18],[13,13]],dark);
   R(13,5,6,4,8);R(13,5,6,1,10);P([[10,19],[15,17],[22,19],[22,23],[19,24],[13,24],[10,22]],mid);R(11,17,2,5,hi);R(12,14,2,2,25);R(18,21,3,1,hi);}break;
  case 'heal':
   P([[5,13],[10,8],[16,12],[22,8],[27,13],[26,19],[16,27],[6,19]],1);
   P([[7,13],[11,10],[16,14],[21,10],[25,13],[24,18],[16,24],[8,18]],17);P([[8,13],[11,11],[16,15],[20,12],[23,14],[21,19],[16,22],[10,17]],18);R(10,13,3,2,19);R(15,15,2,6,19);R(13,17,6,2,19);break;
  case 'relic':
   P([[16,3],[27,12],[25,22],[16,28],[7,22],[5,12]],1);P([[16,5],[25,13],[23,21],[16,26],[9,21],[7,13]],20);P([[16,7],[22,14],[16,23],[10,14]],21);P([[16,8],[19,14],[16,19],[13,14]],22);R(15,12,2,5,6);R(13,14,6,2,6);R(6,11,2,2,9);R(24,11,2,2,9);break;
  case 'weapon':
   L(7,25,25,7,1,5);L(10,22,25,7,23,3);L(12,20,25,7,25);P([[22,6],[27,5],[26,10]],25);L(8,17,15,24,1,4);L(8,17,15,24,9,2);L(7,25,11,21,7,3);R(5,25,3,3,8);break;
  case 'armor':
   P([[5,10],[11,6],[21,6],[27,10],[28,17],[22,20],[21,27],[11,27],[10,20],[4,17]],1);
   P([[7,11],[12,8],[20,8],[25,11],[26,16],[20,19],[19,25],[13,25],[12,19],[6,16]],23);
   P([[11,11],[16,9],[21,11],[20,18],[16,21],[12,18]],24);R(13,11,6,2,25);R(8,11,3,2,25);R(21,11,3,2,25);R(15,20,2,4,9);break;
  case 'trap':
   P([[5,14],[13,11],[27,15],[24,24],[8,24]],2);L(7,16,23,20,3,2);L(8,22,24,15,3,2);R(13,16,5,5,3);R(15,18,2,2,4);break;
  case 'stairs':
   P([[4,5],[28,5],[29,27],[3,27]],1);R(6,7,20,18,2);for(let j=0;j<5;j++){R(7+j,8+j*3,18-j*2,2,3);R(7+j,8+j*3,18-j*2,1,4);}R(4,5,3,22,8);R(25,5,3,22,8);R(5,5,22,2,9);break;
  case 'shrine':
   P([[5,20],[10,16],[22,16],[27,20],[26,27],[6,27]],1);R(7,20,18,6,3);R(8,20,16,2,4);
   P([[11,5],[21,5],[24,12],[21,19],[11,19],[8,12]],27);P([[12,6],[20,6],[22,12],[20,17],[12,17],[10,12]],11);L(16,7,16,16,28,2);L(16,10,12,8,28);L(16,12,21,9,28);R(7,16,2,3,9);R(23,16,2,3,9);break;
  }
 }
 const u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255],crc=bytes=>{let c=0xffffffff;for(const v of bytes){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
 const chunk=(name,data)=>{const d=[...name].map(c=>c.charCodeAt(0)).concat([...data]);return [...u32(data.length),...d,...u32(crc(d))];};
 const raw=[];for(let y=0;y<H;y++){raw.push(0);for(let x=0;x<W;x++)raw.push(px[y*W+x]);}const n=raw.length,z=[0x78,1,1,n&255,n>>>8,(~n)&255,((~n)>>>8)&255,...raw];
 let a=1,b=0;for(const v of raw){a=(a+v)%65521;b=(b+a)%65521;}z.push(...u32((b<<16)|a));
 const pal=colors.flatMap(c=>[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]);
 const png=[137,80,78,71,13,10,26,10,...chunk('IHDR',[...u32(W),...u32(H),8,3,0,0,0]),...chunk('PLTE',pal),...chunk('tRNS',colors.map((_,i)=>i===0?0:i===26?95:255)),...chunk('IDAT',z),...chunk('IEND',[])];return png;
}
const fs=require('node:fs'),path=require('node:path');const dir=path.resolve(__dirname,'../phaser-src/public/art');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'objects.png'),Buffer.from(makeObjects()));
