/* BEIT HATZIRAH — מַעְבָּדָה לְשָׁרָשִׁים עִבְרִיִּים · Laboratorio de raíces hebreas.
   Buscador (hebreo con o sin nikud, transliteración, español, raíz o forma conjugada), catálogo de raíces con su familia
   verificada en el índice BDB, ficha lingüística de cada palabra, binyanim y formas documentadas en el Tanaj (nunca se
   inventan formas que no aparecen), ejercicios con corrección y «Analizar palabra» desde el lector bíblico.
   Datos: data/raices-lab.json (herramientas/raices/), lexico.json, raices.json, lemas.json y el análisis morfológico. */
(function () {
  'use strict';
  const EXT = window.BH_EXT;
  let B = null;
  const prevInit = EXT.init;
  EXT.init = api => { if (prevInit) prevInit(api); B = api; };
  const esc = s => B.esc(s);
  const N = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  const cons = s => (s || '').replace(/[^א-ת]/g, '').replace(/[ךםןףץ]/g, c => FIN[c]);
  const sinNikud = s => (s || '').replace(/[֑-ׇ]/g, '');
  const tr = he => EXT.translit ? EXT.translit(he) : '';
  let D = null, LX = null, RA = null, BYR = {}, LEM = null;
  async function data() {
    if (D) return D;
    [D, LX, RA] = await Promise.all([B.getJSON('raices-lab.json'), B.getJSON('lexico.json'), B.getJSON('raices.json')]);
    D.raices.forEach(r => { BYR[cons(r.r)] = r; r.c = cons(r.r); });
    return D;
  }
  const lemas = async () => LEM || (LEM = await B.getJSON('lemas.json').catch(() => ({})));
  const POS = { v: 'verbo', 'n-m': 'sustantivo masculino', 'n-f': 'sustantivo femenino', n: 'sustantivo', a: 'adjetivo', adv: 'adverbio', prep: 'preposición', conj: 'conjunción', prt: 'partícula' };
  const posTxt = c => { c = (c || '').split(' ')[0]; if (/^n-pr/.test(c)) return 'nombre propio'; return POS[c] || POS[c.split('-')[0]] || c || '—'; };
  const genTxt = c => /^n-m/.test(c || '') ? 'masculino, singular (forma de diccionario)' : /^n-f/.test(c || '') ? 'femenino, singular (forma de diccionario)' : /^a/.test(c || '') ? 'adjetivo: concuerda en género y número' : '';
  const BIN = () => Object.fromEntries(D.binyanim.map(b => [b[0], b]));
  const BINOTROS = { Q: 'Qal pasivo', o: 'Polel', O: 'Polal', r: 'Hitpolel', m: 'Poel', M: 'Poal', l: 'Pilpel', L: 'Polpal', D: 'Nitpael', k: 'Palel', K: 'Pulal', f: 'Hitpalpel', u: 'Hotpaal', v: 'Hishtafel' };
  const binName = k => (BIN()[k] || [0, BINOTROS[k] || k])[1];
  const TIPO = { p: 'pasado (qatal)', q: 'pasado con vav (veqatal)', i: 'futuro (yiqtol)', w: 'narrativo (vayiqtol)', h: 'cohortativo', j: 'yusivo', v: 'imperativo', r: 'participio activo', s: 'participio pasivo', a: 'infinitivo absoluto', c: 'infinitivo constructo' };
  const PGN = c => { const m = c.match(/^([123])([mfc])([sp])$/); if (!m) return ''; return m[1] + '.ª ' + { m: 'masc.', f: 'fem.', c: 'común' }[m[2]] + ' ' + { s: 'sing.', p: 'plural' }[m[3]]; };
  const refA = r => '<button class="rl-ref" data-act="rl-ref" data-r="' + esc(r) + '">' + esc(B.refLabel(r)) + '</button>';
  const say = he => '<button class="icon-btn rl-say" data-act="rl-say" data-h="' + esc(he) + '" aria-label="Escuchar">' + B.ic('headphones') + '</button>';

  /* ---------- buscador universal ---------- */
  async function buscar(q) {
    await data(); q = (q || '').trim(); if (q.length < 2) return [];
    const out = []; const hq = cons(q); const add = (k, t, sub, go, sc) => out.push({ k, t, sub, go, sc });
    if (hq.length >= 2) {
      const raw = q.replace(/[־\-\s]/g, '');
      if (/^[א-ת]{2,4}$/.test(raw) && (BYR[hq] || Object.keys(RA).some(x => cons(x) === hq))) add('Raíz', BYR[hq] ? BYR[hq].rd : hq.split('').join('־'), BYR[hq] ? BYR[hq].sig : 'Familia del índice BDB', BYR[hq] ? 'raices-r-' + hq : 'raiz-' + encodeURIComponent(hq), 10);
      Object.entries(LX).forEach(([k, L]) => { if (cons(L[0]) === hq) add('Palabra', L[0], BH_glosa(L) + ' · ' + posTxt(L[2]), 'raices-w-' + k, 6 + Math.log10(L[5] + 1)); });
      if (EXT.analizar && out.length < 4) { try { const R = await EXT.analizar(q); (R.forms || []).slice(0, 4).forEach(F => { const A0 = (F.an || [])[0] || {}; const L = A0.lemma && LX[A0.lemma]; const seg = (A0.segs || []).map(x => x.txt).filter(Boolean).join(' · '); add('Forma del texto', F.form, (L ? L[0] + ' — ' + BH_glosa(L) + (seg ? ' · ' : '') : '') + (seg || 'forma del texto'), L ? 'raices-w-' + A0.lemma : 'analizador-' + encodeURIComponent(F.form), 5); }); } catch (e) { } }
    } else {
      const n = N(q);
      D.raices.forEach(r => { if (N(r.sig).includes(n) || N(r.campo).includes(n)) add('Raíz', r.rd, r.sig, 'raices-r-' + r.c, 7); });
      Object.entries(LX).forEach(([k, L]) => {
        const g = N(L[3] || ''); const t = N(tr(L[0]));
        if (g && g.split(/[;,()]/).some(x => x.trim() === n || x.trim().startsWith(n + ' '))) add('Palabra', L[0], BH_glosa(L) + ' · ' + posTxt(L[2]), 'raices-w-' + k, 5 + Math.log10(L[5] + 1));
        else if (t === n || (n.length >= 4 && t.startsWith(n))) add('Transliteración', L[0], tr(L[0]) + ' — ' + BH_glosa(L), 'raices-w-' + k, 4 + Math.log10(L[5] + 1));
      });
    }
    const seen = new Set(); return out.sort((a, b) => b.sc - a.sc).filter(x => { if (seen.has(x.go)) return false; seen.add(x.go); return true; }).slice(0, 24);
  }
  const resHTML = R => R.length ? '<div class="rows">' + R.map(x => '<a class="row" href="#' + x.go + '"><span class="t"><b' + (/[א-ת]/.test(x.t) ? ' class="he" lang="he"' : '') + '>' + esc(x.t) + '</b><span>' + esc(x.k) + ' · ' + esc(x.sub) + '</span></span></a>').join('') + '</div>' : '<p class="muted">Sin resultados. Prueba con la palabra sin vocales, con su raíz (tres letras) o con su significado en español.</p>';

  /* ---------- portada ---------- */
  async function vHome() {
    await data(); const ej = B.Store.get('raices:ej', {}) || {};
    B.view().innerHTML = B.top('Laboratorio de raíces', { back: 'menu' }) + '<div class="wrap rl">' +
      '<div class="reader-head sec-head"><p class="he" lang="he">מַעְבָּדָה לְשָׁרָשִׁים עִבְרִיִּים</p><h2>Laboratorio de raíces hebreas</h2><p class="muted" style="margin:0">Escribe una palabra hebrea (con o sin nikud), su transliteración, su significado en español, una raíz o un verbo conjugado.</p></div>' +
      '<form class="field" data-act="rl-form">' + B.ic('search') + '<input id="rl-q" type="search" placeholder="שָׁלוֹם · שלום · shalom · paz · ש־ל־ם · וַיִּשְׁמְרוּ" autocomplete="off" aria-label="Buscar en el laboratorio"></form><div id="rl-res"></div>' +
      '<div class="rl-tools"><a href="#raices-binyanim"><b>Laboratorio de verbos</b><span>Los siete binyanim con formas documentadas</span></a><a href="#raices-ejercicios"><b>Ejercicios</b><span>Nueve modalidades con corrección' + (ej.total ? ' · ' + ej.total + ' puntos' : '') + '</span></a><a href="#analizador"><b>Analizador de formas</b><span>Prefijos, raíz, binyán y sufijos</span></a><a href="#dicraices"><b>Todas las raíces</b><span>Explorador del índice BDB</span></a></div>' +
      '<div class="group-title"><h3>Catálogo de raíces</h3><span class="muted">' + D.raices.length + ' raíces · ampliable</span></div>' +
      '<div class="rl-grid">' + D.raices.map(r => '<a class="rl-card" href="#raices-r-' + r.c + '"><span class="he" lang="he">' + esc(r.rd) + '</span><b>' + esc(r.sig.split(/[.;]/)[0]) + '</b><small>' + esc(r.pal.slice(0, 3).map(w => sinNikud(w.he)).join(' · ')) + '</small></a>').join('') + '</div>' +
      '<p class="rl-note">Una raíz agrupa palabras emparentadas, pero el significado de cada palabra se establece por su uso en el texto. El laboratorio no relaciona palabras solo porque compartan letras: las raíces homónimas se señalan. ' + esc(D.fuente) + '</p></div>';
  }

  /* ---------- ficha de una raíz ---------- */
  const CELDAS = [['Infinitivo', ['c', 'a']], ['Pasado', ['p3ms', 'p3fs', 'p3cp', 'p2ms', 'p1cs', 'p1cp']], ['Presente (participio)', ['rmsa', 'rfsa', 'rmpa', 'rfpa']], ['Futuro', ['i3ms', 'i3fs', 'i2ms', 'i1cs', 'i3mp']], ['Imperativo', ['v2ms', 'v2fs', 'v2mp']], ['Participio pasivo', ['smsa', 'sfsa', 'smpa']]];
  const celdaTxt = c => c === 'c' ? 'constructo' : c === 'a' ? 'absoluto' : c[0] === 'r' || c[0] === 's' ? ({ m: 'masc.', f: 'fem.' }[c[1]] + ' ' + { s: 'sing.', p: 'pl.' }[c[2]]) : PGN(c.slice(1));
  function tablaBinyan(r, st) {
    const F = r.formas || {}; let any = false;
    const rows = CELDAS.map(([t, cs]) => { const cells = cs.map(c => { const f = F[st + c]; if (f) any = true; return '<td>' + (f ? '<span class="he" lang="he">' + esc(f[0]) + '</span>' + say(f[0]) + '<small>' + celdaTxt(c) + ' · ' + f[1] + '× · ' + refA(f[2]) + '</small>' : '<span class="rl-nd" title="No documentada en el Tanaj">—</span><small>' + celdaTxt(c) + '</small>') + '</td>'; }).join(''); return '<tr><th>' + t + '</th>' + cells + '</tr>'; }).join('');
    return any ? '<div class="rl-tablewrap"><table class="rl-table"><tbody>' + rows + '</tbody></table></div>' : '<p class="muted">Sin formas sin sufijos en este binyán.</p>';
  }
  async function vRaiz(c) {
    await data(); const r = BYR[c]; if (!r) return B.go('raiz-' + encodeURIComponent(c));
    const tot = Object.values(r.bin).reduce((a, x) => a + x.n, 0); const ord = Object.entries(r.bin).sort((a, b) => b[1].n - a[1].n);
    const st0 = ord[0] ? ord[0][0] : 'q';
    B.view().innerHTML = B.top('Raíz ' + r.rd, { back: 'raices' }) + '<div class="wrap rl rl-ficha">' +
      '<div class="rl-head"><p class="he rl-root" lang="he">' + esc(r.rd) + '</p><p class="rl-tr">' + esc(r.c.split('').map(x => tr(x + 'ָ').replace(/a$/, '')).join('-')) + '</p><h2>' + esc(r.sig) + '</h2><p class="rl-campo">Campo semántico: ' + esc(r.campo) + '</p></div>' +
      (r.nota ? '<p class="rl-nota">' + esc(r.nota) + '</p>' : '') +
      '<div class="group-title"><h3>Palabras bíblicas de la familia</h3></div><div class="rl-words">' + r.pal.map(w => '<a class="rl-w" href="#raices-w-' + w.k + '"><span class="he" lang="he">' + esc(w.he) + '</span><span class="rl-sn he" lang="he">' + esc(sinNikud(w.he)) + '</span><b>' + esc(tr(w.he)) + '</b><span>' + esc(w.gl) + '</span><small>' + esc(posTxt(w.cat)) + ' · ' + w.n + ' veces</small></a>').join('') + '</div>' +
      (r.post.length ? '<div class="group-title"><h3>Hebreo posterior</h3></div><div class="rl-words">' + r.post.map(w => '<div class="rl-w rl-post"><span class="he" lang="he">' + esc(w.he) + '</span><b>' + esc(tr(w.he)) + '</b><span>' + esc(w.es) + '</span><small>No aparece en el Tanaj</small></div>').join('') + '</div>' : '') +
      '<div class="group-title"><h3>El verbo en los binyanim</h3><span class="muted">' + tot + ' formas verbales en el Tanaj</span></div>' +
      '<div class="rl-bins">' + ord.map(([k, x]) => '<button class="rl-bin' + (k === st0 ? ' on' : '') + '" data-act="rl-bin" data-c="' + r.c + '" data-s="' + k + '"><b>' + esc(binName(k)) + '</b><i style="width:' + Math.max(4, Math.round(x.n / tot * 100)) + '%"></i><small>' + x.n + ' · desde ' + esc(B.refLabel(x.first)) + '</small></button>').join('') + '</div>' +
      '<div id="rl-tab">' + tablaBinyan(r, st0) + '</div><p class="rl-small">Solo se muestran formas que aparecen en el texto (sin sufijos pronominales), con su frecuencia y primera aparición. Un guion indica que esa forma no está documentada en el Tanaj: no se completa con formas inventadas. En hebreo bíblico, el «presente» se expresa con el participio.</p>' +
      (r.vs.length ? '<div class="group-title"><h3>En el texto</h3></div>' + r.vs.map(v => '<div class="rl-vs"><p class="he" lang="he" dir="rtl">' + v.w.map(([f, on]) => on ? '<mark>' + esc(f) + '</mark>' : esc(f)).join(' ') + '</p>' + refA(v.ref) + '</div>').join('') : '') +
      (r.otros.length ? '<details class="rl-otros"><summary>Otras palabras con las mismas consonantes en el índice BDB (' + r.otros.length + ')</summary><p class="rl-small">El índice agrupa a veces raíces homónimas o etimologías discutidas: estas palabras no se presentan como familia segura.</p><div class="chips">' + r.otros.map(k => LX[k] ? '<a class="chip rl-chipw" href="#raices-w-' + k + '"><span class="he" lang="he">' + esc(LX[k][0]) + '</span><span>' + esc(BH_glosa(LX[k])) + '</span></a>' : '').join('') + '</div></details>' : '') +
      '<div class="btns"><a class="btn solid" href="#raices-ejercicios-' + r.c + '">Practicar esta raíz</a><button class="btn" data-act="rl-moreh" data-q="' + esc('Explícame la raíz ' + r.rd) + '">Preguntar al Moreh</button><a class="btn" href="#pealim-' + r.vb + '">Conjugación completa (PEALIM)</a><a class="btn" href="#raiz-' + encodeURIComponent(r.c) + '">Familia BDB</a></div></div>';
  }

  /* ---------- ficha lingüística de una palabra (página u hoja sobre el pasaje) ---------- */
  async function fichaHTML(k, ctx) {
    await data(); const L = LX[k]; if (!L) return '<p>Palabra no encontrada.</p>';
    const rk = cons(L[7] || ''); const R0 = BYR[rk]; const fam = R0 ? R0.pal.filter(w => w.k !== k) : (RA[L[7]] || []).filter(x => x !== k && LX[x] && !/^n-pr/.test(LX[x][2])).slice(0, 8).map(x => ({ k: x, he: LX[x][0], gl: BH_glosa(LX[x]) }));
    const propio = /n-pr/.test(L[2] || '');
    const row = (t, v) => v ? '<dt>' + t + '</dt><dd>' + v + '</dd>' : '';
    let forma = ''; if (ctx && ctx.code && EXT.decodeMorph) { const segs = EXT.decodeMorph(ctx.code); forma = segs.map(s => esc(s.txt)).filter(Boolean).join(' · '); }
    return '<div class="rl-wf"><div class="rl-wf-head"><p class="he rl-big" lang="he">' + esc(ctx && ctx.f ? ctx.f : L[0]) + '</p>' + say(ctx && ctx.f ? ctx.f : L[0]) +
      (ctx && ctx.f && cons(ctx.f) !== cons(L[0]) ? '<p class="rl-lema">Forma del texto · lema <span class="he" lang="he">' + esc(L[0]) + '</span></p>' : '') + '</div>' +
      '<dl class="rl-dl">' + row('Con nikud', '<span class="he" lang="he">' + esc(L[0]) + '</span>') + row('Sin nikud', '<span class="he" lang="he">' + esc(sinNikud(L[0])) + '</span>') + row('Transliteración', esc(tr(L[0]))) +
      row('Traducción', esc(BH_glosa(L))) + row('Categoría', esc(posTxt(L[2]))) + row('Género y número', esc(genTxt(L[2]))) + (forma ? row('Forma en este versículo', forma) : '') +
      (propio ? row('Raíz', 'Nombre propio: no se le asigna una raíz verbal; la etimología de los nombres suele ser discutida.') :
        row('Raíz', L[7] ? (R0 ? '<a href="#raices-r-' + rk + '" class="he" lang="he">' + esc(R0.rd) + '</a>' : '<a href="#raiz-' + encodeURIComponent(rk) + '" class="he" lang="he">' + esc(rk.split('').join('־')) + '</a>') + ' <span class="muted">(índice Brown-Driver-Briggs)</span>' : 'Sin raíz registrada') +
        (R0 ? row('Significado de la raíz', esc(R0.sig)) + row('Campo semántico', esc(R0.campo)) : '')) +
      row('Apariciones', L[5] + ' en el Tanaj · primera: ' + (L[6] ? refA(L[6]) : '—') + ' · <a href="#concordancia-' + k + '">todas</a>') + '</dl>' +
      (fam.length && !propio ? '<h4 class="rl-h4">Palabras relacionadas</h4><div class="chips">' + fam.map(w => '<a class="chip rl-chipw" href="#raices-w-' + w.k + '"><span class="he" lang="he">' + esc(w.he) + '</span><span>' + esc(w.gl) + '</span></a>').join('') + '</div>' + (R0 ? '' : '<p class="rl-small">Agrupación del índice BDB: puede incluir raíces homónimas.</p>') : '') +
      '<h4 class="rl-h4">Usos en distintos versículos</h4><div id="rl-usos" data-k="' + k + '"><p class="muted">Cargando ejemplos…</p></div>' +
      '<div class="btns"><a class="btn solid" href="#dic-' + k + '">Ficha completa del diccionario</a><button class="btn" data-act="rl-moreh" data-q="' + esc('¿Qué significa la palabra ' + L[0] + '?') + '">Abrir en el Moreh</button>' + (L[2] === 'v' ? '<a class="btn" href="#pealim-' + k + '">Conjugaciones</a>' : '') + '<button class="btn" data-act="lab-save" data-k="' + k + '">Guardar en el cuaderno</button></div></div>';
  }
  // ejemplos de uso: hasta cuatro versículos de libros distintos, con la palabra resaltada
  async function usos(box, ctxRef) {
    if (!box) return; const k = box.dataset.k; const L = LX[k]; const LM = await lemas();
    let refs = (LM[k] || []).slice(); if (!refs.length && L && L[6]) refs = [L[6]];
    const pick = []; const libros = new Set(); for (const r of refs) { const b = r.split(' ')[0]; if (r === ctxRef) continue; if (!libros.has(b) || refs.length < 6) { pick.push(r); libros.add(b); } if (pick.length >= 4) break; }
    if (!pick.length) { box.innerHTML = '<p class="muted">Sin otros ejemplos registrados.</p>'; return; }
    const H2E = await B.getJSON('h2e.json').catch(() => ({})); const E2H = {}; Object.entries(H2E).forEach(([h, e]) => { E2H[h.split(' ')[0] + ' ' + e] = h.split(' ')[1]; });
    let html = '';
    for (const r of pick) {
      const m = r.match(/^(\w+) (\d+):(\d+)$/); if (!m) continue;
      let es = '', heTxt = '';
      try { const d = await B.getBookV(m[1]); const c = d.c[+m[2] - 1][+m[3] - 1]; es = B.es(c[0] || ''); } catch (e) { }
      try { const M = await B.getJSON('morph/' + m[1] + '.json'); const ws = M[E2H[r] || (m[2] + ':' + m[3])] || []; heTxt = ws.map(w => { const f = w[0].replace(/\//g, ''); return w[1].split('/').some(x => x.trim().split(' ')[0] === k) ? '<mark>' + esc(f) + '</mark>' : esc(f); }).join(' '); } catch (e) { }
      html += '<div class="rl-vs">' + (heTxt ? '<p class="he" lang="he" dir="rtl">' + heTxt + '</p>' : '') + '<p>' + esc(es) + '</p>' + refA(r) + '</div>';
    }
    box.innerHTML = html;
  }
  async function vPalabra(k) {
    await data(); if (!LX[k]) return B.go('raices');
    B.view().innerHTML = B.top('Ficha lingüística', { back: 'raices' }) + '<div class="wrap rl">' + await fichaHTML(k) + '</div>';
    usos(document.getElementById('rl-usos'));
  }
  // «Analizar palabra»: ficha sobre el pasaje, sin salir del lector
  async function palabrasDe(id) {
    const [b, c, v] = id.split('-'); const d = await B.getBookV(b); const cell = d.c[c - 1][v - 1];
    const href = cell[2] && /^\d+:\d+/.test(cell[2]) ? cell[2].split('–')[0] : c + ':' + v;
    const M = await B.getJSON('morph/' + b + '.json');
    return (M[href] || []).map(([text, lemma, morph]) => { const ks = lemma.split('/').map(x => x.trim().split(' ')[0]).filter(x => /^\d+$/.test(x)); return { f: text.replace(/\//g, ''), k: ks[ks.length - 1], code: morph }; });
  }
  async function analizar(id, wi) {
    await data(); B.sheet('<h4>Analizar palabra</h4><div class="loading">Cargando el análisis…</div>');
    let W = []; try { W = await palabrasDe(id); } catch (e) { B.sheet('<h4>Analizar palabra</h4><p>No hay análisis disponible para este versículo.</p>'); return; }
    if (!W.length) { B.sheet('<h4>Analizar palabra</h4><p>No hay análisis disponible para este versículo.</p>'); return; }
    const [b, c, v] = id.split('-'); const ref = b + ' ' + c + ':' + v;
    const chips = '<div class="rl-chips he" lang="he" dir="rtl">' + W.map((w, i) => '<button class="rl-wchip' + (i === wi ? ' on' : '') + '" data-act="rl-analizar" data-id="' + id + '" data-i="' + i + '">' + esc(w.f) + '</button>').join('') + '</div>';
    if (wi == null || !W[wi]) { B.sheet('<h4>Analizar palabra · ' + esc(B.refLabel(ref)) + '</h4><p class="muted" style="font-size:.86rem">Toca una palabra del versículo.</p>' + chips); return; }
    const w = W[wi];
    B.sheet('<h4>Analizar palabra · ' + esc(B.refLabel(ref)) + '</h4>' + chips + (w.k && LX[w.k] ? await fichaHTML(w.k, { f: w.f, code: w.code }) : '<p class="muted">Palabra sin análisis léxico (prefijo o partícula).</p>'));
    usos(document.querySelector('.sheet #rl-usos, #rl-usos'), ref);
  }
  // selección de texto hebreo en el lector → botón flotante «Analizar palabra»
  let selT = null;
  function onSel() {
    clearTimeout(selT); selT = setTimeout(async () => {
      const old = document.getElementById('rl-float'); const s = window.getSelection(); const txt = s ? String(s).trim() : '';
      if (!txt || !/[א-ת]/.test(txt) || txt.split(/\s+/).length > 3) { if (old) old.remove(); return; }
      const node = s.anchorNode && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement); const art = node && node.closest && node.closest('article.v[data-v]'); if (!art) { if (old) old.remove(); return; }
      const rect = s.getRangeAt(0).getBoundingClientRect(); const btn = old || document.createElement('button'); btn.id = 'rl-float'; btn.className = 'rl-float'; btn.type = 'button'; btn.textContent = 'Analizar palabra';
      btn.dataset.id = art.dataset.v; btn.dataset.w = cons(txt.split(/\s+/)[0]); btn.style.top = Math.min(innerHeight - 130, Math.max(70, rect.top - 48)) + 'px'; btn.style.left = Math.max(8, Math.min(innerWidth - 170, rect.left + rect.width / 2 - 80)) + 'px';
      if (!old) document.body.appendChild(btn);
    }, 250);
  }
  document.addEventListener('selectionchange', onSel);
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('#rl-float'); if (!b) return; e.preventDefault(); e.stopPropagation(); b.remove();
    try { const W = await palabrasDe(b.dataset.id); const x = b.dataset.w; let i = W.findIndex(w => cons(w.f) === x); if (i < 0) i = W.findIndex(w => cons(w.f).startsWith(x) || cons(w.f).endsWith(x)); if (i < 0) i = W.findIndex(w => cons(w.f).includes(x)); analizar(b.dataset.id, i >= 0 ? i : null); } catch (x) { analizar(b.dataset.id, null); }
  }, true);
  window.addEventListener('hashchange', () => { const f = document.getElementById('rl-float'); if (f) f.remove(); });

  /* ---------- laboratorio de verbos ---------- */
  async function vBinyanim() {
    await data(); const I = BIN();
    const ej = k => D.raices.map(r => [r, (r.formas || {})[k + 'p3ms'] || (r.formas || {})[k + 'w3ms'] || (r.formas || {})[k + 'rmsa']]).filter(x => x[1]).sort((a, b) => b[1][1] - a[1][1]).slice(0, 4);
    B.view().innerHTML = B.top('Laboratorio de verbos', { back: 'raices' }) + '<div class="wrap rl"><div class="reader-head sec-head"><p class="he" lang="he">שִׁבְעַת הַבִּנְיָנִים</p><h2>Los siete binyanim</h2><p class="muted" style="margin:0">Cada binyán es un patrón que modifica el sentido de la raíz. Los ejemplos son formas reales del Tanaj, con su frecuencia y su primera aparición.</p></div>' +
      D.binyanim.map(([k, n, he, d]) => '<section class="rl-binsec"><h3><span class="he" lang="he">' + esc(he) + '</span> ' + esc(n) + '</h3><p>' + esc(d) + '</p><div class="rl-ejs">' + ej(k).map(([r, f]) => '<a class="rl-ej" href="#raices-r-' + r.c + '"><span class="he" lang="he">' + esc(f[0]) + '</span>' + say(f[0]) + '<small>' + esc(r.rd) + ' · ' + esc(r.sig.split(/[.;]/)[0]) + ' · ' + f[1] + '×</small></a>').join('') + '</div></section>').join('') +
      '<p class="rl-note">No todos los verbos existen en todos los binyanim: el laboratorio solo muestra lo que el texto documenta. Las raíces débiles (con א, ה, ו, י o נ, o con letras repetidas) cambian sus formas. <a href="#binyanim">Explicación detallada</a> · <a href="#laboratorio">Laboratorio de conjugación</a> · <a href="#pealim">PEALIM</a></p></div>';
  }

  /* ---------- ejercicios ---------- */
  const TIPOS = [['raiz', 'Identifica la raíz'], ['relaciona', 'Relaciona palabras y raíces'], ['binyan', 'Reconoce el binyán'], ['conjuga', 'Completa la conjugación'], ['tiempo', 'Identifica el tiempo verbal'], ['escucha', 'Escucha y elige'], ['pasaje', 'Encuentra la palabra en el pasaje'], ['patron', 'Reconoce el patrón'], ['construye', 'Construye palabras desde la raíz']];
  const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const EJ = { tipo: '', root: '', qs: [], i: 0, ok: 0, done: false };
  function opciones(correct, pool, n) { const o = [correct]; shuf(pool).forEach(x => { if (o.length < (n || 4) && !o.some(y => y.v === x.v)) o.push(x); }); return shuf(o); }
  function genera(tipo, rootC) {
    const R = D.raices; const base = rootC && BYR[rootC] ? [BYR[rootC]] : R; const qs = []; const I = BIN();
    const formasDe = r => Object.entries(r.formas || {}).filter(([c]) => I[c[0]]);
    for (let n = 0, tries = 0; n < 8 && tries < 200; tries++) {
      const r = pick(base); const others = R.filter(x => x !== r);
      if (tipo === 'raiz') { const w = pick(r.pal); qs.push({ p: '¿Cuál es la raíz de <span class="he" lang="he">' + esc(w.he) + '</span>?', op: opciones({ v: r.c, t: r.rd, he: 1 }, others.map(x => ({ v: x.c, t: x.rd, he: 1 }))), ok: r.c, ex: esc(w.he) + ' «' + esc(w.gl) + '» pertenece a la raíz ' + esc(r.rd) + ': ' + esc(r.sig) + '.' }); n++; }
      else if (tipo === 'relaciona') { const rs = shuf(R).slice(0, 4); qs.push({ match: rs.map(x => ({ w: pick(x.pal), c: x.c, rd: x.rd })), p: 'Elige la raíz de cada palabra.', ex: rs.map(x => esc(x.rd) + ': ' + esc(x.sig.split(/[.;]/)[0])).join(' · ') }); n++; }
      else if (tipo === 'binyan') { const F = formasDe(r); if (!F.length) continue; const [c, f] = pick(F); qs.push({ p: '¿En qué binyán está <span class="he" lang="he">' + esc(f[0]) + '</span>?', ref: f[2], op: shuf(D.binyanim.map(b => ({ v: b[0], t: b[1] }))).slice(0, 7), ok: c[0], ex: esc(f[0]) + ' (' + esc(B.refLabel(f[2])) + ') es ' + esc(I[c[0]][1]) + ', ' + esc(TIPO[c[1]] || '') + '. ' + esc(I[c[0]][3]) }); n++; }
      else if (tipo === 'conjuga') { const F = formasDe(r).filter(([c]) => /^[a-zA-Z][pi][123][mfc][sp]$/.test(c)); if (F.length < 4) continue; const [c, f] = pick(F); const pool = F.filter(x => x[0] !== c && x[1][0] !== f[0]).map(([c2, f2]) => ({ v: c2, t: f2[0], he: 1 })); if (pool.length < 3) continue;
        qs.push({ p: 'Raíz ' + esc(r.rd) + ' (' + esc(r.sig.split(/[.;]/)[0]) + '): ' + esc(I[c[0]][1]) + ', ' + esc(TIPO[c[1]]) + ', ' + esc(PGN(c.slice(2))) + '. ¿Qué forma corresponde?', op: opciones({ v: c, t: f[0], he: 1 }, pool), ok: c, ex: 'La forma es ' + esc(f[0]) + ', documentada ' + f[1] + ' veces (primera: ' + esc(B.refLabel(f[2])) + ').' }); n++; }
      else if (tipo === 'tiempo') { const F = formasDe(r); if (!F.length) continue; const [c, f] = pick(F); const tk = c[1]; if (!TIPO[tk]) continue; qs.push({ p: '¿Qué forma verbal es <span class="he" lang="he">' + esc(f[0]) + '</span>?', op: opciones({ v: tk, t: TIPO[tk] }, Object.entries(TIPO).map(([v, t]) => ({ v, t }))), ok: tk, ex: esc(f[0]) + ' es ' + esc(TIPO[tk]) + ' de ' + esc(I[c[0]][1]) + ' (' + esc(B.refLabel(f[2])) + ').' }); n++; }
      else if (tipo === 'escucha') { const w = pick(r.pal); const pool = R.flatMap(x => x.pal).filter(x => x.k !== w.k).map(x => ({ v: x.k, t: x.he, he: 1 })); qs.push({ audio: w.he, p: 'Escucha la palabra y elige la que oíste.', op: opciones({ v: w.k, t: w.he, he: 1 }, pool), ok: w.k, ex: esc(w.he) + ' (' + esc(tr(w.he)) + '): ' + esc(w.gl) + '.' }); n++; }
      else if (tipo === 'pasaje') { if (!r.vs.length) continue; const v = pick(r.vs); if (!v.w.some(x => x[1])) continue; qs.push({ pasaje: v, p: 'Toca la palabra de la raíz ' + esc(r.rd) + ' (' + esc(r.sig.split(/[.;]/)[0]) + ').', ex: 'En ' + esc(B.refLabel(v.ref)) + ', ' + v.w.filter(x => x[1]).map(x => esc(x[0])).join(', ') + ' pertenece a la raíz ' + esc(r.rd) + '.' }); n++; }
      else if (tipo === 'patron') { if (r.pal.length < 3) continue; const tres = shuf(r.pal).slice(0, 3); const o = pick(others); const intr = pick(o.pal); const op = shuf(tres.map(w => ({ v: 'r', t: w.he, he: 1 })).concat([{ v: 'x', t: intr.he, he: 1 }])); qs.push({ p: '¿Qué palabra NO pertenece a la raíz ' + esc(r.rd) + '?', op, ok: 'x', ex: esc(intr.he) + ' («' + esc(intr.gl) + '») es de la raíz ' + esc(o.rd) + '; las demás son de ' + esc(r.rd) + '.' }); n++; }
      else if (tipo === 'construye') { const pref = [['מ', 'el prefijo מ־ (lugar, instrumento o resultado)'], ['ת', 'el prefijo ת־']]; const all = R.flatMap(x => x.pal.map(w => Object.assign({ rc: x.c, rd: x.rd }, w))); const cand = all.filter(w => pref.some(p => cons(w.he)[0] === p[0] && cons(w.he).slice(1).includes(w.rc[0])) && w.rc[0] !== cons(w.he)[0]); if (!cand.length) break; const w = pick(cand); const p = pref.find(x => cons(w.he)[0] === x[0]); const pool = all.filter(x => cons(x.he)[0] === p[0] && x.rc !== w.rc && x.rc[0] !== p[0]).map(x => ({ v: x.k, t: x.he, he: 1 })); if (pool.length < 3) continue;
        qs.push({ p: 'Con la raíz ' + esc(w.rd) + ' y ' + p[1] + ', ¿qué palabra bíblica se forma?', op: opciones({ v: w.k, t: w.he, he: 1 }, pool), ok: w.k, ex: esc(w.he) + ' «' + esc(w.gl) + '» se forma con ' + esc(w.rd) + ' y el prefijo ' + p[0] + '־.' }); n++; }
    }
    return qs;
  }
  async function vEjercicios(p) {
    await data(); const tipo = p[2] && TIPOS.some(t => t[0] === p[2]) ? p[2] : ''; const rootC = p[2] && !tipo ? p[2] : (p[3] || '');
    const ej = B.Store.get('raices:ej', {}) || {};
    if (!tipo) {
      B.view().innerHTML = B.top('Ejercicios de raíces', { back: 'raices' }) + '<div class="wrap rl"><div class="reader-head sec-head"><p class="he" lang="he">תַּרְגִּילִים</p><h2>Ejercicios</h2><p class="muted" style="margin:0">Ocho preguntas por ronda, con corrección y explicación. ' + (rootC && BYR[rootC] ? 'Solo con la raíz ' + esc(BYR[rootC].rd) + '.' : 'Con todo el catálogo.') + '</p></div>' +
        '<div class="rl-tools">' + TIPOS.map(([k, t]) => '<a href="#raices-ejercicios-' + k + (rootC ? '-' + rootC : '') + '"><b>' + esc(t) + '</b><span>' + (ej[k] ? 'Mejor resultado: ' + ej[k] + ' de 8' : 'Sin intentos') + '</span></a>').join('') + '</div>' + (ej.total ? '<p class="rl-small">Puntos acumulados: ' + ej.total + '</p>' : '') + '</div>';
      return;
    }
    Object.assign(EJ, { tipo, root: rootC, qs: genera(tipo, rootC), i: 0, ok: 0, done: false });
    pintarEj();
  }
  function pintarEj() {
    const q = EJ.qs[EJ.i]; const T = TIPOS.find(t => t[0] === EJ.tipo);
    if (!q) return finEj();
    let body = '';
    if (q.match) body = '<div class="rl-match">' + q.match.map((m, i) => '<label><span class="he" lang="he">' + esc(m.w.he) + '</span><select data-i="' + i + '"><option value="">Elige…</option>' + shuf(q.match).map(x => '<option value="' + x.c + '">' + esc(x.rd) + '</option>').join('') + '</select></label>').join('') + '</div><button class="btn solid" data-act="rl-match">Comprobar</button>';
    else if (q.pasaje) body = '<p class="he rl-pas" lang="he" dir="rtl">' + q.pasaje.w.map(([f, on], i) => '<button data-act="rl-pas" data-on="' + on + '">' + esc(f) + '</button>').join(' ') + '</p>' + refA(q.pasaje.ref);
    else body = (q.audio ? '<p><button class="btn" data-act="rl-say" data-h="' + esc(q.audio) + '">' + B.ic('headphones') + ' Escuchar</button>' + ('speechSynthesis' in window ? '' : ' <span class="muted">Este dispositivo no tiene voz: se muestra la transliteración «' + esc(tr(q.audio)) + '».</span>') + '</p>' : '') + (q.ref ? '<p class="rl-small">' + refA(q.ref) + '</p>' : '') +
      '<div class="rl-ops">' + q.op.map(o => '<button class="rl-op' + (o.he ? ' he' : '') + '"' + (o.he ? ' lang="he"' : '') + ' data-act="rl-op" data-v="' + esc(o.v) + '">' + esc(o.t) + '</button>').join('') + '</div>';
    B.view().innerHTML = B.top(esc(T[1]), { back: 'raices-ejercicios' + (EJ.root ? '-' + EJ.root : '') }) + '<div class="wrap rl rl-ejq"><div class="rl-prog"><span>Pregunta ' + (EJ.i + 1) + ' de ' + EJ.qs.length + '</span><span>Aciertos: ' + EJ.ok + '</span></div><div class="progress"><i style="width:' + (EJ.i / EJ.qs.length * 100) + '%"></i></div>' +
      '<h2 class="rl-q">' + q.p + '</h2>' + body + '<div id="rl-fb" aria-live="polite"></div></div>';
    if (q.audio && EXT.sayHe) setTimeout(() => EXT.sayHe(q.audio, 0.8), 300);
  }
  function responde(ok, detalle) {
    if (EJ.answered) return; EJ.answered = true; if (ok) EJ.ok++;
    const q = EJ.qs[EJ.i]; const fb = document.getElementById('rl-fb');
    if (fb) fb.innerHTML = '<div class="rl-fbk ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? 'Correcto' : 'No es correcto') + '</b><p>' + (detalle || '') + q.ex + '</p><button class="btn solid" data-act="rl-sig">' + (EJ.i + 1 < EJ.qs.length ? 'Siguiente' : 'Ver resultado') + '</button></div>';
  }
  function finEj() {
    const ej = B.Store.get('raices:ej', {}) || {}; ej[EJ.tipo] = Math.max(ej[EJ.tipo] || 0, EJ.ok); ej.total = (ej.total || 0) + EJ.ok * 5; B.Store.set('raices:ej', ej);
    if (EXT.academiaApi && EXT.academiaApi.gain) try { EXT.academiaApi.gain(EJ.ok * 5); } catch (e) { }
    const T = TIPOS.find(t => t[0] === EJ.tipo);
    B.view().innerHTML = B.top(esc(T[1]), { back: 'raices-ejercicios' }) + '<div class="wrap rl rl-ejq"><div class="rl-fin"><p class="he" lang="he">כָּל הַכָּבוֹד</p><h2>' + EJ.ok + ' de ' + EJ.qs.length + '</h2><p>' + (EJ.ok === EJ.qs.length ? 'Excelente: todas correctas.' : EJ.ok >= EJ.qs.length * .6 ? 'Buen resultado. Repasa las explicaciones de las que fallaste.' : 'Sigue practicando: revisa las fichas de las raíces.') + '</p><p class="rl-small">+' + EJ.ok * 5 + ' puntos · mejor resultado en esta modalidad: ' + ej[EJ.tipo] + ' de 8</p>' +
      '<div class="btns"><a class="btn solid" href="#raices-ejercicios-' + EJ.tipo + (EJ.root ? '-' + EJ.root : '') + '" data-act="rl-otra">Otra ronda</a><a class="btn" href="#raices-ejercicios">Otras modalidades</a><a class="btn" href="#raices">Laboratorio</a></div></div></div>';
  }

  Object.assign(EXT.act, {
    'rl-say': el => EXT.sayHe ? EXT.sayHe(el.dataset.h, 0.75) : B.toast('Este dispositivo no tiene voz para hebreo.'),
    'rl-ref': el => EXT.act['rc2-ref'] ? EXT.act['rc2-ref'](el) : B.go(B.refRoute(el.dataset.r)),
    'rl-bin': el => { const r = BYR[el.dataset.c]; const t = document.getElementById('rl-tab'); if (r && t) t.innerHTML = tablaBinyan(r, el.dataset.s); document.querySelectorAll('.rl-bin').forEach(b => b.classList.toggle('on', b === el)); },
    'rl-moreh': el => { try { sessionStorage.setItem('bh:moreh-pregunta', el.dataset.q); } catch (e) { } B.closeSheet && B.closeSheet(); B.go('moreh'); },
    'rl-analizar': el => analizar(el.dataset.id, el.dataset.i != null ? +el.dataset.i : null),
    'rl-op': el => { const q = EJ.qs[EJ.i]; const ok = el.dataset.v === q.ok; document.querySelectorAll('.rl-op').forEach(b => { b.disabled = true; if (b.dataset.v === q.ok) b.classList.add('ok'); }); if (!ok) el.classList.add('no'); responde(ok); },
    'rl-pas': el => { const ok = el.dataset.on === '1'; document.querySelectorAll('.rl-pas button').forEach(b => { b.disabled = true; if (b.dataset.on === '1') b.classList.add('ok'); }); if (!ok) el.classList.add('no'); responde(ok); },
    'rl-match': () => { const q = EJ.qs[EJ.i]; let n = 0; document.querySelectorAll('.rl-match select').forEach(s => { const m = q.match[+s.dataset.i]; const ok = s.value === m.c; if (ok) n++; s.classList.add(ok ? 'ok' : 'no'); s.disabled = true; }); responde(n === q.match.length, n + ' de ' + q.match.length + ' relaciones correctas. '); },
    'rl-sig': () => { EJ.i++; EJ.answered = false; pintarEj(); window.scrollTo(0, 0); },
    'rl-otra': (el, e) => { if (e) e.preventDefault(); Object.assign(EJ, { qs: genera(EJ.tipo, EJ.root), i: 0, ok: 0, answered: false }); pintarEj(); }
  });
  let tq = null;
  document.addEventListener('input', e => { if (e.target && e.target.id === 'rl-q') { clearTimeout(tq); tq = setTimeout(async () => { const R = await buscar(e.target.value); const box = document.getElementById('rl-res'); if (box) box.innerHTML = e.target.value.trim().length >= 2 ? resHTML(R) : ''; }, 220); } });
  document.addEventListener('submit', e => { if (e.target && e.target.dataset && e.target.dataset.act === 'rl-form') { e.preventDefault(); const a = document.querySelector('#rl-res a.row'); if (a) location.hash = a.getAttribute('href'); } });
  Object.assign(EXT.routes, {
    raices: p => { if (p[1] === 'r') return vRaiz(decodeURIComponent(p.slice(2).join('-'))); if (p[1] === 'w') return vPalabra(p[2]); if (p[1] === 'binyanim') return vBinyanim(); if (p[1] === 'ejercicios') return vEjercicios(p); return vHome(); }
  });
  EXT.raicesLab = { data, buscar, analizar, raiz: async c => { await data(); return BYR[cons(c)] || null; }, catalogo: async () => (await data()).raices };
  ['raices'].forEach(r => { EXT.tabs[r] = ''; });
})();
