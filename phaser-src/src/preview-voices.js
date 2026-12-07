import {packCanGain} from './preview-pack.js';
/* P6F.2b: Ink branches for the four remaining encounters. Typed IDs/effects, bounded replay. */
import {Story} from 'inkjs';
import story0 from './narrative/shadowless-prisoner.generated.json' with {type:'json'};
import story1 from './narrative/root-offering.generated.json' with {type:'json'};
import story2 from './narrative/broken-oath.generated.json' with {type:'json'};
import story3 from './narrative/marrow-memory.generated.json' with {type:'json'};
import {guardianSpawn,summonGuardian,GUARDIAN_REWARD} from './preview-guardian.js';
const STORIES=Object.freeze({'shadowless-prisoner':story0,'root-offering':story1,'broken-oath':story2,'marrow-memory':story3});
const DATA={
  "shadowless-prisoner": {
    "entry": [
      "release",
      "inspect",
      "question",
      "skip"
    ],
    "inquiry": [
      "release",
      "testify",
      "question",
      "skip"
    ],
    "rules": {
      "release": {
        "cost": {
          "coins": 8
        },
        "benefit": {
          "potions": 1
        }
      },
      "question": {
        "cost": {
          "mana": 3
        },
        "benefit": {
          "coins": 9
        }
      },
      "testify": {
        "cost": {
          "mana": 2
        },
        "benefit": {
          "coins": 6
        }
      },
      "skip": {
        "cost": {},
        "benefit": {}
      }
    }
  },
  "root-offering": {
    "entry": [
      "vitality",
      "inspect",
      "clarity",
      "skip"
    ],
    "inquiry": [
      "vitality",
      "remember",
      "clarity",
      "skip"
    ],
    "rules": {
      "vitality": {
        "cost": {
          "coins": 10
        },
        "benefit": {
          "hp": 14
        }
      },
      "clarity": {
        "cost": {
          "potions": 1
        },
        "benefit": {
          "mana": 6,
          "hp": 6
        }
      },
      "remember": {
        "cost": {
          "coins": 4
        },
        "benefit": {
          "mana": 3,
          "hp": 4
        }
      },
      "skip": {
        "cost": {},
        "benefit": {}
      }
    }
  },
  "broken-oath": {
    "entry": [
      "blood",
      "inspect",
      "focus",
      "challenge",
      "skip"
    ],
    "inquiry": [
      "blood",
      "witness",
      "focus",
      "challenge",
      "skip"
    ],
    "rules": {
      "blood": {
        "cost": {
          "hp": 5
        },
        "benefit": {
          "coins": 15
        }
      },
      "focus": {
        "cost": {
          "mana": 5
        },
        "benefit": {
          "potions": 1
        }
      },
      "witness": {
        "cost": {
          "mana": 2
        },
        "benefit": {
          "coins": 6
        }
      },
      "skip": {
        "cost": {},
        "benefit": {}
      }
    }
  },
  "marrow-memory": {
    "entry": [
      "absorb",
      "inspect",
      "distill",
      "skip"
    ],
    "inquiry": [
      "absorb",
      "preserve",
      "distill",
      "skip"
    ],
    "rules": {
      "absorb": {
        "cost": {
          "hp": 6
        },
        "benefit": {
          "mana": 8
        }
      },
      "distill": {
        "cost": {
          "mana": 4
        },
        "benefit": {
          "coins": 12
        }
      },
      "preserve": {
        "cost": {
          "mana": 2
        },
        "benefit": {
          "coins": 6
        }
      },
      "skip": {
        "cost": {},
        "benefit": {}
      }
    }
  }
};
export const VOICE_IDS=Object.freeze(Object.keys(STORIES));
const known=id=>Object.hasOwn(STORIES,id);
export const voicesOptIn=(search='')=>new URLSearchParams(search).get('authored')==='10';
export const voiceEnabled=(run,id)=>run.voicesVersion===1&&known(id);
const pendingPath=p=>Array.isArray(p)&&(p.length===0||(p.length===1&&p[0]==='inspect'));
const terminalPath=(id,p)=>known(id)&&Array.isArray(p)&&((p.length===1&&DATA[id].entry.includes(p[0])&&p[0]!=='inspect')||(p.length===2&&p[0]==='inspect'&&DATA[id].inquiry.includes(p[1])));
const positive=new Set(['restore','record','release','testify','vitality','clarity','remember','blood','focus','witness','challenge','absorb','preserve']);
export function voiceMemory(run,floor=run.floor){
 // Latest meaningful earlier choice. Refusal and neutral exchanges do not erase it.
 const history=run.roomEventHistory.filter(h=>h.floor<floor).slice().sort((a,b)=>b.floor-a.floor);
 for(const h of history){if(h.choice==='erase')return 2;if(positive.has(h.choice))return 1;}
 return 0;
}
function read(s){
 const lines=[],tags=[];let n=0;
 while(s.canContinue){if(++n>32)throw Error('Ink voice line limit');lines.push(s.Continue().trim());tags.push(...(s.currentTags||[]));}
 return {text:lines.filter(Boolean).join('\n'),tags};
}
export function voiceReplay(id,path,mem=0){
 if(!known(id)||(!pendingPath(path)&&!terminalPath(id,path))||![0,1,2].includes(mem))throw Error('Ink voice invalid path');
 const s=new Story(STORIES[id]);s.variablesState.memory=mem;
 let stage='entry',node=read(s);
 const check=()=>{if(!node.tags.includes('stage:'+stage)||s.currentChoices.length!==DATA[id][stage].length)throw Error('Ink voice stage contract');};
 for(const choice of path){
  check();const i=DATA[id][stage].indexOf(choice);if(i<0)throw Error('Ink voice invalid choice');
  s.ChooseChoiceIndex(i);node=read(s);
  if(choice==='inspect')stage='inquiry';
  else{if(!node.tags.includes('outcome:'+choice)||s.currentChoices.length)throw Error('Ink voice outcome contract');return {text:node.text,outcome:choice,choices:[]};}
 }
 check();return {text:node.text,outcome:null,choices:s.currentChoices.map((c,i)=>({id:DATA[id][stage][i],title:c.text}))};
}
const labels={hp:'PV',mana:'foco',coins:'âmbar',potions:'poção(ões)'};
function amounts(hero,id,choice){
 const rule=DATA[id].rules[choice],actual=Object.fromEntries(Object.entries(rule.benefit).map(([k,n])=>[k,k==='hp'?Math.max(0,Math.min(n,hero.maxhp-hero.hp)):k==='mana'?Math.max(0,Math.min(n,hero.maxmana-hero.mana)):n]));
 const pay=Object.entries(rule.cost).every(([k,n])=>Number.isSafeInteger(hero[k])&&hero[k]>=n+(k==='hp'?1:0));
 const space=packCanGain(hero,(actual.potions||0)-(rule.cost.potions||0));
 return {rule,actual,pay,space,available:pay&&space&&(choice==='skip'||Object.values(actual).some(n=>n>0))};
}
export function voiceProjection(run){
 const id=run.pendingRoomEvent,p=run.voiceState?.pending;
 if(!voiceEnabled(run,id)||!pendingPath(p))return null;
 const state=voiceReplay(id,p,voiceMemory(run));
 return {...state,choices:state.choices.map(c=>{
  if(c.id==='inspect')return {...c,type:'ROOM_EVENT_CHOOSE',desc:'Examinar sem custo; abre nova decisão.',available:true};
  if(c.id==='challenge')return {...c,type:'ROOM_EVENT_CHOOSE',desc:'Invoca chefe opcional. Vitória: '+GUARDIAN_REWARD.xp+' XP e '+GUARDIAN_REWARD.gold+' âmbar.',available:!!guardianSpawn(run)};
  const a=amounts(run.hero,id,c.id),fmt=(o,s)=>Object.entries(o).map(([k,n])=>s+n+' '+labels[k]).join(' · ');
  return {...c,type:c.id==='skip'?'ROOM_EVENT_SKIP':'ROOM_EVENT_CHOOSE',desc:c.id==='skip'?'Encerra sem custo ou ganho.':fmt(a.rule.cost,'−')+' → '+fmt(a.actual,'+')+(a.available?'':a.space?' · Indisponível.':' · Mochila cheia.'),available:a.available};
 })};
}
export function resolveVoice(run,choice){
 const id=run.pendingRoomEvent,p=voiceProjection(run);
 if(!p)return {status:'room-event-unavailable'};
 if(!p.choices.some(c=>c.id===choice))return {status:'invalid-room-event-choice'};
 const path=[...run.voiceState.pending,choice],next=voiceReplay(id,path,voiceMemory(run));
 if(choice==='inspect'){run.voiceState.pending=path;return {status:'room-event-advanced',message:next.text};}
 if(choice==='challenge'){
  if(!summonGuardian(run))return {status:'room-event-unavailable'};
 }else{
  const a=amounts(run.hero,id,choice);
  if(!a.available)return {status:a.pay?'room-event-full':'room-event-insufficient'};
  for(const [k,n] of Object.entries(a.rule.cost))run.hero[k]-=n;
  for(const [k,n] of Object.entries(a.actual))run.hero[k]+=n;
 }
 run.voiceState.history.push({floor:run.floor,id,path});run.voiceState.pending=null;
 run.roomEventHistory.push({floor:run.floor,id,choice});run.pendingRoomEvent=null;
 return {status:'room-event-resolved',message:next.text};
}
export function voiceTerminalAllowed(run,id,choice){
 return voiceEnabled(run,id)&&choice!=='challenge'&&terminalPath(id,['inspect',choice]);
}
export function validVoiceState(run){
 if(run.voicesVersion===undefined)return run.voiceState===undefined;
 if(run.voicesVersion!==1||run.memoryVersion!==1||!run.voiceState||!Array.isArray(run.voiceState.history))return false;
 const s=run.voiceState,h=run.roomEventHistory.filter(x=>known(x.id));
 if(h.length!==s.history.length||h.length>5)return false;
 if(!s.history.every((x,i)=>x&&x.floor===h[i].floor&&x.id===h[i].id&&terminalPath(x.id,x.path)&&x.path.at(-1)===h[i].choice))return false;
 return known(run.pendingRoomEvent)?pendingPath(s.pending):s.pending===null;
}
