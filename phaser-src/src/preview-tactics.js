/* P6E.2c — opt-in tactics, one action per enemy turn, no extra RNG. */
const ROLES=Object.freeze({guard:'bastion',knight:'bastion',archer:'skirmisher',kappa:'disruptor',specter:'disruptor'});
export const TACTICAL_ROLES=Object.freeze({
 bastion:Object.freeze({label:'BASTIÃO',description:'Ocupa uma rota de aproximação a um aliado próximo.'}),
 skirmisher:Object.freeze({label:'ESCARAMUÇADOR',description:'Recua uma célula quando encurralado, sem atacar no mesmo turno.'}),
 disruptor:Object.freeze({label:'PERTURBADOR',description:'Pode drenar 1 foco a distância curta em vez de atacar.'})
});
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
export function tacticsOptIn(search=''){return new URLSearchParams(search).get('authored')==='4';}
export function tacticalRole(run,enemy){
 return run?.tacticsVersion===1&&Object.hasOwn(ROLES,enemy?.type)?ROLES[enemy.type]:null;
}
export function validTacticsState(run){
 if(run.tacticsVersion===undefined)return run.enemies.every(e=>e&&e.tacticalReadyTurn===undefined);
 if(run.tacticsVersion!==1||run.roomEventsVersion!==1)return false;
 return run.enemies.every(e=>e&&(e.tacticalReadyTurn===undefined||
  (Object.hasOwn(ROLES,e.type)&&Number.isSafeInteger(e.tacticalReadyTurn)&&e.tacticalReadyTurn>=0&&
   Number.isSafeInteger(run.turn)&&e.tacticalReadyTurn<=run.turn+4)));
}
export function planTacticalAction(run,e,{walkable,lineClear,enemyAt}){
 const role=tacticalRole(run,e),p=run.hero;
 if(!role||run.over||p.hp<=0||e.hp<=0||e.stun>0||e.root>0||(e.tacticalReadyTurn??0)>run.turn)return null;
 const d=distance(e,p);
 if(d<1||d>5||!lineClear(e.x,e.y,p.x,p.y))return null;
 const choices=dirs.map(([dx,dy])=>({x:e.x+dx,y:e.y+dy}))
  .filter(q=>walkable(q.x,q.y)&&distance(q,p)>0&&!enemyAt(q.x,q.y));
 if(role==='skirmisher'&&d<=2){
  const q=choices.find(q=>distance(q,p)>d&&distance(q,p)<=4&&lineClear(q.x,q.y,p.x,p.y));
  if(q)return {kind:'retreat',role,to:q,cooldown:3};
 }
 if(role==='bastion'&&d>=2){
  // A valid screening tile lies on a shortest orthogonal route to a vulnerable ally.
  // Occupancy blocks movement, not ranged attacks. Do not imply damage interception.
  const allies=run.enemies.filter(a=>a.id!==e.id&&a.hp>0&&['archer','kappa','specter'].includes(a.type)&&
   distance(a,e)<=3&&distance(a,p)>d).sort((a,b)=>distance(a,e)-distance(b,e)||a.id-b.id);
  const screen=(q,a)=>distance(q,a)<=2&&distance(q,p)>=1&&
   distance(q,p)+distance(q,a)===distance(p,a)&&lineClear(q.x,q.y,a.x,a.y);
  for(const a of allies){
   if(screen(e,a))return {kind:'hold',role,cooldown:3};
   const q=choices.find(q=>screen(q,a)&&lineClear(q.x,q.y,p.x,p.y));
   if(q)return {kind:'screen',role,to:q,cooldown:3};
  }
 }
 if(role==='disruptor'&&d>=2&&d<=3&&p.mana>0)
  return {kind:'drain',role,amount:1,cooldown:4};
 return null;
}
// Return null for normal AI; otherwise this replaces, never adds to, its action.
export function executeTacticalAction(run,e,ctx){
 const plan=planTacticalAction(run,e,ctx);
 if(!plan)return null;
 if(plan.to){e.x=plan.to.x;e.y=plan.to.y;}
 if(plan.kind==='drain')run.hero.mana=Math.max(0,run.hero.mana-plan.amount);
 if(e.cd>0)e.cd--;
 e.tacticalReadyTurn=run.turn+plan.cooldown;
 return plan;
}
