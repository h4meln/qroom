# qroom

**[Apri qroom](https://h4meln.github.io/qroom/)** per creare QR statici personalizzati. Il browser genera l’immagine e prova a rileggerla sul tuo dispositivo. Non servono un account, un server di generazione o un abbonamento.

## Crea un QR

1. Sostituisci l’indirizzo di esempio con il tuo oppure seleziona Testo, Wi-Fi, Contatto, E-mail o SMS.
2. Scegli uno stile e personalizza moduli, angoli, sfumature, logo e cornice.
3. Con **Mostra dati** controlla il contenuto. Per i link senza protocollo qroom aggiunge `https://`.
4. Scarica un PNG o un JPG fino a 4096 px di larghezza, oppure un SVG vettoriale. Prima della stampa definitiva prova il QR sul supporto reale con più telefoni.

Il QR contiene i dati scelti e resta utilizzabile anche se qroom viene spento. Un link funziona finché il suo indirizzo è raggiungibile. Per sostituire i dati già codificati devi distribuire una nuova immagine.

## Salva il lavoro

**Salva progetto** crea un JSON con il contenuto attivo e il design. **Salva solo lo stile** conserva il design, compresi il logo e la scritta della cornice, ed esclude il contenuto codificato. Puoi riaprire entrambi i file con **Apri**.

I progetti restano in memoria fino alla chiusura o al ricaricamento della scheda. Salvali prima di uscire. Chi possiede il QR o il progetto completo può leggerne i dati, inclusa un’eventuale password Wi-Fi.

## Usa una copia personale

Scarica il repository con **Code → Download ZIP**, estrailo e apri `index.html`. I file nella cartella `web` includono tutto il necessario per lavorare offline.

Per pubblicare una copia su GitHub Pages, crea un fork e apri **Settings → Pages**. Scegli **Deploy from a branch**, il ramo `main` e la cartella `/ (root)`. Salva e aggiorna il link in cima a questo README con l’indirizzo della tua copia.

## Componenti inclusi

- [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) di Kazuhiko Arase per la matrice QR · [MIT](web/vendor/qrcode-LICENSE.txt).
- [jsQR 1.4.0](https://github.com/cozmo/jsQR) per la verifica di lettura · [Apache 2.0](web/vendor/jsQR-LICENSE.txt).
- [Inter](https://github.com/rsms/inter) per l’interfaccia e i tracciati delle didascalie · [SIL Open Font License 1.1](Inter-OFL.txt).
