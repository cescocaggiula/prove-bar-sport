# Prove Bar Sport su Netlify (senza Firestore, senza terminale)

## Aggiornare alla versione 5.2 (grafica schedina + Brani + pagina di benvenuto)
Se l'app è già online, basta questo:
1. Su GitHub apri il repository `prove-bar-sport` → **Add file → Upload files**.
2. Trascina **tutto il contenuto** della cartella `prove-bar-sport-netlify` (compresa la cartella `functions`). I file con lo stesso nome vengono sostituiti.
3. **Commit changes**. Dopo 1–2 minuti Netlify ha pubblicato.
4. Sul telefono chiudi e riapri l'app: in fondo deve comparire **"Versione 5.7 · bemolle e accordi con basso"**.

Indirizzi:
- App: **https://prove-bar-sport.netlify.app/**
- Pagina di benvenuto da mandare al gruppo: **https://prove-bar-sport.netlify.app/benvenuto.html**
- Brani (canzoniere, play along, accordi dall'audio): **https://prove-bar-sport.netlify.app/brani.html**, oppure la voce **Brani** nella barra in basso dell'app

Le risposte, le prove, i concerti, i brani e le notifiche già attivate restano: sono salvati nell'archivio di Netlify, non nei file.

---

Tutto dal browser. Meglio usare **Chrome** sul computer.

## 1. Carica i file su GitHub
1. Scompatta lo zip: ottieni la cartella `prove-bar-sport-netlify`.
2. Su **github.com**, in alto a destra **+ → New repository**.
   - Repository name: `prove-bar-sport`
   - Visibilità: **Private** va benissimo
   - Premi **Create repository**
3. Nella pagina che si apre clicca il link **uploading an existing file**.
4. Apri la cartella `prove-bar-sport-netlify`, seleziona **tutto quello che c'è dentro** (Cmd+A) e **trascinalo** nella pagina di GitHub. Deve esserci anche la cartella `functions`.
5. In basso premi **Commit changes**.
6. Controlla che nel repository ci sia la cartella **functions** con dentro `api.mjs`.
   - Se manca: **Add file → Create new file**, come nome scrivi `functions/api.mjs`, incolla il contenuto del file `api.mjs` e premi **Commit changes**.

## 2. Pubblica con Netlify
1. Vai su **app.netlify.com** e scegli **Sign up / Log in with GitHub**.
2. **Add new project** (o "Add new site") → **Import an existing project** → **GitHub**.
3. Autorizza Netlify e scegli il repository `prove-bar-sport`.
4. Non cambiare nessuna impostazione (le legge dal file `netlify.toml`). Premi **Deploy**.
5. Dopo 1–2 minuti compare l'indirizzo, tipo `https://nome-a-caso.netlify.app`.
6. Facoltativo: **Project configuration → Change project name** per avere `https://prove-bar-sport.netlify.app`.

## 3. Installa l'app sul telefono
- **iPhone:** apri il link in **Safari** → Condividi → **Aggiungi alla schermata Home**.
- **Android:** apri il link in **Chrome** → **Installa app** (o menu ⋮ → Installa app).

## Aggiornare l'app
Su GitHub apri il repository → **Add file → Upload files** → trascina i file nuovi → **Commit changes**. Netlify ripubblica da solo in un minuto.

## Da sapere
- Le risposte sono salvate nell'archivio di Netlify (Netlify Blobs), dentro il tuo account. Niente Google, niente Firestore.
- Chi ha il link può rispondere e modificare: tenetelo nel gruppo.
- Le risposte vengono aggiornate ogni 12 secondi circa e ogni volta che si riapre l'app.
- Il piano gratuito di Netlify basta ampiamente per 5 persone.

## Notifiche
- In alto nell'app c'è il riquadro **"🔔 Attiva le notifiche"**. Toccalo e consenti. Riceverai:
  - **"Cesco ha inserito la sua disponibilità"** quando qualcuno segna i suoi giorni (al massimo una volta ogni 20 minuti per persona; chi risponde non riceve la notifica di se stesso);
  - **"DATA TROVATA"** quando esce un nuovo giorno buono per tutti (tutti "sì" e orari compatibili).
- **iPhone:** le notifiche funzionano solo con l'app **installata sulla schermata Home** (iOS 16.4 o successivo) e aperta da lì.
- **Android:** funzionano da Chrome, anche senza installare l'app.
- Ogni giorno buono viene notificato una sola volta. Le chiavi per le notifiche vengono create da sole: non devi configurare niente.

## Brani
- **Nuovo brano**: titolo, autore, tempo (BPM), tempo musicale, tonalità; poi la **struttura** (Intro, Strofa, Pre-ritornello, Ritornello, Bridge, Special, Solo, Outro) con gli **accordi di ogni battuta**.
- Tocca un accordo per sceglierlo; **trascina la linea rossa** tra due accordi per cambiarne la durata (col dito o col mouse); oppure scrivi veloce `G D | Em C`.
- Nel riquadro **Testo e accordi** gli accordi compaiono come testo: scrivi le parole nella riga vuota sotto ogni riga di accordi.
- **Audio, quando vuoi**: nella pagina del brano tocca **Audio** e carica il file (resta sul tuo telefono). Poi **Inizio** → "Segna adesso" sul primo colpo della prima battuta: la griglia scorre a tempo. Senza audio puoi suonare con il **metronomo**.
- **Togli la mia parte** funziona con gli stem separati (Moises, Ultimate Vocal Remover).
