# Oliveti Ritrovati — sito

> Bibbia tecnica del sito. Brand, storia, piano marketing e social: `PROGETTO.md`. Stato lavori: `PROGRESS.md`. Piano: `ROADMAP.md`. Dove stanno i segreti: `CREDENTIALS.md`.

## Vision & Obiettivo
Vendere l'olio extravergine degli olivi centenari recuperati a Matera, direttamente e senza intermediari, e far conoscere la storia del progetto. Ogni pagina porta a un ordine su WhatsApp.

## Audience
- Privati italiani che regalano o comprano olio di qualità (Natale soprattutto)
- Ristoranti, negozi, B2B lucano (bag-in-box, serate Novellolio)
- Turisti a Matera (visite agli oliveti)

## Stack Tecnico
- HTML/CSS/JS statico, **nessun build**. Tutto in `public/`.
  - `public/index.html` (pagina unica), `public/assets/site.css`, `public/assets/site.js`
  - `public/assets/bottle3d.js`: hero 3D con three.js r187 self-hosted (`public/assets/vendor/`), caricato con import map
  - `public/404.html`, `robots.txt`, `sitemap.xml`; immagini WebP 800/1200 in `public/img/`; font in `public/fonts/`
- Hosting: Vercel, progetto `oliveti-ritrovati` (team `fusill001s-projects`), produzione https://oliveti-ritrovati.vercel.app
- `vercel.json`: `outputDirectory: public`, cleanUrls, header di sicurezza (CSP), cache, redirect `/natale → /#regali`
- `middleware.js` (Vercel Routing Middleware): login Basic Auth su `/outreach`
- `outreach/`: script Python locali (scraper, email, dashboard) — mai in produzione
- Git: https://github.com/fusill001/oliveti-ritrovati — si lavora nel worktree `workspaces/oliveti-redesign` (branch `redesign`), poi `git push origin redesign:main` (deploy automatico)

## Design System / UI
- Scuro e oro: sfondo `#1b1916`-ish, oro `--oro`, testo crema. Variabili in cima a `site.css`.
- Display: Archivo variable (stretch condensed, 800). Logo: Salmond bold.
- Hero: titolo "L'olio ritrovato" + bottiglia 3D che allo scroll mostra i versi di Omero, si svita, versa olio verde e torna dritta.
  - `html.has-3d` deciso nell'head (WebGL2 e niente reduced-motion); altrimenti foto statica.
  - Altezze legate al viewport (`--t`, `--bh`): il primo schermo deve sempre mostrare titolo, bottiglia e pulsanti (MacBook con barre, iPhone SE).
- QA obbligatoria prima di ogni deploy: 8 viewport (1470×694, 1440, 1920, 1280×720, iPad, iPhone, iPhone SE, Android) e le fasi dell'hero.

## Variabili d'Ambiente (nomi, non valori)
- Vercel production: `OUTREACH_USER`, `OUTREACH_PASSWORD`
- `outreach/.env` (locale): `GMAIL_USER`, `GMAIL_APP_PASSWORD`

## Decisioni Architetturali
- Ordini via **WhatsApp**: carrello in localStorage `or_cart_v1` → `<dialog id="checkout">` (dati consegna + consenso) → wa.me al 393393792491, poi carrello svuotato. Nessun dato personale salvato sul sito. Niente Stripe.
- Privacy: solo storage tecnico (`or_cart_v1`, `or_notice`) + Vercel Web Analytics senza cookie → nessun banner di consenso obbligatorio, solo avviso informativo. Pagine `public/privacy.html`, `public/condizioni.html`: aggiornarle se cambiano fornitori o trattamenti.
- Prezzi decisi da Emanuele (04/12/26): bottiglia 500 ml 10 €, bag-in-box 3 L 30 €, 5 L 50 €, Box Natale 35 €, Adozione olivo 49 €/anno (da confermare).
- Asset con query di versione (`?v=N`) e `/assets` in `must-revalidate`: **a ogni modifica di CSS/JS alzare `?v=` in index.html**. Immagini e font restano in cache 7 giorni.
- Bottiglia 3D costruita in codice (non GLB) con etichetta vera da `brand/oliveti-ritrovati-etichetta.pdf`.
- CSP solo same-origin (niente CDN, niente Google Fonts): ogni libreria e font va self-hosted.

## Vincoli e Note Importanti
- Mai inventare recensioni, analisi o premi. Olivarum: "campagna 2022/23", da confermare a chi è andato.
- `outreach/.env`, `contacts.csv`, `wa_messages.txt`: mai in git (contengono dati di terzi e segreti).
- Mancano per legge: P.IVA/REA nel footer, pagine privacy e condizioni di vendita.
- Vercel Hobby: niente dominio personalizzato per ora (scelta di budget).
- Python: `uv run python` (python3 diretto è bloccato).
