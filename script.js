/* carshoop.777 · "Lucky Drop" — JS puro, sin librerías.
   Todo el contenido es visible sin JS; aquí solo se mejora. */

// Número de WhatsApp del negocio (único lugar donde vive). Formato: 52 + 10 dígitos.
const WHATSAPP_NUMBER = "522461046501";

(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const root = document.documentElement;

  /* ---------- WhatsApp ---------- */
  const waUrl = (msg) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  function setWA(a) {
    a.href = waUrl(a.dataset.wa || '');
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }
  if (!WHATSAPP_NUMBER) root.classList.add('no-wa');
  else $$('[data-wa]').forEach(setWA);

  /* ---------- Cargador ---------- */
  const loader = $('#loader');
  setTimeout(() => { if (loader) loader.classList.add('gone'); root.classList.add('ready'); }, 2450);

  /* ---------- Carretes (se rellenan por JS salvo el cargador) ---------- */
  $$('.reel').forEach((r) => {
    if ($('.reel-col', r)) return;
    const col = document.createElement('div');
    col.className = 'reel-col';
    let h = '';
    for (let i = 0; i < 20; i++) h += `<span>${i % 10}</span>`;
    col.innerHTML = h;
    r.appendChild(col);
  });

  /* ---------- Motor de scroll ---------- */
  const mods = [];
  let ticking = false, lastY = scrollY, vel = 0;
  const revealEls = $$('.reveal, .foot-word');

  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  revealEls.forEach((el) => io.observe(el));

  // Respaldo por geometría: revela lo que ya está en pantalla aunque el observador falle
  function geoReveal() {
    const vh = innerHeight;
    revealEls.forEach((el) => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * .94 && r.bottom > 0) el.classList.add('in');
    });
  }
  const progOf = (el, vh) => {
    const r = el.getBoundingClientRect();
    const total = r.height - vh;
    return total > 0 ? clamp(-r.top / total) : 0;
  };

  const bar = $('#progress');
  function frame() {
    ticking = false;
    const vh = innerHeight, vw = innerWidth;
    const max = document.documentElement.scrollHeight - vh;
    if (bar) bar.style.setProperty('--sp', max > 0 ? clamp(scrollY / max).toFixed(4) : 0);
    vel = scrollY - lastY; lastY = scrollY;
    geoReveal();
    mods.forEach((m) => m(vh, vw));
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measure(); onScroll(); });
  addEventListener('load', () => { measure(); onScroll(); setTimeout(() => { geoReveal(); onScroll(); }, 2000); });
  setTimeout(() => { geoReveal(); onScroll(); }, 2000);

  /* ---------- Header: menú móvil ---------- */
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', !open);
    document.body.classList.toggle('menu-open', open);
  }
  if (burger && menu) {
    burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- S1 Manifiesto: texto que se ilumina ---------- */
  const maniText = $('#maniText');
  let words = [];
  if (maniText) {
    const wrap = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrap(n);
      });
    };
    wrap(maniText);
    words = $$('.w', maniText);
    if (RM) words.forEach((w) => w.classList.add('on'));
  }
  const mani = $('#manifiesto');
  if (mani && !RM) mods.push((vh) => {
    const p = progOf(mani, vh);
    mani.style.setProperty('--p', p.toFixed(3));
    const k = clamp(p / .8) * words.length;
    words.forEach((w, i) => w.classList.toggle('on', k > i));
  });

  /* ---------- S2 Lookbook horizontal anclado ---------- */
  const look = $('#lookbook'), track = $('#lookTrack');
  let maxShift = 0;
  const cards = $$('.look-card', track || document);
  const lookBar = $('#lookBar'), lookCount = $('#lookCount');
  function measure() {
    if (!track) return;
    const last = track.lastElementChild;
    const pad = parseFloat(getComputedStyle(track).paddingRight) || 0;
    maxShift = Math.max(0, last.offsetLeft + last.offsetWidth + pad - innerWidth);
  }
  measure();
  if (look && track && !RM) mods.push((vh, vw) => {
    const p = progOf(look, vh);
    track.style.transform = `translate3d(${(-p * maxShift).toFixed(1)}px,0,0)`;
    cards.forEach((c) => {
      const img = $('img', c); if (!img) return;
      const r = c.getBoundingClientRect();
      if (r.right < -100 || r.left > vw + 100) return;
      const off = ((r.left + r.width / 2) - vw / 2) / vw * -8;
      img.style.transform = `translate3d(${off.toFixed(2)}%,0,0) scale(1.2)`;
    });
    if (lookBar) lookBar.style.transform = `scaleX(${p.toFixed(3)})`;
    if (lookCount) lookCount.textContent = `0${Math.round(p * 4) + 1}—05`;
  });

  /* ---------- S3 Anatomía 3D ---------- */
  const anat = $('#detalles');
  const labs = $$('.lab');
  if (anat && !RM) mods.push((vh, vw) => {
    const p = vw < 1024 ? 1 : progOf(anat, vh);
    anat.style.setProperty('--p', p.toFixed(3));
    if (vw < 1024) { labs.forEach((l) => l.classList.add('on')); return; }
    let cur = -1;
    labs.forEach((l, i) => { const on = p >= parseFloat(l.dataset.t); l.classList.toggle('on', on); if (on) cur = i; });
    labs.forEach((l, i) => l.classList.toggle('cur', i === cur));
  });
  else labs.forEach((l) => l.classList.add('on'));

  /* ---------- S4 Banda de palabras: velocidad = scroll ---------- */
  const skew = $('#wordsSkew');
  const wAnims = skew ? $$('.mq-track', skew).map((t) => t.getAnimations()[0]).filter(Boolean) : [];
  let rate = 1, wraf = 0;
  function wordsLoop() {
    const target = clamp(1 + vel * .04, -6, 8);
    rate += (target - rate) * .12;
    vel *= .9;
    wAnims.forEach((a) => a.updatePlaybackRate(rate));
    if (skew) skew.style.transform = `skewX(${clamp(vel * -.15, -4, 4).toFixed(2)}deg)`;
    wraf = (Math.abs(vel) > .05 || Math.abs(rate - 1) > .02) ? requestAnimationFrame(wordsLoop) : 0;
  }
  if (skew && !RM) addEventListener('scroll', () => { if (!wraf) wraf = requestAnimationFrame(wordsLoop); }, { passive: true });

  /* ---------- S5 Imagen que se abre ---------- */
  const open = $('#boutique'), openText = $('#openText');
  if (open && !RM) mods.push((vh) => {
    const p = progOf(open, vh);
    open.style.setProperty('--o', clamp(p / .6).toFixed(3));
    if (openText) openText.classList.toggle('show', p > .55);
  });
  else if (openText) openText.classList.add('show');
  // Si el cálculo no corre (por ejemplo antes del primer frame) el texto no debe quedar oculto
  setTimeout(() => { if (open && openText && open.getBoundingClientRect().bottom < 0) openText.classList.add('show'); }, 2000);

  /* ---------- S6 Combinador ---------- */
  const prev = $('#comboPrev'), bag = $('#comboBag'), sum = $('#comboSum'), cta = $('#comboCta'), use = $('#comboUse');
  const st = { color: 'Canela', charm: 'Chocolate' };
  function updateCombo(pop) {
    if (!prev) return;
    sum.textContent = `Tu combo: ${st.color} + charm ${st.charm}`;
    cta.dataset.wa = `Hola carshoop.777, armé el combo «${st.color} + charm ${st.charm}» en su página. ¿Lo tienen o me muestran algo parecido?`;
    if (WHATSAPP_NUMBER) setWA(cta);
    if (pop && bag) { bag.classList.remove('pop'); void bag.offsetWidth; bag.classList.add('pop'); }
  }
  function radio(groupSel, onPick) {
    const g = $(groupSel); if (!g) return;
    const btns = $$('[role="radio"]', g);
    const pick = (b, focus) => {
      btns.forEach((x) => { const on = x === b; x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; });
      if (focus) b.focus();
      onPick(b);
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => pick(b));
      b.addEventListener('keydown', (e) => {
        let n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = btns[(i + 1) % btns.length];
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = btns[(i - 1 + btns.length) % btns.length];
        if (n) { e.preventDefault(); pick(n, true); }
      });
    });
  }
  radio('#swatches', (b) => {
    st.color = b.dataset.name;
    prev.style.setProperty('--bag', b.dataset.c);
    prev.style.setProperty('--bag-d', b.dataset.d);
    prev.style.setProperty('--tint', b.dataset.c);
    updateCombo(true);
  });
  radio('#charmOpts', (b) => {
    st.charm = b.dataset.name;
    use.setAttribute('href', `#${b.dataset.id}`);
    updateCombo(true);
  });
  updateCombo(false);

  /* ---------- S7 Proceso: la costura se dibuja ---------- */
  const procList = $('#procList'), seamFill = $('#seamFill'), nodes = $$('.node');
  if (procList && seamFill && !RM) {
    seamFill.style.strokeDashoffset = 1;
    mods.push((vh) => {
      const r = procList.getBoundingClientRect();
      const line = vh * .6;
      const p = clamp((line - r.top) / r.height);
      seamFill.style.strokeDashoffset = (1 - p).toFixed(4);
      nodes.forEach((n) => n.classList.toggle('on', n.getBoundingClientRect().top + 20 < line));
    });
  } else nodes.forEach((n) => n.classList.add('on'));

  /* ---------- S8 Bento: foco que sigue al cursor + inclinación 3D ---------- */
  $$('.bcard').forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`);
      c.style.setProperty('--my', `${e.clientY - r.top}px`);
      if (c.id === 'tiltCard' && FINE && !RM) {
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transition = 'box-shadow .4s';
        c.style.transform = `perspective(900px) rotateX(${(-y * 16).toFixed(2)}deg) rotateY(${(x * 16).toFixed(2)}deg)`;
      }
    });
    c.addEventListener('pointerleave', () => {
      if (c.id === 'tiltCard') { c.style.transition = 'transform .6s var(--ease),box-shadow .4s'; c.style.transform = ''; }
    });
  });

  /* ---------- S9 FAQ animado ---------- */
  $$('.faq-list details').forEach((d) => {
    const s = $('summary', d);
    s.addEventListener('click', (e) => {
      e.preventDefault();
      if (d.open) {
        d.classList.remove('ex');
        setTimeout(() => { d.open = false; }, RM ? 0 : 450);
      } else {
        d.open = true;
        requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('ex')));
      }
    });
  });

  /* ---------- Destellos (canvas) ---------- */
  function sparkles(canvas, count, cols) {
    if (!canvas || RM) return;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, parts = [], raf = 0;
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    const mk = (init) => ({ x: Math.random() * w, y: init ? Math.random() * h : h + 12, s: 4 + Math.random() * 9, vy: .25 + Math.random() * .6, ph: Math.random() * 6.28, amp: 6 + Math.random() * 16, tw: .02 + Math.random() * .04, c: cols[(Math.random() * cols.length) | 0] });
    const star = (x, y, r) => {
      ctx.beginPath(); ctx.moveTo(x, y - r);
      ctx.quadraticCurveTo(x + r * .12, y - r * .12, x + r, y);
      ctx.quadraticCurveTo(x + r * .12, y + r * .12, x, y + r);
      ctx.quadraticCurveTo(x - r * .12, y + r * .12, x - r, y);
      ctx.quadraticCurveTo(x - r * .12, y - r * .12, x, y - r);
      ctx.fill();
    };
    const loop = () => {
      ctx.clearRect(0, 0, w, h);
      parts.forEach((p) => {
        p.y -= p.vy; p.ph += p.tw;
        if (p.y < -12) Object.assign(p, mk(false));
        ctx.globalAlpha = .3 + .7 * Math.abs(Math.sin(p.ph * 1.7));
        ctx.fillStyle = p.c;
        star(p.x + Math.sin(p.ph) * p.amp, p.y, p.s);
      });
      raf = requestAnimationFrame(loop);
    };
    const start = () => { if (raf) return; size(); const n = innerWidth < 768 ? Math.round(count * .4) : count; parts = Array.from({ length: n }, () => mk(true)); raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting ? start() : stop()), { threshold: 0 }).observe(canvas.parentElement);
    addEventListener('resize', () => { if (raf) size(); });
  }
  sparkles($('#sparkHero'), 40, ['#F2A6C4', '#E3B04B', '#B8652B', '#F2A6C4']);
  sparkles($('#sparkContact'), 30, ['#F2A6C4', '#E3B04B', '#F8EFE3']);

  /* ---------- Hero: parallax con el puntero ---------- */
  const stage = $('#heroStage'), tilt = $('#heroTilt');
  if (stage && tilt && FINE && !RM) {
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - .5) * 2, y = ((e.clientY - r.top) / r.height - .5) * 2;
      stage.style.setProperty('--mx', x.toFixed(3)); stage.style.setProperty('--my', y.toFixed(3));
      tilt.style.transform = `rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 5).toFixed(2)}deg)`;
    });
    stage.addEventListener('pointerleave', () => {
      stage.style.setProperty('--mx', 0); stage.style.setProperty('--my', 0); tilt.style.transform = '';
    });
  }

  /* ---------- S10 Jackpot: carretes + confeti ---------- */
  const jp = $('#jp'), confetti = $('#confetti');
  function burst() {
    if (!confetti || RM) return;
    const ctx = confetti.getContext('2d');
    const d = Math.min(devicePixelRatio || 1, 2);
    const w = confetti.clientWidth, h = confetti.clientHeight;
    confetti.width = w * d; confetti.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const jr = jp.getBoundingClientRect(), cr = confetti.getBoundingClientRect();
    const ox = jr.left - cr.left + jr.width / 2, oy = jr.top - cr.top + jr.height / 2;
    const cols = ['#F2A6C4', '#E3B04B', '#F8EFE3', '#B8652B'];
    const ps = Array.from({ length: 90 }, () => {
      const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9;
      return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, r: Math.random() * 6, vr: (Math.random() - .5) * .4, s: 5 + Math.random() * 6, c: cols[(Math.random() * 4) | 0] };
    });
    const t0 = performance.now();
    (function step(t) {
      const k = (t - t0) / 2200;
      ctx.clearRect(0, 0, w, h);
      if (k >= 1) return;
      ps.forEach((p) => {
        p.vy += .25; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
      });
      requestAnimationFrame(step);
    })(t0);
  }
  function playJackpot() {
    if (!jp) return;
    const reels = $$('.reel', jp);
    jp.classList.remove('flash');
    reels.forEach((r) => r.classList.remove('run'));
    void jp.offsetWidth;
    if (RM) return;
    reels.forEach((r) => r.classList.add('run'));
    setTimeout(() => { jp.classList.add('flash'); burst(); }, 3050);
  }
  if (jp) {
    let played = false;
    new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !played) { played = true; playJackpot(); } }), { threshold: .5 }).observe(jp.parentElement);
    jp.addEventListener('click', playJackpot);
  }

  /* ---------- Formulario → WhatsApp ---------- */
  const form = $('#waForm');
  if (form) {
    const err = (id, msg, input) => { $('#' + id).textContent = msg; input.setAttribute('aria-invalid', msg ? 'true' : 'false'); };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!WHATSAPP_NUMBER) return;
      const nombre = form.nombre, tipo = form.tipo;
      let ok = true;
      if (!nombre.value.trim()) { err('e-nombre', 'Cuéntanos tu nombre para saludarte.', nombre); ok = false; } else err('e-nombre', '', nombre);
      if (!tipo.value) { err('e-tipo', 'Elige qué estás buscando.', tipo); ok = false; } else err('e-tipo', '', tipo);
      if (!ok) { (nombre.value.trim() ? tipo : nombre).focus(); return; }
      const estilo = form.estilo.value.trim(), mas = form.mas.value.trim();
      let msg = `Hola carshoop.777, soy ${nombre.value.trim()}. Busco: ${tipo.value}.`;
      if (estilo) msg += ` Color o estilo que me encanta: ${estilo}.`;
      if (mas) msg += ` ${mas}`;
      const btn = $('.btn-send', form);
      btn.classList.add('busy');
      window.open(waUrl(msg), '_blank', 'noopener');
      setTimeout(() => btn.classList.remove('busy'), 1400);
    });
  }

  /* ---------- Flotante WhatsApp: etiqueta que aparece y se cierra sola ---------- */
  const label = $('#waLabel');
  if (label && WHATSAPP_NUMBER) {
    setTimeout(() => { label.classList.add('show'); setTimeout(() => label.classList.remove('show'), 6000); }, 6000);
  }

  /* ---------- Botón volver arriba ---------- */
  const toTop = $('#toTop');
  if (toTop) toTop.addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); });

  /* ---------- Imanes y halo del cursor (solo puntero fino) ---------- */
  if (FINE && !RM) {
    $$('.magnet').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * .25).toFixed(1)}px,${((e.clientY - r.top - r.height / 2) * .35).toFixed(1)}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
    const halo = $('#halo');
    if (halo) {
      let hx = 0, hy = 0, tx = 0, ty = 0, hr = 0;
      const move = () => {
        hx += (tx - hx) * .2; hy += (ty - hy) * .2;
        halo.style.transform = `translate(${hx.toFixed(1)}px,${hy.toFixed(1)}px)`;
        hr = (Math.abs(tx - hx) + Math.abs(ty - hy) > .5) ? requestAnimationFrame(move) : 0;
      };
      addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; halo.classList.add('on'); if (!hr) hr = requestAnimationFrame(move); }, { passive: true });
      document.addEventListener('pointerleave', () => halo.classList.remove('on'));
    }
  }

  onScroll();
})();
