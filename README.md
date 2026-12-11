# Fortune Slot

Slot machine demo gratuita in italiano: tre rulli, puntata virtuale e tabella vincite.

**Nessun denaro reale.** I crediti sono finti e servono solo a giocare in locale o online come prototipo.

## Avvio locale

```bash
npm install
npm run dev
```

Apri l’URL mostrato dal terminale (di default `http://127.0.0.1:4317`).

## Build produzione

```bash
npm install
npm run build
```

La cartella da pubblicare è `dist/`.

## Deploy su Render (Static Site)

- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Branch:** `main`

A ogni push su `main`, Render aggiorna il sito.
