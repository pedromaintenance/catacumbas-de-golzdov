/* P6F.2a — expedition-wide discoveries, derived narrative journal, no RNG/storage writes. */
import {authoredRoomInfo} from './preview-authored.js';
const events=Object.freeze({
 'erased-name':{title:'O Nome Riscado',choices:{restore:'Restaurou a inscrição.',record:'Registrou o testemunho.',erase:'Apagou a inscrição.',skip:'Deixou a inscrição intocada.'}},
 'shadowless-prisoner':{title:'O Prisioneiro sem Sombra',choices:{release:'Rompeu o selo.',question:'Interrogou o eco.',testify:'Copiou o testemunho.',skip:'Recusou o encontro.'}},
 'root-offering':{title:'A Oferenda da Raiz',choices:{vitality:'Ofereceu âmbar à Raiz.',clarity:'Derramou uma poção no osso.',remember:'Honrou o fundamento.',skip:'Recusou a oferenda.'}},
 'broken-oath':{title:'O Juramento Partido',choices:{blood:'Jurou pelo sangue.',focus:'Jurou pela palavra.',challenge:'Desafiou o Custódio.',witness:'Registrou o juramento.',skip:'Recusou o juramento.'}},
 'marrow-memory':{title:'A Memória da Medula',choices:{absorb:'Absorveu a lembrança.',distill:'Destilou o fragmento.',preserve:'Preservou a possibilidade.',skip:'Recusou a lembrança.'}}
});
const roomEvents=Object.freeze({'funerary-archive':'erased-name','sealed-prison':'shadowless-prisoner','root-sanctuary':'root-offering','bone-arena':'broken-oath','fractured-ossuary':'marrow-memory'});
const inside=(r,p)=>p.x>=r.x&&p.x<r.x+r.w&&p.y>=r.y&&p.y<r.y+r.h;
export function memoryOptIn(search=''){return new URLSearchParams(search).get('authored')==='9';}
export function recordDiscovery(run){
 if(run.memoryVersion!==1||run.over||run.memoryDiscoveries.some(d=>d.floor===run.floor))return false;
 const room=run.rooms.find(r=>r.authored&&inside(r,run.hero));
 if(!room||!authoredRoomInfo(room.authored))return false;
 run.memoryDiscoveries.push({floor:run.floor,room:room.authored,turn:run.turn});
 return true;
}
export function validMemoryState(run){
 if(run.memoryVersion===undefined)return run.memoryDiscoveries===undefined;
 if(run.memoryVersion!==1||run.narrativeVersion!==1||!Array.isArray(run.memoryDiscoveries)||run.memoryDiscoveries.length>5||!Number.isSafeInteger(run.turn)||run.turn<0)return false;
 let prevFloor=0,prevTurn=-1;
 for(const d of run.memoryDiscoveries){
  if(!d||!Number.isInteger(d.floor)||d.floor<=prevFloor||d.floor>run.floor||
   typeof d.room!=='string'||!authoredRoomInfo(d.room)||!Number.isSafeInteger(d.turn)||d.turn<prevTurn||d.turn<0||d.turn>run.turn||
   run.directorHistory.find(h=>h.floor===d.floor)?.room!==d.room)return false;
  prevFloor=d.floor;prevTurn=d.turn;
 }
 for(const h of run.roomEventHistory){
  if(!run.memoryDiscoveries.some(d=>d.floor===h.floor&&roomEvents[d.room]===h.id))return false;
 }
 if(run.pendingRoomEvent&&!run.memoryDiscoveries.some(d=>d.floor===run.floor&&roomEvents[d.room]===run.pendingRoomEvent))return false;
 return true;
}
export function memoryProjection(run){
 if(run.memoryVersion!==1)return null;
 const discoveries=run.memoryDiscoveries.map(d=>{
  const info=authoredRoomInfo(d.room),h=run.roomEventHistory.find(h=>h.floor===d.floor),ink=run.inkState.history.find(h=>h.floor===d.floor);
  const voice=run.voiceState?.history.find(h=>h.floor===d.floor);
  const event=h&&events[h.id],choice=event&&event.choices[h.choice];
  const pending=d.floor===run.floor&&run.pendingRoomEvent===roomEvents[d.room];
  return {floor:d.floor,turn:d.turn,room:d.room,title:info.name,description:info.desc,
   encounter:event?event.title:pending?events[run.pendingRoomEvent].title:null,
   decision:choice||null,investigated:!!(ink?.path[0]==='investigate'||voice?.path[0]==='inspect'||(pending&&(run.inkState.pending?.[0]==='investigate'||run.voiceState?.pending?.[0]==='inspect'))),
   status:h?'resolved':pending?'pending':'discovered'};
 });
 const g=run.guardianOutcome;
 const guardian=g?{floor:g.floor,title:'Custódio dos Juramentos Mortos',description:({active:'Desafio em andamento.',defeated:'O Custódio foi derrotado.',abandoned:'O desafio foi abandonado.'})[g.status]}:null;
 return {discoveries,guardian,decisions:discoveries.filter(d=>d.status==='resolved').length};
}
