/* P6F.2d — reactive final boss, one action per turn, deterministic telegraphs. */
import {politicsProjection} from './preview-politics.js';
export const SCRIBE_PATTERNS=Object.freeze({
 word:Object.freeze({name:'Palavra Proibida',symbol:'名',color:'#ffad92'}),
 decree:Object.freeze({name:'Decreto da Corte',symbol:'§',color:'#e6a0ba'}),
 root:Object.freeze({name:'Raiz Usurpada',symbol:'根',color:'#9cd6ae'}),
 claim:Object.freeze({name:'Nome Reclamado',symbol:'名',color:'#ff8fba'}),
 light:Object.freeze({name:'Luz Fraturada',symbol:'光',color:'#edcd94'})
});
const host=typeof window!=='undefined'?window:globalThis;
const d=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const same=(a,b)=>!!a&&!!b&&a.x===b.x&&a.y===b.y;
const point=p=>p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>0&&p.x<34&&p.y>0&&p.y<34;
const walk=(run,p)=>point(p)&&run.map[p.y*35+p.x]===1;
const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
export const scribeOptIn=(search='')=>new URLSearchParams(search).get('authored')==='12';
export const isReactiveScribe=(run,e)=>run?.scribeVersion===1&&e?.type==='boss'&&run.floor===5;
export function scribeProfile(run){
 const p=politicsProjection(run);if(run.scribeVersion!==1||!p)return null;
 const r=p.relations,relics=run.hero.relics||[],omen=relics.includes('omen'),rune=relics.includes('rune');
 const preserved=run.roomEventHistory.some(h=>['restore','record','testify','witness','preserve'].includes(h.choice));
 const liberated=run.roomEventHistory.some(h=>h.id==='shadowless-prisoner'&&h.choice==='release');
 const pattern=p.debt>=3||omen?'claim':rune||r.yokai>=1?'root':r.court>=1||r.resistance>=1?'decree':'light';
 const lines=[];
 if(r.court>=1)lines.push('A Corte reconhece seus serviços. Seu nome ainda lhe pertence?');
 if(r.resistance>=1||liberated)lines.push('Você rompeu a ordem dos registros. A Corte não esquece.');
 if(r.yokai>=1||rune)lines.push('A Palavra Antiga não lhe dá o direito de possuir o mundo.');
 if(preserved)lines.push('Os testemunhos que você preservou ainda ressoam no osso.');
 if(p.debt>0)lines.push('Sua Dívida do Nome é '+p.debt+'/6.');
 if(omen)lines.push('O Nome Roubado denuncia seu portador.');
 if(!lines.length)lines.push('Nenhum registro me diz a quem pertence sua palavra.');
 return {pattern,debt:p.debt,power:p.bonus+(omen?1:0),lines};
}
export function scribeStep(run,e,ctx){
 if(!isReactiveScribe(run,e)||run.over||run.hero.hp<=0||e.hp<=0)return null;
 const p=run.hero;let s=run.scribeState;
 if(s?.warning){
  const w=s.warning;s.warning=null;s.readyTurn=run.turn+2;
  if(e.stun>0||e.root>0){if(e.stun>0)e.stun--;else e.root--;return {kind:'interrupted',pattern:w.pattern};}
  const hit=w.turn===run.turn-1&&w.cells.some(q=>same(q,p))&&ctx.lineClear(e.x,e.y,p.x,p.y);
  return {kind:hit?'strike':'evaded',pattern:w.pattern,damage:(w.phase===1?9:12)+w.power};
 }
 if(e.stun>0||e.root>0)return null;
 if(s&&run.turn<s.readyTurn)return {kind:'recover'};
 if(d(e,p)<1||d(e,p)>3||!ctx.lineClear(e.x,e.y,p.x,p.y)||!ctx.lineClear(p.x,p.y,e.x,e.y)||
  !host.GolzdovNavigation.visibleCells(run.map,35,35,p).has(e.y*35+e.x))return null;
 const profile=scribeProfile(run),phase=e.hp*2<=e.maxhp?2:1,pattern=phase===1?'word':profile.pattern;
 const anchor={x:p.x,y:p.y},cells=[anchor];
 const dx=p.x-e.x,dy=p.y-e.y,forward=Math.abs(dx)>=Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)];
 const side=[-forward[1],forward[0]],back=[-forward[0],-forward[1]];
 const offsets=pattern==='decree'?[forward]:pattern==='root'?[side,[-side[0],-side[1]]]:pattern==='claim'?[forward,side]:pattern==='light'?[back]:[];
 const escapes=dirs.map(([x,y])=>({x:p.x+x,y:p.y+y})).filter(q=>walk(run,q)&&!ctx.enemyAt(q.x,q.y));
 if(!escapes.length)return null;
 for(const [x,y] of offsets){
  const q={x:p.x+x,y:p.y+y};
  if(walk(run,q)&&!same(q,e)&&ctx.lineClear(p.x,p.y,q.x,q.y)&&escapes.some(z=>!cells.some(c=>same(c,z))&&!same(q,z)))cells.push(q);
 }
 const first=!s;
 if(first)s=run.scribeState={readyTurn:run.turn,warning:null};
 s.warning={turn:run.turn,phase,pattern,power:profile.power,anchor,cells};
 return {kind:'charge',pattern,phase,power:profile.power,lines:first?profile.lines:[]};
}
export function scribeWarnings(run,visible){
 const w=run.scribeState?.warning,e=run.enemies.find(q=>isReactiveScribe(run,q)&&q.hp>0);
 return e&&w?.turn===run.turn&&visible.has(e.y*35+e.x)?w.cells.filter(p=>visible.has(p.y*35+p.x)):[];
}
export function scribeThreat(run,e){
 if(!isReactiveScribe(run,e))return null;
 const w=run.scribeState?.warning;
 if(w?.turn===run.turn)return 'ATAQUE ANUNCIADO: '+SCRIBE_PATTERNS[w.pattern].name+' · '+((w.phase===1?9:12)+w.power)+' dano bruto. Saia das células marcadas ou interrompa o ritual.';
 return 'Fase '+(e.hp*2<=e.maxhp?'II':'I')+' · '+(e.hp*2<=e.maxhp?SCRIBE_PATTERNS[scribeProfile(run).pattern].name:'Palavra Proibida')+'.';
}
export function finishScribe(run,e){if(isReactiveScribe(run,e)&&run.scribeState)run.scribeState.warning=null;}
export function validScribeState(run){
 if(run.scribeVersion===undefined)return run.scribeState===undefined;
 if(run.scribeVersion!==1||run.politicsVersion!==1)return false;
 const s=run.scribeState;if(s===null)return true;
 if(run.floor!==5||!s||!Number.isSafeInteger(s.readyTurn)||s.readyTurn<0||s.readyTurn>run.turn+2)return false;
 const e=run.enemies.find(q=>q.type==='boss'&&q.hp>0);
 if(!e)return !!run.bossDown&&s.warning===null;
 const w=s.warning;if(w===null)return true;
 if(run.bossDown||!w||!Number.isSafeInteger(w.turn)||w.turn<0||w.turn>run.turn||
  ![1,2].includes(w.phase)||!Object.hasOwn(SCRIBE_PATTERNS,w.pattern)||(w.phase===1)!==(w.pattern==='word')||
  !Number.isInteger(w.power)||w.power<0||w.power>4||!walk(run,w.anchor)||d(e,w.anchor)>3||
  !Array.isArray(w.cells)||w.cells.length<1||w.cells.length>(w.phase===1?1:['root','claim'].includes(w.pattern)?3:2)||
  !same(w.cells[0],w.anchor)||w.cells.some(p=>!walk(run,p)||d(p,w.anchor)>1||same(p,e)))return false;
 return new Set(w.cells.map(p=>p.y*35+p.x)).size===w.cells.length;
}
