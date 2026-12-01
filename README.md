# Lungomare 70 — PWA Lab

Prototipo indipendente per provare installazione su iPhone e Android e lettura offline. Non contiene dati degli ospiti, codici di accesso, token o tracker.

## Pubblicazione

GitHub Pages dal ramo main, cartella radice. Percorsi relativi e scope limitato alla cartella dell’app. Le cache hanno un prefisso dedicato e non modificano quelle di altre app.

## Collaudo

Aprire il link, installare, riaprire dall’icona e attendere la conferma di disponibilità offline. Attivare modalità aereo con Wi-Fi spento, chiudere l’app e riaprirla dall’icona. Verificare logo e testo. Ripetere aprendo lo stesso link da WhatsApp. Le prove sui telefoni sono necessarie e non sono sostituite dai controlli automatici.

Su iPhone la procedura richiede il menu Condividi e Aggiungi alla schermata Home; i browser interni possono richiedere l’apertura in Safari. Su Android il pulsante usa beforeinstallprompt quando disponibile, altrimenti mostra i passaggi nel browser.

Non ora memorizza la scelta nel browser e lascia un comando discreto per installare in seguito. Il rilevamento di un’installazione da archivi separati non è garantito, in particolare su iPhone. La modalità standalone nasconde la barra del browser, non necessariamente la barra di stato del telefono.

## Aggiornamenti

Incrementare VERSION in sw.js ad ogni pubblicazione e aggiornare la versione visibile. Tutti gli asset vengono scaricati prima dell’attivazione; il nuovo worker attende la conferma dell’utente. Offline resta l’ultima versione scaricata. Il browser può eliminare la cache.

Il cambio di dominio richiederà una nuova installazione: identità e memoria locale sono legate all’origine. Nessun sistema di personalizzazione o scadenza reale è incluso in questo piccolo prototipo.

## Fonti

- https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable
- https://web.dev/learn/pwa/installation
