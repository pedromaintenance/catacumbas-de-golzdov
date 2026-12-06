'use strict';
function makeScribe(){
 const S=56,W=224,H=336,px=new Uint8Array(W*H),clips=['idle','walk','attack','forbidden','hurt','death'],colors=['000000','15111c','2b2030','493044','73394e','a75c72','d78b9c','ead2c0','b8a7a1','67576d','90768d','e0b17b','94704e','f0d6a5','a26abe','d6a4f0','f5c5de','3b253e','715f67','332331'];
 for(let row=0;row<6;row++)for(let f=0;f<4;f++){
 const mode=clips[row],ox=f*S,oy=row*S;
 const p=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<S&&y>=0&&y<S)px[(oy+y)*W+ox+x]=c;};
 const rect=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)p(x+i,y+j,c);};
 const poly=(pts,c)=>{for(let y=0;y<S;y++)for(let x=0;x<S;x++){let inShape=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){let [a,b]=pts[i],[d,e]=pts[j];if((b>y+.5)!==(e>y+.5)&&x+.5<(d-a)*(y+.5-b)/(e-b)+a)inShape=!inShape;}if(inShape)p(x,y,c);}};
 const line=(a,b,d,e,c,t=1)=>{let n=Math.max(Math.abs(d-a),Math.abs(e-b),1);for(let i=0;i<=n;i++)rect(Math.round(a+(d-a)*i/n)-Math.floor(t/2),Math.round(b+(e-b)*i/n)-Math.floor(t/2),t,t,c);};
 for(let y=-4;y<=4;y++)for(let x=-19;x<=19;x++)if(x*x/361+y*y/16<=1)p(28+x,49+y,19);
 if(mode==='death'&&f>=2){poly([[5,43],[16,36],[28,41],[42,38],[50,46],[46,51],[10,51]],1);poly([[9,43],[17,39],[28,43],[38,40],[45,47],[12,49]],4);rect(32,39,9,8,8);rect(34,41,5,3,1);line(10,48,45,35,12,2);rect(43,33,5,4,11);if(f===3){rect(17,48,6,1,5);rect(29,49,4,1,5);}continue;}
 const bob=mode==='idle'?[0,-1,-1,0][f]:mode==='walk'?[0,-2,0,-1][f]:mode==='hurt'?[0,2,1,0][f]:mode==='death'?f*5:0;
 const lean=mode==='hurt'?[-1,-3,-1,0][f]:mode==='death'?-f*4:0;
 const R=(x,y,w,h,c)=>rect(x+lean,y+bob,w,h,c),P=(pts,c)=>poly(pts.map(([x,y])=>[x+lean,y+bob]),c),L=(a,b,d,e,c,t=1)=>line(a+lean,b+bob,d+lean,e+bob,c,t);
 // tall, faceless funerary hood and layered robes
 P([[18,16],[38,16],[44,29],[48,46],[37,50],[28,47],[17,51],[8,46],[12,29]],1);
 P([[19,18],[37,18],[42,29],[45,45],[36,48],[28,45],[18,49],[11,45],[14,29]],4);
 P([[19,21],[26,20],[22,40],[17,46],[14,44]],5);P([[32,20],[37,23],[40,43],[35,46],[29,43]],3);
 L(26,23,24,46,12,2);L(31,23,33,45,11,2);R(20,30,16,2,12);R(26,30,4,2,13);
 P([[16,12],[20,5],[28,1],[36,5],[40,13],[38,22],[18,22]],1);
 P([[18,12],[22,6],[28,3],[34,6],[38,13],[36,20],[20,20]],9);
 P([[21,10],[28,6],[35,10],[35,17],[28,20],[21,17]],7);
 P([[23,12],[28,9],[33,12],[33,17],[28,18],[23,17]],8);
 R(25,13,6,5,1);R(27,12,2,2,6);R(27,16,2,1,6);L(20,9,23,5,11);L(36,9,33,5,11);R(27,3,2,3,13);
 // sleeves, open book, pen/staff
 P([[13,21],[19,21],[23,29],[18,35],[10,32]],1);P([[14,23],[18,23],[21,29],[17,32],[12,30]],5);
 P([[37,21],[43,23],[46,32],[39,35],[34,29]],1);P([[38,23],[42,25],[44,30],[39,32],[36,29]],5);
 const hand=mode==='forbidden'?[29,27,23,26][f]:mode==='attack'?[29,22,31,28][f]:29;
 P([[10,hand],[19,hand-2],[28,hand+1],[37,hand-2],[42,hand],[40,hand+9],[28,hand+11],[17,hand+8],[10,hand+9]],1);
 P([[12,hand+1],[20,hand],[28,hand+3],[28,hand+9],[18,hand+6],[12,hand+7]],7);
 P([[28,hand+3],[36,hand],[40,hand+1],[38,hand+7],[28,hand+9]],8);
 L(28,hand+2,28,hand+9,12);for(let i=0;i<3;i++){R(15,hand+2+i*2,5,1,mode==='forbidden'?14:9);R(32,hand+2+i*2,5,1,mode==='forbidden'?14:9);}
 const tip=mode==='attack'?[6,2,19,9][f]:7;L(45,46,45,tip,1,3);L(45,46,45,tip,12,2);P([[45,tip-3],[49,tip],[45,tip+4],[41,tip]],11);R(45,tip,1,2,13);
 // orbiting glyph fragments within the atlas; forbidden cast brightens and changes shape
 const count=mode==='forbidden'?6:3;
 for(let i=0;i<count;i++){const q=i*Math.PI*2/count+f*.23,rad=mode==='forbidden'?21:19,x=28+Math.cos(q)*rad,y=22+Math.sin(q)*rad*.72;
 const c=mode==='forbidden'?(f===2?16:15):10;line(x-2,y,x+2,y,c);line(x,y-2,x,y+2,c);if(mode==='forbidden'&&f>0)rect(Math.round(x+2),Math.round(y+2),2,1,14);}
 if(mode==='hurt'&&f===1){R(22,17,3,2,6);R(34,39,3,1,6);}
 if(mode==='walk'){R(19+f%2*3,46,6,3,2);R(31-f%2*3,46,6,3,2);}
 }
 const u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255],crc=bytes=>{let c=0xffffffff;for(const v of bytes){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
 const chunk=(name,data)=>{const d=[...name].map(c=>c.charCodeAt(0)).concat([...data]);return [...u32(data.length),...d,...u32(crc(d))];};
 const raw=[];for(let y=0;y<H;y++){raw.push(0);for(let x=0;x<W;x++)raw.push(px[y*W+x]);}
 const z=[0x78,0x01];for(let i=0;i<raw.length;i+=65535){const b=raw.slice(i,i+65535),n=b.length;z.push(i+n===raw.length?1:0,n&255,n>>>8,(~n)&255,((~n)>>>8)&255,...b);}
 let a=1,b=0;for(const v of raw){a=(a+v)%65521;b=(b+a)%65521;}z.push(...u32((b<<16)|a));
 const pal=colors.flatMap(c=>[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]);
 const png=[137,80,78,71,13,10,26,10,...chunk('IHDR',[...u32(W),...u32(H),8,3,0,0,0]),...chunk('PLTE',pal),...chunk('tRNS',colors.map((_,i)=>i===0?0:i===19?95:255))];for(let i=0;i<z.length;i+=60000)png.push(...chunk('IDAT',z.slice(i,i+60000)));png.push(...chunk('IEND',[]));
 const frames={};for(let y=0;y<6;y++)for(let x=0;x<4;x++)frames['boss-'+clips[y]+'-'+x]={frame:{x:x*S,y:y*S,w:S,h:S},rotated:false,trimmed:false,spriteSourceSize:{x:0,y:0,w:S,h:S},sourceSize:{w:S,h:S}};
 return {png,atlas:{frames,meta:{app:'Golzdov original Scribe atlas',version:'1',image:'scribe.png',format:'RGBA8888',size:{w:W,h:H},scale:'1'}}};
}
const fs=require('node:fs'),path=require('node:path');const dir=path.resolve(__dirname,'../phaser-src/public/art');fs.mkdirSync(dir,{recursive:true});const {png,atlas}=makeScribe();fs.writeFileSync(path.join(dir,'scribe.png'),Buffer.from(png));fs.writeFileSync(path.join(dir,'scribe.json'),JSON.stringify(atlas,null,2)+'\n');
