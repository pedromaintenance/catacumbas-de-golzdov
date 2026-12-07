'use strict';
// Recompress existing IDAT scanlines losslessly. Preserve every other PNG chunk.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),assert=require('node:assert/strict');
function crc32(bytes){let c=0xffffffff;for(const v of bytes){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
function chunk(type,data){const result=Buffer.alloc(data.length+12);result.writeUInt32BE(data.length,0);result.write(type,4,4,'ascii');data.copy(result,8);result.writeUInt32BE(crc32(result.subarray(4,8+data.length)),8+data.length);return result;}
function chunks(png){assert.ok(png.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])));const result=[];for(let p=8;p<png.length;){assert.ok(p+12<=png.length);const n=png.readUInt32BE(p);assert.ok(p+12+n<=png.length);const type=png.toString('ascii',p+4,p+8),data=png.subarray(p+8,p+8+n);assert.equal(crc32(png.subarray(p+4,p+8+n)),png.readUInt32BE(p+8+n));result.push({type,data,raw:png.subarray(p,p+12+n)});p+=12+n;}return result;}
function scanlines(png){return zlib.inflateSync(Buffer.concat(chunks(png).filter(c=>c.type==='IDAT').map(c=>c.data)));}
function recompressPng(png){
 const list=chunks(png),raw=scanlines(png),packed=zlib.deflateSync(raw,{level:9}),out=[png.subarray(0,8)];let inserted=false;
 for(const c of list){if(c.type==='IDAT'){if(!inserted){out.push(chunk('IDAT',packed));inserted=true;}}else out.push(c.raw);}
 const result=Buffer.concat(out);assert.ok(scanlines(result).equals(raw));return result.length<png.length?result:png;
}
function optimizeArt(dist){const dir=path.join(dist,'art');if(!fs.existsSync(dir))return [];const report=[];
 for(const name of fs.readdirSync(dir).filter(n=>n.endsWith('.png')).sort()){const file=path.join(dir,name),before=fs.readFileSync(file),after=recompressPng(before);if(after.length<before.length)fs.writeFileSync(file,after);report.push({name,before:before.length,after:after.length});}return report;}
module.exports={recompressPng,scanlines,chunks,optimizeArt};
