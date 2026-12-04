## Stato: 2026-12-04

> Documenti: `PROJECT.md` (bibbia tecnica) · `CREDENTIALS.md` (dove stanno i segreti) · `ROADMAP.md` (piano) · `GOOGLE_BUSINESS.md` (testi profilo Google) · `PROGETTO.md` (brand e marketing)

### ✅ Moduli funzionanti (produzione: oliveti-ritrovati.vercel.app)
- Homepage statica unica, nessun build
- Shop con carrello in localStorage (`or_cart_v1`) → messaggio WhatsApp precompilato
  - Bottiglia 500 ml 10 € · Bag-in-box 3 L 30 € · 5 L 50 € · Box Tavola Natale 35 € · Adozione olivo 49 €/anno
- Hero 3D (`assets/bottle3d.js`, three.js r187 self-hosted): bottiglia con etichetta vera, mostra i versi di Omero, si svita, versa olio verde, torna dritta
  - Adattato all'altezza dello schermo (MacBook con barre, iPhone SE): titolo, bottiglia e pulsanti sempre nel primo schermo
  - Rotazione rallentata (feedback 04/12: su iPhone girava troppo veloce all'inizio)
- Sezioni: hero, prove, shop, storia, video, olio (scheda degustazione nuova), metodo, fondatore, regali, **adotta un olivo**, ristoranti, visite, FAQ, contatti (+ "Avvisami alla raccolta" su WhatsApp)
- SEO: canonical, OG/Twitter, JSON-LD Organization + Product (anche adozione), sitemap, robots, 404
- Sicurezza: CSP, X-Frame-Options, COOP; `/outreach` dietro login lato server (`middleware.js`)
- Cache: `/assets` sempre rivalidato + `?v=N` negli URL (causa del hero rotto visto su Mac: CSS vecchio in cache 7 giorni)
- QA a 8 viewport con Playwright (script in scratchpad, ricetta in PROJECT.md)

### 🔧 In sviluppo
- Nessuno

### ❌ Non ancora fatto (serve un dato di Emanuele → vedi ROADMAP.md)
- P.IVA / REA / sede legale nel footer
- Pagine /privacy e /condizioni, costo spedizione, metodi di pagamento
- Conferma prezzo adozione 49 € e contenuti
- Recensioni reali, analisi di laboratorio, conferma premio Olivarum
- Correzioni etichetta (Giovanni Lacertosa), citazione Odissea
- Profilo Google Business (testi pronti in GOOGLE_BUSINESS.md)
- Canale WhatsApp vero (oggi: messaggio precompilato "avvisami")

### File modificati/creati (04/12)
- public/index.html, public/assets/site.css, public/assets/site.js, public/assets/bottle3d.js
- public/assets/vendor/three.module.min.js, three.core.js; public/img/label.webp, label-orm.webp
- vercel.json, middleware.js, .gitignore
- PROJECT.md, CREDENTIALS.md, ROADMAP.md, GOOGLE_BUSINESS.md (nuovi); PROGETTO.md (stack → PROJECT.md)

### Prossimi step
1. Dati legali nel footer + pagine privacy/condizioni
2. Spedizione a prezzo fisso scritto nello shop
3. Profilo Google Business
4. Recensioni vere dopo le consegne di Natale

### 🔧 Proposte di miglioramento
- Vercel Web Analytics (senza cookie, gratis su Hobby) per sapere quali sezioni portano ordini
- Foto ad alta risoluzione della bottiglia scontornata come fallback per chi non ha WebGL o ha il risparmio animazioni attivo
- "Diario della campagna" mensile: contenuto per adottanti, canale WhatsApp e SEO
