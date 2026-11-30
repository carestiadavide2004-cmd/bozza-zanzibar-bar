# Decisioni — pausa pranzo con ordini (30/11/2026)

- Impostazioni lette con `documents:batchGet` (non GET): se `lunchSettings/main` non esiste Firestore risponde 200 con "missing" invece di 404, così la console resta pulita.
- Foto piccole del pannello: una sola richiesta `batchGet` per tutte le `lunchThumbs` dei piatti con `hasPhoto`.
- Le richieste partono con `credentials: 'omit'` (nessun cookie) e un timeout unico di 6 s per piatti + impostazioni.
- "N piatti" nella barra conta i piatti veri: un Menù pranzo vale 2 (primo + secondo).
- Nel messaggio WhatsApp il prezzo tra parentesi è quello della riga (quantità × prezzo), così il totale torna a colpo d'occhio.
- "alle 13:15" ma "all'11:30" (stessa regola degli orari del sito).
- Il pulsante "Prenota il pranzo su WhatsApp" resta sempre: serve anche per prenotare il tavolo, non solo per l'ordine da ritirare.
- Il testo nuovo (testi.pranzo.testo) vale in tutti e due i casi; cambia solo la nota (nota = riserva, notaPannello = piatti del pannello).
- Barra dell'ordine: quando compare, la barra Chiama/WhatsApp del telefono si nasconde (una sola barra in basso); il footer ha lo spazio in più.
- Foto dei piatti: anche quelle di riserva si aprono nella lightbox (-1280.webp). Si scorre tra tutti i piatti con foto; la foto grande del pannello si scarica solo quando compare.
- Prezzi grandi (offerta, totale) in Manrope: in Bodoni la virgola sul telefono sembrava un punto.
- Il modulo dell'offerta usa due menu a tendina (Primo, Secondo): con 15–20 primi è più compatto di tanti pulsanti.
- Se gli orari finiscono con un ordine nella barra, la barra sparisce e l'elenco perde i selettori; il riepilogo aperto mostra "ordini chiusi" con il pulsante WhatsApp.

# Decisioni — Prenotazione più semplice e gruppi (30/11/2026, sera)

- La riga del piatto è un pulsante con aria-pressed: un tocco la sceglie (quantità 1), un altro tocco la toglie
  (come ogni interruttore); anche "−" fino a 0 la toglie, e il focus torna sulla riga.
- Il selettore "− 1 +" è sempre nel codice ma si vede solo sulle righe scelte; dal tablet in su il suo spazio resta
  riservato (invisibile) così i prezzi restano in colonna.
- Cerchio a destra della riga: "+" quando non è scelta, spunta rossa quando è scelta.
- Lente sulla foto anche nella sezione di riserva: è la stessa foto cliccabile, l'icona la rende evidente.
- I gruppi si leggono solo DOPO aver trovato piatti disponibili (insieme alle foto piccole): con i piatti tutti spenti
  nessuna richiesta in più. Se lunchGroups non è leggibile (regole non ancora pubblicate) valgono Primi, Secondi,
  Contorni; un piatto in un gruppo sconosciuto non compare.
- Le colonne dei gruppi le scrive main.js (anche quelle di riserva, con i titoli di config.js).
- L'offerta resta com'era, testi compresi ("Aggiungi all'ordine"): cambia solo il messaggio WhatsApp.
- Messaggio: "Oggi alle 13:15", ma "Oggi all'11:30".

# Decisioni — Pausa pranzo sempre interattiva (1/12/2026)

- Modello: carrello della demo Fiammalenta (barra in basso, scontrino, orari a pastiglie), senza pagamento,
  consegna, note o dati salvati sul telefono; colori e font di Zanzibar.
- Stati: 'no' (riserva), 'sospese' (ordersActive false o oggi escluso: niente tocchi), 'aperti' (piatti toccabili).
  "Tardi" = aperti ma nessun orario rimasto: i piatti si toccano lo stesso, nel foglio solo scontrino + WhatsApp
  (persone, nome e invio nascosti: senza orario non si può inviare).
- Orari del bar: ogni fascia di oggi fino all'ultimo quarto d'ora prima della chiusura; se chiude dopo mezzanotte,
  fino alle 23:45. Con dalle/alle del pannello, estremi compresi (come prima).
- Nel foglio si vedono i primi 12 orari, poi "Altri orari (N)", così la schermata resta corta sul telefono.
- Persone parte da 1 (selettore − 1 +), massimo 20.
- Un errore si spiega in una riga sotto il pulsante ("Scegli un orario e scrivi il nome.") che si aggiorna mentre
  si completa; niente focus automatico sui campi (su iPhone la pagina scatterebbe).
- Swipe: solo sul telefono e solo con il foglio in cima; oltre 110 px (o un colpo veloce) si chiude.
- Controllo ogni 30 secondi sempre attivo con i piatti del pannello: orari che passano e cambio di giorno;
  se le prenotazioni diventano sospese con il foglio aperto, il foglio si chiude.
