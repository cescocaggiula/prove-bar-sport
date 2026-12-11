# Prove Bar Sport su Netlify (senza Firestore, senza terminale)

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
