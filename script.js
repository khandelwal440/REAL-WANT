const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const lerp = (a, b, t) => a + (b - a) * t, still = matchMedia('(prefers-reduced-motion:reduce)').matches;

let paused = still, crumbs = () => {};
/* ---------- films play only while they are on screen; one press pauses them all ---------- */
{
  const films = $$('main video'), seen = new Set(), stops = $$('.pause');
  const set = () => { films.forEach((v) => { if (seen.has(v) && !paused) v.play().catch(() => {}); else v.pause(); }); stops.forEach((b) => { b.classList.toggle('off', paused); b.setAttribute('aria-label', paused ? 'Play video' : 'Pause video'); }); };
  const watch = new IntersectionObserver((all) => { all.forEach((e) => { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }); set(); }); films.forEach((v) => watch.observe(v));
  stops.forEach((b) => { b.onclick = () => { paused = !paused; set(); }; }); set();
}

/* ---------- the box ---------- */
let cart = 0; const MAX = 99;
try { cart = Math.min(MAX, Math.max(0, Math.floor((JSON.parse(localStorage.getItem('realwant-box')) || {}).malai) || 0)); } catch {}
const dialog = $('#box'), packs = (n) => `${n} ${n === 1 ? 'pack' : 'packs'}`;
function showCart() {
  $('#count').textContent = cart; $('#openBox').setAttribute('aria-label', `Your box, ${packs(cart)}`);
  $('#lines').innerHTML = cart ? `<div class="line"><div class="thumb"><img src="assets/pack.webp?v=7" alt=""></div><strong>Milk Break</strong><div class="qty"><button data-by="-1" aria-label="One less">−</button><span>${cart}</span><button data-by="1" aria-label="One more">+</button></div></div>` : '<img class="lonely" src="assets/st-drama.webp" alt="" width="560" height="560">'; alive($('#lines')).forEach((el) => el.classList.add('live'));
  $('#boxnote').textContent = cart ? `${packs(cart)} in your box. ${cart === 1 ? 'Not sharing, then?' : cart < 5 ? 'Good thinking.' : 'We won’t tell anyone.'} Checkout opens soon.` : 'Nothing in here. Your tea is getting worried.';
  try { localStorage.setItem('realwant-box', JSON.stringify({ malai: cart })); } catch {}
}
const change = (by) => { cart = Math.min(MAX, Math.max(0, cart + by)); showCart(); $('#said').textContent = `${packs(cart)} in your box.`; };
$$('#add,#add2').forEach((b) => { b.onclick = () => {
  change(1); if (still) return;
  const bar = $('#buybar'), from = (bar.classList.contains('on') && bar.offsetHeight ? bar.querySelector('img') : $('.pack')).getBoundingClientRect(), to = $('#openBox').getBoundingClientRect(), im = new Image(); im.src = 'assets/pack.webp?v=7'; im.className = 'fly'; im.alt = ''; im.style.cssText = `width:${from.width}px;height:${from.height}px`; document.body.append(im); setTimeout(() => im.remove(), 1000);
  const mid = (a) => [a.left + a.width / 2 - from.width / 2, a.top + a.height / 2 - from.height / 2], [x, y] = mid(from), [u, v] = mid(to);
  im.animate([{ transform: `translate(${x}px,${y}px) scale(.9)` }, { transform: `translate(${lerp(x, u, 0.55)}px,${Math.min(y, v) - 30}px) scale(.4) rotate(10deg)`, offset: 0.55 }, { transform: `translate(${u}px,${v}px) scale(.05) rotate(24deg)` }], { duration: 700, easing: 'ease-in-out' }).onfinish = () => { im.remove(); $('#openBox').animate({ transform: ['scale(1)', 'scale(1.18)', 'scale(1)'] }, 280); };
}; });
$('#openBox').onclick = () => dialog.showModal();
dialog.onclick = (e) => {
  const b = e.target.closest('[data-by]');
  if (b) { const by = b.dataset.by; change(+by); (dialog.querySelector(`[data-by="${by}"]`) || dialog.querySelector('[data-close]')).focus(); }
  if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
};
showCart();
$('#menu').onclick = (e) => { if (e.target.closest('a')) $('#menu').open = false; };
addEventListener('click', (e) => { if (!e.target.closest('#menu')) $('#menu').open = false; });

/* ---------- phones: the buy bar follows, except where a buy button is already in view ---------- */
if ($('#buybar')) {
  const bar = $('#buybar'), here = new Set([$('.first')]);
  const show = () => { const on = !here.size; bar.classList.toggle('on', on); bar.inert = !on; };
  const near = new IntersectionObserver((all) => { all.forEach((e) => { if (e.isIntersecting) here.add(e.target); else here.delete(e.target); }); show(); });
  [$('.first'), $('#shop'), $('#contact')].forEach((e) => near.observe(e)); show();
}

/* ---------- banners: change every 6 seconds, wait while someone reads or uses them ---------- */
if ($('#slides')) {
  const box = $('.first'), slides = $('#slides'), dots = $$('.dots button:not(.pause)'), GAP = 6; let at = 0, wait = 0, busy = false, seen = true;
  const go = (n) => { wait = 0; slides.scrollTo({ left: n * slides.clientWidth, behavior: still ? 'auto' : 'smooth' }); };
  dots.forEach((b, n) => { b.onclick = () => go(n); });
  slides.addEventListener('scroll', () => { wait = 0; const n = Math.round(slides.scrollLeft / slides.clientWidth); if (n === at) return; at = n; dots.forEach((b, i) => { if (i === n) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); }, { passive: true });
  slides.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(Math.min(2, Math.max(0, at + d))); } });
  box.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') busy = true; }); box.addEventListener('pointerleave', () => { busy = false; });
  box.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) busy = true; }); box.addEventListener('focusout', () => { busy = false; });
  const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.4 }); watch.observe(box);
  addEventListener('resize', () => { slides.scrollTo({ left: at * slides.clientWidth, behavior: 'auto' }); });
  setInterval(() => { if (paused || busy || !seen || document.hidden) return; if (++wait >= GAP) go((at + 1) % 3); }, 1000);
}

/* ---------- stickers: swap each flat picture for its moving parts ---------- */
function alive(root) {
  if (still) return [];
  return [...root.querySelectorAll('img[src*="/st-"]')].map((im) => {
    const n = im.src.match(/st-(\w+)/)[1], el = document.createElement('span'), fl = document.createElement('span'); el.className = `${im.className} ani m-${n}`.trim(); fl.className = 'fl';
    if (im.alt) { el.setAttribute('role', 'img'); el.setAttribute('aria-label', im.alt); }
    for (const p of n === 'milk' || n === 'fat' ? 'abc' : 'ab') { const k = new Image(560, 560); k.alt = ''; k.className = `l${p}`; k.src = `assets/mv-${n}-${p}.webp`; fl.append(k); }
    el.append(fl); im.replaceWith(el); return el;
  });
}
if (!still) {
  const run = new IntersectionObserver((all) => all.forEach((e) => e.target.classList.toggle('live', e.isIntersecting))); alive(document.querySelector('main') || document.body).forEach((el) => run.observe(el));
  const mid = $('.sheet .mid'), out = new Set();   // they jump out of the big biscuit, one after another
  const pop = new IntersectionObserver((all) => { let k = 0; all.forEach(({ target: li, intersectionRatio: r }) => {
    if (r === 0) { out.delete(li); li.classList.add('hid'); return; } if (r < 0.2 || out.has(li)) return; out.add(li); li.classList.remove('hid');
    const m = mid.getBoundingClientRect(), b = li.getBoundingClientRect(); let x = m.left + m.width / 2 - b.left - b.width / 2, y = m.top + m.height / 2 - b.top - b.height / 2; const f = Math.min(1, 420 / Math.hypot(x, y)); x *= f; y *= f;
    li.animate([{ translate: `${x}px ${y}px`, scale: 0.1, rotate: '-160deg', opacity: 0 }, { opacity: 1, offset: 0.2 }, { translate: `${-x * 0.07}px ${-y * 0.07 - 12}px`, scale: 1.12, rotate: '12deg', offset: 0.68 }, { translate: '0px 0px', scale: 1, rotate: getComputedStyle(li).getPropertyValue('--r').trim() || '0deg', opacity: 1 }], { duration: 850, delay: k++ * 110, easing: 'ease-out', fill: 'backwards' });
  }); }, { threshold: [0, 0.2] }); $$('.sheet li').forEach((li) => { li.classList.add('hid'); pop.observe(li); });
}

/* ---------- poke a biscuit and it answers; poke the cow and she moos ---------- */
{
  const biscuit = ['Hey!', 'Mind the crumbs', 'That tickles', 'Dunk me already', 'Not the face', 'One more poke and I crumble'], cow = ['Moo.', 'Moo?', 'I’m eating', 'Do I know you?', 'Mooove along']; let b = 0, c = 0;
  const say = (x, y, words) => { const t = document.createElement('b'); t.className = 'bubble'; t.setAttribute('aria-hidden', 'true'); t.textContent = words; document.body.append(t); const w = t.offsetWidth / 2 + 10; t.style.left = `${Math.min(innerWidth - w, Math.max(w, x))}px`; t.style.top = `${Math.max(120, y - 26)}px`; setTimeout(() => t.remove(), 1500); };
  crumbs = (x, y, kind = '') => { for (let i = 0; i < 12; i++) { const k = document.createElement('i'), a = Math.random() * Math.PI * 2, r = 40 + Math.random() * 70, z = 5 + Math.random() * 8; k.className = `crumb ${kind}`; k.style.cssText = `left:${x}px;top:${y}px;width:${z}px;height:${z * 0.8}px`; document.body.append(k); k.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r - 40}px) rotate(200deg)`, opacity: 1, offset: 0.45 }, { transform: `translate(${Math.cos(a) * r * 1.3}px,${Math.sin(a) * r + 150}px) rotate(500deg)`, opacity: 0 }], { duration: 850, easing: 'ease-out' }); setTimeout(() => k.remove(), 840); } };
  $$('.bis,.bk,.fbk,.b1,.b2,.mid img,.dunk img:not(.stuck),.stuck,.spot,.sheet li img:not(.ani img),.sheet .ani').forEach((im) => { im.classList.add('poke'); im.addEventListener('click', (e) => { say(e.clientX, e.clientY, biscuit[b++ % biscuit.length]); if (still) return; crumbs(e.clientX, e.clientY); im.animate({ rotate: ['0deg', '-9deg', '7deg', '-4deg', '0deg'], scale: ['1', '.93', '1.04', '1', '1'] }, 520); }); });
  $$('.s2,.tall,.wide').forEach((f) => { f.classList.add('moo'); f.addEventListener('click', (e) => { if (!e.target.closest('a,button,.poke')) say(e.clientX, e.clientY, cow[c++ % cow.length]); }); });
}

/* ---------- header: mark the part of the page on screen ---------- */
if ($('#slides')) {
  const parts = [['.first', '#top'], ['.about', 'about.html'], ['.why', 'about.html'], ['.shop', '#shop'], ['footer', '#contact']], links = $$('#nav nav a');
  const look = () => { const y = innerHeight * 0.4, end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4; let now = end ? '#contact' : ''; if (!end) parts.forEach(([s, to]) => { const r = $(s).getBoundingClientRect(); if (r.top <= y && r.bottom > y) now = to; }); links.forEach((l) => { if (l.getAttribute('href') === now) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); }); };
  addEventListener('scroll', look, { passive: true }); addEventListener('resize', look); look();
}

/* ---------- footer: two hands bring up one big biscuit and snap it; again on the next visit ---------- */
if (!still) {
  const cheers = $('.cheers'), imgs = [...cheers.querySelectorAll('img')], foot = $('footer'); let on = false, loaded = null; cheers.classList.add('wait');
  const load = () => loaded || (loaded = Promise.all(imgs.map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); })));
  new IntersectionObserver(([e], me) => { if (e.isIntersecting) { load(); me.disconnect(); } }, { rootMargin: '1200px' }).observe(foot);
  const at = () => { const c = getComputedStyle(cheers, '::before'), b = cheers.getBoundingClientRect(); return [b.left + parseFloat(c.left), b.bottom - parseFloat(c.height), b.bottom - parseFloat(getComputedStyle(foot.querySelector('.name')).height)]; };
  cheers.addEventListener('animationend', (e) => { const [x, y, top] = at(); if (e.animationName === 'clink') { crumbs(x, y); crumbs(x, y + 30); } if (e.animationName === 'pour') crumbs(x, top - 6, 'milky'); });
  new IntersectionObserver(([e]) => { if (!e.isIntersecting || on) return; on = true; load().then(() => { if (on) cheers.classList.add('go'); }); }, { threshold: 0.5 }).observe($('footer .name'));
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) { on = false; cheers.classList.remove('go'); } }).observe(foot);
}

/* ---------- the ribbon: draw the wave to the width of the page, then let the words ride along it ---------- */
{
  const rib = $('.rib'), tp = rib.querySelector('textPath'), ride = rib.querySelector('#ride'), one = ['MADE WITH CLEAN INGREDIENTS.', 'Real Milk.', 'Real Butter.', 'Organic Wheat Flour.', 'Organic Cane Sugar.'].map((w) => w + '\u00a0'.repeat(6)).join(''); let unit = 0, off = 0, last = 0, seen = true, width = 0;
  const draw = () => {
    const css = getComputedStyle(rib), W = rib.clientWidth, H = rib.clientHeight, band = parseFloat(css.getPropertyValue('--band')), amp = (H - band) / 2, L = Math.min(900, Math.max(430, W * 0.47)); width = W;
    let d = `M${-L} ${H / 2}`; for (let x = -L, up = 1; x < W + L; x += L / 2, up = -up) d += `C${x + L * 0.182} ${H / 2 - up * amp * 1.33} ${x + L * 0.318} ${H / 2 - up * amp * 1.33} ${x + L / 2} ${H / 2}`;
    ride.setAttribute('d', d); rib.querySelector('.band').setAttribute('d', d); rib.querySelector('.shade').setAttribute('d', d); rib.querySelector('.above').setAttribute('d', `${d}V-9H${-L}Z`);
    tp.textContent = one; unit = tp.getComputedTextLength() || 1; tp.textContent = one.repeat(Math.ceil(ride.getTotalLength() / unit) + 1); tp.setAttribute('startOffset', -off % unit);
  };
  draw(); document.fonts.ready.then(draw); addEventListener('resize', () => { if (rib.clientWidth !== width) draw(); });
  if (!still) {
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(rib);
    const step = (t) => { const dt = Math.min(50, t - last); last = t; if (seen && !paused) { off = (off + dt * 0.06) % unit; tp.setAttribute('startOffset', -off); } requestAnimationFrame(step); }; requestAnimationFrame(step);
  }
}

/* ---------- handwritten notes: the words land, then each arrow draws itself ---------- */
if (!still) {
  const pen = new IntersectionObserver((all) => all.forEach(({ target: t, intersectionRatio: r }) => { if (r > 0.45) t.classList.add('go'); else if (r === 0) t.classList.remove('go'); }), { threshold: [0, 0.5] });
  $$('.ink').forEach((k) => { k.classList.add('wait'); k.querySelectorAll('.nt').forEach((n, i) => n.style.setProperty('--d', `${(k.matches('.i3') ? 0.9 : 0.25) + i * 0.22}s`)); pen.observe(k); });
}
