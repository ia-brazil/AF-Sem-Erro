/* Air Fryer Sem Erro · comportamento da página */
(function () {
  var C = window.PAGINA || {}, d = document;
  function q(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  var NAME = 'Air Fryer Sem Erro', UNITS = 30;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- dados do config.js ---------- */
  function ok(k, bad) { var v = String(C[k] || '').trim(); return v && v.indexOf(bad) < 0 ? v : ''; }
  var chk = ok('checkout', 'COLE_AQUI'), resp = ok('responsavel', 'SEU NOME'), doc = ok('documento', 'CPF OU CNPJ'), mail = ok('email', '@exemplo');
  var falta = [];
  if (!chk) falta.push('link do checkout');
  if (!resp) falta.push('seu nome');
  if (!doc) falta.push('CPF ou CNPJ');
  if (!mail) falta.push('e-mail de suporte');
  if (falta.length) {
    var w = d.createElement('div'); w.id = 'cfgwarn';
    w.textContent = 'Página em teste. Falta preencher no arquivo config.js: ' + falta.join(', ') + '.';
    d.body.insertBefore(w, d.body.firstChild);
  }
  q('[data-cfg]').forEach(function (e) {
    var k = e.getAttribute('data-cfg');
    if (k === 'email' && mail) { e.textContent = mail; e.href = 'mailto:' + mail; }
    else if (k === 'responsavel' && resp) e.textContent = resp;
    else if (k === 'documento' && doc) e.textContent = doc;
  });
  var pr = String(C.preco || '').trim();
  if (/^\d+(,\d{2})?$/.test(pr)) {
    q('[data-preco]').forEach(function (e) { e.textContent = pr; });
    var u = parseFloat(pr.replace(',', '.')) / UNITS;
    q('[data-unit]').forEach(function (e) { e.textContent = u.toFixed(2).replace('.', ','); });
  }
  var g = parseInt(C.garantiaDias, 10);
  if (g >= 7) q('[data-garantia]').forEach(function (e) { e.textContent = g; });
  var pc = String(C.parcelamento || '').trim();
  if (pc) q('[data-parcelas]').forEach(function (e) { e.textContent = ' · ' + pc; e.hidden = false; });
  var au = String(C.quemCriou || '').trim();
  if (au) {
    var s = d.getElementById('autor'); s.querySelector('[data-autor]').textContent = au;
    var f = String(C.fotoQuemCriou || '').trim();
    if (f) { var im = s.querySelector('img'); im.src = f; im.hidden = false; }
    s.hidden = false;
  }
  q('[data-ano]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  var px = String(C.pixel || '').trim();
  if (/^\d{8,20}$/.test(px)) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, d, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', px); fbq('track', 'PageView');
    fbq('track', 'ViewContent', { content_name: NAME, currency: 'BRL', value: parseFloat((pr || '24,90').replace(',', '.')) });
  }

  /* ---------- checkout (repassa UTMs da URL) ---------- */
  function link() {
    if (!chk) return '';
    try {
      var url = new URL(chk);
      new URLSearchParams(location.search).forEach(function (v, k) { if (!url.searchParams.has(k)) url.searchParams.set(k, v); });
      return url.toString();
    } catch (e) { return chk; }
  }
  q('[data-checkout]').forEach(function (a) {
    var l = link(); if (l) a.href = l;
    a.addEventListener('click', function (ev) {
      var l = link();
      if (!l) { ev.preventDefault(); alert('Falta colocar o link do checkout no arquivo config.js.'); return; }
      a.href = l;
      if (window.fbq) fbq('trackCustom', 'CliqueCheckout');
    });
  });

  /* ---------- ampliar páginas ---------- */
  var lb = d.getElementById('lb'), li = lb.querySelector('img');
  q('[data-zoom]').forEach(function (b) {
    b.addEventListener('click', function () {
      li.src = b.getAttribute('data-zoom'); li.alt = b.querySelector('img').alt;
      if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
    });
  });
  lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target.className === 'x') { if (lb.close) lb.close(); else lb.removeAttribute('open'); }
  });

  /* ---------- revelar ao rolar ---------- */
  var reveals = q('[data-reveal]');
  reveals.forEach(function (el) {
    var sib = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.hasAttribute('data-reveal'); });
    el.style.setProperty('--d', (sib.indexOf(el) * 0.09).toFixed(2) + 's');
  });
  q('.checks li').forEach(function (li, i) { li.querySelector('.cb').style.setProperty('--cd', (0.35 + i * 0.12).toFixed(2) + 's'); });
  var hasIO = 'IntersectionObserver' in window;
  if (hasIO) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
    var runner = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('run', e.isIntersecting); });
    }, { threshold: 0.2 });
    q('[data-run]').forEach(function (el) { runner.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
    q('[data-run]').forEach(function (el) { el.classList.add('run'); });
  }

  /* ---------- tabela: botões da air fryer ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  function ang(v, min, max) { return -135 + (v - min) / (max - min) * 270; }
  q('.dial-svg').forEach(function (svg) {
    var min = +svg.dataset.min, max = +svg.dataset.max, step = +svg.dataset.step;
    var labels = svg.dataset.labels.split(',').map(Number);
    for (var v = min; v <= max; v += step) {
      var a = ang(v, min, max) * Math.PI / 180, major = labels.indexOf(v) > -1;
      var r1 = major ? 59 : 62, r2 = 67, ln = d.createElementNS(NS, 'line');
      ln.setAttribute('x1', (100 + r1 * Math.sin(a)).toFixed(2)); ln.setAttribute('y1', (100 - r1 * Math.cos(a)).toFixed(2));
      ln.setAttribute('x2', (100 + r2 * Math.sin(a)).toFixed(2)); ln.setAttribute('y2', (100 - r2 * Math.cos(a)).toFixed(2));
      if (major) {
        ln.setAttribute('class', 'mj');
        var t = d.createElementNS(NS, 'text');
        t.setAttribute('x', (100 + 90 * Math.sin(a)).toFixed(2)); t.setAttribute('y', (100 - 90 * Math.cos(a)).toFixed(2));
        t.textContent = v; svg.appendChild(t);
      }
      svg.appendChild(ln);
    }
  });
  var fry = d.querySelector('.fryer');
  if (fry) {
    var chips = q('.chip[data-t]'), cur = { t: 0, a: 0, b: 0 };
    var vT = d.getElementById('vT'), vA = d.getElementById('vA'), vB = d.getElementById('vB'), vTip = d.getElementById('vTip');
    var kT = d.getElementById('kT'), kM = d.getElementById('kM'), aT = d.getElementById('aT'), aM = d.getElementById('aM');
    var count = function (el, from, to) {
      if (reduce || from === to) { el.textContent = to; return; }
      var t0 = performance.now();
      (function tick(now) {
        var p = Math.min(1, (now - t0) / 900), e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(from + (to - from) * e);
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    };
    var set = function (chip) {
      chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      var t = +chip.dataset.t, a = +chip.dataset.a, b = +chip.dataset.b;
      var at = ang(t, 60, 220), am = ang(b, 0, 60);
      kT.style.setProperty('--a', at + 'deg'); kM.style.setProperty('--a', am + 'deg');
      aT.style.strokeDashoffset = (100 - (at + 135) / 270 * 100).toFixed(1);
      aM.style.strokeDashoffset = (100 - (am + 135) / 270 * 100).toFixed(1);
      count(vT, cur.t, t); count(vA, cur.a, a); count(vB, cur.b, b);
      cur = { t: t, a: a, b: b };
      vTip.textContent = chip.dataset.tip;
    };
    chips.forEach(function (c) { c.addEventListener('click', function () { set(c); }); });
    var first = chips[0];
    if (hasIO && !reduce) {
      var fo = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { fo.disconnect(); setTimeout(function () { set(first); }, 250); }
      }, { threshold: 0.4 });
      fo.observe(fry);
    } else set(first);
  }

  /* ---------- cartões dos erros ---------- */
  q('.flip').forEach(function (b) {
    b.addEventListener('click', function () {
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    });
  });

  /* ---------- carrossel de receitas ---------- */
  var rxT = d.querySelector('.rx-track');
  if (rxT) {
    var rxC = q('.rx', rxT), rxCur = d.querySelector('[data-rx-cur]'), rxTot = d.querySelector('[data-rx-tot]');
    var rxA = q('.rx-arw'), rxK = 0;
    var vis = function () { return rxC.filter(function (c) { return !c.hidden; }); };
    var step = function () { var v = vis(); return v.length > 1 ? v[1].offsetLeft - v[0].offsetLeft : rxT.clientWidth; };
    var pg = function () {
      rxK = 0;
      var s = step(), max = rxT.scrollWidth - rxT.clientWidth, x = rxT.scrollLeft;
      var tot = max > 2 ? Math.round(max / s) + 1 : 1, cur = Math.min(tot, Math.round(x / s) + 1);
      if (x >= max - 2) cur = tot;
      rxCur.textContent = cur; rxTot.textContent = tot;
      rxA[0].disabled = x <= 2; rxA[1].disabled = x >= max - 2;
    };
    rxA.forEach(function (b) {
      b.addEventListener('click', function () { rxT.scrollBy({ left: +b.dataset.dir * step(), behavior: reduce ? 'auto' : 'smooth' }); });
    });
    rxT.addEventListener('scroll', function () { if (!rxK) { rxK = 1; requestAnimationFrame(pg); } }, { passive: true });
    window.addEventListener('resize', pg);
    q('.rx-chip').forEach(function (ch) {
      ch.addEventListener('click', function () {
        var f = ch.dataset.f;
        q('.rx-chip').forEach(function (o) { o.setAttribute('aria-pressed', o === ch ? 'true' : 'false'); });
        rxC.forEach(function (c) { c.hidden = f !== 'all' && c.dataset.cat !== f; c.classList.remove('pop'); });
        rxT.scrollLeft = 0;
        if (!reduce) vis().forEach(function (c, i) { void c.offsetWidth; c.style.animationDelay = (i * 0.06) + 's'; c.classList.add('pop'); });
        pg();
      });
    });
    pg();
    /* roda sozinho; pausa com o mouse em cima, no toque ou fora da tela */
    if (!reduce) {
      var hold = 0, seen = !hasIO, rel = 0;
      var free = function (ms) { clearTimeout(rel); rel = setTimeout(function () { hold = 0; }, ms); };
      rxT.addEventListener('pointerenter', function () { hold = 1; clearTimeout(rel); });
      rxT.addEventListener('pointerleave', function () { free(600); });
      rxT.addEventListener('touchstart', function () { hold = 1; clearTimeout(rel); }, { passive: true });
      rxT.addEventListener('touchend', function () { free(5000); }, { passive: true });
      q('.rx-arw,.rx-chip').forEach(function (b) { b.addEventListener('click', function () { hold = 1; free(6000); }); });
      if (hasIO) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }, { threshold: 0.3 }).observe(rxT);
      setInterval(function () {
        if (hold || !seen || d.hidden) return;
        var max = rxT.scrollWidth - rxT.clientWidth;
        if (rxT.scrollLeft >= max - 2) rxT.scrollTo({ left: 0, behavior: 'smooth' });
        else rxT.scrollBy({ left: step(), behavior: 'smooth' });
      }, 3200);
    }
  }

  /* ---------- oferta: de / por ---------- */
  var deal = d.querySelector('[data-deal]');
  if (deal) {
    var num = function (v) { v = String(v || '').trim(); return /^\d+(,\d{2})?$/.test(v) ? parseFloat(v.replace(',', '.')) : NaN; };
    var fmt = function (v) { return v.toFixed(2).replace('.', ','); };
    var pN = deal.querySelector('.price-n'), now = num(pN.textContent), de = num(C.precoDe);
    if (!(de > now)) { q('[data-de]').forEach(function (e) { e.hidden = true; }); de = NaN; }
    else {
      q('[data-precode]').forEach(function (e) { e.textContent = fmt(de); });
      q('[data-off]').forEach(function (e) { e.textContent = Math.round((1 - now / de) * 100); });
      q('[data-economia]').forEach(function (e) { e.textContent = fmt(de - now); });
    }
    var play = function () {
      deal.classList.add('run');
      if (isNaN(de) || reduce) return;
      pN.textContent = fmt(de);
      setTimeout(function () {
        var t0 = performance.now(), dur = 1100;
        (function tick(t) {
          var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
          pN.textContent = fmt(de - (de - now) * e);
          if (k < 1) requestAnimationFrame(tick); else pN.textContent = fmt(now);
        })(t0);
      }, 950);
    };
    if (hasIO) {
      var dio = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { dio.disconnect(); play(); }
      }, { threshold: 0.6 });
      dio.observe(deal);
    } else play();
  }

  /* ---------- rolagem: cabeçalho, barra fixa, parallax ---------- */
  var nav = d.querySelector('.nav'), bar = d.getElementById('sticky'), hb = d.querySelector('.hero .btn');
  var zs = [d.getElementById('oferta'), d.getElementById('final')], par = q('[data-par]'), tk = 0;
  function upd() {
    tk = 0;
    var y = window.scrollY || window.pageYOffset, h = window.innerHeight;
    nav.classList.toggle('scrolled', y > 8);
    var on = hb.getBoundingClientRect().bottom < 0 && zs.every(function (z) { var r = z.getBoundingClientRect(); return r.top > h || r.bottom < 0; });
    bar.classList.toggle('on', on);
    if (!reduce && y < h * 1.3) par.forEach(function (el) { el.style.translate = '0 ' + (y * parseFloat(el.dataset.par)).toFixed(1) + 'px'; });
  }
  window.addEventListener('scroll', function () { if (!tk) { tk = 1; requestAnimationFrame(upd); } }, { passive: true });
  upd();
})();
