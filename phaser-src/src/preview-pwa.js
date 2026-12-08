/* P5A.1 — Instalação manual da preview. Não registra o SW do HTML clássico.
 * Este módulo não acessa run, RNG, histórico, nem realiza comandos de jogo.
 */
export function mobileLaunchEnabled(win,doc){
 const optIn=doc.documentElement?.dataset?.mobileLaunch==='1'||new URLSearchParams(win.location?.search||'').get('mobileLaunch')==='1';
 return optIn&&(win.matchMedia?.('(pointer: coarse)')?.matches===true||win.navigator?.maxTouchPoints>0)&&(win.screen?.width??win.innerWidth??0)<=1024;
}
export function installedDisplay(win){
 return win.navigator?.standalone===true||['standalone','fullscreen','minimal-ui'].some(mode=>win.matchMedia?.('(display-mode: '+mode+')')?.matches===true);
}
export function initPreviewPwa(win=window,doc=document){
 const install=doc.getElementById('install-preview');
 const status=doc.getElementById('pwa-status');
 const guide=doc.getElementById('pwa-guide');
 if(!install||!status||!guide)return null;
 const mobile=mobileLaunchEnabled(win,doc),panel=doc.getElementById('mobile-launch'),mobileInstall=doc.getElementById('mobile-install'),mobileGuide=doc.getElementById('mobile-install-guide');
 if(panel)panel.hidden=!mobile;
 let promptEvent=null;
 let installed=false;
 let registration=null;
 const setStatus=text=>{status.textContent=text;};
 const showGuide=()=>{
  guide.hidden=false;
  guide.textContent='Instalação manual: no Chrome/Edge, abra o menu ⋮ e escolha Instalar aplicativo; no Safari do iPhone, use Compartilhar → Adicionar à Tela de Início. Para jogar offline, visite a prévia online uma vez e depois recarregue.';
  if(mobileGuide){mobileGuide.hidden=false;mobileGuide.textContent='No Android, abra este link no Chrome → ⋮ → Instalar aplicativo ou Adicionar à tela inicial. No iPhone, abra no Safari → Compartilhar → Adicionar à Tela de Início. Depois, abra Golzdov pelo ícone criado.';}
 };
 const onPrompt=e=>{
  e.preventDefault();
  promptEvent=e;
  install.textContent='⬇ INSTALAR PRÉVIA';
  if(mobileInstall)mobileInstall.textContent='BAIXAR / INSTALAR JOGO';
  setStatus('Seu navegador permite instalar a preview.');
 };
 const onInstalled=()=>{
  installed=true;promptEvent=null;
  install.textContent='✓ PRÉVIA INSTALADA';
  install.disabled=true;guide.hidden=true;
  if(mobileInstall){mobileInstall.disabled=true;mobileInstall.textContent='JOGO INSTALADO';}
  if(panel)panel.hidden=true;
  setStatus('Preview instalada. A campanha clássica continua separada.');
 };
 const onClick=async()=>{
  if(installed)return;
  if(!promptEvent){showGuide();return;}
  const current=promptEvent;promptEvent=null;
  try{
   await current.prompt();
   const choice=await current.userChoice;
   if(choice?.outcome==='accepted')setStatus('Instalação aceita. Aguarde o navegador finalizar.');
   else {setStatus('Instalação dispensada. Você pode usar o menu do navegador.');showGuide();}
  }catch(_){showGuide();setStatus('Use a instalação manual do navegador.');}
 };
 install.addEventListener('click',onClick);
 mobileInstall?.addEventListener('click',onClick);
 win.addEventListener('beforeinstallprompt',onPrompt);
 win.addEventListener('appinstalled',onInstalled);
 if(installedDisplay(win))onInstalled();
 const nav=win.navigator;
 if(!win.isSecureContext||!nav?.serviceWorker){
  setStatus('Sem Service Worker neste navegador. A prévia segue jogável online.');
  return {registration:null};
 }
 setStatus('Preparando os arquivos da preview para uso offline…');
 const scope=new URL('./',win.location.href);
 const script=new URL('./sw.js',scope);
 // A URL está necessariamente sob /phaser/, e o scope explícito é o mesmo.
 nav.serviceWorker.register(script.href,{scope:scope.href,updateViaCache:'none'})
  .then(async reg=>{
   registration=reg;
   const waiting=()=>{if(reg.waiting&&nav.serviceWorker.controller)setStatus('Atualização pronta. Exporte seu save se desejar, feche todas as abas da prévia e abra novamente para atualizar.');};
   reg.addEventListener?.('updatefound',()=>{const worker=reg.installing;worker?.addEventListener?.('statechange',waiting);});
   await nav.serviceWorker.ready;
   setStatus(nav.serviceWorker.controller?
    'Arquivos da preview disponíveis offline. Teste desligando a internet e recarregando.':
    'Cache preparado. Recarregue esta página online para ativar o modo offline.');
   waiting();
  })
  .catch(()=>setStatus('Não foi possível preparar o offline. Jogue online e tente recarregar.'));
 nav.serviceWorker.addEventListener?.('controllerchange',()=>{
  setStatus('Modo offline ativo para a preview. O jogo clássico não foi alterado.');
 });
 return {get registration(){return registration;}};
}
