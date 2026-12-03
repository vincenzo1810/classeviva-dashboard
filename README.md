# CV Dashboard

Dashboard desktop per il registro elettronico ClasseViva, con previsioni sui voti e analisi dell'andamento tramite intelligenza artificiale. Funziona su Windows come unico file eseguibile portatile, senza installazione.

## Cos'e

CV Dashboard si collega al tuo account ClasseViva e mostra in un colpo solo tutte le tue materie con la media attuale, lo stato dell'obiettivo di voto che hai scelto e quanto ti serve prendere nelle prossime verifiche. Include inoltre un assistente IA, basato sui modelli di Groq, che analizza il tuo andamento e risponde alle tue domande.

## Funzioni

### Panoramica materie

Per ogni materia la dashboard mostra:

- un anello con il voto di pagella arrotondato al mezzo punto (il tradizionale arrotondamento per eccesso a partire da .50),
- la media ponderata reale, calcolata tenendo conto del peso dei voti di ClasseViva,
- lo stato rispetto all'obiettivo: gia raggiunto, quasi certo, alla portata, impegnativo, molto difficile,
- il voto da prendere nella prossima singola verifica per raggiungere o mantenere l'obiettivo,
- i valori plausibile e massimo stimati per la pagella.

### Obiettivo per materia

Ogni materia ha un obiettivo di voto (di default 6) modificabile subito dal tile, tramite il piccolo campo accanto al bersaglio, senza dover aprire altro. L'obiettivo si puo cambiare anche dalla schermata di focus.

### Focus su una materia

Cliccando su una materia si apre la schermata a tutta pagina "Focus su (nome materia)" con:

- il grafico dell'andamento dei voti con linea della media, linea dell'obiettivo e punti colore in base al voto,
- il punto del voto ipotetico aggiuntivo, cioe il minimo da prendere in un'eventuale prossima verifica per mantenere la media sopra l'obiettivo contando i voti precedenti. Si attiva con l'apposito interruttore e nel grafico compare in un colore dedicato. Il valore puo essere negativo: significa che anche un voto basso mantiene comunque l'obiettivo,
- la linea dell'obiettivo raggiunto, che mostra il minimo da mantenere quando la materia e gia a posto,
- grafico che si adatta automaticamente ai voti presenti: zoom e riduzione per non tagliare fuori le etichette, tutte le scritte hanno uno sfondo opaco che interrompe il grafico per essere sempre leggibili,
- i dettagli: numero di voti, media, andamento, valori plausibile e massimo,
- si torna indietro con il tasto apposito, con il tasto laterale del mouse e con la schermata di riepilogo.

### Assistente IA

Nella schermata di focus c'e il pulsante "Resoconto IA": l'assistente genera un resoconto sull'andamento e sulla media della materia, in italiano. Dopo il resoconto puoi fare domande aggiuntive, con una conversazione che ricorda il contesto della materia.

L'IA e limitata all'analisi dell'andamento e delle medie: non fa correzione di bozze ne piani di studio, che un modello linguistico puo gia fare da solo senza accedere ai tuoi dati.

Per usare l'assistente serve una chiave API gratuita di Groq, inseribile nell'intestazione della dashboard. L'elenco dei modelli disponibili viene caricato automaticamente da Groq; il modello predefinito e Qwen 3.8 27B.

### Periodi

La dashboard usa i periodi reali del registro (trimestre, pentamestre o quadrimestre a seconda della scuola). Puoi passare da un periodo all'altro e i calcoli si aggiornano.

## Download

Le versioni per Windows sono pubblicate nella sezione Releases del repository, come file eseguibile portatile (non serve installazione). Per scaricare l'ultima versione vai su Releases e scarica il file exe piu recente.

## Aggiornamenti

Per aggiornare l'app non serve disinstallare nulla: premi il pulsante "Aggiorna" nell'intestazione della dashboard, che apre la pagina dell'ultima release su GitHub. Ogni release contiene sia l'exe per Windows sia l'apk per Android: prendi solo il file della tua piattaforma, indicato anche dal pulsante stesso. L'exe si avvia al posto del vecchio, l'apk si installa sopra quello gia presente mantenendo login e impostazioni.

## Come si costruisce

Il progetto si compila automaticamente con GitHub Actions: alla pagina Actions puoi lanciare il workflow di build indicando il numero di versione, e il bot crea la release con l'eseguibile pronto.

Per provarlo in locale invece:

```
npm install
npm start
```

## Accesso

Alla prima apertura inserisci le credenziali ClasseViva. La sessione viene salvata sul tuo computer e ripristinata automaticamente ai successivi avvii, finche resta valida. Non viene salvata alcuna password in chiaro e nessun dato lascia il tuo computer, tranne le richieste verso ClasseViva e, se la usi, verso Groq.

## Tecnologia

- Electron per l'interfaccia desktop,
- libreria classevivapi.js con autenticazione a cookie per le API moderne di ClasseViva,
- calcoli di media ponderata, arrotondamento di pagella e previsioni eseguiti tutti in locale,
- Groq per l'assistente IA.
