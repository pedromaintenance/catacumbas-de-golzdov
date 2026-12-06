/* P6A.2: projeção somente visual, sem comandos nem persistência. */
export const REX_MODAL_IDS=['class-selection','talent-selection','item-selection','run-ending'];
export function rexHudEnabled(search=''){
 return new URLSearchParams(search).get('rexui')==='1';
}
export function readRexHud(doc){
 const raw=doc.getElementById('run-floor')?.textContent?.trim()||'';
 const floor=/^[1-5]\s*\/\s*5$/.test(raw)?raw.replace(/\s/g,''):'';
 const modal=REX_MODAL_IDS.some(id=>{
  const element=doc.getElementById(id);
  return element&&!element.classList.contains('hidden');
 });
 return {text:floor?'ESTRATO '+floor:'',visible:!!floor&&!modal&&!doc.getElementById('settings-dialog')?.open&&!doc.getElementById('entry-dialog')?.open};
}
