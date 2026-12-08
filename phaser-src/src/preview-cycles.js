/* P6G.6.1 — preparation only; no storage or simulation RNG access. */
export const cyclesEnabled=(search='')=>{const q=new URLSearchParams(search);return q.get('authored')==='18'&&q.get('cycles')==='1';};
export function parseExpeditionSeed(value){
 if(typeof value==='number')return Number.isInteger(value)&&value>0&&value<=0xffffffff?value:null;
 const s=String(value??'').trim();
 if(!/^(?:[0-9]{1,10}|0x[0-9a-f]{1,8})$/i.test(s))return null;
 const n=Number(s);return Number.isInteger(n)&&n>0&&n<=0xffffffff?n:null;
}
export const formatExpeditionSeed=seed=>'0x'+seed.toString(16).toUpperCase().padStart(8,'0');
export function randomExpeditionSeed(cryptoSource=globalThis.crypto){
 const n=new Uint32Array(1);cryptoSource.getRandomValues(n);return n[0]||1;
}
export function preparationSeed(search,requested=null,generate=randomExpeditionSeed){
 return parseExpeditionSeed(requested)??parseExpeditionSeed(new URLSearchParams(search).get('seed'))??generate();
}
export const latestExpeditionSeed=meta=>(meta?.records||[]).map(r=>parseExpeditionSeed(r.seed)).find(n=>n!==null)??null;
