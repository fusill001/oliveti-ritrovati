# Credenziali — dove stanno (MAI i valori in questo file)

| Cosa | Nome | Dove sta il valore | Come si usa |
|---|---|---|---|
| Login dashboard `/outreach` | utente `oliveti` | Portachiavi Mac, voce "Oliveti outreach dashboard"; Vercel env `OUTREACH_PASSWORD` (production, sensitive) | `security find-generic-password -a oliveti -s "Oliveti outreach dashboard" -w` solo dentro un comando, mai stampata |
| Utente dashboard | `OUTREACH_USER` | Vercel env (production) | letto da `middleware.js` |
| Gmail per le email B2B | `GMAIL_USER`, `GMAIL_APP_PASSWORD` | `outreach/.env` (locale, ignorato da git) | `send_emails.py` |
| Vercel | account `fusill001`, team `fusill001s-projects` | login della CLI Vercel sul Mac | `vercel` dal worktree (`.vercel/` ignorato) |
| GitHub | repo `fusill001/oliveti-ritrovati` | login `gh`/git sul Mac | push su `main` = deploy produzione |
| WhatsApp ordini | numero 393393792491 (pubblico) | `public/assets/site.js` | carrello → wa.me |
| Instagram/Meta | `IG_USER_ID`, token | `.env.local` del vecchio workspace `oliveti-ritrovati` (vedi PROGETTO.md › Social) | non usato dal sito |

Note:
- La vecchia password lato client in `outreach.html` è **obsoleta**: non dà più accesso (il login è lato server).
- Le anteprime Vercel rispondono 401 su `/outreach`: le env sono solo in production.
- Se una password va cambiata: aggiornare Portachiavi **e** Vercel env, poi ridistribuire.
