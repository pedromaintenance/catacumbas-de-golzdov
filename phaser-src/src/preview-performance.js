/* P6D.4 — bounded opt-in instrumentation, not gameplay state. */
export function performanceMode(search=''){
 const v=new URLSearchParams(search).get('perf');return v==='1'||v==='baseline'?v:'off';
}
export function setDataset(node,key,value,baseline=false){
 if(!node)return false;
 const text=String(value);
 if(!baseline&&node.dataset[key]===text)return false;
 node.dataset[key]=text;return true;
}
export function frameSummary(samples){
 const values=samples.filter(n=>Number.isFinite(n)&&n>0).sort((a,b)=>a-b);
 if(!values.length)return {frames:0,fps:0,p50:0,p95:0,p99:0};
 const q=p=>values[Math.min(values.length-1,Math.ceil(values.length*p)-1)];
 const round=n=>Math.round(n*100)/100;
 return {frames:values.length,fps:round(1000*values.length/values.reduce((a,b)=>a+b,0)),p50:round(q(.5)),p95:round(q(.95)),p99:round(q(.99))};
}
export function createPerformanceProbe(stage,output,mode){
 const enabled=mode!=='off',samples=new Float64Array(enabled?240:0),draws=new Float64Array(enabled?120:0);let index=0,count=0,di=0,dc=0,prev=null,next=0,totalDraws=0;
 const clear=()=>{prev=null;index=0;count=0;di=0;dc=0;next=0;};
 return {get enabled(){return enabled;},get baseline(){return mode==='baseline';},draw(ms){if(enabled&&Number.isFinite(ms)&&ms>=0){draws[di++%draws.length]=ms;dc=Math.min(dc+1,draws.length);totalDraws++;}},tick(time,blocked,quality,renderer){
  if(!enabled)return;
  if(blocked){if(prev!==null)clear();if(output&&output.textContent!=='PERF · PAUSADO')output.textContent='PERF · PAUSADO';return;}
  if(prev!==null&&time>prev){samples[index++%samples.length]=time-prev;count=Math.min(count+1,samples.length);}prev=time;
  if(time<next)return;next=time+1000;
  const result=frameSummary(Array.from(samples.slice(0,count))),map=Array.from(draws.slice(0,dc)).sort((a,b)=>a-b);
  const report={...result,draws:totalDraws,drawP95:map.length?Math.round(map[Math.ceil(map.length*.95)-1]*100)/100:0,quality,renderer};
  if(stage)setDataset(stage,'performance',JSON.stringify(report));
  if(output)output.textContent='PERF · '+renderer+' · '+quality+' · '+result.fps+' FPS · p95 '+result.p95+' ms · mapa '+report.drawP95+' ms';
 },destroy(){if(stage)delete stage.dataset.performance;if(output)output.hidden=true;}};
}
