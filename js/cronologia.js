/* BEIT HATZIRAH — צִיר זְמַנִּים הִיסְטוֹרִי · Cronología histórica interactiva.
   Datos: data/cronologia.json (herramientas/cronologia/). Cada acontecimiento indica su grado de certeza: antes de la monarquía
   no hay fechas absolutas seguras y su posición en la línea es esquemática. Enlaces: Biblia, parashiot, Atlas (lugares y recorridos),
   Arqueología, Mishkán y Beit Hamikdash, Sefarim Jitzonim, conceptos hebreos y Moreh. */
(function () {
  'use strict';
  const EXT = window.BH_EXT;
  let B = null;
  const prevInit = EXT.init;
  EXT.init = api => { if (prevInit) prevInit(api); B = api; };
  const esc = s => B.esc(s);
  const N = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  let C = null, BYE = {}, BYP = {}, LUG = null;
  async function data() {
    if (C) return C;
    C = await B.getJSON('cronologia.json');
    C.eventos.forEach(e => { BYE[e.id] = e; }); C.periodos.forEach(p => { BYP[p.id] = p; });
    return C;
  }
  async function lugares() {
    if (LUG) return LUG; LUG = {};
    try { const [R, A] = await Promise.all([B.getJSON('recorridos.json'), B.getJSON('atlas.json')]); R.lugares.concat(A.lugares).forEach(l => { LUG[l.id] = l; }); } catch (e) { }
    return LUG;
  }
  const IMP = () => Object.fromEntries(C.imperios.map(i => [i[0], i]));
  const yr = y => y < 0 ? Math.abs(y) + ' a. e. c.' : y === 0 ? '1 e. c.' : y + ' e. c.';
  const refA = r => '<button class="cr-ref" data-act="cr-ref" data-r="' + esc(r) + '">' + esc(B.refLabel(r)) + '</button>';
  const certB = k => '<span class="cr-cert c-' + k + '" title="' + esc(C.cert[k][1]) + '"><i></i>' + esc(C.cert[k][0]) + '</span>';
  const vistos = () => B.Store.get('crono:vistos', {}) || {};
  const ST = { k: null, per: '', imp: '', libro: '', persona: '' };   // k = píxeles por año

  /* ---------- línea de tiempo ---------- */
  const Y0 = -2650, Y1 = 240;
  function filtro(e) {
    if (ST.imp && e.imp !== ST.imp) return false;
    if (ST.libro && !(e.libros || []).includes(ST.libro)) return false;
    if (ST.persona && !(e.personas || []).some(p => N(p).includes(N(ST.persona)))) return false;
    return true;
  }
  function paso(k) { const px = 90; const cands = [500, 250, 100, 50, 25, 10, 5]; let s = 500; cands.forEach(c => { if (c * k >= px) s = c; }); return s; }
  function dibujar() {
    const box = document.getElementById('cr-tl'); if (!box) return;
    const k = ST.k, W = Math.round((Y1 - Y0) * k), X = y => Math.round((y - Y0) * k);
    let h = '<div class="cr-canvas" style="width:' + W + 'px">';
    // zona sin fechas absolutas
    h += '<div class="cr-esq" style="left:0;width:' + X(-1025) + 'px"><span>Antes de la monarquía las fechas son esquemáticas o debatidas</span></div>';
    // eje
    const st = paso(k); h += '<div class="cr-axis">';
    for (let y = Math.ceil(Y0 / st) * st; y <= Y1; y += st) h += '<span class="cr-tick' + (y === 0 ? ' cero' : '') + '" style="left:' + X(y) + 'px">' + (y === 0 ? 'era común' : yr(y)) + '</span>';
    h += '</div>';
    // períodos (dos pistas)
    [0, 1].forEach(t => {
      h += '<div class="cr-track t' + t + '">' + C.periodos.filter(p => p.pista === t).map(p => '<button class="cr-band c-' + p.cert + (ST.per === p.id ? ' on' : '') + '" data-act="cr-per" data-id="' + p.id + '" style="left:' + X(p.a) + 'px;width:' + Math.max(18, X(p.b) - X(p.a)) + 'px" title="' + esc(p.t + ' · ' + p.fecha) + '"><b>' + esc(p.t) + '</b><small>' + esc(p.fecha.length > 40 ? '' : p.fecha) + '</small></button>').join('') + '</div>';
    });
    // acontecimientos en carriles sin superposición
    const ev = C.eventos.slice().sort((a, b) => a.a - b.a); const lanes = []; const V = vistos(); const I = IMP();
    h += '<div class="cr-evs">';
    ev.forEach(e => {
      const x = X(e.a), w = Math.max(10, X(e.b) - X(e.a)); const lw = Math.min(220, 14 + e.t.length * 6.4);
      let li = lanes.findIndex(end => end < x - 6); if (li < 0) { li = lanes.length; lanes.push(0); } lanes[li] = x + Math.max(w, lw);
      const col = (I[e.imp] || [0, 0, 0, '#C6A15B'])[3];
      h += '<button class="cr-ev c-' + e.cert + (filtro(e) ? '' : ' off') + (V[e.id] ? ' visto' : '') + '" data-act="cr-ev" data-id="' + e.id + '" style="left:' + x + 'px;top:' + (li * 44) + 'px;--c:' + col + '"><i style="width:' + w + 'px"></i><span>' + esc(e.t) + '</span></button>';
    });
    h += '</div></div>';
    box.innerHTML = h; box.querySelector('.cr-evs').style.height = (lanes.length * 44 + 10) + 'px';
  }
  function centrar(y, smooth) { const box = document.getElementById('cr-tl'); if (!box) return; box.scrollTo({ left: Math.max(0, (y - Y0) * ST.k - box.clientWidth / 2), behavior: smooth ? 'smooth' : 'auto' }); }
  function zoom(f, cx) {
    const box = document.getElementById('cr-tl'); if (!box) return; const mid = cx != null ? cx : box.clientWidth / 2;
    const y = Y0 + (box.scrollLeft + mid) / ST.k; ST.k = Math.max(0.12, Math.min(9, ST.k * f)); B.Store.set('crono:zoom', ST.k); dibujar();
    box.scrollLeft = (y - Y0) * ST.k - mid;
  }
  function gestos(box) {
    const P = new Map(); let d0 = 0, k0 = 1;
    box.addEventListener('wheel', e => { if (!e.ctrlKey && Math.abs(e.deltaY) < Math.abs(e.deltaX) * 1.2) return; if (e.ctrlKey || e.metaKey || e.altKey) { e.preventDefault(); zoom(e.deltaY < 0 ? 1.18 : 0.85, e.clientX - box.getBoundingClientRect().left); } }, { passive: false });
    box.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; P.set(e.pointerId, e.clientX); if (P.size === 2) { const [a, b] = [...P.values()]; d0 = Math.abs(a - b); k0 = ST.k; } });
    box.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; P.set(e.pointerId, e.clientX); if (P.size === 2 && d0 > 20) { const [a, b] = [...P.values()]; const f = (Math.abs(a - b) / d0) * k0 / ST.k; if (Math.abs(f - 1) > 0.04) zoom(f, (a + b) / 2 - box.getBoundingClientRect().left); } });
    const up = e => P.delete(e.pointerId); box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  }
  async function vCrono(p) {
    await data();
    if (!ST.k) ST.k = B.Store.get('crono:zoom', null) || (window.innerWidth < 700 ? 0.42 : 0.62);
    const libros = [...new Set(C.eventos.flatMap(e => e.libros || []))].sort((a, b) => B.BOOKS.findIndex(x => x.c === a) - B.BOOKS.findIndex(x => x.c === b));
    const personas = [...new Set(C.eventos.flatMap(e => e.personas || []))].sort((a, b) => a.localeCompare(b, 'es'));
    const V = vistos(); const nv = C.eventos.filter(e => V[e.id]).length;
    B.view().innerHTML = B.top('Cronología histórica', { back: 'menu' }) + '<div class="wrap cr mk-wide">' +
      '<div class="reader-head sec-head"><p class="he" lang="he">צִיר זְמַנִּים הִיסְטוֹרִי</p><h2>Cronología de la historia bíblica</h2><p class="muted" style="margin:0">' + C.periodos.length + ' períodos y ' + C.eventos.length + ' acontecimientos con su grado de certeza, pasajes, lugares del Atlas y evidencia arqueológica. ' + esc(C.nota) + '</p>' +
      '<p class="cr-prog">Has explorado ' + nv + ' de ' + C.eventos.length + ' acontecimientos.</p></div>' +
      '<div class="cr-bar"><div class="cr-zoom"><button class="icon-btn" data-act="cr-zoom" data-f="0.7" aria-label="Alejar">－</button><button class="icon-btn" data-act="cr-zoom" data-f="1.45" aria-label="Acercar">＋</button></div>' +
      '<select id="cr-imp" aria-label="Filtrar por imperio"><option value="">Todos los imperios</option>' + C.imperios.map(i => '<option value="' + i[0] + '"' + (ST.imp === i[0] ? ' selected' : '') + '>' + esc(i[1]) + '</option>').join('') + '</select>' +
      '<select id="cr-libro" aria-label="Filtrar por libro"><option value="">Todos los libros</option>' + libros.map(b => '<option value="' + b + '"' + (ST.libro === b ? ' selected' : '') + '>' + esc(B.bookName(b)) + '</option>').join('') + '</select>' +
      '<input id="cr-pers" list="cr-pl" placeholder="Personaje" value="' + esc(ST.persona) + '" aria-label="Filtrar por personaje"><datalist id="cr-pl">' + personas.map(x => '<option value="' + esc(x) + '">').join('') + '</datalist>' +
      '<a class="btn" href="#cronologia-comparar">Comparar</a></div>' +
      '<div class="cr-pers">' + C.periodos.filter(x => x.pista === 0).map(x => '<button class="chip' + (ST.per === x.id ? ' on' : '') + '" data-act="cr-ir" data-id="' + x.id + '">' + esc(x.t) + '</button>').join('') + '</div>' +
      '<div id="cr-tl" class="cr-tl" tabindex="0" aria-label="Línea de tiempo: desplázate horizontalmente; acerca con los botones o pellizcando"></div>' +
      '<div class="cr-leg">' + Object.keys(C.cert).map(certB).join('') + '</div>' +
      '<div id="cr-res"></div>' +
      '<div class="group-title"><h3>Períodos</h3></div><div class="cr-plist">' + C.periodos.map(x => '<a class="cr-pcard" href="#cronologia-p-' + x.id + '"><span class="he" lang="he">' + esc(x.he) + '</span><b>' + esc(x.t) + '</b><small>' + esc(x.fecha) + '</small>' + certB(x.cert) + '</a>').join('') + '</div>' +
      '<div class="group-title"><h3>Comparaciones sugeridas</h3></div><div class="chips">' + C.comparar.map(([a, b]) => '<a class="chip" href="#cronologia-comparar-' + a + '-' + b + '">' + esc(BYP[a].t) + ' · ' + esc(BYP[b].t) + '</a>').join('') + '</div></div>';
    dibujar(); gestos(document.getElementById('cr-tl'));
    const pid = p && p[1] === 'per' ? p[2] : ST.per; centrar(pid && BYP[pid] ? (BYP[pid].a + BYP[pid].b) / 2 : -1000);
    resumen();
  }
  function resumen() {
    const box = document.getElementById('cr-res'); if (!box) return;
    const act = ST.imp || ST.libro || ST.persona; if (!act) { box.innerHTML = ''; return; }
    const L = C.eventos.filter(filtro);
    box.innerHTML = '<div class="group-title"><h3>' + L.length + ' acontecimientos con el filtro</h3><button class="btn" data-act="cr-limpiar">Quitar filtros</button></div><div class="rows">' + L.map(e => '<a class="row" href="#cronologia-e-' + e.id + '"><span class="t"><b>' + esc(e.t) + '</b><span>' + esc(e.fecha) + '</span></span></a>').join('') + '</div>';
  }

  /* ---------- fichas ---------- */
  function simultaneos(e) {
    const m = 15; return C.eventos.filter(x => x.id !== e.id && x.a <= e.b + m && x.b >= e.a - m && !(e.cert === 'texto' || x.cert === 'texto')).slice(0, 8);
  }
  async function vEvento(id) {
    await data(); const e = BYE[id]; if (!e) return B.go('cronologia');
    const V = vistos(); if (!V[id]) { V[id] = Date.now(); B.Store.set('crono:vistos', V); }
    const L = await lugares(); const P = BYP[e.per]; const I = IMP();
    const pos = C.eventos.indexOf(e), prev = C.eventos[pos - 1], next = C.eventos[pos + 1];
    let par = []; if (e.parashot) { try { const PA = await B.getJSON('parashiot.json'); par = e.parashot.map(n => PA[n - 1]).filter(Boolean); } catch (x) { } }
    let lex = {}; if (e.conceptos) { try { lex = await B.getJSON('lexico.json'); } catch (x) { } }
    const sim = simultaneos(e);
    const sec = (t, h) => h ? '<section class="cr-sec"><h3>' + t + '</h3>' + h + '</section>' : '';
    B.view().innerHTML = B.top(esc(e.t), { back: 'cronologia' }) + '<div class="wrap cr-ficha">' +
      '<div class="reader-head"><p class="cr-kick"><a href="#cronologia-p-' + P.id + '">' + esc(P.t) + '</a>' + (e.imp && I[e.imp] ? ' · ' + esc(I[e.imp][1]) : '') + '</p>' + (e.he ? '<p class="he" lang="he">' + esc(e.he) + '</p>' : '') + '<h2>' + esc(e.t) + '</h2>' +
      '<p class="cr-fecha">' + esc(e.fecha) + '</p>' + certB(e.cert) + '<p class="muted cr-certx">' + esc(C.cert[e.cert][1]) + '</p></div>' +
      '<p class="cr-desc">' + esc(e.desc) + '</p>' +
      (e.alt ? '<p class="cr-alt">Otras propuestas: ' + e.alt.map(([y, t]) => esc(t) + ' (' + yr(y) + ')').join('; ') + '.</p>' : '') +
      sec('Personajes', (e.personas || []).length ? '<div class="chips">' + e.personas.map(x => '<button class="chip" data-act="cr-persona" data-p="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div>' : '') +
      sec('Contexto político', e.pol ? '<p>' + esc(e.pol) + '</p>' : '') +
      sec('Contexto religioso y cultural', e.rel ? '<p>' + esc(e.rel) + '</p>' : '') +
      sec('Pasajes bíblicos', (e.refs || []).length ? '<div class="chips">' + e.refs.map(refA).join('') + '</div>' + (e.libros ? '<p class="cr-small">Libros: ' + e.libros.map(b => '<a href="#libro-' + b + '">' + esc(B.bookName(b)) + '</a>').join(', ') + '</p>' : '') : '') +
      sec('Parashiot', par.length ? '<div class="chips">' + par.map(p => '<a class="chip" href="#parasha-' + p.n + '">' + esc(p.tr) + ' <span class="he" lang="he">' + esc(p.he) + '</span></a>').join('') + '</div>' : '') +
      sec('Lugares en el Atlas', (e.lugares || []).length ? '<div class="chips">' + e.lugares.map(x => L[x] ? '<a class="chip" href="#atlas-lugar-' + x + '">' + esc(L[x].es.split(' (')[0]) + '</a>' : '').join('') + '</div>' : '') +
      sec('Recorridos animados', (e.rutas || []).length ? '<div class="chips">' + e.rutas.map(r => '<a class="chip" href="#recorridos-r-' + r + '">Ver el recorrido en el mapa</a>').join('') + '</div>' : '') +
      sec('Evidencia arqueológica', (e.arq || []).length ? '<div class="cr-arq" id="cr-arq">' + e.arq.map(([t, a]) => '<a class="row" href="#arq-' + t + '-' + a + '"><span class="t"><b data-arq="' + a + '">' + esc(a) + '</b></span></a>').join('') + '</div>' : '') +
      sec('Fuentes históricas', e.fuentes ? '<p>' + esc(e.fuentes) + '</p>' : '') +
      sec('Conceptos hebreos', (e.conceptos || []).length ? '<div class="chips">' + e.conceptos.map(k => lex[k] ? '<a class="chip rl-chipw" href="#dic-' + k + '"><span class="he" lang="he">' + esc(lex[k][0]) + '</span><span>' + esc(BH_glosa(lex[k])) + '</span></a>' : '').join('') + '</div>' : '') +
      sec('Más en Beit Hatzirah', [e.modulo ? '<a class="btn" href="#' + e.modulo[0] + '">' + esc(e.modulo[1]) + '</a>' : '', e.sefer ? '<a class="btn" href="#sefer-leer-' + e.sefer[0] + '-' + e.sefer[1] + '">Leer en Sefarim Jitzonim</a>' : '', P.bib ? '<a class="btn" href="#bib-' + P.bib + '">Período en la biblioteca</a>' : ''].join('')) +
      sec('Al mismo tiempo', sim.length ? '<div class="rows">' + sim.map(x => '<a class="row" href="#cronologia-e-' + x.id + '"><span class="t"><b>' + esc(x.t) + '</b><span>' + esc(x.fecha) + '</span></span></a>').join('') + '</div>' : '') +
      '<div class="btns cr-btns"><button class="btn solid" data-act="cr-moreh" data-id="' + e.id + '">Preguntar al Moreh</button><a class="btn" href="#investigar-' + encodeURIComponent(e.t) + '">Investigar este tema</a><a class="btn" href="#cronologia-per-' + e.per + '">Ver en la línea de tiempo</a></div>' +
      '<nav class="pager">' + (prev ? '<a href="#cronologia-e-' + prev.id + '"><small>Anterior</small>' + esc(prev.t) + '</a>' : '<span></span>') + (next ? '<a class="next" href="#cronologia-e-' + next.id + '"><small>Siguiente</small>' + esc(next.t) + '</a>' : '<span></span>') + '</nav></div>';
    // nombres de los hallazgos y una fotografía del primero
    if ((e.arq || []).length) {
      try { const A = await B.getJSON('arqueologia.json'); document.querySelectorAll('#cr-arq [data-arq]').forEach(b => { const o = A.hallazgos.concat(A.manuscritos).find(x => x.id === b.dataset.arq); if (o) { b.textContent = o.t; b.insertAdjacentHTML('afterend', '<span>' + esc(o.datacion || '') + '</span>'); } }); } catch (x) { }
      if (EXT.recursos) { const html = await EXT.recursos.hallazgoFig(e.arq[0][1]); const box = document.getElementById('cr-arq'); if (html && box) box.insertAdjacentHTML('afterbegin', html); }
    }
  }
  async function vPeriodo(id) {
    await data(); const p = BYP[id]; if (!p) return B.go('cronologia');
    const E = C.eventos.filter(e => e.per === id); const pers = [...new Set(E.flatMap(e => e.personas || []))];
    const L = await lugares(); const lu = [...new Set(E.flatMap(e => e.lugares || []))].filter(x => L[x]);
    B.view().innerHTML = B.top(esc(p.t), { back: 'cronologia' }) + '<div class="wrap cr-ficha"><div class="reader-head"><p class="he" lang="he">' + esc(p.he) + '</p><h2>' + esc(p.t) + '</h2><p class="cr-fecha">' + esc(p.fecha) + '</p>' + certB(p.cert) + '</div>' +
      '<p class="cr-desc">' + esc(p.rasgos) + '</p><dl class="cr-dl"><dt>Poder dominante</dt><dd>' + esc(p.poder) + '</dd><dt>Centro del culto</dt><dd>' + esc(p.culto) + '</dd><dt>Fuentes</dt><dd>' + esc(p.fuentes) + '</dd>' +
      (p.libros.length ? '<dt>Libros</dt><dd>' + p.libros.map(b => '<a href="#libro-' + b + '">' + esc(B.bookName(b)) + '</a>').join(', ') + '</dd>' : '') + '</dl>' +
      (E.length ? '<div class="group-title"><h3>Acontecimientos</h3></div><div class="rows">' + E.map(e => '<a class="row" href="#cronologia-e-' + e.id + '"><span class="t"><b>' + esc(e.t) + '</b><span>' + esc(e.fecha) + '</span></span></a>').join('') + '</div>' : '<p class="muted">Este período es un marco que abarca acontecimientos de otros períodos.</p>') +
      (pers.length ? '<div class="group-title"><h3>Personajes</h3></div><div class="chips">' + pers.map(x => '<button class="chip" data-act="cr-persona" data-p="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div>' : '') +
      (lu.length ? '<div class="group-title"><h3>Lugares</h3></div><div class="chips">' + lu.map(x => '<a class="chip" href="#atlas-lugar-' + x + '">' + esc(L[x].es.split(' (')[0]) + '</a>').join('') + '</div>' : '') +
      '<div class="btns"><a class="btn solid" href="#cronologia-per-' + id + '">Ver en la línea de tiempo</a>' + (p.bib ? '<a class="btn" href="#bib-' + p.bib + '">En la biblioteca</a>' : '') + '<a class="btn" href="#cronologia-comparar-' + id + '">Comparar con otro período</a></div></div>';
  }
  async function vComparar(a, b) {
    await data(); const opts = C.periodos.map(p => ['p:' + p.id, p.t]).concat(C.eventos.map(e => ['e:' + e.id, e.t]));
    a = a || 'p:monarquia'; b = b || 'p:dividido'; if (!/:/.test(a)) a = (BYP[a] ? 'p:' : 'e:') + a; if (!/:/.test(b)) b = (BYP[b] ? 'p:' : 'e:') + b;
    const sel = (id, v) => '<select id="' + id + '"><optgroup label="Períodos">' + opts.filter(o => o[0][0] === 'p').map(o => '<option value="' + o[0] + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</optgroup><optgroup label="Acontecimientos">' + opts.filter(o => o[0][0] === 'e').map(o => '<option value="' + o[0] + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</optgroup></select>';
    const L = await lugares();
    const col = v => {
      const [t, id] = v.split(':');
      if (t === 'p') { const p = BYP[id]; const E = C.eventos.filter(e => e.per === id); return { tit: p.t, he: p.he, fecha: p.fecha, dur: p.cert === 'texto' ? 'Sin fecha absoluta' : Math.abs(p.b - p.a) + ' años aprox.', cert: p.cert, poder: p.poder, culto: p.culto, rasgos: p.rasgos, libros: p.libros, pers: [...new Set(E.flatMap(e => e.personas || []))], lug: [...new Set(E.flatMap(e => e.lugares || []))], ev: E, arq: [...new Set(E.flatMap(e => (e.arq || []).map(x => x[1])))], fuentes: p.fuentes, ruta: 'cronologia-p-' + id }; }
      const e = BYE[id]; return { tit: e.t, he: e.he, fecha: e.fecha, dur: e.a === e.b ? 'Acontecimiento puntual' : Math.abs(e.b - e.a) + ' años', cert: e.cert, poder: e.pol, culto: e.rel, rasgos: e.desc, libros: e.libros || [], pers: e.personas || [], lug: e.lugares || [], ev: [], arq: (e.arq || []).map(x => x[1]), fuentes: e.fuentes, ruta: 'cronologia-e-' + id };
    };
    const A = col(a), Bq = col(b);
    const fila = (t, f) => '<tr><th>' + t + '</th><td data-l="' + esc(A.tit) + '">' + f(A) + '</td><td data-l="' + esc(Bq.tit) + '">' + f(Bq) + '</td></tr>';
    const list = xs => xs.length ? xs.map(esc).join(', ') : '—';
    B.view().innerHTML = B.top('Comparar períodos y acontecimientos', { back: 'cronologia' }) + '<div class="wrap cr-cmp mk-wide"><p>Elige dos períodos o acontecimientos para ver sus diferencias y semejanzas.</p>' +
      '<div class="cr-cmpsel">' + sel('cr-a', a) + '<span>y</span>' + sel('cr-b', b) + '</div><div class="mk-table-wrap"><table class="mk-table cr-table"><thead><tr><th></th><th>' + esc(A.tit) + '</th><th>' + esc(Bq.tit) + '</th></tr></thead><tbody>' +
      fila('Nombre', x => '<a href="#' + x.ruta + '"><b>' + esc(x.tit) + '</b></a>' + (x.he ? '<br><span class="he" lang="he">' + esc(x.he) + '</span>' : '')) + fila('Fecha', x => esc(x.fecha)) + fila('Duración', x => esc(x.dur)) + fila('Certeza', x => certB(x.cert)) +
      fila(a[0] === 'p' || b[0] === 'p' ? 'Poder dominante / contexto político' : 'Contexto político', x => esc(x.poder || '—')) + fila('Culto / contexto religioso', x => esc(x.culto || '—')) + fila('Rasgos', x => esc(x.rasgos || '—')) +
      fila('Libros', x => x.libros.length ? x.libros.map(bk => esc(B.bookName(bk))).join(', ') : '—') + fila('Personajes', x => list(x.pers.slice(0, 14))) + fila('Lugares', x => list(x.lug.map(l => L[l] ? L[l].es.split(' (')[0] : '').filter(Boolean).slice(0, 12))) +
      fila('Acontecimientos', x => x.ev.length ? x.ev.map(e => '<a href="#cronologia-e-' + e.id + '">' + esc(e.t) + '</a>').join('<br>') : '—') + fila('Arqueología', x => x.arq.length ? x.arq.map(id => '<a href="#arq-h-' + id + '">' + esc(id) + '</a>').join(', ') : '—') + fila('Fuentes', x => esc(x.fuentes || '—')) +
      '</tbody></table></div><div class="btns"><button class="btn" data-act="cr-moreh-cmp" data-q="' + esc('Compara ' + A.tit + ' y ' + Bq.tit) + '">Pedir al Moreh una comparación</button></div></div>';
  }

  Object.assign(EXT.act, {
    'cr-zoom': el => zoom(+el.dataset.f),
    'cr-ev': el => B.go('cronologia-e-' + el.dataset.id),
    'cr-per': el => B.go('cronologia-p-' + el.dataset.id),
    'cr-ir': el => { ST.per = el.dataset.id; const p = BYP[ST.per]; document.querySelectorAll('.cr-pers .chip').forEach(c => c.classList.toggle('on', c.dataset.id === ST.per)); dibujar(); centrar((p.a + p.b) / 2, true); },
    'cr-ref': el => EXT.act['rc2-ref'] ? EXT.act['rc2-ref'](el) : B.go(B.refRoute(el.dataset.r)),
    'cr-persona': el => { ST.persona = el.dataset.p; ST.imp = ''; ST.libro = ''; B.go('cronologia'); },
    'cr-limpiar': () => { ST.persona = ''; ST.imp = ''; ST.libro = ''; vCrono(); },
    'cr-moreh': el => { const e = BYE[el.dataset.id]; try { sessionStorage.setItem('bh:moreh-pregunta', 'Investiga: ' + e.t); } catch (x) { } B.go('moreh'); },
    'cr-moreh-cmp': el => { try { sessionStorage.setItem('bh:moreh-pregunta', el.dataset.q); } catch (x) { } B.go('moreh'); }
  });
  document.addEventListener('change', e => {
    const t = e.target; if (!t || !t.id) return;
    if (t.id === 'cr-imp') { ST.imp = t.value; dibujar(); resumen(); }
    if (t.id === 'cr-libro') { ST.libro = t.value; dibujar(); resumen(); }
    if (t.id === 'cr-pers') { ST.persona = t.value.trim(); dibujar(); resumen(); }
    if (t.id === 'cr-a' || t.id === 'cr-b') { const a = document.getElementById('cr-a').value, b = document.getElementById('cr-b').value; history.replaceState(null, '', '#cronologia-comparar-' + a.replace(':', '_') + '-' + b.replace(':', '_')); vComparar(a, b); }
  });
  document.addEventListener('input', e => { if (e.target && e.target.id === 'cr-pers') { clearTimeout(ST.tq); ST.tq = setTimeout(() => { ST.persona = e.target.value.trim(); dibujar(); resumen(); }, 250); } });
  Object.assign(EXT.routes, {
    cronologia: p => {
      if (p[1] === 'e') return vEvento(p.slice(2).join('-'));
      if (p[1] === 'p') return vPeriodo(p.slice(2).join('-'));
      if (p[1] === 'comparar') { const rest = p.slice(2); const fx = s => s ? s.replace('_', ':') : ''; if (rest.length >= 2 && rest.every(x => /_/.test(x))) return vComparar(fx(rest[0]), fx(rest[1])); return data().then(() => { const ids = rest.join('-'); const pp = C.periodos.map(x => x.id).sort((a, b) => b.length - a.length); const a = pp.find(x => ids.startsWith(x)); const b = a ? pp.find(x => ids.slice(a.length + 1) === x) : null; return vComparar(a || '', b || ''); }); }
      return vCrono(p);
    }
  });
  EXT.cronologia = { data, eventos: async () => (await data()).eventos, periodos: async () => (await data()).periodos, porRef: async ref => { await data(); const b = ref.split(' ')[0]; return C.eventos.filter(e => (e.refs || []).some(r => r === ref || (r.split(' ')[0] === b && r.split(':')[0] === ref.split(':')[0]))); } };
  ['cronologia'].forEach(r => { EXT.tabs[r] = ''; });
})();
