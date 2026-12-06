'use strict';
// Original artwork; no external assets.
function makeBestiary(){
 const ids=['rat','guard','slime','archer','kappa','specter','knight'],clips=['idle','walk','attack','hurt','death'],S=40,W=800,H=280,px=new Uint8Array(W*H);
 const colors=['000000','17141d','302c35','514751','77717b','a69f91','ded1b3','f2e4c7','6a343c','a65a5f','d77b73','354f46','52786a','83a98a','b8ce93','3e354e','63517c','9983b4','c7b7e1','353e49','586471','8e9ca4','bfcbd0','76533a','ba9861','e6c386','251f29','b0dcd2','5a6460','4e7f77'];
 for(let row=0;row<7;row++)for(let col=0;col<20;col++){
  const id=ids[row],mode=clips[col>>2],f=col%4,ox=col*S,oy=row*S;
  const p=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<S&&y>=0&&y<S)px[(oy+y)*W+ox+x]=c;};
  const rect=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)p(x+i,y+j,c);};
  const poly=(pts,c)=>{for(let y=0;y<S;y++)for(let x=0;x<S;x++){let inside=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){let [a,b]=pts[i],[d,e]=pts[j];if((b>y+.5)!==(e>y+.5)&&x+.5<(d-a)*(y+.5-b)/(e-b)+a)inside=!inside;}if(inside)p(x,y,c);}};
  const line=(a,b,d,e,c,t=1)=>{let n=Math.max(Math.abs(d-a),Math.abs(e-b),1);for(let i=0;i<=n;i++)rect(Math.round(a+(d-a)*i/n)-Math.floor(t/2),Math.round(b+(e-b)*i/n)-Math.floor(t/2),t,t,c);};
  const ell=(x,y,rx,ry,c)=>{for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++)if(i*i/(rx*rx)+j*j/(ry*ry)<=1)p(x+i,y+j,c);};
  ell(20,32,13,3,26);
  if(mode==='death'&&f>=2){
   const palette={rat:[5,6],guard:[5,7],slime:[8,10],archer:[3,5],kappa:[11,13],specter:[15,17],knight:[19,21]}[id];
   poly([[5,29],[10,25],[20,27],[25,24],[34,29],[35,33],[8,34]],1);poly([[8,29],[14,27],[23,29],[28,27],[33,31],[11,32]],palette[0]);
   rect(13,28,5,2,palette[1]);rect(26,29,4,2,palette[1]);if(f===3){rect(18,33,5,1,8);rect(25,32,2,1,8);}continue;
  }
  const bob=mode==='idle'?[0,-1,0,0][f]:mode==='walk'?[0,-1,1,-1][f]:mode==='hurt'?[0,1,0,0][f]:mode==='death'?f*4:0;
  const lean=mode==='attack'?[0,-2,3,1][f]:mode==='hurt'?[-1,-3,-1,0][f]:mode==='death'?-f*4:0;
  const R=(x,y,w,h,c)=>rect(x+lean,y+bob,w,h,c),P=(pts,c)=>poly(pts.map(([x,y])=>[x+lean,y+bob]),c),L=(a,b,d,e,c,t=1)=>line(a+lean,b+bob,d+lean,e+bob,c,t),E=(x,y,rx,ry,c)=>ell(x+lean,y+bob,rx,ry,c);
  if(id==='rat'){
   L(12,25,6,28,5,2);L(6,28,3,24+(f%2),5,2);E(17,24,10,6,1);E(17,23,9,5,5);
   L(10,20,25,20,7,2);for(let i=0;i<4;i++){L(12+i*3,21,13+i*3,27,1);L(13+i*3,21,14+i*3,25,6);}
   const stride=mode==='walk'?f%2*3:0;L(12,27,10+stride,31,6,2);L(22,27,24-stride,31,6,2);
   E(28,23,6,5,1);E(28,22,5,4,6);P([[25,18],[25,13],[29,18]],5);P([[30,24],[37,25],[31,28]],7);R(29,21,2,2,9);R(35,25,2,1,1);
   if(mode==='attack'&&f===2){L(30,29,35,31,7);R(34,27,2,3,7);}
  }else if(id==='slime'){
   const squash=mode==='attack'&&f===2?4:mode==='walk'?f%2*2:f%2;
   P([[5,30],[8,20+squash],[14,13+squash],[22,12+squash],[29,18+squash],[35,29],[33,33],[7,33]],1);
   P([[7,29],[10,20+squash],[15,15+squash],[22,14+squash],[28,19+squash],[33,29],[31,32],[8,32]],8);
   E(19,24+squash/2,10,7,9);E(15,19+squash,4,2,10);R(25,25,5,2,10);R(12,28,3,2,5);R(23,18+squash,2,2,6);R(19,23,3,3,1);R(20,24,1,1,7);
  }else if(id==='specter'){
   P([[11,9],[17,4],[24,5],[28,11],[28,20],[34,27],[27,31],[23,26],[19,34],[15,28],[9,32],[6,26],[12,18]],1);
   P([[13,10],[18,6],[23,7],[26,12],[25,21],[31,27],[27,29],[22,25],[19,31],[15,26],[10,29],[9,26],[14,18]],15);
   P([[15,10],[20,7],[24,11],[23,16],[16,16]],17);R(16,12,3,2,1);R(22,12,2,2,1);R(19,16,2,2,18);
   L(15,19,12,26,16,2);L(23,18,26,25,17,2);R(8,29+f%2,2,2,17);R(29,30-f%2,1,2,18);
   if(mode==='attack'&&f>=1){L(26,19,34,15,17,2);R(34,14,2,2,18);}
  }else if(id==='kappa'){
   E(19,21,12,10,1);E(17,22,10,8,11);E(17,22,8,6,12);L(10,19,24,25,14);L(13,27,22,17,14);
   const step=mode==='walk'?f%2*2:0;R(12,28+step,6,4,1);R(13,28+step,5,3,13);R(22,29-step,6,4,1);R(22,29-step,5,3,13);
   E(22,12,9,7,1);E(22,12,8,6,13);E(21,7,6,2,29);R(15,11,3,2,1);R(24,11,3,2,1);P([[20,14],[30,13],[33,16],[26,18],[20,17]],24);
   L(27,22,32,11-(mode==='attack'?f:0),23,3);R(30,9-(mode==='attack'?f:0),4,4,6);R(31,10-(mode==='attack'?f:0),2,2,27);
   R(11,22,4,5,13);R(17,19,2,3,6);
  }else{
   const knight=id==='knight',archer=id==='archer',mid=knight?19:archer?3:5,hi=knight?21:archer?4:7;
   P([[10,15],[25,14],[29,28],[25,34],[9,32],[7,25]],1);P([[11,16],[24,15],[27,28],[24,32],[10,30],[9,25]],knight?2:archer?15:3);
   const stride=mode==='walk'?f%2*2:0;
   for(let i=0;i<2;i++){let x=13+i*8,y=27+(i===0?stride:2-stride);R(x-1,y,7,6,1);R(x,y,5,4,mid);R(x,y+3,5,1,hi);}
   P([[10,15],[15,12],[24,12],[29,16],[25,26],[14,26]],1);P([[12,16],[16,14],[23,14],[26,17],[24,24],[15,24]],mid);
   if(!knight&&!archer){for(let i=0;i<3;i++){R(14,17+i*3,10,1,7);R(18,17+i*3,2,2,1);}R(17,23,4,3,6);}
   else{R(14,16,10,2,hi);R(15,20,8,4,mid);R(17,22,5,1,hi);}
   if(knight){P([[9,15],[13,12],[16,17],[13,21],[8,20]],20);P([[23,13],[29,12],[32,16],[30,21],[25,20]],20);}
   P([[12,7],[16,3],[23,3],[28,8],[27,14],[23,17],[15,16],[11,12]],1);
   P([[14,7],[17,5],[23,5],[26,9],[25,13],[22,15],[15,14],[13,11]],archer?3:knight?20:6);
   R(15,10,4,2,1);R(22,10,3,2,1);R(16,10,2,1,knight?10:archer?17:9);R(23,10,1,1,knight?10:archer?17:9);R(19,13,3,1,knight?21:5);
   if(archer){const pull=mode==='attack'?[0,4,1,0][f]:0;L(28,9,33,14,24,2);L(33,14,34,20,24,2);L(34,20,31,28,24,2);L(31,28,27,30,24,2);L(28,9,27-pull,19,6);L(27-pull,19,27,30,6);if(mode==='attack')L(23-pull,19,37,19,7);R(29,19,3,2,5);}
   else{const pose=mode==='attack'?[[28,23,31,7],[27,21,20,3],[30,23,36,22],[29,23,34,11]][f]:[28,23,31,7];const [a,b,c,d]=pose;L(a,b,c,d,1,4);L(a,b,c,d,knight?21:5,2);L(a,b,c,d,knight?22:6);R(a-2,b-2,5,4,24);R(8,19,4,5,hi);}
  }
  if(mode==='hurt'&&f===1){R(17,15,2,2,10);R(23,20,2,1,9);}
 }
 const u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255],crc=bytes=>{let c=0xffffffff;for(const v of bytes){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
 const chunk=(name,data)=>{const d=[...name].map(c=>c.charCodeAt(0)).concat([...data]);return [...u32(data.length),...d,...u32(crc(d))];};
 const raw=[];for(let y=0;y<H;y++){raw.push(0);for(let x=0;x<W;x++)raw.push(px[y*W+x]);}
 const z=[0x78,0x01];for(let i=0;i<raw.length;i+=65535){let b=raw.slice(i,i+65535),n=b.length;z.push(i+n===raw.length?1:0,n&255,n>>>8,(~n)&255,((~n)>>>8)&255,...b);}
 let a=1,b=0;for(const v of raw){a=(a+v)%65521;b=(b+a)%65521;}z.push(...u32((b<<16)|a));
 const pal=colors.flatMap(c=>[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]);
 const png=[137,80,78,71,13,10,26,10,...chunk('IHDR',[...u32(W),...u32(H),8,3,0,0,0]),...chunk('PLTE',pal),...chunk('tRNS',colors.map((_,i)=>i===0?0:i===26?95:255))];
 // avoid spreading a large array as call arguments
 png.push(...chunk('IDAT',z.slice(0,60000)));for(let i=60000;i<z.length;i+=60000)png.push(...chunk('IDAT',z.slice(i,i+60000)));png.push(...chunk('IEND',[]));
 const frames={};for(let y=0;y<7;y++)for(let x=0;x<20;x++)frames[ids[y]+'-'+clips[x>>2]+'-'+x%4]={frame:{x:x*S,y:y*S,w:S,h:S},rotated:false,trimmed:false,spriteSourceSize:{x:0,y:0,w:S,h:S},sourceSize:{w:S,h:S}};
 return {png,atlas:{frames,meta:{app:'Golzdov original bestiary generator',version:'1',image:'bestiary.png',format:'RGBA8888',size:{w:W,h:H},scale:'1'}}};
}
const fs=require('node:fs'),path=require('node:path');const dir=path.resolve(__dirname,'../phaser-src/public/art');fs.mkdirSync(dir,{recursive:true});const {png,atlas}=makeBestiary();fs.writeFileSync(path.join(dir,'bestiary.png'),Buffer.from(png));fs.writeFileSync(path.join(dir,'bestiary.json'),JSON.stringify(atlas,null,2)+'\n');
