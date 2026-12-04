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

### 🔧 In sviluppo
- Nessuno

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
