# qroom

**[Apri qroom](https://h4meln.github.io/qroom/)** per creare QR statici personalizzati. Il browser genera l’immagine e prova a rileggerla sul tuo dispositivo. Non servono un account, un server di generazione o un abbonamento.

**[Prova Studio logo con un esempio](https://h4meln.github.io/qroom/#fusione)**. Il QR dimostrativo contiene il link a qroom. Per usarlo con il tuo sito, premi **Applica** e sostituisci l’indirizzo.

**[Prova gli angoli WhatsApp e il logo a incastro](https://h4meln.github.io/qroom/#whatsapp)**. La demo iniziale punta alla pagina principale di WhatsApp. Premi **Applica** e inserisci il tuo link in **Contenuto**.

## Spazio per il logo

In **Logo** o **Studio logo → Forma**, scegli come adattare la trama all’immagine.

- **Incastro** lascia spazio lungo il profilo e riduce i moduli vicini. Le zone chiuse, come l’interno di un fumetto, restano libere.
- **A griglia** libera moduli interi, per un contorno a scalini.
- **Sovrapposto** conserva la trama sotto l’immagine, come nei progetti precedenti.

La distanza si misura in percentuale della larghezza di un modulo. In **Forma** scegli la base **Trasparente** per seguire i bordi del disegno. Con una foto o un logo su fondo pieno prova **Logo → Rimuovi sfondo uniforme**. Le prime due modalità proteggono i riferimenti del codice. Se un riferimento taglia il logo, prova a spostarlo o ridurlo.

## Icone e angoli

In **Logo → Social** trovi WhatsApp, Instagram, Facebook, Telegram, YouTube, TikTok, LinkedIn, X, Spotify, Discord, Pinterest e Threads. Puoi usare la tinta proposta, il colore del QR o una tinta a scelta. La selezione di un’icona lascia invariato il contenuto del QR.

In **Stile** combina la forma **Fumetto** con il centro **Cornetta** oppure scegli **Angoli WhatsApp** per applicarli insieme. La cornetta ha un tono vicino al colore del centro per facilitare la lettura. Controlla sempre il risultato nel formato definitivo.

## Studio logo

Carica, trascina o incolla un’immagine, scegli un simbolo o scrivi fino a tre iniziali. Prova le tre composizioni con lo stesso contenuto.

| Composizione | Cosa puoi fare |
| --- | --- |
| Centro | Trascina il logo sul QR. Seleziona la lente per ingrandire il ritaglio, applica una forma o scegli **Sagoma** per seguire la trasparenza. |
| Impronta | Distribuisci il disegno sulla trama del codice e regola ampiezza, intensità e densità. |
| Fusione | Combina un logo centrale con la sua impronta su tutto il codice. |

**Trama → Auto** confronta otto matrici valide dello stesso QR e sceglie quella che si avvicina di più ai toni dell’immagine. Puoi anche scegliere una delle otto trame a mano.

Con un logo, qroom attiva la correzione H. **Trova misura** prova il logo dal 42% all’8% a passi di due punti percentuali e si ferma alla prima misura leggibile in tre simulazioni. La fotocamera e la stampa possono dare risultati diversi.

Sono accettati PNG, JPG, WebP e SVG autonomi fino a 5 MB. Il browser converte le immagini caricate in PNG con lato massimo di 640 px, inclusi gli SVG. Per i disegni importati, l’SVG esportato contiene quindi un’immagine incorporata. I moduli del QR restano vettoriali.

## Crea un QR

1. Sostituisci l’indirizzo di esempio con il tuo oppure seleziona Testo, Wi-Fi, Contatto, E-mail o SMS.
2. Scegli uno stile e personalizza moduli, angoli, sfumature, logo e cornice.
3. Con **Mostra dati** controlla il contenuto. Per i link senza protocollo qroom aggiunge `https://`.
4. Scarica un PNG o un JPG fino a 4096 px di larghezza, oppure un SVG vettoriale. Prima della stampa definitiva prova il QR sul supporto reale con più telefoni.

Il QR contiene i dati scelti e resta utilizzabile anche se qroom viene spento. Un link funziona finché il suo indirizzo è raggiungibile. Per sostituire i dati già codificati devi distribuire una nuova immagine.

## Salva il lavoro

**Salva progetto** crea un JSON con il contenuto attivo e il design. **Salva solo lo stile** conserva il design, compresi il logo e la scritta della cornice, ed esclude il contenuto codificato. Puoi riaprire entrambi i file con **Apri**.

I progetti restano in memoria fino alla chiusura o al ricaricamento della scheda. Salvali prima di uscire. Chi possiede il QR o il progetto completo può leggerne i dati, inclusa un’eventuale password Wi-Fi. Il JSON di progetto o stile con un logo personalizzato include anche l'immagine ridimensionata prima del ritaglio. Puoi aprire i progetti della versione precedente in questa versione.

## Usa una copia personale

Scarica il repository con **Code → Download ZIP**, estrailo e apri `index.html`. I file nella cartella `web` includono tutto il necessario per lavorare offline.

Per pubblicare una copia su GitHub Pages, crea un fork e apri **Settings → Pages**. Scegli **Deploy from a branch**, il ramo `main` e la cartella `/ (root)`. Salva e aggiorna il link in cima a questo README con l’indirizzo della tua copia.

## Componenti inclusi

- Le 12 icone social provengono da [Font Awesome Free 6.7.2](https://github.com/FortAwesome/Font-Awesome/tree/6.7.2/svgs/brands) di Fonticons, Inc. · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [licenza inclusa](web/vendor/Font-Awesome-LICENSE.txt). I tracciati sono ridimensionati e ricolorati. I marchi appartengono ai rispettivi titolari.
- [qrcode-generator 2.0.4](https://github.com/kazuhikoarase/qrcode-generator) di Kazuhiko Arase per la matrice QR · [MIT](web/vendor/qrcode-LICENSE.txt). La copia di qroom espone le otto maschere, i moduli riservati e la versione minima.
- [jsQR 1.4.0](https://github.com/cozmo/jsQR) per la verifica di lettura · [Apache 2.0](web/vendor/jsQR-LICENSE.txt).
- [Inter](https://github.com/rsms/inter) per l’interfaccia e i tracciati delle didascalie · [SIL Open Font License 1.1](Inter-OFL.txt).
