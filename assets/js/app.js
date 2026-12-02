/* Nuba Gallery — demo storefront */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const IMG = (id, w = 400) => `https://www.artic.edu/iiif/2/${id}/full/${w},/0/default.jpg`;
const eur = n => '€' + (Number.isInteger(n) ? n.toLocaleString('en-IE') : n.toLocaleString('en-IE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('nb_' + k)) ?? d } catch { return d } }, set: (k, v) => { try { localStorage.setItem('nb_' + k, JSON.stringify(v)) } catch {} } };
const star = '<svg><use href="#i-star"/></svg>';

const CATS = [
  { k: 'land', n: 'Landscapes', hero: 1 },
  { k: 'port', n: 'Portraits', hero: 9 },
  { k: 'sea', n: 'Seascapes', hero: 43 },
  { k: 'still', n: 'Still Life', hero: 13 },
  { k: 'mod', n: 'Modern & Abstract', hero: 65 },
  { k: 'jap', n: 'Japanese Prints', hero: 28 },
  { k: 'gift', n: 'Gifts under €100', hero: 34 }
];
const P = window.NB.items.map(r => {
  const [id, t, a, y, c, img, ratio, price, old, f] = r;
  const seed = (id * 9301 + 49297) % 233280 / 233280;
  return { id, t, a, y, c, img, ratio, price, old, f, rating: Math.round((4.3 + seed * .7) * 10) / 10, rev: 6 + Math.floor(seed * 58), orient: ratio >= 1.15 ? 'land' : ratio <= .87 ? 'port' : 'sq' };
});
const byId = id => P.find(p => p.id === +id);
const inCat = (p, k) => k === 'all' ? true : k === 'gift' ? p.price < 100 : k === 'best' ? p.f === 'b' : k === 'new' ? p.f === 'n' : p.c === k;

/* configuration options */
const SIZES = { land: ['40 × 30', '70 × 50', '100 × 70'], port: ['30 × 40', '50 × 70', '70 × 100'], sq: ['40 × 40', '60 × 60', '80 × 80'] };
const SIZE_ADD = [0, 40, 90], SIZE_N = ['Small', 'Medium', 'Large'], FMUL = [1, 1.4, 1.9];
const MEDIA = [{ k: 'paper', n: 'Fine Art Paper', d: '310gsm cotton rag', add: 0 }, { k: 'canvas', n: 'Stretched Canvas', d: '400gsm, 3.8cm frame', add: 30 }];
const FRAMES = [{ k: 'none', n: 'Unframed', add: 0 }, { k: 'black', n: 'Black Wood', add: 39 }, { k: 'oak', n: 'Natural Oak', add: 45 }, { k: 'gold', n: 'Gilded Gold', add: 65 }];
const frameAdd = (f, s) => Math.round(FRAMES.find(x => x.k === f).add * FMUL[s]);
const unit = (p, o) => p.price + SIZE_ADD[o.s] + MEDIA.find(m => m.k === o.m).add + frameAdd(o.f, o.s);
const optLabel = (p, o) => `${SIZE_N[o.s]} ${SIZES[p.orient][o.s]} cm · ${MEDIA.find(m => m.k === o.m).n} · ${FRAMES.find(x => x.k === o.f).n}`;

let cart = store.get('cart', []), wish = store.get('wish', []), orders = store.get('orders', []), user = store.get('user', null);

/* ---------- render helpers ---------- */
const stars = (r, n) => `<div class="stars">${[1, 2, 3, 4, 5].map(i => star.replace('<svg>', `<svg class="${i <= Math.round(r) ? '' : 'e'}">`)).join('')}<span>(${n})</span></div>`;
const card = p => `<article class="pc" data-id="${p.id}">
  <div class="pi" data-view="${p.id}">${p.old ? `<span class="tag sale">−${Math.round((1 - p.price / p.old) * 100)}%</span>` : p.f === 'n' ? '<span class="tag">New</span>' : p.f === 'b' ? '<span class="tag">Bestseller</span>' : ''}
    <button class="wl ${wish.includes(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-label="Add to wishlist"><svg><use href="#i-heart${wish.includes(p.id) ? '-f' : ''}"/></svg></button>
    <div class="fr" style="aspect-ratio:${p.ratio}"><img src="${IMG(p.img)}" alt="${esc(p.t)} by ${esc(p.a)}" loading="lazy"></div></div>
  <div class="pb"><h3 data-view="${p.id}" title="${esc(p.t)}">${esc(p.t)}</h3><div class="ar">${esc(p.a)}, ${p.y}</div>${stars(p.rating, p.rev)}
    <div class="price"><small>from</small>${eur(p.price)}${p.old ? `<s>${eur(p.old)}</s>` : ''}</div>
    <button class="add" data-add="${p.id}"><svg><use href="#i-cart"/></svg>Add to Cart</button></div></article>`;

function toast(html) {
  const t = $('#toast'); t.innerHTML = html; t.classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600);
}
function badges() {
  const n = cart.reduce((s, i) => s + i.q, 0);
  [['#cartN', n], ['#wishN', wish.length]].forEach(([s, v]) => { const b = $(s); if (b.textContent != v) { b.textContent = v; b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 250) } });
}
const save = () => { store.set('cart', cart); store.set('wish', wish); store.set('orders', orders); badges() };

/* ---------- home ---------- */
function home() {
  const hero = byId(9);
  $('#heroArt').innerHTML = `<img src="${IMG(hero.img, 843)}" alt="${esc(hero.t)} by ${esc(hero.a)}">`;
  $('#heroArt').style.aspectRatio = hero.ratio;
  $('#heroPlaque').innerHTML = `<b>${esc(hero.t)}</b>${esc(hero.a)}, ${hero.y}`;
  $('#heroArt').style.cursor = 'pointer'; $('#heroArt').dataset.view = hero.id;

  $('#cats').innerHTML = CATS.map(c => { const p = byId(c.hero); return `<button class="cat" data-shop="${c.k}"><span class="ci"><img src="${IMG(p.img)}" alt="" loading="lazy"></span>${c.n}<small>${P.filter(x => inCat(x, c.k)).length} works</small></button>` }).join('');
  $('#ddCats').innerHTML = CATS.map(c => `<button data-shop="${c.k}"><img src="${IMG(byId(c.hero).img, 200)}" alt="">${c.n}<small>${P.filter(x => inCat(x, c.k)).length}</small></button>`).join('');
  $('#bestT').innerHTML = P.filter(p => p.f === 'b').map(card).join('');
  $('#newT').innerHTML = P.filter(p => p.f === 'n').map(card).join('');
  $('#bnImg').style.backgroundImage = `url(${IMG(byId(28).img, 843)})`;
  $('#pr1').style.backgroundImage = `url(${IMG(byId(21).img, 843)})`;
  $('#pr2').style.backgroundImage = `url(${IMG(byId(5).img, 843)})`;
  $('#abImgs').innerHTML = [1, 47, 66].map(i => `<figure><img src="${IMG(byId(i).img, 600)}" alt="${esc(byId(i).t)}" loading="lazy"></figure>`).join('');
  $('#nwL').style.backgroundImage = `url(${IMG(byId(29).img, 600)})`;
  $('#nwR').style.backgroundImage = `url(${IMG(byId(53).img, 600)})`;
  $('#mnav').innerHTML = `<a href="#top">Home</a><button data-shop="all">Shop all</button><a href="#new">New Arrivals</a><a href="#best">Best Sellers</a><a href="#about">About Us</a><button data-open="contact">Contact Us</button><button data-open="account">My Account</button><small>Categories</small>${CATS.map(c => `<button data-shop="${c.k}">${c.n}</button>`).join('')}`;

  $$('.car').forEach(c => {
    const t = $('.track', c), step = () => t.clientWidth * .8;
    $('.prev', c).onclick = () => t.scrollBy({ left: -step(), behavior: 'smooth' });
    $('.next', c).onclick = () => t.scrollBy({ left: step(), behavior: 'smooth' });
  });
}

/* ---------- sheet ---------- */
const sheet = $('#sheet'), scrim = $('#scrim');
function open(html, size = '') {
  $('#sheetC').innerHTML = html; sheet.className = 'sheet on ' + size; scrim.classList.add('on');
  sheet.scrollTop = 0; document.body.style.overflow = 'hidden';
}
function close() { sheet.classList.remove('on'); $('#drawer').classList.remove('on'); scrim.classList.remove('on'); document.body.style.overflow = '' }
$('#sheetX').onclick = close; scrim.onclick = close;
addEventListener('keydown', e => e.key === 'Escape' && close());

/* ---------- shop listing ---------- */
let F = { cat: 'all', artist: '', sort: 'pop', orient: '', price: '', q: '' };
function shop(cat, q = '') {
  F = { cat: cat || 'all', artist: '', sort: 'pop', orient: '', price: '', q };
  const artists = [...new Set(P.map(p => p.a))].sort((a, b) => a.split(' ').pop().localeCompare(b.split(' ').pop()));
  open(`<div class="shop-h"><div><p class="eyebrow">— The collection</p><h2 class="st" id="shT"></h2><p class="count" id="shN"></p></div></div>
  <div class="chips">${[{ k: 'all', n: 'All works' }, { k: 'best', n: 'Best Sellers' }, { k: 'new', n: 'New Arrivals' }, ...CATS].map(c => `<button class="chip" data-v="${c.k}">${c.n}</button>`).join('')}</div>
  <div class="filters">
    <div class="fld"><label>Artist</label><select data-f="artist"><option value="">All artists</option>${artists.map(a => `<option>${esc(a)}</option>`).join('')}</select></div>
    <div class="fld"><label>Orientation</label><select data-f="orient"><option value="">Any</option><option value="land">Landscape</option><option value="port">Portrait</option><option value="sq">Square</option></select></div>
    <div class="fld"><label>Price</label><select data-f="price"><option value="">Any price</option><option value="0-100">Under €100</option><option value="100-130">€100 – €130</option><option value="130-999">Over €130</option></select></div>
    <div class="fld"><label>Sort by</label><select data-f="sort"><option value="pop">Most popular</option><option value="new">Newest</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option><option value="az">Title A–Z</option></select></div>
  </div>
  <div class="grid" id="shG"></div>`);
  $$('#sheetC select[data-f]').forEach(el => el.onchange = () => { F[el.dataset.f] = el.value; list() });
  $$('#sheetC .chip').forEach(b => b.onclick = () => { F.cat = b.dataset.v; F.q = ''; list() });
  list();
}
function list() {
  let r = P.filter(p => inCat(p, F.cat));
  if (F.q) { const q = F.q.toLowerCase(); r = P.filter(p => (p.t + ' ' + p.a + ' ' + (CATS.find(c => c.k === p.c) || {}).n + ' ' + p.y).toLowerCase().includes(q)) }
  if (F.artist) r = r.filter(p => p.a === F.artist);
  if (F.orient) r = r.filter(p => p.orient === F.orient);
  if (F.price) { const [a, b] = F.price.split('-').map(Number); r = r.filter(p => p.price >= a && p.price < b) }
  const s = { pop: (a, b) => (b.f === 'b') - (a.f === 'b') || b.rev - a.rev, new: (a, b) => (b.f === 'n') - (a.f === 'n') || b.id - a.id, lo: (a, b) => a.price - b.price, hi: (a, b) => b.price - a.price, az: (a, b) => a.t.localeCompare(b.t) }[F.sort];
  r.sort(s);
  const name = F.q ? `Results for “${esc(F.q)}”` : ({ all: 'All Artworks', best: 'Best Sellers', new: 'New Arrivals' }[F.cat] || CATS.find(c => c.k === F.cat).n);
  $('#shT').innerHTML = name; $('#shN').textContent = `${r.length} ${r.length === 1 ? 'work' : 'works'}`;
  $$('#sheetC .chip').forEach(b => b.classList.toggle('on', !F.q && b.dataset.v === F.cat));
  $('#shG').innerHTML = r.length ? r.map(card).join('') : `<div class="empty" style="grid-column:1/-1">No works match these filters.<br><button class="btn dark" data-shop="all">Reset filters</button></div>`;
}

/* ---------- product ---------- */
function product(id) {
  const p = byId(id); if (!p) return;
  const o = { s: 0, m: 'paper', f: 'black', q: 1 };
  const rel = P.filter(x => x.id !== p.id && (x.a === p.a || x.c === p.c)).sort((a, b) => (b.a === p.a) - (a.a === p.a)).slice(0, 4);
  const cat = CATS.find(c => c.k === p.c);
  open(`<div class="pd">
   <div class="pv"><div class="stage" id="stage">
      <svg class="sofa" viewBox="0 0 400 90" preserveAspectRatio="none"><rect x="10" y="20" width="380" height="50" rx="14" fill="#3e3a35"/><rect x="0" y="35" width="40" height="45" rx="12" fill="#35312c"/><rect x="360" y="35" width="40" height="45" rx="12" fill="#35312c"/><rect x="45" y="5" width="150" height="40" rx="12" fill="#4a453f"/><rect x="205" y="5" width="150" height="40" rx="12" fill="#4a453f"/><rect x="30" y="78" width="8" height="12" fill="#2a2520"/><rect x="362" y="78" width="8" height="12" fill="#2a2520"/></svg>
      <svg class="plant" viewBox="0 0 60 120"><path d="M30 70C10 50 8 25 18 10c4 20 10 35 12 60Zm0 0c20-20 22-45 12-60-4 20-10 35-12 60Zm0 0C5 62-2 45 2 32c8 14 18 25 28 38Zm0 0c25-8 32-25 28-38-8 14-18 25-28 38Z" fill="#5d6b4a"/><path d="M16 72h28l-4 46H20z" fill="#c9b79c"/></svg>
      <div class="art" id="art"><img src="${IMG(p.img, 843)}" alt="${esc(p.t)} by ${esc(p.a)}"></div>
    </div>
    <div class="vtog"><button class="on" data-v="studio">Studio view</button><button data-v="room">View in a room</button></div></div>
   <div>
    <p class="eyebrow">— ${cat.n}</p>
    <h2>${esc(p.t)}</h2>
    <p class="by">by <b>${esc(p.a)}</b> · ${p.y}</p>
    ${stars(p.rating, p.rev)}
    <div class="price" id="pp"></div>
    <p class="vat">Incl. VAT · Printed &amp; framed to order in Paris · Ships in 3–5 working days</p>
    <div class="opt"><h4>Material</h4><div class="ops">${MEDIA.map(m => `<button class="op" data-o="m" data-v="${m.k}"><span>${m.n}<small>${m.d}${m.add ? ' · +' + eur(m.add) : ''}</small></span></button>`).join('')}</div></div>
    <div class="opt"><h4>Size <span>cm, image area</span></h4><div class="ops">${SIZE_N.map((n, i) => `<button class="op" data-o="s" data-v="${i}"><span>${n}<small>${SIZES[p.orient][i]}${SIZE_ADD[i] ? ' · +' + eur(SIZE_ADD[i]) : ''}</small></span></button>`).join('')}</div></div>
    <div class="opt"><h4>Frame <span id="fAdd"></span></h4><div class="ops">${FRAMES.map(f => `<button class="op" data-o="f" data-v="${f.k}"><i class="sw ${f.k}"></i>${f.n}</button>`).join('')}</div></div>
    <div class="buy"><div class="qty"><button data-q="-1" aria-label="Less">−</button><span id="qn">1</span><button data-q="1" aria-label="More">+</button></div>
      <button class="btn dark" id="addP"><svg><use href="#i-cart"/></svg>Add to Cart</button>
      <button class="wlb ${wish.includes(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-label="Wishlist"><svg><use href="#i-heart${wish.includes(p.id) ? '-f' : ''}"/></svg></button></div>
    <button class="btn gold full" id="buyNow">Buy it now</button>
    <div class="perks" style="margin-top:18px"><div><svg><use href="#i-truck"/></svg>Free EU delivery over €150</div><div><svg><use href="#i-return"/></svg>30‑day free returns</div><div><svg><use href="#i-award"/></svg>Archival inks, 100+ years</div><div><svg><use href="#i-shield"/></svg>Secure checkout</div></div>
    <details open><summary>About this work</summary><p>${esc(p.t)} was painted by ${esc(p.a)} in ${p.y}. The original belongs to the collection of the Art Institute of Chicago and is in the public domain. Our reproduction is made from the museum's high‑resolution scan and colour‑proofed by hand.</p></details>
    <details><summary>Printing &amp; framing</summary><ul><li>Giclée print with 12 pigment inks on 310gsm Hahnemühle‑style cotton rag, or 400gsm poly‑cotton canvas</li><li>Frames in solid FSC wood, 2.5 cm profile, with anti‑reflective acrylic glazing</li><li>Framed paper prints include a 5 cm off‑white mount</li><li>Arrives ready to hang, fixings included</li></ul></details>
    <details><summary>Delivery &amp; returns</summary><p>Standard delivery €9.90 (free over €150), express €19.90. We ship to all 27 EU countries plus the UK, Switzerland and Norway. Not in love with it? Return within 30 days for a full refund.</p></details>
   </div></div>
   <div class="related"><h3>You may also like</h3><div class="grid">${rel.map(card).join('')}</div></div>`);

  const upd = () => {
    const u = unit(p, o), old = p.old ? u + (p.old - p.price) : 0;
    $('#pp').innerHTML = `${eur(u)}${old ? `<s>${eur(old)}</s>` : ''}`;
    $('#fAdd').textContent = o.f === 'none' ? '' : '+' + eur(frameAdd(o.f, o.s));
    $$('#sheetC .op').forEach(b => b.classList.toggle('on', String(o[b.dataset.o]) === b.dataset.v));
    const art = $('#art'), room = $('#stage').classList.contains('room');
    art.className = `art f-${o.f} ${o.m === 'paper' && o.f !== 'none' ? 'mat' : ''} ${o.m === 'canvas' && o.f === 'none' ? 'canvas' : ''}`;
    art.style.padding = o.m === 'paper' && o.f !== 'none' ? (room ? '8px' : '18px') : '0';
    const base = room ? [.28, .38, .5][o.s] : [.62, .72, .8][o.s], r = p.ratio;
    art.style.width = (r >= 1 ? base * 100 : base * 100 * r) + '%';
    art.style.aspectRatio = r; art.style.marginBottom = room ? '22%' : '0';
    $('#qn').textContent = o.q;
  };
  $$('#sheetC .op').forEach(b => b.onclick = () => { o[b.dataset.o] = b.dataset.o === 's' ? +b.dataset.v : b.dataset.v; upd() });
  $$('#sheetC .vtog button').forEach(b => b.onclick = () => { $$('#sheetC .vtog button').forEach(x => x.classList.toggle('on', x === b)); $('#stage').classList.toggle('room', b.dataset.v === 'room'); upd() });
  $$('#sheetC [data-q]').forEach(b => b.onclick = () => { o.q = Math.max(1, Math.min(9, o.q + +b.dataset.q)); upd() });
  $('#addP').onclick = () => { addToCart(p.id, { s: o.s, m: o.m, f: o.f }, o.q) };
  $('#buyNow').onclick = () => { addToCart(p.id, { s: o.s, m: o.m, f: o.f }, o.q, true); checkout() };
  upd();
}

/* ---------- cart ---------- */
function addToCart(id, opt = { s: 0, m: 'paper', f: 'none' }, q = 1, silent) {
  const key = `${id}-${opt.s}-${opt.m}-${opt.f}`, p = byId(id);
  const ex = cart.find(i => i.key === key);
  ex ? ex.q = Math.min(9, ex.q + q) : cart.push({ key, id, ...opt, q });
  save();
  if (!silent) toast(`<b>✓</b> ${esc(p.t)} added to cart <button class="btn gold sm" data-open="cart" style="margin-left:8px">View cart</button>`);
}
const totals = () => {
  const sub = cart.reduce((s, i) => s + unit(byId(i.id), i) * i.q, 0);
  return { sub, ship: sub >= 150 || !sub ? 0 : 9.9 };
};
const row = (i, edit = true) => {
  const p = byId(i.id);
  return `<div class="ci-row"><div class="th"><img src="${IMG(p.img, 200)}" alt=""></div><div><h4>${esc(p.t)}</h4><small>${esc(p.a)}</small><small>${optLabel(p, i)}</small>
   ${edit ? `<div class="qty"><button data-cq="${i.key}" data-d="-1">−</button><span>${i.q}</span><button data-cq="${i.key}" data-d="1">+</button></div><button class="rm" data-rm="${i.key}">Remove</button>` : `<small>Qty ${i.q}</small>`}</div><b>${eur(unit(p, i) * i.q)}</b></div>`;
};
function cartView() {
  const { sub, ship } = totals(), left = Math.max(0, 150 - sub);
  open(`<h2 class="st">Your Cart</h2><p class="ss">${cart.reduce((s, i) => s + i.q, 0)} item(s)</p>
  ${cart.length ? `<div class="ship-bar">${left ? `Add <b>${eur(Math.round(left * 100) / 100)}</b> more for free EU delivery` : '🎉 You’ve unlocked <b>free delivery</b>'}<i style="--w:${Math.min(100, sub / 1.5)}%"></i></div>
   ${cart.map(i => row(i)).join('')}
   <div class="tot"><div><span>Subtotal</span><span>${eur(sub)}</span></div><div><span>Delivery</span><span>${ship ? eur(ship) : 'Free'}</span></div><div class="g"><span>Total</span><span>${eur(Math.round((sub + ship) * 100) / 100)}</span></div></div>
   <button class="btn dark full" style="margin-top:18px" data-open="checkout">Checkout</button><button class="btn line full" style="margin-top:8px" data-close>Continue shopping</button>`
    : `<div class="empty">Your cart is empty.<br><button class="btn gold" data-shop="all">Browse the collection</button></div>`}`, 'narrow');
}
function wishView() {
  const w = wish.map(byId).filter(Boolean);
  open(`<h2 class="st">Wishlist</h2><p class="ss">${w.length} saved work(s)</p><div class="wl-list">${w.length ? w.map(p => `<div class="ci-row"><div class="th"><img src="${IMG(p.img, 200)}" alt=""></div><div><h4 data-view="${p.id}" style="cursor:pointer">${esc(p.t)}</h4><small>${esc(p.a)}</small><button class="rm" data-wish="${p.id}">Remove</button></div><button class="btn gold sm" data-add="${p.id}">Add</button></div>`).join('') : '<div class="empty">Tap the heart on any artwork to save it here.<br><button class="btn gold" data-shop="best">See best sellers</button></div>'}</div>`, 'narrow');
}

/* ---------- checkout ---------- */
const COUNTRIES = ['France', 'Germany', 'Italy', 'Spain', 'Netherlands', 'Belgium', 'Austria', 'Portugal', 'Ireland', 'Luxembourg', 'Denmark', 'Sweden', 'Finland', 'Poland', 'Czechia', 'Greece', 'Croatia', 'Slovenia', 'Slovakia', 'Hungary', 'Romania', 'Bulgaria', 'Estonia', 'Latvia', 'Lithuania', 'Cyprus', 'Malta', 'Switzerland', 'Norway', 'United Kingdom'];
function checkout() {
  if (!cart.length) return cartView();
  const u = user || {};
  open(`<h2 class="st">Checkout</h2><p class="ss">Secure demo checkout. No real payment is taken.</p>
  <form class="co" id="coF" novalidate><div>
    <h3><i>1</i>Contact</h3><div class="fg">
      <div class="fld"><label>First name</label><input name="fn" required value="${esc(u.fn || '')}"></div><div class="fld"><label>Last name</label><input name="ln" required value="${esc(u.ln || '')}"></div>
      <div class="fld"><label>Email</label><input name="em" type="email" required value="${esc(u.em || '')}"></div><div class="fld"><label>Phone</label><input name="ph" type="tel" required placeholder="+33 6 12 34 56 78" value="${esc(u.ph || '')}"></div></div>
    <h3><i>2</i>Delivery address</h3><div class="fg">
      <div class="fld w2"><label>Street address</label><input name="ad" required></div>
      <div class="fld"><label>Postcode</label><input name="pc" required></div><div class="fld"><label>City</label><input name="ci" required></div>
      <div class="fld w2"><label>Country</label><select name="co">${COUNTRIES.map(c => `<option>${c}</option>`).join('')}</select></div></div>
    <h3><i>3</i>Delivery method</h3><div class="pm">
      <label><input type="radio" name="sh" value="std" checked><span>Standard delivery<small>3–5 working days · tracked</small></span><em id="stdP"></em></label>
      <label><input type="radio" name="sh" value="exp"><span>Express delivery<small>1–2 working days · DHL Express</small></span><em>€19.90</em></label></div>
    <h3><i>4</i>Payment</h3><div class="pm">
      <label><input type="radio" name="pay" value="cod" checked><span>Pay on delivery<small>Pay the courier by card or cash on arrival</small></span></label>
      <label class="dis"><input type="radio" disabled><span>Credit / debit card<small>Visa · Mastercard · Amex</small></span><em>Unavailable in demo</em></label>
      <label class="dis"><input type="radio" disabled><span>PayPal</span><em>Unavailable in demo</em></label>
      <label class="dis"><input type="radio" disabled><span>Apple Pay / Google Pay</span><em>Unavailable in demo</em></label></div>
  </div>
  <aside class="sum"><h3 style="margin-top:0">Order summary</h3>${cart.map(i => row(i, false)).join('')}
    <div class="tot"><div><span>Subtotal</span><span id="cs"></span></div><div><span>Delivery</span><span id="cd"></span></div><div class="g"><span>Total</span><span id="ct"></span></div></div>
    <button class="btn dark full" style="margin-top:16px">Place order</button><p class="vat" style="margin:10px 0 0;text-align:center">By placing your order you agree to our terms.</p></aside></form>`, 'mid');
  const f = $('#coF');
  const calc = () => { const { sub, ship } = totals(), d = f.sh.value === 'exp' ? 19.9 : ship; $('#stdP').textContent = ship ? '€9.90' : 'Free'; $('#cs').textContent = eur(sub); $('#cd').textContent = d ? eur(d) : 'Free'; $('#ct').textContent = eur(Math.round((sub + d) * 100) / 100); return { sub, d } };
  f.onchange = calc; calc();
  f.onsubmit = e => {
    e.preventDefault(); let ok = true;
    $$('input[required]', f).forEach(i => { const bad = !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)) || (i.type === 'tel' && i.value.replace(/\D/g, '').length < 7); i.classList.toggle('bad', bad); if (bad && ok) { i.focus(); ok = false } });
    if (!ok) return toast('Please complete the highlighted fields');
    const { sub, d } = calc(), ref = 'NB-' + Date.now().toString(36).slice(-6).toUpperCase();
    user = { fn: f.fn.value, ln: f.ln.value, em: f.em.value, ph: f.ph.value }; store.set('user', user);
    orders.unshift({ ref, date: new Date().toISOString(), items: cart, total: Math.round((sub + d) * 100) / 100, city: f.ci.value, country: f.co.value, ship: f.sh.value });
    cart = []; save();
    open(`<div class="done"><div class="ok"><svg><use href="#i-shield"/></svg></div><h2 class="st">Thank you, ${esc(user.fn)}!</h2><p class="ss" style="margin:0">Your order has been placed. You’ll pay the courier on delivery.</p><div class="ref">${ref}</div>
     <p style="font-size:14px;color:#5b5046;max-width:380px;margin:0 auto 22px">Our atelier will print and frame your artwork within 2 days. We’ll email tracking details to <b>${esc(user.em)}</b>.</p>
     <button class="btn dark" data-open="account">Track my order</button> <button class="btn line" data-close>Continue shopping</button></div>`, 'narrow');
  };
}

/* ---------- account / orders ---------- */
function account() {
  const steps = ['Confirmed', 'Printing', 'Framing', 'Shipped', 'Delivered'];
  open(`<h2 class="st">${user ? 'Hello, ' + esc(user.fn) : 'My Account'}</h2><p class="ss">${user ? esc(user.em) : 'Your orders on this device appear here.'}</p>
  <h3 style="font-size:16px;margin-bottom:10px">Your orders</h3>
  ${orders.length ? orders.map(o => { const h = (Date.now() - new Date(o.date)) / 36e5, s = Math.min(4, Math.floor(h / 12)); return `<div class="ord"><div class="ord-h"><span>${o.ref}</span><span>${eur(o.total)}</span></div><small>${new Date(o.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · ${o.items.reduce((a, i) => a + i.q, 0)} item(s) · ${esc(o.city)}, ${esc(o.country)}</small>
    <div class="stp">${steps.map((_, i) => `<i class="${i <= s ? 'on' : ''}"></i>`).join('')}</div><small>Status: <b style="color:var(--txt)">${steps[s]}</b></small></div>` }).join('') : '<div class="empty">No orders yet.<br><button class="btn gold" data-shop="all">Start shopping</button></div>'}
  ${user ? '<button class="btn line full" id="logout" style="margin-top:10px">Sign out</button>' : ''}`, 'narrow');
  const lo = $('#logout'); if (lo) lo.onclick = () => { user = null; store.set('user', null); account() };
}
function contact() {
  open(`<h2 class="st">Contact Us</h2><p class="ss">Questions about sizes, framing or an order? Our studio team replies within one working day.</p>
  <form id="ctF" class="fg"><div class="fld"><label>Name</label><input required></div><div class="fld"><label>Email</label><input type="email" required></div>
  <div class="fld w2"><label>Subject</label><select><option>Product question</option><option>Order &amp; delivery</option><option>Custom framing</option><option>Corporate &amp; hotel projects</option></select></div>
  <div class="fld w2"><label>Message</label><textarea required></textarea></div><button class="btn dark w2">Send message</button></form>
  <div class="info"><h4>Visit the atelier</h4><p>18 Rue de Seine, 75006 Paris · Mon–Sat 10:00–19:00<br>+33 1 42 60 12 34 · hello@nubagallery.eu</p></div>`, 'narrow');
  $('#ctF').onsubmit = e => { e.preventDefault(); close(); toast('<b>✓</b> Message sent. We’ll be in touch soon.') };
}
const INFO = {
  ship: ['Shipping & Delivery', [['Where do you ship?', 'All 27 EU countries plus the UK, Switzerland and Norway.'], ['How much is delivery?', 'Standard tracked delivery is €9.90, free on orders over €150. Express (1–2 working days) is €19.90.'], ['When will my order arrive?', 'Every piece is printed and framed to order within 2 working days, then delivered in 3–5 working days.']]],
  ret: ['Returns & Exchanges', [['30-day returns', 'Return any artwork within 30 days of delivery in its original packaging for a full refund.'], ['Damaged in transit?', 'Send us a photo within 7 days and we’ll reprint and resend it at no cost.']]],
  faq: ['FAQs', [['Are these original paintings?', 'No. They are museum‑quality giclée reproductions of public‑domain masterpieces, printed with archival pigment inks.'], ['What does “Small / Medium / Large” mean?', 'Sizes refer to the image area. Frames add about 5 cm on each side, and framed paper prints include a 5 cm mount.'], ['Can I order a custom size?', 'Yes. Contact us and our atelier will quote within one working day.']]],
  terms: ['Terms & Conditions', [['Demo store', 'Nuba Gallery is a demonstration website. No real orders are processed and no payment is taken.'], ['Images', 'Artwork images are public domain and courtesy of the Art Institute of Chicago open‑access programme (CC0).']]]
};
const info = k => open(`<h2 class="st">${INFO[k][0]}</h2><div class="info">${INFO[k][1].map(([h, p]) => `<h4>${h}</h4><p>${p}</p>`).join('')}</div>`, 'narrow');

/* ---------- global events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-add],[data-view],[data-wish],[data-shop],[data-open],[data-close],[data-cq],[data-rm],[data-info]');
  if (!t) return;
  const d = t.dataset;
  if (d.wish) { e.stopPropagation(); const id = +d.wish; wish = wish.includes(id) ? wish.filter(x => x !== id) : [...wish, id]; save();
    $$(`[data-wish="${id}"]`).forEach(b => { const on = wish.includes(id); b.classList.toggle('on', on); const u = $('use', b); if (u) u.setAttribute('href', '#i-heart' + (on ? '-f' : '')) });
    toast(wish.includes(id) ? '<b>♥</b> Saved to wishlist' : 'Removed from wishlist'); if (sheet.classList.contains('on') && $('.wl-list')) wishView(); return }
  if (d.add) { addToCart(+d.add); return }
  if (d.view) { product(d.view); return }
  if (d.shop) { e.preventDefault(); $('#drawer').classList.remove('on'); shop(d.shop); return }
  if (d.info) { info(d.info); return }
  if ('close' in d) { close(); return }
  if (d.cq) { const i = cart.find(x => x.key === d.cq); i.q = Math.max(1, Math.min(9, i.q + +d.d)); save(); cartView(); return }
  if (d.rm) { cart = cart.filter(x => x.key !== d.rm); save(); cartView(); return }
  if (d.open) { $('#drawer').classList.remove('on'); ({ cart: cartView, wish: wishView, checkout, account, contact })[d.open](); $('#toast').classList.remove('on') }
});
$('#burger').onclick = () => { $('#drawer').classList.add('on'); scrim.classList.add('on') };
$('#drawer').addEventListener('click', e => { if (e.target.closest('a')) close() });

/* search */
const q = $('#q'), sg = $('#sugg');
q.addEventListener('input', () => {
  const v = q.value.trim().toLowerCase();
  if (v.length < 2) return sg.classList.remove('on');
  const r = P.filter(p => (p.t + ' ' + p.a).toLowerCase().includes(v)).slice(0, 6);
  sg.innerHTML = r.length ? r.map(p => `<button type="button" data-view="${p.id}"><img src="${IMG(p.img, 200)}" alt=""><span>${esc(p.t)}<small>${esc(p.a)} · from ${eur(p.price)}</small></span></button>`).join('') : '<button type="button" disabled>No matches</button>';
  sg.classList.add('on');
});
document.addEventListener('click', e => { if (!e.target.closest('.search')) sg.classList.remove('on') });
$('#searchForm').onsubmit = e => { e.preventDefault(); sg.classList.remove('on'); if (q.value.trim()) { shop('all', q.value.trim()); list() } };

$('#newsForm').onsubmit = e => { e.preventDefault(); e.target.reset(); toast('<b>✓</b> Welcome! Use code <b>NUBA10</b> for 10% off.') };

/* header shadow, active nav, reveal, counters */
addEventListener('scroll', () => $('.hd').classList.toggle('sc', scrollY > 10), { passive: true });
const navs = $$('.mn-in>a');
const io = new IntersectionObserver(es => es.forEach(en => {
  if (en.isIntersecting) { const id = en.target.id; navs.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + (id === 'newsletter' ? 'top' : id))) }
}), { rootMargin: '-45% 0px -50% 0px' });
['top', 'best', 'new', 'about', 'contact'].forEach(id => { const el = document.getElementById(id); el && io.observe(el) });
const rv = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); rv.unobserve(en.target) } }), { threshold: .12 });
const cnt = new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) return; cnt.unobserve(en.target);
  const el = en.target, to = +el.dataset.count, t0 = performance.now();
  const f = t => { const k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString('en-IE') + (k === 1 && to > 1000 ? '+' : ''); k < 1 && requestAnimationFrame(f) }; requestAnimationFrame(f);
}));

home(); badges();
$$('.sec .wrap, .banner, .promos, .feats, .ab-in, .news-in').forEach(el => { el.classList.add('rv'); rv.observe(el) });
$$('[data-count]').forEach(el => cnt.observe(el));
})();
