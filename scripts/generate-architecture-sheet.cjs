'use strict';
// Original seamless masonry textures for the five strata.
function makeArchitecture(){
 const S=96,W=S,H=S*10,px=new Uint8Array(W*H);
 const themes=[
 ['2a262a','302c30','353033','3c3537','211e23','18171d','55494a','655653','71615b','82716a','3e3439','29242a','84786a','4d4544','6b6059','28262b'],
 ['24292e','2b3035','32383d','3a4248','1d2228','171c23','465057','56636a','65757c','78858b','333d45','242b33','718993','4a6269','657c85','29333b'],
 ['30262b','382b30','403036','48363a','241d24','1a171e','61454b','725158','84616a','95717a','4c363e','352830','a36167','6a4448','8e5159','32242b'],
 ['302b29','38322e','413a34','494038','251f20','1c191c','5e5350','72645a','827361','95866d','48403d','302b2b','a18b65','716049','877457','302929'],
 ['2c252f','342b39','3b3042','47374b','241d2b','1a1721','51434f','64516a','75607b','89718b','3e3348','2b2434','966d99','665071','81618a','30243a']
 ];
 const palette=themes.flat();
 const hash=(x,y,s)=>{let n=(Math.imul(x+177,73856093)^Math.imul(y+311,19349663)^Math.imul(s+7,83492791))>>>0;n^=n>>>13;n=Math.imul(n,1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
 const mod=(n,m)=>(n%m+m)%m;
 for(let f=0;f<5;f++)for(let wall=0;wall<2;wall++){
  const row=f*2+wall;
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
   // Pattern wraps at 96, but masonry is staggered and unrelated to the 32px cell.
   const yy=mod(y+(wall?5:7),96), band=wall?Math.floor(yy/12):Math.floor(yy/16);
   const bh=wall?12:16, bw=wall?24:48;
   const xx=mod(x+(band%2?bw/2:0)+((band*7)%bw),96), dx=xx%bw,dy=yy%bh;
   const block=hash(Math.floor(xx/bw),band,f+wall*9),grain=hash(x,y,row+23);
   let c=wall?6+Math.floor(block*3):Math.floor(block*3);
   // Thin broken seams, weathered edges and low-contrast mineral variation.
   if(dy===0||dx===0)c=wall?10:4;
   else if(dy===1||dx===1)c=wall?8:2;
   else if(dy===bh-1)c=wall?11:4;
   else if(grain>.92)c=wall?9:3;
   else if(grain<.045)c=wall?10:4;
   // Corrosion bands and organic veining, periodic in both coordinates.
   const vein=Math.sin((x+f*9)*Math.PI/24+Math.sin(y*Math.PI/24)*1.8)+Math.cos((y+f*13)*Math.PI/16);
   const patch=Math.sin(x*Math.PI/48+f)*Math.cos(y*Math.PI/24-f*.7);
   if(dy>2&&dx>2&&dy<bh-1){
    if(f===1&&patch>.63&&grain>.35)c=13;
    if(f===2&&vein>1.77)c=grain>.55?12:13;
    if(f===3&&patch>.8&&grain>.55)c=13;
    if(f===4&&vein>1.85)c=grain>.68?14:13;
    if(f===0&&patch<-.81&&grain>.7)c=13;
   }
   px[(row*S+y)*W+x]=f*16+c;
  }
 }
 const u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255],crc=bytes=>{let c=0xffffffff;for(const v of bytes){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
 const chunk=(name,data)=>{const d=[...name].map(c=>c.charCodeAt(0)).concat([...data]);return [...u32(data.length),...d,...u32(crc(d))];};
 const raw=[];for(let y=0;y<H;y++){raw.push(0);for(let x=0;x<W;x++)raw.push(px[y*W+x]);}
 const z=[0x78,1];for(let i=0;i<raw.length;i+=60000){const b=raw.slice(i,i+60000),n=b.length;z.push(i+n===raw.length?1:0,n&255,n>>>8,(~n)&255,((~n)>>>8)&255,...b);}
 let a=1,b=0;for(const v of raw){a=(a+v)%65521;b=(b+a)%65521;}z.push(...u32((b<<16)|a));
 const pal=palette.flatMap(c=>[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]);
 const png=[137,80,78,71,13,10,26,10,...chunk('IHDR',[...u32(W),...u32(H),8,3,0,0,0]),...chunk('PLTE',pal)];for(let i=0;i<z.length;i+=60000)png.push(...chunk('IDAT',z.slice(i,i+60000)));png.push(...chunk('IEND',[]));return png;
}
const fs=require('node:fs'),path=require('node:path');const dir=path.resolve(__dirname,'../phaser-src/public/art');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'architecture.png'),Buffer.from(makeArchitecture()));
