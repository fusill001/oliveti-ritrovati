## Stato: 2026-12-04

### ✅ Moduli funzionanti (sito, produzione su oliveti-ritrovati.vercel.app)
- Homepage statica unica (`public/index.html` + `public/assets/site.css` + `public/assets/site.js`), nessun build
- Shop con carrello in localStorage (`or_cart_v1`) → messaggio WhatsApp precompilato al 393393792491
  - Bottiglia 500 ml 10 € · Bag-in-box 3 L 30 € · 5 L 50 € · Box Tavola Natale 35 €
- Sezioni: hero, prove, shop, storia, video Matera, olio (varietà, degustazione, scheda, valori nutrizionali), metodo, fondatore, regali, ristoranti/Novellolio, visite, FAQ, contatti, footer legale
- Font self-hosted: Archivo variable (OFL) + Salmond bold (logo); immagini WebP 800/1200
- SEO: canonical, OG image 1200x630, JSON-LD Organization + Product, sitemap.xml, robots.txt, 404.html
- `vercel.json`: cleanUrls, redirect /natale → /#regali, cache immagini/font 7 giorni, header di sicurezza, /outreach noindex
- Lighthouse mobile: Accessibilità 100, Best practices 100, SEO 100
- Hero 3D (`public/assets/bottle3d.js`, three.js r187 self-hosted in `assets/vendor/`): bottiglia costruita in codice con etichetta vera (`img/label.webp` + `label-orm.webp` per la lamina oro); allo scroll ruota sui versi di Omero, svita il tappo, si inclina e versa olio verde. Attiva solo con WebGL2 e senza reduced-motion (classe `has-3d` decisa nell'head); altrimenti resta la foto
- Header di sicurezza: CSP, X-Frame-Options, COOP (vercel.json)
- Audit 04/12: sicurezza+SEO e posizionamento+concorrenti (vedi sotto)

### 🔧 In sviluppo
- Nessuno

### ⚠️ Audit 04/12 — da decidere con Emanuele
- CRITICO: /outreach è pubblico con ~480 contatti di terzi e password nel sorgente (anche nella storia git, commit 116433b)
- Prezzi sotto i concorrenti storytelling (26–50 €/L): segnala "olio comune"; valutare 12/36/55 €
- Spedizione a costo fisso scritto (oggi "caso per caso") e metodi di pagamento
- Offerta "Adotta un olivo" (concorrenti: Ager Oliva 59 €, Olivami 32 €)
- Pagine /privacy e /condizioni (recesso, garanzia), Reg. UE 1169/2011 art. 14

### ❌ Non ancora fatto
- P.IVA / REA nel footer (obbligatori D.Lgs 70/2003): dato mancante
- Correzioni etichetta suggerite da Giovanni Lacertosa (file sorgente etichetta da individuare)
- Dominio personalizzato
- Recensioni reali di clienti

### File modificati/creati (redesign, commit 0019d25)
- public/index.html, public/assets/site.css, public/assets/site.js, public/404.html
- public/robots.txt, public/sitemap.xml, public/img/*, public/fonts/archivo-var.woff2, public/fonts/salmond-bold.woff2
- vercel.json
- Rimossi: style.css, natale.html, bottiglia.glb, font trial GraphikX, immagini vecchie non usate

### Prossimi step
1. Aggiungere P.IVA/REA della cooperativa al footer
2. Verificare licenza Salmond (font del logo)
3. Citazione Odissea: è il libro XXIII (sull'etichetta risulta XIII) — da verificare
4. Analisi di laboratorio (acidità, polifenoli) da mostrare nella scheda olio
5. Scontorno bottiglia ad alta risoluzione per l'hero
