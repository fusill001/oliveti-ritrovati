(() => {
  const WA = '393393792491';
  const KEY = 'or_cart_v1';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eur = n => n.toLocaleString('it-IT') + ' €';

  // header + menu
  const header = document.querySelector('.header');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const menuBtn = document.querySelector('.menu-btn');
  const drawer = document.getElementById('drawer');
  const setMenu = open => {
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    drawer.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  drawer.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) { setMenu(false); menuBtn.focus(); } });

  // cart
  const controls = [...document.querySelectorAll('.qty[data-product]')];
  const products = Object.fromEntries(controls.map(c => [c.dataset.product, { name: c.dataset.name, price: +c.dataset.price }]));
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  for (const id of Object.keys(cart)) if (!products[id] || !(cart[id] > 0)) delete cart[id];

  const cartEl = document.getElementById('cart');
  const itemsEl = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  const dlg = document.getElementById('checkout');
  const form = document.getElementById('co-form');
  const linesEl = document.getElementById('co-lines');
  const coTotal = document.getElementById('co-total');
  const toast = document.getElementById('toast');

  const lineList = () => Object.entries(cart).map(([id, q]) => ({ id, q, ...products[id] }));
  const setQty = (id, q) => {
    q = Math.max(0, Math.min(99, q));
    if (q) cart[id] = q; else delete cart[id];
    render();
  };

  const render = () => {
    controls.forEach(c => {
      const q = cart[c.dataset.product] || 0;
      c.querySelector('output').textContent = q;
      c.querySelector('[data-step="-1"]').disabled = q === 0;
    });
    const lines = lineList();
    const total = lines.reduce((s, l) => s + l.q * l.price, 0);
    const open = lines.length > 0;
    cartEl.classList.toggle('is-open', open);
    document.body.classList.toggle('has-cart', open);
    cartEl.setAttribute('aria-hidden', !open);
    cartEl.inert = !open;
    itemsEl.textContent = lines.map(l => `${l.q}× ${l.name}`).join(' · ');
    totalEl.textContent = eur(total);
    coTotal.textContent = eur(total);
    linesEl.replaceChildren(...lines.map(l => {
      const li = document.createElement('li');
      li.innerHTML = `<span class="co-line__name"></span>
        <span class="qty qty--sm"><button type="button" data-id="${l.id}" data-step="-1" aria-label="Togli uno">−</button><output>${l.q}</output><button type="button" data-id="${l.id}" data-step="1" aria-label="Aggiungi uno">+</button></span>
        <strong class="num">${eur(l.q * l.price)}</strong>`;
      li.firstElementChild.textContent = l.name;
      return li;
    }));
    if (!open && dlg.open) dlg.close();
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {}
  };

  controls.forEach(c => c.addEventListener('click', e => {
    const b = e.target.closest('button[data-step]');
    if (b) setQty(c.dataset.product, (cart[c.dataset.product] || 0) + +b.dataset.step);
  }));
  linesEl.addEventListener('click', e => {
    const b = e.target.closest('button[data-step]');
    if (b) setQty(b.dataset.id, (cart[b.dataset.id] || 0) + +b.dataset.step);
  });

  // checkout: review, delivery details, privacy consent → WhatsApp
  document.getElementById('cart-open').addEventListener('click', () => dlg.showModal());
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
  const shipFields = form.querySelector('[data-ship]');
  const syncShip = () => {
    const ship = form.consegna.value === 'spedizione';
    shipFields.hidden = !ship;
    form.indirizzo.required = ship;
  };
  form.addEventListener('change', syncShip);
  syncShip();

  let toastTimer;
  const showToast = (text, undo) => {
    toast.querySelector('span').textContent = text;
    const btn = toast.querySelector('button');
    btn.hidden = !undo;
    btn.onclick = () => { undo(); toast.hidden = true; };
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 9000);
  };
  const emptyCart = msg => {
    const saved = { ...cart };
    cart = {};
    render();
    showToast(msg, () => { cart = saved; render(); });
  };
  document.getElementById('co-clear').addEventListener('click', () => emptyCart('Carrello svuotato.'));

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const lines = lineList();
    const total = lines.reduce((s, l) => s + l.q * l.price, 0);
    const ship = form.consegna.value === 'spedizione';
    const msg = [
      'Buongiorno, vorrei ordinare:',
      ...lines.map(l => `• ${l.q}× ${l.name} — ${eur(l.q * l.price)}`),
      `Totale prodotti: ${eur(total)}`,
      '',
      `Nome: ${form.nome.value.trim()}`,
      ship ? `Spedizione a: ${form.indirizzo.value.trim().replace(/\s*\n\s*/g, ', ')}` : 'Ritiro a Matera',
      ...(form.note.value.trim() ? [`Note: ${form.note.value.trim()}`] : []),
      '',
      'Ho letto informativa privacy e condizioni di vendita.',
    ].join('\n');
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    dlg.close();
    form.reset();
    syncShip();
    emptyCart('Ordine pronto su WhatsApp: premi invio nella chat. Ti rispondiamo con spedizione e pagamento.');
  });
  render();

  // first-visit notice: only technical storage, no consent needed, so a plain "ok"
  const notice = document.getElementById('notice');
  try {
    if (!localStorage.getItem('or_notice')) {
      // appear after the first scroll, so the hero's first screen stays clean
      addEventListener('scroll', () => { notice.hidden = false; }, { once: true, passive: true });
      notice.querySelector('button').addEventListener('click', () => {
        notice.hidden = true;
        try { localStorage.setItem('or_notice', '1'); } catch {}
      });
    }
  } catch {}

  // reveal
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-reveal]').forEach(el => reduced ? el.classList.add('is-in') : io.observe(el));

  // film: load and play only when visible
  const video = document.querySelector('.film video');
  if (video && !reduced) {
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting) {
        if (!video.src) video.src = video.dataset.src;
        video.play().catch(() => {});
      } else video.pause();
    }, { rootMargin: '200px' }).observe(video);
  }

  // hero bottle: tilt with scroll, only while hero is on screen
  const bottle = document.querySelector('.hero__bottle');
  const hero = document.querySelector('.hero');
  if (bottle && !reduced) {
    let visible = true, ticking = false;
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(hero);
    const tilt = () => {
      ticking = false;
      const p = Math.min(1, scrollY / hero.offsetHeight);
      bottle.style.setProperty('--bottle-y', `${p * 90}px`);
      bottle.style.setProperty('--bottle-r', `${-6 + p * 14}deg`);
    };
    addEventListener('scroll', () => {
      if (visible && !ticking && !document.documentElement.classList.contains('has-3d')) { ticking = true; requestAnimationFrame(tilt); }
    }, { passive: true });
  }
})();
