# Progresso — pausa pranzo con ordini, dati in basso, privacy (30/11/2026)

- [x] Letto PRANZO-DATI.md e provata la lettura vera (oggi: 36 piatti, tutti spenti; lunchSettings/main non esiste)
- [x] 1. Pausa pranzo: lettura dal database solo vicino alla sezione, gruppi, prezzi, foto nella lightbox
- [x] 1. Ordini online: quantità, offerta, barra dell'ordine, riepilogo, messaggio WhatsApp
- [x] 1. Testi in config.js → testi.pranzo
- [x] 2. Dati vuoti nel footer e in privacy.html: controllati online a 390/768/1440, niente da nascondere
- [x] 3. Privacy: ordine del pranzo, Firebase, data 30 novembre 2026
- [x] Controlli Playwright con risposte finte + lettura vera (390/768/1440, nessun errore, nessuno scorrimento laterale)
- [x] Push e verifica online (30/11/2026): file nuovi serviti, lettura vera → riserva, nessuna richiesta esterna né cookie al caricamento

# Progresso — Prenotazione del pranzo più semplice + gruppi dal pannello (30/11/2026, sera)

- [x] Letto il database vero (solo lettura): 37 piatti, 17 primi, 15 secondi, 5 contorni, nessuno mancante, tutti spenti
- [x] Piatti toccabili (riga = pulsante con aria-pressed, spunta, sfondo d'accento, "− 1 +"), lente sulla foto
- [x] Riga sopra l'elenco, barra "La tua prenotazione", riepilogo con Persone 1–20, nuovo messaggio WhatsApp
- [x] Pulsante in alto: "Scegli i piatti" con la prenotazione aperta, WhatsApp altrimenti
- [x] Gruppi letti da lunchGroups (ordine e nomi), predefiniti se vuota o non leggibile; gruppi vuoti nascosti
- [x] Testi in config.js, privacy: "numero di persone"
- [x] Controlli Playwright con risposte finte (390/768/1440) + lettura vera: nessun errore, nessuno scorrimento laterale
- [x] Push e verifica online

# Progresso — Pausa pranzo sempre interattiva (1/12/2026)

- [x] Letto il database vero (solo lettura): lunchSettings/main = prenotazioni attive 00:00–23:45 tutti i giorni,
      offerta attiva a 10 €; 4 piatti accesi (Penne all'arrabbiata, Gnocchi al sugo, Amatriciana, Pallotte)
- [x] Piatti sempre toccabili quando arrivano dal pannello; eccezioni: ordersActive false o giorno escluso
- [x] Orari: dalle/alle del pannello, altrimenti apertura del bar di oggi (max 23:45), ogni 15 min, +30 min
- [x] "Per oggi è tardi…" sopra l'elenco e nel foglio, con il pulsante WhatsApp
- [x] Barra "Vedi la tua prenotazione" con numero e totale; foglio unico: scontrino, pastiglie, persone, nome, cognome
- [x] Foglio: X 52px, Esc, swipe verso il basso, focus dentro; riga sotto il pulsante con cosa manca
- [x] Prove con risposte finte e orologio fisso (390/768/1440): orari vuoti, orari del pannello, sera tardi,
      sospese, giorno escluso, campo mancante, nessun piatto; lettura vera senza errori
- [x] Push e verifica online
