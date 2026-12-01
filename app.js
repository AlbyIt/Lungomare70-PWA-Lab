'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(ua);
  const embedded = /FBAN|FBAV|Instagram|WhatsApp|Booking|; wv\)/i.test(ua);
  const media = matchMedia('(display-mode: standalone)');
  const base = new URL('./', location.href);
  let promptEvent = null, registration = null, confirmed = false, busy = false, checkId = 0, status = '';
  const preparationTimeout = setTimeout(() => { $('offline-status').textContent = 'Preparazione offline non ancora confermata. Mantieni la connessione e riapri la prova in Safari o Chrome.'; }, 25000);
  const standalone = () => media.matches || navigator.standalone === true;
  function render() {
    $('install-area').hidden = standalone() || confirmed;
    $('install').disabled = busy;
    $('install').textContent = promptEvent || ios ? 'Installa l’app' : 'Apri o installa l’app';
    $('mode').textContent = standalone() ? 'Aperta dalla sua icona · modalità app' : confirmed ? 'App installata · aprila dalla sua icona' : 'Aperta nel browser';
    $('install-note').textContent = status || (promptEvent ? 'Conferma nella finestra del telefono.' : 'Se hai già l’icona Prova L70, usa quella.');
  }
  async function checkInstalled() {
    const id = ++checkId;
    if (standalone() || typeof navigator.getInstalledRelatedApps !== 'function') {render();return;}
    try {
      const apps = await navigator.getInstalledRelatedApps();
      if (id !== checkId) return;
      const manifest = new URL('manifest.webmanifest', base).href;
      confirmed = !promptEvent && apps.some(app => app.platform === 'webapp' && (app.url === manifest || app.id === base.href));
      render();
    } catch {render();}
  }
  function showHelp() {
    $('steps').replaceChildren();
    let steps;
    if (ios) {
      $('help-intro').textContent = 'Se hai già Prova L70 sulla schermata Home, aprila da lì. Altrimenti:';
      steps = [
        ...(embedded || !/Safari/i.test(ua) ? ['Nel menu della pagina scegli “Apri in Safari” (oppure il simbolo della bussola).'] : []),
        'In Safari, tocca il simbolo Condividi: nella barra in basso o nel menu ⋯, secondo la disposizione di Safari.',
        'Scorri il menu verso il basso e tocca “Aggiungi alla schermata Home”.',
        'Se compare “Apri come app web”, lascialo attivo. Tocca “Aggiungi” in alto a destra.'
      ];
    } else if (android) {
      $('help-intro').textContent = 'Se hai già Prova L70 sul telefono, aprila dalla sua icona. Altrimenti:';
      steps = [
        'Se sei dentro WhatsApp, tocca ⋮ in alto a destra e scegli “Apri in Chrome” o “Apri nel browser”.',
        'In Chrome tocca ⋮ in alto a destra, poi “Installa app” o “Aggiungi a schermata Home”.',
        'Se puoi scegliere, preferisci “Installa” a “Crea scorciatoia”. Conferma.'
      ];
    } else {
      $('help-intro').textContent = 'Se hai già installato la prova, aprila dalla sua icona.';
      steps = ['In Chrome o Edge cerca “Installa” nel menu del browser.'];
    }
    $('share-symbol').hidden = !ios;
    for (const text of steps) {const li=document.createElement('li');li.textContent=text;$('steps').append(li);}
    if (!$('help').open) $('help').showModal();
  }
  async function install() {
    if (standalone() || confirmed || busy) return;
    if (!promptEvent) {showHelp();return;}
    const event=promptEvent;promptEvent=null;busy=true;status='';render();
    try {
      await event.prompt();
      const choice=await event.userChoice;
      if (choice.outcome === 'accepted' && !confirmed) status='Installazione richiesta. Controlla se compare l’icona Prova L70.';
    } catch {if(!confirmed)showHelp();}
    finally {busy=false;render();checkInstalled();}
  }
  window.addEventListener('beforeinstallprompt', event => {event.preventDefault();++checkId;confirmed=false;status='';promptEvent=event;render();});
  window.addEventListener('appinstalled', () => {++checkId;confirmed=true;promptEvent=null;status='';if($('help').open)$('help').close();render();});
  media.addEventListener('change', () => {render();checkInstalled();});
  $('install').addEventListener('click',install);
  $('close').addEventListener('click',()=>$('help').close());
  $('update').addEventListener('click',()=>registration?.waiting?.postMessage({type:'ACTIVATE'}));
  function verifyOffline() {
    const worker=navigator.serviceWorker.controller;
    if (!worker) return;
    const channel=new MessageChannel();
    const timeout=setTimeout(()=>{$('offline-status').textContent='Verifica offline non riuscita. Riapri con connessione.';},8000);
    channel.port1.onmessage=event=>{clearTimeout(timeout);clearTimeout(preparationTimeout);channel.port1.close();$('offline-status').textContent=event.data.ready?'Pronta per la prova in modalità aereo.':'Preparazione offline incompleta: riapri con connessione.';};
    worker.postMessage({type:'VERIFY'},[channel.port2]);
  }
  async function start() {
    if (!('serviceWorker' in navigator)) {$('offline-status').textContent='Questo browser non consente l’uso offline. Apri in Safari o Chrome.';return;}
    try {
      let wasControlled=!!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange',()=>{if(wasControlled)location.reload();else{wasControlled=true;verifyOffline();}});
      registration=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
      const waiting=()=>{$('update-area').hidden=!registration.waiting;};
      registration.addEventListener('updatefound',()=>{const worker=registration.installing;worker?.addEventListener('statechange',()=>{waiting();if(worker.state==='redundant'){clearTimeout(preparationTimeout);$('offline-status').textContent='Salvataggio offline non riuscito: controlla la connessione e riapri la prova.';}});});
      waiting();await navigator.serviceWorker.ready;verifyOffline();
    } catch {$('offline-status').textContent='Uso offline non disponibile qui. Apri il link in Safari o Chrome e riprova.';}
  }
  window.addEventListener('pageshow',()=>{render();checkInstalled();if('serviceWorker' in navigator)verifyOffline();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){render();checkInstalled();if('serviceWorker' in navigator)verifyOffline();registration?.update().catch(()=>{});}});
  render();checkInstalled();start();
})();
