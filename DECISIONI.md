# Decisioni — pausa pranzo con ordini (30/11/2026)

- Impostazioni lette con `documents:batchGet` (non GET): se `lunchSettings/main` non esiste Firestore risponde 200 con "missing" invece di 404, così la console resta pulita.
- Foto piccole del pannello: una sola richiesta `batchGet` per tutte le `lunchThumbs` dei piatti con `hasPhoto`.
- Le richieste partono con `credentials: 'omit'` (nessun cookie) e un timeout unico di 6 s per piatti + impostazioni.
