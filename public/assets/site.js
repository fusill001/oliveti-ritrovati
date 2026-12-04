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
  const sendEl = document.getElementById('cart-send');

  const render = () => {
    controls.forEach(c => {
      const q = cart[c.dataset.product] || 0;
      c.querySelector('output').textContent = q;
      c.querySelector('[data-step="-1"]').disabled = q === 0;
    });
    const lines = Object.entries(cart).map(([id, q]) => ({ q, ...products[id] }));
    const total = lines.reduce((s, l) => s + l.q * l.price, 0);
    const open = lines.length > 0;
    cartEl.classList.toggle('is-open', open);
    document.body.classList.toggle('has-cart', open);
    cartEl.setAttribute('aria-hidden', !open);
    sendEl.tabIndex = open ? 0 : -1;
    itemsEl.textContent = lines.map(l => `${l.q}× ${l.name}`).join(' · ');
    totalEl.textContent = eur(total);
    const msg = [
      'Buongiorno, vorrei ordinare:',
      ...lines.map(l => `• ${l.q}× ${l.name} — ${eur(l.q * l.price)}`),
      `Totale prodotti: ${eur(total)}`,
      '',
      'Nome: ',
      'Indirizzo di consegna (via, CAP, città) oppure ritiro a Matera: ',
    ].join('\n');
    sendEl.href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {}
  };

  controls.forEach(c => c.addEventListener('click', e => {
    const b = e.target.closest('button[data-step]');
    if (!b) return;
    const id = c.dataset.product;
    const q = Math.max(0, Math.min(99, (cart[id] || 0) + +b.dataset.step));
    if (q) cart[id] = q; else delete cart[id];
    render();
  }));
  render();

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
