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

  /* ---------- shawarma builder: their real cut shawarma with callouts ---------- */
  const SIZES = { s: ['маленькая', .84], m: ['средняя', .92], l: ['большая', 1] };
  const ADD = { meat: 'двойное мясо', suluguni: 'сулугуни', cheddar: 'чеддер', fries: 'картошка фри', pineapple: 'ананасы', onion: 'лук-карамель', mushroom: 'грибы', hot: 'острое' };
  // points on the photo, in a 100 × 121 box (photo sits at x 19–97)
  const BASE = [['Лаваш', 14, 73.6, 21.8], ['Курица', 30, 62.7, 47.2], ['Капуста', 44, 32.3, 52], ['Помидор', 58, 40.1, 72.6], ['Соус', 72, 47.1, 83.5]];
  const TGT = { cheese: [77.5, 36.3], meat: [64.2, 54.5], suluguni: [58, 66.6], cheddar: [65.8, 75], fries: [42.4, 60.5], pineapple: [61.9, 87.1], onion: [67.4, 96.8], mushroom: [38.5, 84.7], hot: [50.2, 48.4] };
  const ORDER = ['cheese', 'meat', 'suluguni', 'cheddar', 'fries', 'mushroom', 'pineapple', 'onion', 'hot'];
  const shot = $('#shot'), lines = $('#lines'), labs = $('#labs');
  const form = $('#controls'), sumEl = $('#sum'), orderEl = $('#order');
  let orderText = '', shown = new Set();
  function update() {
    const size = form.querySelector('[name=size]:checked'), lav = form.querySelector('[name=lavash]:checked');
    const adds = [...form.querySelectorAll('[name=add]:checked')];
    const cheese = lav.value === 'cheese';
    shot.style.transform = `scale(${SIZES[size.value][1]})`;
    const on = ORDER.filter(k => k === 'cheese' ? cheese : adds.some(a => a.value === k));
    let svgs = '', html = '';
    BASE.forEach(([t, ly, tx, ty]) => { const y = ly * 1.21; svgs += `<line x1="19" y1="${y}" x2="${tx}" y2="${ty}"/><circle cx="${tx}" cy="${ty}" r="1.1"/>`; html += `<span class="cl base" style="left:1%;top:${ly}%">${t}</span>`; });
    let leg = '';
    on.forEach((k, i) => {
      const [tx, ty] = TGT[k], fresh = !shown.has(k), name = k === 'cheese' ? 'сырный лаваш' : ADD[k];
      svgs += `<g class="dot${fresh ? ' pop' : ''}"><circle cx="${tx}" cy="${ty}" r="3.4"/><text x="${tx}" y="${ty + 1.35}">${i + 1}</text></g>`;
      leg += `<span class="${fresh ? 'pop' : ''}"><i>${i + 1}</i>${name}</span>`;
    });
    $('#legend').innerHTML = leg || '<span class="none">Добавки появятся здесь</span>';
    lines.innerHTML = svgs; labs.innerHTML = html; shown = new Set(on);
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
  const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { if (!v.src) v.src = (innerWidth > 860 && v.dataset.srcWide) || v.dataset.src; v.play().catch(() => {}); } else if (v.src) v.pause(); }), { rootMargin: '200px 0px' });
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
