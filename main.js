/* «вид искусства» concept v2. Static and usable without GSAP; with it the hero letters open into the fire. */
(() => {
  const d = document, html = d.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];

  /* open / closed (Tiraspol = Chișinău time) */
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Chisinau', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  function status() {
    const p = fmt.formatToParts(new Date());
    const t = +p.find(x => x.type === 'hour').value * 60 + +p.find(x => x.type === 'minute').value;
    const open = t >= 600 && t < 1320;
    const txt = open ? 'Открыто · до 22:00' : t < 600 ? 'Закрыто · откроемся в 10:00' : 'Закрыто · откроемся завтра в 10:00';
    $$('[data-status]').forEach(el => { el.textContent = txt; el.classList.toggle('open', open); });
  }
  status(); setInterval(status, 60000);

  /* ---------- shawarma builder ---------- */
  const SIZES = { s: ['маленькая', .78], m: ['средняя', .9], l: ['большая', 1] };
  const ADD = { meat: 'двойное мясо', suluguni: 'сулугуни', cheddar: 'чеддер', fries: 'картошка фри', pineapple: 'ананасы', onion: 'лук-карамель', mushroom: 'грибы', hot: 'острое' };
  // bottom → top; base layers are always on
  const L = [
    { k: 'lav0', t: 'Лаваш', h: 18, base: 1 }, { k: 'sauce', t: 'Соус', h: 9, base: 1 },
    { k: 'chicken', t: 'Курица', h: 30, base: 1 }, { k: 'meat', t: '+ курица', h: 26 },
    { k: 'cabbage', t: 'Капуста', h: 20, base: 1 }, { k: 'cucumber', t: 'Огурец', h: 14, base: 1 },
    { k: 'tomato', t: 'Помидор', h: 14, base: 1 }, { k: 'suluguni', t: 'Сулугуни', h: 11 }, { k: 'cheddar', t: 'Чеддер', h: 12 },
    { k: 'fries', t: 'Картошка фри', h: 20 }, { k: 'mushroom', t: 'Грибы', h: 14 }, { k: 'pineapple', t: 'Ананасы', h: 13 },
    { k: 'onion', t: 'Лук-карамель', h: 10 }, { k: 'hot', t: 'Острое', h: 9 }, { k: 'lav1', t: '', h: 20, base: 1 }
  ];
  const NS = 'http://www.w3.org/2000/svg', CX = 150, W = 260, X0 = CX - W / 2, BASE = 440;
  const svg = $('#stack');
  const el = (n, a) => { const e = d.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const wave = (h, amp, seed) => { let p = `M${X0} ${amp}`; for (let i = 1; i <= 13; i++) { const x = X0 + (W / 13) * i; p += ` Q${x - W / 26} ${amp + (i % 2 ? -amp : amp) * (.6 + ((seed * i) % 5) / 10)} ${x} ${amp}`; } return p + ` L${X0 + W} ${h} L${X0} ${h} Z`; };
  const rng = s => () => (s = (s * 9301 + 49297) % 233280) / 233280;
  function draw(k, h, cheese) {
    const g = el('g', {}); const r = rng(k.length * 97 + h);
    const add = (n, a) => g.appendChild(el(n, a));
    switch (k) {
      case 'lav0': case 'lav1': {
        const c = cheese ? '#F1C55B' : '#E9CF96', s = cheese ? '#C9932B' : '#B98A47';
        add('rect', { x: X0 - 8, y: 0, width: W + 16, height: h, rx: h / 2, fill: c });
        for (let i = 0; i < 9; i++) { const x = X0 + 10 + i * 30; add('line', { x1: x, y1: 4, x2: x + 12, y2: h - 4, stroke: s, 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .8 }); }
        if (cheese) for (let i = 0; i < 7; i++) add('circle', { cx: X0 + 20 + r() * (W - 40), cy: 3 + r() * (h - 6), r: 2.2, fill: '#FFF1C2' });
        break; }
      case 'sauce': add('path', { d: wave(h, 3, 3), fill: '#F3EADA' }); break;
      case 'chicken': case 'meat':
        add('path', { d: wave(h, 4, k === 'meat' ? 7 : 5), fill: '#C47C3E' });
        for (let i = 0; i < 16; i++) add('rect', { x: X0 + 6 + r() * (W - 22), y: 5 + r() * (h - 14), width: 10 + r() * 10, height: 6 + r() * 5, rx: 3, fill: r() > .5 ? '#9C5A25' : '#DDA15E' });
        break;
      case 'cabbage':
        add('path', { d: wave(h, 4, 2), fill: '#CFE79B' });
        for (let i = 0; i < 18; i++) { const x = X0 + 4 + r() * (W - 20); add('path', { d: `M${x} ${4 + r() * 8} q8 ${-4 + r() * 8} 16 0`, stroke: '#EEF8D2', 'stroke-width': 2, fill: 'none' }); }
        break;
      case 'cucumber': for (let i = 0; i < 9; i++) { const x = X0 + 16 + i * 29; add('ellipse', { cx: x, cy: h / 2, rx: 14, ry: h / 2, fill: '#6FA645' }); add('ellipse', { cx: x, cy: h / 2, rx: 10, ry: h / 2 - 3, fill: '#C6E19B' }); } break;
      case 'tomato': for (let i = 0; i < 8; i++) { const x = X0 + 18 + i * 32; add('path', { d: `M${x - 16} ${h} Q${x} ${-h * .5} ${x + 16} ${h} Z`, fill: '#E2492F' }); add('circle', { cx: x - 4, cy: h * .62, r: 2, fill: '#F7C24B' }); add('circle', { cx: x + 5, cy: h * .62, r: 2, fill: '#F7C24B' }); } break;
      case 'suluguni': add('path', { d: wave(h, 2, 4), fill: '#F6F1DF' }); break;
      case 'cheddar':
        add('rect', { x: X0 + 4, y: 0, width: W - 8, height: h - 3, fill: '#F2A63A' });
        for (let i = 0; i < 6; i++) { const x = X0 + 20 + i * 44 + r() * 10; add('path', { d: `M${x - 7} ${h - 4} Q${x} ${h + 10} ${x + 7} ${h - 4} Z`, fill: '#F2A63A' }); }
        break;
      case 'fries': for (let i = 0; i < 17; i++) { const x = X0 + 4 + i * 15.5, a = -12 + r() * 24; add('rect', { x, y: 2, width: 9, height: h - 2, rx: 2, fill: '#F5C64E', stroke: '#D9A22F', 'stroke-width': 1, transform: `rotate(${a} ${x + 4} ${h / 2})` }); } break;
      case 'mushroom': for (let i = 0; i < 10; i++) { const x = X0 + 14 + i * 26; add('path', { d: `M${x - 11} ${h - 3} Q${x} ${-h * .4} ${x + 11} ${h - 3} Z`, fill: '#B99B80' }); add('rect', { x: x - 3, y: h - 5, width: 6, height: 5, fill: '#E6D7C2' }); } break;
      case 'pineapple': for (let i = 0; i < 12; i++) add('rect', { x: X0 + 6 + i * 21.5, y: 1 + r() * 3, width: 15, height: h - 4, rx: 3, fill: '#F7D350' }); break;
      case 'onion': add('path', { d: wave(h, 3, 9), fill: '#B4652A' }); break;
      case 'hot': for (let i = 0; i < 22; i++) add('circle', { cx: X0 + 6 + r() * (W - 12), cy: 2 + r() * (h - 4), r: 2.4 + r() * 1.6, fill: '#D9271D' }); break;
    }
    return g;
  }
  const stackG = el('g', { class: 'stack-g' }), lblG = el('g', {});
  svg.append(stackG, lblG);
  const nodes = {};
  L.forEach(l => {
    const g = el('g', { class: 'layer' }); g.appendChild(draw(l.k, l.h, false)); stackG.appendChild(g);
    const lg = el('g', { class: 'layer' });
    if (l.t) { lg.appendChild(el('line', { class: 'leader', x1: 0, y1: 8, x2: 298, y2: 8 })); const tx = el('text', { class: 'lbl' + (l.base ? ' dim' : ''), x: 304, y: 13 }); tx.textContent = l.t; lg.appendChild(tx); }
    lblG.appendChild(lg); nodes[l.k] = { g, lg };
  });
  const form = $('#controls'), sumEl = $('#sum'), orderEl = $('#order');
  let cheeseNow = null, orderText = '';
  function update() {
    const size = form.querySelector('[name=size]:checked'), lav = form.querySelector('[name=lavash]:checked');
    const adds = [...form.querySelectorAll('[name=add]:checked')];
    const on = new Set(adds.map(a => a.value));
    const sx = SIZES[size.value][1], cheese = lav.value === 'cheese';
    if (cheese !== cheeseNow) { ['lav0', 'lav1'].forEach(k => { const g = nodes[k].g; g.replaceChildren(draw(k, L.find(l => l.k === k).h, cheese)); }); cheeseNow = cheese; }
    stackG.style.transform = `translate(${CX}px,0px) scale(${sx},1) translate(${-CX}px,0px)`;
    let y = BASE; const tops = {};
    L.forEach(l => { if (l.base || on.has(l.k)) { y -= l.h - 1; tops[l.k] = y; } });
    let ly = null; // keep labels from overlapping
    [...L].reverse().forEach(l => {
      const n = nodes[l.k], vis = l.base || on.has(l.k);
      const ty = vis ? tops[l.k] : Math.min(y, BASE) - 70;
      n.g.classList.toggle('off', !vis); n.g.style.transform = `translate(0px,${ty}px)`;
      let lyy = ty + l.h / 2 - 8; if (vis && l.t) { if (ly !== null && lyy < ly + 17) lyy = ly + 17; ly = lyy; }
      n.lg.classList.toggle('off', !vis); n.lg.style.transform = `translate(0px,${lyy}px)`;
      const ln = n.lg.querySelector('line'); if (ln) { ln.setAttribute('x1', CX + (W / 2) * sx + 6); ln.setAttribute('y1', l.h / 2 + (ty - lyy)); ln.setAttribute('y2', 8); }
    });
    const price = +size.dataset.price + +lav.dataset.price + adds.reduce((s, a) => s + +a.dataset.price, 0);
    sumEl.textContent = price;
    orderText = `Шаурма куриная, ${SIZES[size.value][0]}` + (cheese ? ', сырный лаваш' : '') + (adds.length ? ' + ' + adds.map(a => ADD[a.value]).join(', ') : '');
    orderEl.textContent = orderText;
  }
  form.addEventListener('change', update); update();
  /* ---------- order (cart) ---------- */
  const MENU = {
    'm-bu': [['Классика США', 62], ['Classic cheeseburger', 74], ['Chicken артхаус', 77], ['Грибной', 82], ['Red Hot Chili Peppers', 83],
      ['Blue cheeseburger', 92], ['Гурман burger', 92], ['Двойное искусство', 117], ['Бургер с креветкой', 119], ['Бургер с сёмгой', 149]],
    'm-sh': [['Шаурма куриная', [['маленькая', 48], ['средняя', 60], ['большая', 76]]]],
    'm-di': [['Удон', [['с курицей', 60], ['с креветкой', 95]]], ['Якисоба', [['с курицей', 60], ['с креветкой', 95]]],
      ['Салат', [['с курицей', 60], ['с креветкой', 95]]], ['Сулугуни в лаваше', [['без курицы', 60], ['с курицей', 85]]],
      ['Фунчоза с курицей', 75], ['Фунчоза с креветкой', 95]],
    'm-co': [['Комбо искусство', 110], ['Комбо артхаус', 120]],
    'm-sa': [['Соус', [['чесночный', 9], ['BBQ', 9], ['чили', 9], ['сладкий чили', 9], ['кетчуп', 9], ['медово-горчичный', 9], ['сырный', 9], ['кисло-сладкий', 9], ['дорблю', 9]]]]
  };
  const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // enhance the static menu: keep names and descriptions, add «+» buttons
  Object.entries(MENU).forEach(([id, items]) => {
    const ul = d.getElementById(id); if (!ul) return;
    const lis = [...ul.children];
    items.forEach(([name, p], i) => {
      let li = lis.find(l => l.querySelector('span') && l.querySelector('span').firstChild.textContent.trim().startsWith(name.split(' ')[0]) && !l.dataset.done) || null;
      if (id === 'm-sh' || id === 'm-sa') { li = lis[0]; }
      if (!li) return;
      li.dataset.done = 1;
      const right = li.querySelector('b');
      if (Array.isArray(p)) {
        if (right) right.remove();
        const vs = d.createElement('span'); vs.className = 'vars';
        vs.innerHTML = p.map(([v, pr]) => `<button type="button" class="addv" data-n="${esc(name + ', ' + v)}" data-p="${pr}">${esc(v)} <b>${pr}</b><i>+</i></button>`).join('');
        li.querySelector('span').appendChild(vs);
      } else {
        const b = d.createElement('button'); b.type = 'button'; b.className = 'add'; b.dataset.n = name; b.dataset.p = p;
        b.setAttribute('aria-label', 'Добавить в заказ: ' + name); b.textContent = '+';
        li.appendChild(b);
      }
    });
  });
  // shawarma tab: hide the static size rows (sizes are buttons now) and point to the builder
  (() => { const ul = d.getElementById('m-sh'); if (!ul) return; [...ul.children].slice(1).filter(l => !/Добавки/.test(l.textContent)).forEach(l => l.remove());
    const li = [...ul.children].find(l => /Добавки/.test(l.textContent)); if (li) li.innerHTML = '<span>С добавками и сырным лавашем <small>собери свою шаурму в конструкторе ниже</small></span><a class="btn sm line" href="#build">Собрать</a>'; })();
  (() => { const ul = d.getElementById('m-sa'); if (ul) [...ul.children].slice(1).forEach(l => l.remove());
    const sp = ul && ul.querySelector('li > span'); if (sp && sp.firstChild) sp.firstChild.textContent = 'Соусы, 9 р. '; })();

  let cart = []; try { cart = JSON.parse(sessionStorage.getItem('viCart') || '[]'); } catch (e) {}
  const save = () => { try { sessionStorage.setItem('viCart', JSON.stringify(cart)); } catch (e) {} };
  const total = () => cart.reduce((s, i) => s + i.p * i.q, 0), count = () => cart.reduce((s, i) => s + i.q, 0);
  const orderStr = () => cart.map(i => i.n + (i.q > 1 ? ' ×' + i.q : '')).join('; ') + ` — итого ${total()} р.`;
  const toast = $('#toast'); let tt;
  const say = t => { toast.textContent = t; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 1600); };
  function add(n, p) { const it = cart.find(i => i.n === n); it ? it.q++ : cart.push({ n, p: +p, q: 1 }); save(); render(); say('В заказе: ' + n); }
  const clist = $('#clist'), fab = $('#cartfab'), abarMain = $('#abarMain');
  function render() {
    const c = count(), s = total();
    $$('[data-cnt]').forEach(e => e.textContent = c); $$('[data-sum]').forEach(e => e.textContent = s);
    fab.hidden = !c;
    abarMain.innerHTML = c ? `Заказ · ${s} р.` : 'Позвонить';
    abarMain.classList.toggle('has', !!c);
    clist.innerHTML = cart.map((i, k) => `<li><span>${esc(i.n)}</span><span class="qty"><button type="button" data-k="${k}" data-d="-1" aria-label="Меньше">−</button><b>${i.q}</b><button type="button" data-k="${k}" data-d="1" aria-label="Больше">+</button></span><em>${i.p * i.q}</em></li>`).join('') || '<li class="empty">Пока пусто — жми «+» в меню</li>';
  }
  clist.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; const i = cart[+b.dataset.k]; i.q += +b.dataset.d; if (i.q < 1) cart.splice(+b.dataset.k, 1); save(); render(); });
  d.addEventListener('click', e => { const b = e.target.closest('.add,.addv'); if (b) { add(b.dataset.n, b.dataset.p); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } });
  $('#addShawarma').addEventListener('click', () => add(orderText.replace('Шаурма куриная, ', 'Шаурма ') , sumEl.textContent));
  render();

  /* ---------- sheets: cart and «куда позвонить» ---------- */
  const sheet = $('#sheet'), sOrder = $('#sheet-order'), cartS = $('#cart');
  const openCall = () => { cartS.hidden = true; sOrder.hidden = !count(); if (count()) sOrder.textContent = `Ваш заказ: ${orderStr()} Просто продиктуйте его.`; sheet.hidden = false; sheet.querySelector('.srow').focus(); };
  const openCart = () => { render(); cartS.hidden = false; };
  $$('[data-call]').forEach(b => b.addEventListener('click', openCall));
  abarMain.addEventListener('click', () => count() ? openCart() : openCall());
  fab.addEventListener('click', openCart);
  $('#cartCall').addEventListener('click', openCall);
  $('#cartClear').addEventListener('click', () => { cart = []; save(); render(); });
  $('#cartCopy').addEventListener('click', e => {
    const b = e.currentTarget, txt = orderStr();
    const done = () => { b.textContent = 'Скопировано ✓'; setTimeout(() => b.textContent = 'Скопировать', 1800); };
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(done, () => prompt('Скопируйте заказ:', txt));
  });
  const close = () => { sheet.hidden = true; cartS.hidden = true; };
  $$('[data-close]').forEach(b => b.addEventListener('click', close));
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  /* ---------- menu tabs ---------- */
  const tabs = $$('.tabs [role=tab]');
  const show = t => tabs.forEach(b => { const on = b === t; b.setAttribute('aria-selected', on); d.getElementById(b.getAttribute('aria-controls')).hidden = !on; });
  tabs.forEach(b => b.addEventListener('click', () => show(b))); show(tabs[0]);

  /* ---------- videos: load and play near the screen ---------- */
  const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else if (v.src) v.pause(); }), { rootMargin: '200px 0px' });
  $$('video[data-src]').forEach(v => vio.observe(v));

  /* header becomes solid after the hero */
  const top = $('.top');
  const solid = () => top.classList.toggle('solid', scrollY > innerHeight * .9);
  addEventListener('scroll', solid, { passive: true }); solid();

  /* ---------- hero: fit the giant letters, open them into the fire on scroll ---------- */
  const knock = $('.knock');
  function fit() {
    const avail = knock.clientWidth - parseFloat(getComputedStyle(knock).paddingLeft) * 2;
    knock.querySelectorAll('span').forEach(s => { s.style.fontSize = '100px'; s.style.fontSize = (100 * avail / s.scrollWidth).toFixed(1) + 'px'; });
  }
  (d.fonts ? d.fonts.ready : Promise.resolve()).then(fit); addEventListener('resize', fit);

  const ok = !reduce && window.gsap && window.ScrollTrigger;
  if (!ok) { html.classList.remove('motion'); return; }
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.knock span', { yPercent: 40, opacity: 0, duration: 1.1, stagger: .12, ease: 'power3.out' });
  gsap.from('.bottomline', { opacity: 0, duration: 1, delay: .6 });
  gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: .6 } })
    .to('.bottomline', { opacity: 0, duration: .15 }, 0)
    .to('.knock', { scale: 3.2, transformOrigin: '50% 46%', duration: .6, ease: 'power2.in' }, 0)
    .to('.knock', { opacity: 0, duration: .3, ease: 'none' }, .3)
    .to('.shade', { opacity: 1, duration: .25 }, .45)
    .fromTo('.htext', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: .25, ease: 'power2.out' }, .62)
    .to({}, { duration: .13 });

  /* quiet reveals elsewhere (no pinning) */
  $$('section:not(#hero) h2').forEach(h => gsap.from(h, { yPercent: 30, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 85%' } }));
  gsap.from('.clip', { y: 40, opacity: 0, stagger: .1, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.reel', start: 'top 80%' } });
  gsap.from('.points li', { y: 30, opacity: 0, stagger: .1, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.points', start: 'top 85%' } });
  addEventListener('load', () => { fit(); ScrollTrigger.refresh(); });
})();
