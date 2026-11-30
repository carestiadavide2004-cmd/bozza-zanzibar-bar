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
