# Landing Resella

Landing page marketing di Resella, realizzata con React e Vite.

La pagina presenta il flusso foto-annuncio, i marketplace su cui pubblicare manualmente, la galleria dei risultati prima/dopo e Genesis Vintage come partner. Il primo capo è gratuito; durante la beta si scaricano le immagini, si copia la descrizione e si pubblica manualmente.

## Avvio locale

```powershell
npm install
npm run dev
```

Per generare la build di produzione:

```powershell
npm run build
```

## Guide e test SEO

I contenuti delle guide sono in `src/guides.js`. Le chiavi sono i percorsi senza barre iniziali e finali. Per aggiungere una guida, collega una coppia di immagini della galleria, inserisci l’URL nella sitemap e aggiungi un link dal sito.

In sviluppo Vite serve `guide.html`. La build genera un documento HTML per ogni percorso, completo di contenuto, canonical, dati strutturati e anteprima social. Verifica la versione di produzione con questi comandi in sequenza.

```powershell
npm run build
npm run check:seo
npm run preview
```

Il codice dell'app si trova in `src/`; gli asset serviti direttamente sono in `public/` e quelli importati da React in `src/assets/`.
