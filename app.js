'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(ua);
  const embedded = /FBAN|FBAV|Instagram|WhatsApp|Booking|; wv\)/i.test(ua);
  const media = matchMedia('(display-mode: standalone)');
  const key = 'l70-pwa-lab:install-choice:v1';
  const base = new URL('./', location.href);
  let promptEvent = null, registration = null;
  const preparationTimeout = setTimeout(() => { $('offline-status').textContent = 'Preparazione offline non ancora confermata. Mantieni la connessione e riapri la prova in Safari o Chrome.'; }, 25000);
  const standalone = () => media.matches || navigator.standalone === true;
  const readChoice = () => {try{return localStorage.getItem(key);}catch{return null;}};
  const remember = state => {try{localStorage.setItem(key,state);}catch{}};
  function render() {
    const installed = standalone();
    $('install-area').hidden = installed || !!readChoice();
    $('reopen').hidden = installed || !readChoice();
    $('mode').textContent = installed ? 'Aperta dalla sua icona · modalità app' : 'Aperta nel browser';
    $('install-note').textContent = ios ? 'Su iPhone ti guidiamo con pochi passaggi.' : promptEvent ? 'Conferma l’installazione nella finestra del browser.' : 'Puoi continuare a usarla anche senza installarla.';
  }
  function showHelp() {
    $('steps').replaceChildren();
    let steps;
    if (ios) {
      $('help-intro').textContent = embedded ? 'Per installare, apri questo stesso link in Safari dal menu del browser interno. Se manca la voce, copia il link e incollalo in Safari.' : 'In Safari aggiungi questa prova alla schermata Home.';
      steps = ['Tocca Condividi (il quadrato con la freccia verso l’alto). Se è nascosto, cerca nel menu del browser.', 'Scegli “Aggiungi alla schermata Home” (può trovarsi sotto “Altro”).', 'Se compare “Apri come app web”, lascialo attivo, poi tocca “Aggiungi”.'];
    } else if (android) {
      $('help-intro').textContent = 'Se non appare la richiesta automatica, usa il menu di Chrome. Nei browser interni di WhatsApp o Booking può essere necessario aprire il link in Chrome.';
      steps = ['Apri questo stesso link in Chrome.', 'Tocca il menu ⋮ e scegli “Installa app” o “Aggiungi a schermata Home”.', 'Conferma, poi apri “Prova L70” dalla nuova icona.'];
    } else {
      $('help-intro').textContent = 'Questa prova è pensata per iPhone e Android. Puoi usarla anche qui.';
      steps = ['Su Chrome o Edge cerca “Installa” nel menu del browser.', 'Per il collaudo sui telefoni, invia lo stesso link con WhatsApp.'];
    }
    for (const text of steps) {const li=document.createElement('li');li.textContent=text;$('steps').append(li);}
    $('copy-status').textContent='';
    if (!$('help').open) $('help').showModal();
  }
  async function install() {
    if (standalone()) return;
    if (!promptEvent) {showHelp();return;}
    const event=promptEvent;promptEvent=null;
    try {await event.prompt();const choice=await event.userChoice;remember(choice.outcome==='accepted'?'accepted':'later');render();}
    catch {showHelp();}
  }
  window.addEventListener('beforeinstallprompt', event => {event.preventDefault();promptEvent=event;render();});
  window.addEventListener('appinstalled', () => {remember('installed');promptEvent=null;render();});
  media.addEventListener('change', () => {if(standalone())remember('installed');render();});
  $('install').addEventListener('click',install);
  $('reopen').addEventListener('click',install);
  $('later').addEventListener('click',()=>{remember('later');render();});
  $('close').addEventListener('click',()=>$('help').close());
  $('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(base.href);$('copy-status').textContent='Link copiato. Incollalo nel browser.';}catch{$('copy-status').textContent='Copia il collegamento dalla barra degli indirizzi del browser.';}});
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
  window.addEventListener('pageshow',()=>{render();if('serviceWorker' in navigator)verifyOffline();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){render();if('serviceWorker' in navigator)verifyOffline();registration?.update().catch(()=>{});}});
  if(standalone())remember('installed');render();start();
})();
