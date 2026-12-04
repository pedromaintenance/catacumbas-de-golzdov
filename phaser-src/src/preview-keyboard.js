/* P6B.1a: keyboard presentation/dispatch only. Modal priority is owned by scene. */
export const KEY_ACTIONS=Object.freeze({
 ' ':'attack',q:'skill0',e:'skill1','1':'wait','2':'potion','3':'interact','4':'settings',
 f:'attack',enter:'attack','.':'wait',h:'potion',p:'potion',r:'settings',
 arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right'
});
const directions=new Set(['up','down','left','right']);
export function keyboardAction(key,repeat=false){
 const action=KEY_ACTIONS[key];
 return action&&(!repeat||directions.has(action))?action:null;
}
export function ignoreGameKey(event){
 return event.isComposing||event.ctrlKey||event.metaKey||event.altKey;
}
