# CV Dashboard

Dashboard desktop (Electron) per il registro elettronico **ClasseViva**, con previsioni sui voti.

## Funzionalità
- Login con le credenziali del registro (sessione persistente, resto loggato)
- Media pesata, materie come cerchi con anello riempito in proporzione alla media
- Per materia: **voto obiettivo** personalizzabile al volo (🎯), "quanto mi serve", **plausibile** e **plausibile max** (con arrotondamento da pagella: da .50 va al voto sopra)
- **Focus su materia**: grafico cartesiano di tutti i voti con media (tratteggiata ciano), obiettivo (gialla) e **voto ipotetico aggiuntivo** (verde) = minimo da prendere nella prossima verifica per mantenere la pagella sopra l'obiettivo
- Proiezioni sulla media generale e filtro per **periodo** (trimestre/pentamestre) dai dati reali del registro
- **Analisi IA** opzionale via Groq (la API key resta sul PC; la tendina modelli si popola da sola)

## Sviluppo
```bash
npm install
npm start
```

## Build EXE
Via GitHub Actions: tab *Actions* → *Build EXE* → *Run workflow* (inserisci la versione). L'EXE portatile esce nella release.

## Disclaimer
Progetto non ufficiale, non affiliato a Spaggiari/ClasseViva. Usa le API del registro a fini personali.
