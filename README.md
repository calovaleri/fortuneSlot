# Fortune Hall

Sala con **25 slot** premium (5×3, 10 linee, free spins).

Per giocare: **registrazione** → **verifica documenti** → **versamento**.
Il **saldo è in euro** (bonus di gioco) e **non è prelevabile**. La pagina Prelievi esiste ma non esegue trasferimenti.

Menu: Home, Demo, Slot, Mini-Giochi, Promo, Account (Verifica, Versamenti, Prelievi, Storico, Limiti, Notifiche, Profilo, Impostazioni, Supporto).

**Sezione Demo** (`/demo`): casino 1:1 temporaneo per testare tutte le slot senza registrazione/KYC/versamento. Saldo demo separato e ricaricabile. Demo e sito reale usano la stessa `SlotMachine` (animazioni, suoni, spettacoli vincita): ogni slot/gioco futuro compare e si aggiorna anche in Demo.

**Mini-Giochi** (`/mini-giochi`): sezione Fortune Hall con 4 giochi originali (Cristallo del Destino, Caduta d’Oro, La Strada del Gallo, Ali d’Oro). Saldo mini dedicato (modalità demo integrata), separato dal wallet Fortune Hall e dalla Demo Hall.

## Premium UX

Tutte le **25 slot** usano il percorso premium (sfondo env tematico, neon accent, stop sequenziale, blur/bounce, WinOverlay, payline glow, pannello eventi con icone). Palette e atmosfera restano per-tema (CSS variables + immagine `/symbols/env/...`).

## Sale

1. El Dorado del Toro  
2. Cuore di Smeraldo  
3. Occhio di Ra  
4. Saga dei Ghiacci  
5. Mezzogiorno Rosso  
6. Sirena di Corallo  
7. Tenda Cremisi  
8. Petalo di Katana  
9. Vena Imperiale  
10. Medianotte Neon  
11. Luna delle Streghe  
12. Trono di Zeus  
13. Nebulosa Nera  
14. Marea del Kraken  
15. Regina Boreale  
16. Drago Cremisi  
17. Valle dei Lupi  
18. Città di Rame  
19. Isola del Miraggio  
20. Cattedrale d’Ombra  
21. Orizzonte di Marte  
22. Mercato delle Spezie  
23. Grotta degli Specchi  
24. Stazione Fantasma  
25. Giardino di Giada  

## Audio slot (placeholder Web Audio)

Le slot non dipendono più da file `.mp3` obbligatori: all’apertura di una sala, `hooks/useSlotAudio.ts` genera in runtime colonne sonore multi-traccia tramite `utils/audioGenerator.ts` (OfflineAudioContext: lead, pad, basso, percussioni, forma intro→tema→variazione→bridge→ritorno). Ogni tema (egizio, giungla, marino, norreno, western, spazio, chicken, …) ha melodia e signature sound distinti (`playSpecial` su scatter / free spin / feature). I path in `public/audio/slots/[slot-id]/ restano disponibili per sostituire in futuro i buffer con asset reali omonimi; i minigiochi continuano a usare `useGameAudio` + WAV statici.

## Controlli

- Puntata in euro  
- Pulsante **Veloce** per spin più rapidi (disattivato durante i free spins)  
- Legenda chiusa all’apertura della sala  
- Free spins con simbolo espandente  

## Avvio

```bash
npm install
npm run dev
```

## Build / Render

```bash
npm install && npm run build
```

Publish directory: `dist`

Il sito su **Render** è collegato al repo GitHub [`calovaleri/fortuneSlot`](https://github.com/calovaleri/fortuneSlot).  
Ogni push su `main` di quel repo avvia il deploy automatico (build: `npm install && npm run build`, publish: `dist`).
