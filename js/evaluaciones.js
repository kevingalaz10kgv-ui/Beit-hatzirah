/* BEIT HATZIRAH — Sistema de evaluaciones del Bet Midrash.
   Modalidades: práctica (explicación tras cada respuesta) y examen formal (temporizador opcional, corrección al final).
   Alcances: curso o módulo, nivel (principiante a experto), personalizada (lo estudiado y las dificultades)
   y repaso de respuestas incorrectas. Formatos: alternativa única, varias respuestas, verdadero o falso,
   completar espacios, respuesta escrita, relacionar, ordenar, letras, nikud, vocabulario, raíces, conjugaciones,
   análisis de pasajes, mapa y plano del Mishkán. Todo el contenido proviene de los datos de Beit Hatzirah. */
(function () {
  'use strict';
  const EXT = window.BH_EXT;
  let B = null;
  const prevInit = EXT.init;
  EXT.init = api => { if (prevInit) prevInit(api); B = api; };
  const esc = s => B.esc(s);
  const LET = 'ABCDEFGH';
  const NIV = ['Principiante', 'Intermedio', 'Avanzado', 'Experto'];
  const hx = t => esc(t).replace(/[\u05D0-\u05EA][\u05D0-\u05EA\u0591-\u05C7\u05BE\u05F3\u05F4 ]*[\u05D0-\u05EA\u05B0-\u05C7]/g, m => '<bdi lang="he" class="he">' + m + '</bdi>');
  const plain = h => (h || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const nrm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\u05D0-\u05EA ]/g, ' ').replace(/\s+/g, ' ').trim();
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const BM = () => EXT.betmidrash;
  let EV = null; let TIMER = null;
  const save = () => B.Store.set('ev:actual', EV);
  const HIST = () => B.Store.get('ev:historial', []) || [];
  const KIND_ROUTE = { letras: ['juego-letra', 'Encuentra la letra'], nikud: ['juego-nikud', 'Coloca el nikud'], vocabulario: ['juego-significa', '¿Qué significa?'], raices: ['juego-raiz', 'Descubre la raíz'], verbos: ['juego-conjuga', 'Conjuga el verbo'], morfologia: ['analizador', 'Analizador morfológico'], lectura: ['explora-tora', 'Explora la Torá'], tora: ['desafios-tora', 'Desafíos de la Torá'], historia: ['historia-biblica', 'Historia bíblica'], personajes: ['personajes-biblicos', 'Personajes bíblicos'], gramatica: ['bibcat-gramatica', 'Gramática en la biblioteca'], mapa: ['recorridos', 'Recorridos bíblicos'], mishkan: ['mishkan-plano', 'Plano del Mishkán'] };

  /* ---------- Formatos: conversión de los generadores de la academia ---------- */
  function fromGen(g, tipo) {
    if (!g) return null; const base = { kind: g.kind, key: g.key || (g.kind + ':' + plain(g.prompt).slice(0, 60)), exp: plain(g.exp || ''), src: g.link || (KIND_ROUTE[g.kind] || [])[0] || '' };
    const extra = (g.big ? '<p class="ev-big he" lang="he">' + esc(g.big) + '</p>' : '') + (g.sub ? '<p class="ev-sub">' + esc(g.sub) + '</p>' : '') + (g.statement ? '<p class="ev-stmt">' + hx(g.statement) + '</p>' : '') + (g.verse ? '<p class="ev-verse he" lang="he" dir="rtl">' + g.verse + '</p>' + (g.es ? '<p class="ev-sub">' + esc(g.es) + '</p>' : '') : '');
    if (g.type === 'choice') { const ops = g.opts.map(o => o.label); if (new Set(ops).size !== ops.length) return null; return Object.assign(base, { fmt: 'single', tipo, qh: g.prompt, extra, ops, ok: ops[g.ok] }); }
    if (g.type === 'match') return Object.assign(base, { fmt: 'match', tipo, qh: g.prompt, extra, pairs: g.pairs.slice(0, 5).map(p => [p[0], p[1]]) });
    if (g.type === 'order') return Object.assign(base, { fmt: 'order', tipo, qh: g.prompt, extra, target: g.target, tiles: g.tiles, rtl: !!g.rtl });
    if (g.type === 'text') return Object.assign(base, { fmt: 'text', tipo, qh: g.prompt, extra, answer: g.answer });
    return null;
  }
  async function gen(name, lvl, tipo) { try { await EXT.academiaData(); return fromGen(await EXT.academiaGen[name](lvl), tipo); } catch (e) { return null; } }

  /* ---------- Preguntas construidas con los registros de la biblioteca ---------- */
  const STOP = new Set(['tambien', 'aunque', 'durante', 'despues', 'cuando', 'porque', 'mientras', 'siempre', 'entonces', 'nuestro', 'nuestra', 'puede', 'sobre', 'entre', 'hasta', 'desde']);
  function recQs(recs, lvl) {
    const Q = []; const R = shuffle(recs.filter(r => r && r.directa)); if (R.length < 4) return Q;
    const other = r => shuffle(R.filter(x => x.id !== r.id));
    R.slice(0, 6).forEach((r, i) => {
      const f = i % 5;
      if (f === 0 || f === 4) { const o = other(r).slice(0, 3); Q.push({ fmt: 'single', tipo: 'Alternativa única', q: '¿Qué afirmación corresponde a «' + r.t + '»?', ops: shuffle([r.directa].concat(o.map(x => x.directa))), ok: r.directa, exp: r.sencillo || r.directa, src: 'bib-' + r.id, refs: (r.refs || []).slice(0, 2), key: 'R:' + r.id + ':s', kind: 'biblioteca', rid: r.id }); }
      if (f === 1) { const x = other(r)[0]; const tru = Math.random() < .5; Q.push({ fmt: 'single', tipo: 'Verdadero o falso', q: '«' + r.t + '»: ' + (tru ? r.directa : x.directa), ops: ['Verdadero', 'Falso'], ok: tru ? 'Verdadero' : 'Falso', exp: tru ? 'Es la definición de «' + r.t + '» en la biblioteca.' : 'Esa afirmación corresponde a «' + x.t + '». Sobre «' + r.t + '»: ' + r.directa, src: 'bib-' + r.id, refs: (r.refs || []).slice(0, 2), key: 'R:' + r.id + ':v', kind: 'biblioteca', rid: r.id }); }
      if (f === 2) { const words = r.directa.split(/\s+/).map(w => w.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñÜü]/g, '')).filter(w => w.length >= 7 && !STOP.has(nrm(w))); if (words.length) { const w = words[Math.floor(Math.random() * words.length)]; const pool = [...new Set(other(r).flatMap(x => x.directa.split(/\s+/).map(v => v.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñÜü]/g, ''))).filter(v => v.length >= 7 && nrm(v) !== nrm(w) && !STOP.has(nrm(v))))]; if (pool.length >= 3) Q.push({ fmt: 'single', tipo: 'Completar espacios', q: 'Completa la definición de «' + r.t + '»:', extra: '<p class="ev-stmt">' + hx(r.directa).replace(new RegExp('\\b' + w + '\\b'), '<span class="ah-gap">＿＿＿</span>') + '</p>', ops: shuffle([w].concat(shuffle(pool).slice(0, 3))), ok: w, exp: r.directa, src: 'bib-' + r.id, refs: (r.refs || []).slice(0, 2), key: 'R:' + r.id + ':c', kind: 'biblioteca', rid: r.id }); } }
      if (f === 3 && lvl >= 2) { const set = [r].concat(other(r).slice(0, 2)); Q.push({ fmt: 'match', tipo: 'Relacionar conceptos', q: 'Relaciona cada tema con su definición.', pairs: set.map(x => [x.t, x.directa.length > 90 ? x.directa.slice(0, 87) + '…' : x.directa]), exp: set.map(x => '«' + x.t + '»: ' + x.directa).join(' '), src: 'bib-' + r.id, key: 'R:' + r.id + ':m', kind: 'biblioteca', rid: r.id }); }
    });
    if (lvl >= 3 && R.length >= 4) { const pool = R.slice(6, 10).length === 4 ? R.slice(6, 10) : R.slice(0, 4); const T = pool.slice(0, 2).map(r => '«' + r.t + '»: ' + r.directa), F = ['«' + pool[2].t + '»: ' + pool[3].directa, '«' + pool[3].t + '»: ' + pool[2].directa]; Q.push({ fmt: 'multi', tipo: 'Selección múltiple (varias respuestas)', q: 'Marca todas las afirmaciones que describen correctamente su tema.', ops: shuffle(T.concat(F)), okm: T, exp: 'Son correctas las que unen cada tema con su propia definición.', src: 'bib-' + pool[0].id, key: 'R:' + pool[0].id + ':x', kind: 'biblioteca', rid: pool[0].id }); }
    return Q;
  }
  async function passageQs(refs, n) {
    const Q = [];
    for (const r of shuffle(refs).slice(0, n)) { const [b, cv] = r.split(' '); const [x, y] = cv.split(':').map(Number); try { const d = await B.getBookV(b); const es = B.es(d.c[x - 1][y - 1][0]); const bks = shuffle(B.BOOKS.filter(k => k.c !== b && !!k.nt === !!B.BY[b].nt)).slice(0, 3).map(k => k.tr); Q.push({ fmt: 'single', tipo: 'Análisis de pasajes', q: '«' + (es.length > 170 ? es.slice(0, 167) + '…' : es) + '» ¿En qué libro está este versículo?', ops: shuffle([B.BY[b].tr].concat(bks)), ok: B.BY[b].tr, exp: 'Es ' + B.refLabel(r) + '.', src: 'mikra-' + r.replace(' ', '-').replace(':', '-'), refs: [r], key: 'P:' + r, kind: 'lectura' }); } catch (e) { } }
    return Q;
  }
  // pregunta con mapa: lugares numerados con coordenadas reales
  async function mapQ() {
    if (!EXT.mundo) return null; const R = await EXT.mundo.load('recorridos.json'); const L = shuffle(R.lugares.filter(l => l.lon > 33.8 && l.lon < 36.5 && l.lat > 30.9 && l.lat < 33.6 && ['segura', 'probable'].includes(l.certeza))).filter((l, i, A) => A.slice(0, i).every(o => Math.hypot(o.lat - l.lat, o.lon - l.lon) > .18)).slice(0, 4); if (L.length < 4) return null;
    const t = L[Math.floor(Math.random() * 4)]; const W = 300, H = 360, x = lon => (lon - 33.9) / (36.4 - 33.9) * W, y = lat => H - (lat - 30.9) / (33.6 - 30.9) * H; const LN = (EXT.mapaBase || {}).LINES || {}; const path = ps => ps.map((q, i) => (i ? 'L' : 'M') + x(q[1]).toFixed(1) + ' ' + y(q[0]).toFixed(1)).join(' ');
    const svg = '<svg class="ev-map" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Mapa con cuatro lugares numerados"><rect width="' + W + '" height="' + H + '" class="map-land"/>' + (LN.costa ? '<path d="' + path(LN.costa) + '" class="map-coast"/>' : '') + (LN.jordan ? '<path d="' + path(LN.jordan) + '" class="map-river"/>' : '') + L.map((l, i) => '<g class="map-pt"><circle cx="' + x(l.lon).toFixed(1) + '" cy="' + y(l.lat).toFixed(1) + '" r="9"/><text x="' + x(l.lon).toFixed(1) + '" y="' + (y(l.lat) + 4).toFixed(1) + '" class="ev-num">' + (i + 1) + '</text></g>').join('') + '</svg>';
    return { fmt: 'single', tipo: 'Pregunta con mapa', q: '¿Qué número marca ' + t.es + ' en el mapa?', extra: svg, ops: ['1', '2', '3', '4'], ok: String(L.indexOf(t) + 1), exp: t.es + (t.nota ? ': ' + t.nota : '') + ' Los otros lugares son: ' + L.filter(l => l !== t).map(l => l.es).join(', ') + '.', src: 'recorridos-mapa-' + t.id, key: 'M:' + t.id, kind: 'mapa' };
  }
  // pregunta con el plano del Mishkán: un objeto destacado
  async function mishkanQ() {
    if (!EXT.mundo || !EXT.mundo.PLAN) return null; const M = await EXT.mundo.load('mishkan.json'); const P = EXT.mundo.PLAN; const ids = Object.keys(P).filter(k => !['atrio', 'puerta'].includes(k) && M.elementos.find(e => e.id === k)); const t = ids[Math.floor(Math.random() * ids.length)]; const e = M.elementos.find(x => x.id === t);
    const r = (id, c) => { const [a, b, w, h] = P[id]; return '<rect x="' + a + '" y="' + b + '" width="' + w + '" height="' + h + '" class="' + c + '"/>'; };
    const svg = '<svg class="ev-plan" viewBox="-4 -4 108 58" role="img" aria-label="Plano del Mishkán con un objeto destacado">' + r('atrio', 'mi-atrio') + '<rect x="60" y="20" width="30" height="10" class="mi-tienda"/>' + Object.keys(P).filter(k => k !== 'atrio').map(k => r(k, k === t ? 'ev-hl' : 'mi-obj ev-dim')).join('') + '</svg>';
    const ops = shuffle([e.es].concat(shuffle(ids.filter(k => k !== t)).slice(0, 3).map(k => M.elementos.find(x => x.id === k).es)));
    return { fmt: 'single', tipo: 'Pregunta con imagen: plano del Mishkán', q: '¿Qué objeto está destacado en el plano?', extra: svg, ops, ok: e.es, exp: e.es + ' (' + e.he + '): ' + e.desc + ' Medidas: ' + e.medidas + '.', src: 'mishkan-e-' + e.id, refs: e.refs.slice(0, 2), key: 'K:' + e.id, kind: 'mishkan' };
  }

  /* ---------- Construcción de la evaluación según el alcance y el nivel ---------- */
  const COUNT = [8, 10, 12, 15];
  async function build(cfg) {
    const lvl = cfg.nivel || 2, g = Math.min(3, lvl), N = cfg.n || COUNT[lvl - 1]; let Q = []; const bank = (B.Store.get('ev:banco', []) || []).filter(q => q.estado !== 'oculta');
    if (cfg.alcance === 'repaso') { const E = B.Store.get('ev:errores', {}) || {}; Q = shuffle(Object.values(E).map(x => x.q)).slice(0, N); return Q; }
    const D = BM() ? await BM().data() : { cursos: [] };
    let recs = [], refs = [], hebrew = false, tora = false, curso = null;
    if (cfg.alcance === 'curso') { curso = D.cursos.find(c => c.id === cfg.curso); const ls = BM().lessons(curso).filter(l => cfg.modulo == null || cfg.modulo === '' || l.mi === +cfg.modulo); recs = [...new Set(ls.flatMap(l => l.recs))].map(BM().rec).filter(Boolean); refs = [...new Set(ls.flatMap(l => l.refs))]; hebrew = /hebreo/i.test(curso.cat); tora = /tor/i.test(curso.cat) || /tora|parashiot/.test(curso.id); }
    else if (cfg.alcance === 'personalizada') { const P = BM().PR(); D.cursos.forEach(c => { const ls = BM().lessons(c); Object.keys((P[c.id] || {}).lec || {}).forEach(i => { const l = ls[+i]; if (l) { recs.push(...l.recs.map(BM().rec).filter(Boolean)); refs.push(...l.refs); } }); }); (cfg.temas || []).forEach(id => { const r = BM().rec(id); if (r) recs.unshift(r, r); }); hebrew = true; tora = true; }
    else { D.cursos.forEach(c => BM().lessons(c).forEach(l => { recs.push(...l.recs.map(BM().rec).filter(Boolean)); refs.push(...l.refs); })); hebrew = true; tora = true; }
    recs = [...new Map(recs.map(r => [r.id, r])).values()];
    Q.push(...recQs(recs, lvl)); Q.push(...await passageQs([...new Set(refs)], lvl >= 3 ? 2 : 1));
    const G = []; const kinds = cfg.kinds || [];
    if (hebrew) { G.push(['letra', 'Identificar letras hebreas'], ['nikud', 'Reconocer nikud'], ['significa', 'Traducir vocabulario']); if (lvl >= 2) G.push(['raiz', 'Identificar raíces'], ['versiculo', 'Completar espacios (versículo)'], ['une', 'Relacionar palabra y significado']); if (lvl >= 3) G.push(['conjuga', 'Conjugaciones verbales'], ['analisis', 'Análisis morfológico']); if (lvl >= 4) G.push(['binyan', 'Conjugaciones verbales'], ['ordena', 'Ordenar palabras']); }
    if (tora) { G.push(['tora', 'Análisis de la Torá']); if (lvl >= 2) G.push(['ordenar', 'Ordenar acontecimientos'], ['vf', 'Verdadero o falso (Torá)']); if (lvl >= 3) G.push(['escrita', 'Respuesta escrita'], ['periodo', 'Ordenar períodos']); }
    const KMAP = { letras: 'letra', nikud: 'nikud', vocabulario: 'significa', raices: 'raiz', verbos: 'conjuga', morfologia: 'analisis', lectura: 'versiculo', tora: 'tora', historia: 'ordenar' };
    kinds.forEach(k => { if (KMAP[k]) G.unshift([KMAP[k], 'Refuerzo: ' + ((KIND_ROUTE[k] || [])[1] || k)], [KMAP[k], 'Refuerzo: ' + ((KIND_ROUTE[k] || [])[1] || k)]); });
    for (const [n, t] of G) { const q = await gen(n, g, t); if (q) { q.nivel = lvl; Q.push(q); } }
    if (cfg.alcance !== 'curso' || /historia|tora/i.test((curso || {}).cat || '') || (curso && ['segundo-templo', 'profetas'].includes(curso.id))) { const m = await mapQ(); if (m) Q.push(m); }
    if (lvl >= 3 || (curso && /tora|fiestas/.test(curso.id))) { const m = await mishkanQ(); if (m) Q.push(m); }
    Q.push(...bank.filter(q => (cfg.alcance !== 'curso' || q.curso === cfg.curso || !q.curso) && (!q.nivel || q.nivel <= lvl)).map(q => Object.assign({ key: 'B:' + q.id, kind: 'banco', tipo: q.tipo || 'Pregunta del banco' }, q)));
    // mezcla equilibrada sin repetir claves
    const seen = new Set(); Q = shuffle(Q).filter(q => q && !seen.has(q.key) && seen.add(q.key));
    const out = []; const byT = {}; Q.forEach(q => (byT[q.tipo] = byT[q.tipo] || []).push(q)); while (out.length < N && Object.values(byT).some(a => a.length)) Object.values(byT).forEach(a => { if (a.length && out.length < N) out.push(a.shift()); });
    if (cfg.alcance === 'curso' && lvl >= 2) out.push({ fmt: 'dev', tipo: 'Pregunta de desarrollo', q: 'Explica con tus palabras: ' + (recs[0] ? recs[0].t : 'lo que aprendiste en este curso') + '.', exp: recs[0] ? 'Respuesta de referencia: ' + recs[0].directa + ' ' + (recs[0].sencillo || '') : '', src: recs[0] ? 'bib-' + recs[0].id : '', key: 'D:' + (recs[0] ? recs[0].id : (cfg.curso || 'general')), kind: 'desarrollo' });
    return out;
  }

  /* ---------- Centro de evaluaciones y configuración ---------- */
  async function vCentro() {
    const H = HIST(); const E = Object.keys(B.Store.get('ev:errores', {}) || {}).length; const cur = B.Store.get('ev:actual', null);
    B.view().innerHTML = B.top('Evaluaciones', { back: 'betmidrash' }) + '<div class="wrap bm ev"><section class="sf-hero small"><h2 class="he" lang="he">מִבְחָנִים</h2><p class="sf-sub">Centro de evaluaciones</p><p class="sf-type">Práctica libre o examen formal, por curso, por nivel, personalizada o de repaso</p></section>' +
      (cur && !cur.fin ? '<a class="sf-continue" href="#ev-run"><small>Continuar la evaluación en curso</small><b>' + esc(cur.nombre) + ' · ' + Object.keys(cur.ans || {}).length + ' de ' + cur.Q.length + ' respondidas</b></a>' : '') +
      '<div class="sf-tools">' + [['ev-config-nivel', 'Por nivel', 'Principiante, intermedio, avanzado o experto'], ['betmidrash', 'Por curso y módulo', 'Desde cada curso del Bet Midrash'], ['ev-config-personalizada', 'Personalizada', 'Con lo que estudiaste y tus dificultades'], ['ev-config-repaso', 'Repaso de errores', E + ' pregunta' + (E === 1 ? '' : 's') + ' para repasar'], ['ev-historial', 'Mi historial', H.length + ' evaluaciones'], ['ev-logros', 'Logros y metas', 'Niveles, dominio, rachas y certificados'], ['ev-banco', 'Banco de preguntas', 'Administrar preguntas propias']].map(([r, t, s]) => '<a class="pl-tool" href="#' + r + '"><b>' + t + '</b><small>' + esc(s) + '</small></a>').join('') + '</div></div>';
  }
  async function vConfig(alcance, curso) {
    const D = BM() ? await BM().data() : { cursos: [] }; const c = alcance === 'curso' ? D.cursos.find(x => x.id === curso) : null; if (alcance === 'curso' && !c) return B.go('betmidrash');
    const last = B.Store.get('ev:cfg', {}) || {}; const E = Object.keys(B.Store.get('ev:errores', {}) || {}).length;
    const nombre = alcance === 'curso' ? c.t : alcance === 'nivel' ? 'Evaluación por nivel' : alcance === 'personalizada' ? 'Evaluación personalizada' : 'Repaso de errores';
    const P = BM() ? BM().PR() : {}; const studied = D.cursos.reduce((t, x) => t + Object.keys((P[x.id] || {}).lec || {}).length, 0);
    const blocked = (alcance === 'repaso' && !E) || (alcance === 'personalizada' && !studied && !(last.temas || []).length);
    const cur = B.Store.get('ev:actual', null);
    B.view().innerHTML = B.top('Configurar la evaluación', { back: alcance === 'curso' ? 'bm-curso-' + curso : 'evaluaciones' }) + '<div class="wrap bm ev"><h2 class="ex-q" style="margin-top:12px">' + esc(nombre) + '</h2>' +
      (cur && !cur.fin && cur.nombre === nombre ? '<a class="sf-continue" href="#ev-run"><small>Tienes esta evaluación en curso</small><b>Continuar · ' + Object.keys(cur.ans || {}).length + ' de ' + cur.Q.length + ' respondidas</b></a>' : '') +
      (blocked ? '<div class="notice">' + (alcance === 'repaso' ? 'Todavía no tienes respuestas incorrectas para repasar.' : 'Completa algunas lecciones del Bet Midrash para generar una evaluación con lo que estudiaste.') + '</div>' :
      '<div class="ev-cfg"><fieldset><legend>Modalidad</legend>' + [['practica', 'Práctica libre', 'Sin límite de tiempo. Ves la explicación después de cada respuesta.'], ['formal', 'Examen formal', 'La corrección se muestra al final. Temporizador opcional.']].map(([v, t, d]) => '<label class="ev-radio"><input type="radio" name="modo" value="' + v + '"' + ((last.modo || 'practica') === v ? ' checked' : '') + '><span><b>' + t + '</b><small>' + d + '</small></span></label>').join('') + '</fieldset>' +
      '<fieldset><legend>Temporizador (examen formal)</legend><select id="ev-tiempo"><option value="0">Sin límite</option>' + [10, 20, 30, 45].map(m => '<option value="' + m + '"' + (+last.tiempo === m ? ' selected' : '') + '>' + m + ' minutos</option>').join('') + '</select></fieldset>' +
      (alcance !== 'repaso' ? '<fieldset><legend>Nivel</legend><div class="seg">' + NIV.map((n, i) => '<label class="chip"><input type="radio" name="nivel" value="' + (i + 1) + '"' + ((last.nivel || 2) === i + 1 ? ' checked' : '') + '> ' + n + '</label>').join('') + '</div><small class="muted">' + COUNT.map((n, i) => NIV[i] + ': ' + n + ' preguntas').join(' · ') + '</small></fieldset>' : '') +
      (c ? '<fieldset><legend>Alcance</legend><select id="ev-mod"><option value="">Todo el curso</option>' + c.mods.map((m, i) => '<option value="' + i + '">Módulo ' + (i + 1) + ': ' + esc(m[0]) + '</option>').join('') + '</select></fieldset>' : '') +
      '<button class="btn solid ev-start" data-act="ev-start" data-a="' + alcance + '" data-c="' + esc(curso || '') + '" data-n="' + esc(nombre) + '">Comenzar</button></div>') + '</div>';
  }

  /* ---------- Ejecución ---------- */
  const answered = k => { const a = EV.ans[k], q = EV.Q[k]; if (a == null) return false; if (q.fmt === 'multi') return a.length > 0; if (q.fmt === 'match') return q.pairs.every(p => a[p[0]]); if (q.fmt === 'order') return !!EV.touched[k]; return typeof a === 'string' && a.trim().length > 0; };
  const correct = k => { const q = EV.Q[k], a = EV.ans[k]; if (!answered(k)) return false; if (q.fmt === 'single') return a === q.ok; if (q.fmt === 'multi') return a.length === q.okm.length && q.okm.every(x => a.includes(x)); if (q.fmt === 'text') return String(q.answer).split('/').some(x => nrm(x) === nrm(a)); if (q.fmt === 'match') return q.pairs.every(p => a[p[0]] === p[1]); if (q.fmt === 'order') return a.join('|') === q.target.join('|'); return false; };
  const nAns = () => EV.Q.filter((q, k) => answered(k)).length;
  const remain = () => EV.limit ? Math.max(0, Math.round((EV.start + EV.limit * 1000 - Date.now()) / 1000)) : null;
  function tick() { clearInterval(TIMER); if (!EV || !EV.limit || EV.fin) return; TIMER = setInterval(() => { if (!/^#ev-(run|revision)/.test(location.hash) || !EV || EV.fin) return clearInterval(TIMER); const r = remain(); const el = document.getElementById('ev-timer'); if (el) { el.textContent = Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0'); el.classList.toggle('low', r < 60); } if (r <= 0) { clearInterval(TIMER); B.toast('Se terminó el tiempo: la evaluación se entrega automáticamente'); finish(); } }, 1000); }
  function head(title) {
    const n = nAns(), N = EV.Q.length; const r = remain();
    return B.top(EV.modo === 'formal' ? 'Examen formal' : 'Práctica', { back: 'evaluaciones' }) + '<div class="wrap bm ex ev"><p class="ex-course">' + esc(EV.nombre) + ' · ' + esc(NIV[(EV.nivel || 2) - 1] || '') + (r != null ? ' · <span class="ev-timer" id="ev-timer">' + Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0') + '</span>' : '') + '</p>' +
      '<div class="ex-prog" role="progressbar" aria-valuemin="0" aria-valuemax="' + N + '" aria-valuenow="' + n + '" aria-label="Preguntas respondidas"><span style="width:' + Math.round(n / N * 100) + '%"></span></div><p class="ex-count">' + title + ' · <b>' + n + ' de ' + N + '</b> respondidas</p>' +
      '<nav class="ex-dots" aria-label="Ir a una pregunta">' + EV.Q.map((q, k) => '<button data-act="ev-go" data-i="' + k + '" class="' + (answered(k) ? 'done' : '') + (k === EV.i && !EV.rev ? ' cur' : '') + (EV.modo === 'practica' && EV.locked[k] ? (correct(k) ? ' okd' : ' nod') : '') + '" aria-label="Pregunta ' + (k + 1) + (answered(k) ? ', respondida' : ', sin responder') + '">' + (k + 1) + '</button>').join('') + '</nav>';
  }
  function body(q, k) {
    const a = EV.ans[k]; const lock = EV.modo === 'practica' && EV.locked[k];
    if (q.fmt === 'single' || q.fmt === 'multi') return '<div class="ex-ops" role="' + (q.fmt === 'multi' ? 'group' : 'radiogroup') + '">' + q.ops.map((o, i) => { const on = q.fmt === 'multi' ? (a || []).includes(o) : a === o; const he = /[\u05D0-\u05EA]/.test(o) && !/[a-záéíóúñ]/i.test(o); const st = lock ? ((q.fmt === 'multi' ? q.okm.includes(o) : o === q.ok) ? ' ok' : on ? ' no' : '') : ''; return '<button class="ex-op ' + (q.fmt === 'multi' ? 'ex-check' : 'ex-radio') + (on ? ' on' : '') + st + '" role="' + (q.fmt === 'multi' ? 'checkbox' : 'radio') + '" aria-checked="' + on + '" data-act="ev-pick" data-k="' + i + '"' + (lock ? ' disabled' : '') + '><span class="ex-mk" aria-hidden="true"></span><span class="ex-l" aria-hidden="true">' + LET[i] + '</span><span class="ex-tx' + (he ? ' he" lang="he' : '') + '">' + (he ? esc(o) : hx(o)) + '</span></button>'; }).join('') + '</div>';
    if (q.fmt === 'text' || q.fmt === 'dev') return q.fmt === 'dev' ? '<textarea id="ev-text" rows="5" placeholder="Tu respuesta"' + (lock ? ' disabled' : '') + '>' + esc(a || '') + '</textarea>' : '<input id="ev-text" class="ev-input" autocomplete="off" placeholder="Escribe tu respuesta" value="' + esc(a || '') + '"' + (lock ? ' disabled' : '') + '>';
    if (q.fmt === 'match') { const rights = EV.opts[k] || (EV.opts[k] = shuffle(q.pairs.map(p => p[1]))); return '<div class="ev-match">' + q.pairs.map(([l]) => { const v = (a || {})[l] || ''; const st = lock ? (v === q.pairs.find(p => p[0] === l)[1] ? ' ok' : ' no') : ''; return '<label class="ev-mrow' + st + '"><span class="ev-ml' + (/[\u05D0-\u05EA]/.test(l) ? ' he" lang="he' : '') + '">' + esc(l) + '</span><select data-act="ev-match" data-l="' + esc(l) + '"' + (lock ? ' disabled' : '') + '><option value="">Elige…</option>' + rights.map(r => '<option' + (r === v ? ' selected' : '') + '>' + esc(r) + '</option>').join('') + '</select></label>'; }).join('') + '</div>'; }
    if (q.fmt === 'order') { const cur = a || q.tiles; return '<ol class="ev-order' + (q.rtl ? ' rtl' : '') + '">' + cur.map((t, i) => '<li class="' + (lock ? (t === q.target[i] ? 'ok' : 'no') : '') + '"><span class="ev-on">' + (i + 1) + '</span><span class="ev-ot' + (/[\u05D0-\u05EA]/.test(t) ? ' he" lang="he' : '') + '">' + esc(t) + '</span>' + (lock ? '' : '<button class="icon-btn" data-act="ev-mv" data-i="' + i + '" data-d="-1" aria-label="Subir"' + (i ? '' : ' disabled') + '>↑</button><button class="icon-btn" data-act="ev-mv" data-i="' + i + '" data-d="1" aria-label="Bajar"' + (i < cur.length - 1 ? '' : ' disabled') + '>↓</button>') + '</li>').join('') + '</ol>' + (lock || EV.touched[k] ? '' : '<button class="btn" data-act="ev-okorder">Confirmar este orden</button>'); }
    return '';
  }
  function feedback(q, k) {
    if (EV.modo !== 'practica' || !EV.locked[k]) return '';
    const good = q.fmt === 'dev' ? null : correct(k);
    const sol = q.fmt === 'single' ? '' : q.fmt === 'text' ? '<p><b>Respuesta:</b> ' + esc(q.answer) + '</p>' : q.fmt === 'order' ? '<p><b>Orden correcto:</b> ' + q.target.map(esc).join(' → ') + '</p>' : q.fmt === 'match' ? '<p><b>Relaciones:</b> ' + q.pairs.map(p => esc(p[0]) + ' = ' + esc(p[1])).join(' · ') + '</p>' : q.fmt === 'multi' ? '<p><b>Correctas:</b> ' + q.okm.map(x => LET[q.ops.indexOf(x)]).join(', ') + '</p>' : '';
    return '<div class="ev-fb ' + (good === null ? 'dev' : good ? 'g' : 'b') + '" role="status"><p><b>' + (good === null ? 'Respuesta de referencia' : good ? '✓ Correcto' : '✗ Incorrecto') + '</b></p>' + sol + (q.exp ? '<p>' + hx(q.exp) + '</p>' : '') + refsH(q) + '</div>';
  }
  const refsH = q => ((q.refs || []).length ? '<p class="mk-small">Referencias: ' + q.refs.map(r => '<a href="#mikra-' + r.replace(' ', '-').replace(':', '-') + '">' + esc(B.refLabel(r)) + '</a>').join(' · ') + '</p>' : '') + (q.src ? '<p class="mk-small"><a href="#' + q.src + '">Ver la fuente o la lección</a></p>' : '');
  function vRun() {
    if (!EV || EV.fin) { EV = B.Store.get('ev:actual', null); if (!EV || EV.fin) return B.go('evaluaciones'); }
    EV.rev = false; save(); const q = EV.Q[EV.i], k = EV.i; const lock = EV.modo === 'practica' && EV.locked[k];
    const needCheck = EV.modo === 'practica' && !lock && ['multi', 'text', 'match', 'order', 'dev'].includes(q.fmt);
    B.view().innerHTML = head('Pregunta ' + (k + 1) + ' de ' + EV.Q.length) + '<section class="ex-card"><p class="ex-type">' + esc(q.tipo) + '</p><h3 class="ex-q">' + (q.qh || hx(q.q)) + '</h3>' + (q.extra || '') + '<p class="ex-hint">' + ({ single: 'Elige una alternativa.', multi: 'Marca todas las alternativas correctas.', text: 'Escribe la respuesta (no importan mayúsculas ni tildes).', dev: 'Escribe tu respuesta. Se compara con una respuesta de referencia y no se califica automáticamente.', match: 'Elige la pareja de cada elemento.', order: 'Usa las flechas para ordenar y confirma el orden.' })[q.fmt] + '</p>' + body(q, k) + (needCheck ? '<button class="btn solid ev-check" data-act="ev-check">Comprobar</button>' : '') + feedback(q, k) + '</section>' +
      '<div class="ex-nav"><button class="btn" data-act="ev-prev"' + (k ? '' : ' disabled') + '>Anterior</button>' + (k < EV.Q.length - 1 ? '<button class="btn solid" data-act="ev-next">Siguiente</button>' : '<button class="btn solid" data-act="ev-review">Revisar respuestas</button>') + '</div><p class="ex-foot"><button class="mc-tool" data-act="ev-review">Revisar todas las respuestas</button> · Se guarda automáticamente.</p></div>';
    tick();
  }
  const showAns = (q, k) => { const a = EV.ans[k]; if (!answered(k)) return '<span class="ex-miss">Sin responder</span>'; if (q.fmt === 'single') return LET[q.ops.indexOf(a)] + ') ' + hx(a); if (q.fmt === 'multi') return a.map(x => LET[q.ops.indexOf(x)] + ') ' + hx(x.length > 80 ? x.slice(0, 77) + '…' : x)).join('<br>'); if (q.fmt === 'match') return q.pairs.map(p => hx(p[0]) + ' = ' + hx(a[p[0]] || '—')).join('<br>'); if (q.fmt === 'order') return a.map(hx).join(' → '); return hx(String(a).length > 140 ? String(a).slice(0, 137) + '…' : String(a)); };
  function vReview() {
    EV.rev = true; save(); const miss = EV.Q.map((q, k) => k).filter(k => !answered(k));
    B.view().innerHTML = head('Revisión') + '<h3 class="ex-q" style="margin-top:6px">Revisa tus respuestas antes de entregar</h3>' + (miss.length ? '<div class="ex-warn" role="alert">Hay <b>' + miss.length + '</b> pregunta' + (miss.length > 1 ? 's' : '') + ' sin responder: ' + miss.map(k => '<button class="mc-tool" data-act="ev-go" data-i="' + k + '">' + (k + 1) + '</button>').join(' ') + '</div>' : '<div class="ex-ok">Respondiste todas las preguntas.</div>') +
      '<ol class="ex-rev">' + EV.Q.map((q, k) => '<li class="' + (answered(k) ? '' : 'miss') + '"><button data-act="ev-go" data-i="' + k + '"><span class="ex-rq">' + hx(plain(q.qh) || q.q || '') + '</span><span class="ex-ra">' + showAns(q, k) + '</span><span class="ex-edit">' + (EV.modo === 'practica' && EV.locked[k] ? 'Ver' : 'Cambiar') + '</span></button></li>').join('') + '</ol>' +
      '<div class="ex-nav"><button class="btn" data-act="ev-go" data-i="' + (EV.Q.length - 1) + '">Volver a las preguntas</button><button class="btn solid" data-act="ev-submit" id="ev-submit">Entregar evaluación</button></div></div>';
    tick();
  }
  function finish() {
    if (!EV || EV.fin || EV.sending) return; EV.sending = true; clearInterval(TIMER);
    const det = EV.Q.map((q, k) => ({ k, q, dev: q.fmt === 'dev', good: q.fmt === 'dev' ? null : correct(k), ans: answered(k) }));
    const sc = det.filter(d => !d.dev); const ok = sc.filter(d => d.good).length; const pct = Math.round(ok / Math.max(1, sc.length) * 100); const secs = Math.round((Date.now() - EV.start) / 1000);
    const H = HIST(); const intento = H.filter(h => h.nombre === EV.nombre).length + 1;
    const rec = { id: 'e' + Date.now().toString(36), t: Date.now(), nombre: EV.nombre, materia: EV.materia, nivel: EV.nivel, modo: EV.modo, alcance: EV.alcance, curso: EV.curso || '', ok, n: sc.length, pct, secs, intento, preguntas: det.map(d => ({ key: d.q.key, tipo: d.q.tipo, kind: d.q.kind, ok: d.good, q: plain(d.q.qh) || d.q.q })) };
    B.Store.set('ev:historial', [rec].concat(H).slice(0, 300));
    const DF = B.Store.get('ev:dificiles', {}) || {}; det.filter(d => !d.dev).forEach(d => { const x = DF[d.q.key] = DF[d.q.key] || { q: plain(d.q.qh) || d.q.q, tipo: d.q.tipo, src: d.q.src, n: 0, mal: 0 }; x.n++; if (!d.good) x.mal++; }); B.Store.set('ev:dificiles', DF);
    const ER = B.Store.get('ev:errores', {}) || {}; det.filter(d => !d.dev).forEach(d => { if (!d.good) ER[d.q.key] = { q: d.q, t: Date.now() }; else if (EV.alcance === 'repaso') delete ER[d.q.key]; }); B.Store.set('ev:errores', ER);
    if (EV.alcance === 'curso' && BM()) { const P = BM().PR(); const pr = P[EV.curso] = P[EV.curso] || {}; if (!pr.eval || pct >= (pr.eval.pct || 0) || EV.modo === 'formal') pr.eval = { pct, ok, n: sc.length, t: Date.now(), modo: EV.modo }; BM().savePR(P); }
    EV.fin = true; EV.res = rec; save(); logros(rec); (BM() ? BM().data() : Promise.resolve(null)).then(D => { DATA_C = D; if (/^#ev-(run|revision|resultado)/.test(location.hash) || !location.hash) vResult(); });
  }
  function vResult() {
    if (!EV || !EV.fin) { EV = B.Store.get('ev:actual', null); if (!EV || !EV.fin) return B.go('evaluaciones'); }
    const R = EV.res; const pass = R.pct >= 70; const det = EV.Q.map((q, k) => ({ k, q, dev: q.fmt === 'dev', good: q.fmt === 'dev' ? null : correct(k) })); const bad = det.filter(d => !d.dev && !d.good);
    const recIds = [...new Set(bad.map(d => d.q.rid).filter(Boolean))]; const kinds = [...new Set(bad.map(d => d.q.kind).filter(k => k && KIND_ROUTE[k]))];
    let lessons = []; if (BM()) { const D = DATA_C; (D ? D.cursos : []).forEach(c => BM().lessons(c).forEach((l, i) => { if (l.recs.some(r => recIds.includes(r))) lessons.push([c, i, l]); })); }
    const mm = Math.floor(R.secs / 60), ss = R.secs % 60;
    B.view().innerHTML = B.top('Resultado', { back: 'evaluaciones' }) + '<div class="wrap bm ex ev"><section class="ex-score ' + (pass ? 'pass' : 'fail') + '"><p class="ex-course">' + esc(EV.nombre) + ' · ' + esc(NIV[(EV.nivel || 2) - 1] || '') + ' · ' + (EV.modo === 'formal' ? 'Examen formal' : 'Práctica') + '</p><p class="ex-pct">' + R.pct + ' %</p><p class="ex-pts">' + R.ok + ' de ' + R.n + ' puntos</p><p class="ex-state">' + (pass ? '✓ Aprobada' : 'No aprobada') + ' · se aprueba con 70 % · tiempo ' + mm + ' min ' + ss + ' s · intento ' + R.intento + '</p><div class="ex-sum"><span class="g">✓ ' + R.ok + ' correctas</span><span class="b">✗ ' + bad.length + ' incorrectas</span>' + (det.some(d => d.dev) ? '<span>✎ desarrollo sin puntaje</span>' : '') + '</div></section>' +
      '<div class="btns" style="justify-content:center"><button class="btn solid" data-act="ev-retry" data-same="1">Repetir con las mismas preguntas</button><button class="btn" data-act="ev-retry">Nueva evaluación</button>' + (pass && EV.alcance === 'curso' ? '<a class="btn" href="#bm-cert-' + EV.curso + '">Certificado del curso</a>' : '') + '</div>' +
      '<section class="ev-moreh"><div class="ev-mh">' + (EXT.moreh && EXT.moreh.avatar ? EXT.moreh.avatar(46, '', bad.length ? 'comprensivo' : 'alegria') : '') + '<div><b>Análisis del Moreh Gabriel</b><p>' + (bad.length ? 'Revisemos lo que conviene reforzar. Todo lo que te recomiendo sale de las lecciones y de la biblioteca de Beit Hatzirah.' : '¡Excelente! Respondiste todo correctamente. Puedes subir de nivel o probar el examen formal.') + '</p></div></div>' +
      (recIds.length ? '<h4>Temas para reforzar</h4><ul class="bb-list">' + recIds.map(id => { const r = BM().rec(id); return r ? '<li><a href="#bib-' + id + '"><b>' + esc(r.t) + '</b></a>: ' + hx(r.directa) + '</li>' : ''; }).join('') + '</ul>' : '') +
      (lessons.length ? '<h4>Lecciones recomendadas</h4><div class="rows">' + lessons.slice(0, 5).map(([c, i, l]) => '<a class="row" href="#bm-leccion-' + c.id + '-' + i + '"><span class="t"><b>' + esc(l.t) + '</b><span>' + esc(c.t) + '</span></span></a>').join('') + '</div>' : '') +
      (kinds.length ? '<h4>Ejercicios complementarios</h4><div class="btns">' + kinds.map(k => '<a class="btn" href="#' + KIND_ROUTE[k][0] + '">' + esc(KIND_ROUTE[k][1]) + '</a>').join('') + '</div>' : '') +
      (bad.length ? '<div class="btns"><button class="btn solid" data-act="ev-perso">Crear una evaluación personalizada con mis dificultades</button>' + (recIds[0] ? '<button class="btn" data-act="bb-ask" data-q="' + esc('Explícame ' + (BM().rec(recIds[0]) || {}).t) + '">Preguntar al Moreh</button>' : '') + '</div>' : '') + '</section>' +
      '<h3 class="h-sec" style="margin-top:16px">Revisión de todas las preguntas</h3>' + det.map(d => { const q = d.q; return '<section class="ex-res ' + (d.dev ? 'dev' : d.good ? 'g' : 'b') + '"><p class="ex-type">' + (d.k + 1) + '. ' + esc(q.tipo) + ' · ' + (d.dev ? 'sin puntaje' : d.good ? '✓ Correcta' : '✗ Incorrecta') + '</p><p class="ex-rq">' + (q.qh ? hx(plain(q.qh)) : hx(q.q)) + '</p><p><b>Tu respuesta:</b><br>' + showAns(q, d.k) + '</p>' + (!d.dev && !d.good ? '<p><b>Respuesta correcta:</b><br>' + (q.fmt === 'single' ? LET[q.ops.indexOf(q.ok)] + ') ' + hx(q.ok) : q.fmt === 'multi' ? q.okm.map(x => LET[q.ops.indexOf(x)] + ') ' + hx(x)).join('<br>') : q.fmt === 'text' ? hx(q.answer) : q.fmt === 'order' ? q.target.map(hx).join(' → ') : q.pairs.map(p => hx(p[0]) + ' = ' + hx(p[1])).join('<br>')) + '</p>' : '') + (q.exp ? '<p class="ex-exp">' + hx(q.exp) + '</p>' : '') + refsH(q) + '</section>'; }).join('') + '</div>';
  }
  let DATA_C = null;

  /* ---------- Historial ---------- */
  function vHistorial() {
    const H = HIST(); const DF = Object.values(B.Store.get('ev:dificiles', {}) || {}).filter(x => x.mal).sort((a, b) => b.mal / b.n - a.mal / a.n || b.mal - a.mal).slice(0, 8);
    const pts = H.slice(0, 20).reverse(); const W = 320, Hh = 120; const line = pts.map((h, i) => (i ? 'L' : 'M') + (pts.length < 2 ? W / 2 : i / (pts.length - 1) * (W - 20) + 10).toFixed(1) + ' ' + (Hh - 10 - h.pct / 100 * (Hh - 20)).toFixed(1)).join(' ');
    const mats = {}; H.forEach(h => { const m = mats[h.materia] = mats[h.materia] || { n: 0, s: 0 }; m.n++; m.s += h.pct; });
    B.view().innerHTML = B.top('Mi historial', { back: 'evaluaciones' }) + '<div class="wrap bm ev">' + (H.length ? '<h3 class="h-sec" style="margin-top:12px">Evolución del rendimiento</h3><svg class="ev-chart" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="Porcentaje de las últimas evaluaciones"><line x1="0" x2="' + W + '" y1="' + (Hh - 10 - .7 * (Hh - 20)) + '" y2="' + (Hh - 10 - .7 * (Hh - 20)) + '" class="ev-70"/>' + (pts.length > 1 ? '<path d="' + line + '" class="ev-line"/>' : '') + pts.map((h, i) => '<circle cx="' + (pts.length < 2 ? W / 2 : i / (pts.length - 1) * (W - 20) + 10).toFixed(1) + '" cy="' + (Hh - 10 - h.pct / 100 * (Hh - 20)).toFixed(1) + '" r="3.5" class="ev-dot"><title>' + h.pct + ' %</title></circle>').join('') + '</svg><p class="mk-small">La línea punteada marca el 70 % de aprobación.</p>' +
      '<h3 class="h-sec">Por materia</h3><div class="rows">' + Object.entries(mats).map(([m, x]) => '<div class="row"><span class="t"><b>' + esc(m) + '</b><span>' + x.n + ' evaluaciones · promedio ' + Math.round(x.s / x.n) + ' %</span></span></div>').join('') + '</div>' +
      (DF.length ? '<h3 class="h-sec" style="margin-top:12px">Preguntas con mayor dificultad</h3><ul class="bb-list">' + DF.map(x => '<li>' + hx(x.q.length > 110 ? x.q.slice(0, 107) + '…' : x.q) + ' <span class="muted">(' + x.mal + ' de ' + x.n + ' incorrectas)</span>' + (x.src ? ' <a href="#' + x.src + '">estudiar</a>' : '') + '</li>').join('') + '</ul>' : '') +
      '<h3 class="h-sec" style="margin-top:12px">Todas las evaluaciones</h3><div class="lab-tbl"><table><tr><th>Fecha</th><th>Evaluación</th><th>Nivel</th><th>Modalidad</th><th>Puntaje</th><th>Tiempo</th><th>Intento</th></tr>' + H.map(h => '<tr><td>' + new Date(h.t).toLocaleDateString('es') + '</td><td>' + esc(h.nombre) + '<br><small>' + esc(h.materia) + '</small></td><td>' + esc(NIV[(h.nivel || 2) - 1] || '—') + '</td><td>' + (h.modo === 'formal' ? 'Formal' : 'Práctica') + '</td><td>' + h.ok + '/' + h.n + ' · ' + h.pct + ' %</td><td>' + Math.floor(h.secs / 60) + ':' + String(h.secs % 60).padStart(2, '0') + '</td><td>' + h.intento + '</td></tr>').join('') + '</table></div>' : '<p class="muted" style="margin-top:12px">Todavía no realizaste evaluaciones.</p>') + '</div>';
  }

  /* ---------- Logros, rachas y metas ---------- */
  const LG = () => B.Store.get('ev:logros', {}) || {};
  function racha() { const days = [...new Set(HIST().map(h => new Date(h.t).toDateString()))]; let n = 0; const d = new Date(); if (!days.includes(d.toDateString())) d.setDate(d.getDate() - 1); while (days.includes(d.toDateString())) { n++; d.setDate(d.getDate() - 1); } return n; }
  function logros(rec) {
    const L = LG(); const add = (k, t) => { if (L[k]) return false; L[k] = { t: Date.now(), txt: t }; return t; }; const nuevos = [];
    if (rec.alcance === 'nivel' && rec.pct >= 70) nuevos.push(add('nivel-' + rec.nivel, 'Nivel ' + NIV[rec.nivel - 1].toLowerCase() + ' superado'));
    if (rec.alcance === 'curso' && rec.pct >= 90) nuevos.push(add('dominio-' + rec.curso, 'Dominio de «' + rec.materia + '»'));
    if (rec.modo === 'formal' && rec.pct === 100) nuevos.push(add('perfecto-' + rec.materia, 'Examen formal perfecto: ' + rec.materia));
    const r = racha(); [3, 7, 30].forEach(n => { if (r >= n) nuevos.push(add('racha-' + n, n + ' días seguidos con evaluaciones')); });
    const meta = B.Store.get('ev:meta', 3); const wk = HIST().filter(h => Date.now() - h.t < 7 * 864e5).length; if (wk >= meta) nuevos.push(add('meta-' + new Date().toISOString().slice(0, 10).slice(0, 8) + Math.floor(new Date().getDate() / 7), 'Meta semanal cumplida: ' + meta + ' evaluaciones'));
    B.Store.set('ev:logros', L); const f = nuevos.filter(Boolean); if (f.length && EXT.moreh && EXT.moreh.celebrate) setTimeout(() => EXT.moreh.celebrate('¡Nuevo logro! ' + f[0], true), 900);
  }
  async function vLogros() {
    const L = LG(); const meta = B.Store.get('ev:meta', 3); const wk = HIST().filter(h => Date.now() - h.t < 7 * 864e5).length; const P = BM() ? BM().PR() : {}; const D = BM() ? await BM().data() : { cursos: [] };
    const certs = D.cursos.filter(c => (P[c.id] || {}).cert);
    const all = [['nivel-1', 'Nivel principiante superado'], ['nivel-2', 'Nivel intermedio superado'], ['nivel-3', 'Nivel avanzado superado'], ['nivel-4', 'Nivel experto superado'], ['racha-3', '3 días seguidos'], ['racha-7', '7 días seguidos'], ['racha-30', '30 días seguidos']];
    B.view().innerHTML = B.top('Logros y metas', { back: 'evaluaciones' }) + '<div class="wrap bm ev"><section class="sf-sec" style="margin-top:12px"><h3>Racha de estudio</h3><p class="ex-pct" style="font-size:2rem">' + racha() + ' días</p><p class="muted">Días seguidos en los que realizaste al menos una evaluación.</p></section>' +
      '<section class="sf-sec"><h3>Meta semanal</h3><p>' + wk + ' de ' + meta + ' evaluaciones en los últimos 7 días.</p><div class="ex-prog"><span style="width:' + Math.min(100, Math.round(wk / meta * 100)) + '%"></span></div><div class="seg" style="margin-top:8px">' + [2, 3, 5, 7].map(n => '<button class="chip" data-act="ev-meta" data-n="' + n + '" aria-pressed="' + (meta === n) + '">' + n + ' por semana</button>').join('') + '</div></section>' +
      '<h3 class="h-sec">Reconocimientos</h3><div class="ev-badges">' + all.map(([k, t]) => '<div class="ev-badge' + (L[k] ? ' on' : '') + '"><span>' + (L[k] ? '🏅' : '○') + '</span><b>' + t + '</b>' + (L[k] ? '<small>' + new Date(L[k].t).toLocaleDateString('es') + '</small>' : '') + '</div>').join('') + Object.entries(L).filter(([k]) => /^(dominio|perfecto|meta)-/.test(k)).map(([k, v]) => '<div class="ev-badge on"><span>🎖️</span><b>' + esc(v.txt) + '</b><small>' + new Date(v.t).toLocaleDateString('es') + '</small></div>').join('') + '</div>' +
      '<h3 class="h-sec" style="margin-top:12px">Certificados</h3>' + (certs.length ? '<div class="rows">' + certs.map(c => '<a class="row" href="#bm-cert-' + c.id + '"><span class="t"><b>' + esc(c.t) + '</b><span>' + esc(P[c.id].cert.cid) + '</span></span></a>').join('') + '</div>' : '<p class="muted">Aprueba la evaluación de un curso para obtener su certificado interno.</p>') + '</div>';
  }

  /* ---------- Banco de preguntas (administración) ---------- */
  const BANK = () => B.Store.get('ev:banco', []) || [];
  async function vBanco() {
    const L = BANK(); const D = BM() ? await BM().data() : { cursos: [] };
    B.view().innerHTML = B.top('Banco de preguntas', { back: 'evaluaciones' }) + '<div class="wrap bm ev"><p style="margin-top:12px">Preguntas propias que se suman a las evaluaciones del curso y del nivel que indiques. Se guardan en este dispositivo; puedes exportarlas e importarlas.</p><div class="btns"><a class="btn solid" href="#ev-editar-nueva">Nueva pregunta</a><button class="btn" data-act="ev-bexp">Exportar</button><label class="btn">Importar<input type="file" accept="application/json" id="ev-bimp" hidden></label></div>' +
      (L.length ? '<div class="rows">' + L.map(q => '<div class="row"><a class="t" href="#ev-editar-' + q.id + '"><b>' + esc(q.q) + '</b><span>' + esc(q.tipo) + ' · ' + esc(NIV[(q.nivel || 1) - 1]) + ' · ' + esc((D.cursos.find(c => c.id === q.curso) || {}).t || 'Todas las materias') + (q.estado === 'oculta' ? ' · oculta' : '') + '</span></a></div>').join('') + '</div>' : '<p class="muted">Todavía no hay preguntas propias.</p>') + '</div>';
  }
  async function vEditar(id) {
    const D = BM() ? await BM().data() : { cursos: [] }; const q = id === 'nueva' ? { id: 'q' + Date.now().toString(36), fmt: 'single', q: '', ops: [], nivel: 1, curso: '', exp: '', refs: [], estado: 'publicada' } : BANK().find(x => x.id === id); if (!q) return B.go('ev-banco');
    const okTxt = q.fmt === 'multi' ? (q.okm || []).join('\n') : q.fmt === 'text' ? q.answer || '' : q.fmt === 'order' ? (q.target || []).join('\n') : q.fmt === 'match' ? (q.pairs || []).map(p => p.join(' = ')).join('\n') : q.ok || '';
    B.view().innerHTML = B.top(id === 'nueva' ? 'Nueva pregunta' : 'Editar pregunta', { back: 'ev-banco' }) + '<div class="wrap bm ev bm-edit" data-id="' + q.id + '">' +
      '<label class="vdd-f">Formato<select id="eq-fmt">' + [['single', 'Alternativa única'], ['multi', 'Selección múltiple'], ['vf', 'Verdadero o falso'], ['text', 'Respuesta escrita'], ['order', 'Ordenar'], ['match', 'Relacionar']].map(([v, l]) => '<option value="' + v + '"' + ((q.vf ? 'vf' : q.fmt) === v ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></label>' +
      '<label class="vdd-f">Enunciado<textarea id="eq-q" rows="2">' + esc(q.q) + '</textarea></label><label class="vdd-f">Alternativas (una por línea; solo para alternativa única y selección múltiple)<textarea id="eq-ops" rows="4">' + esc((q.ops || []).join('\n')) + '</textarea></label>' +
      '<label class="vdd-f">Respuesta correcta<small class="muted"> Alternativa única: copia la correcta. Selección múltiple: una por línea. Verdadero o falso: «Verdadero» o «Falso». Escrita: la respuesta (variantes separadas por /). Ordenar: los elementos en orden, uno por línea. Relacionar: «elemento = pareja», uno por línea.</small><textarea id="eq-ok" rows="4">' + esc(okTxt) + '</textarea></label>' +
      '<label class="vdd-f">Explicación<textarea id="eq-exp" rows="3">' + esc(q.exp || '') + '</textarea></label><label class="vdd-f">Referencias bíblicas (por ejemplo: GEN 1:1, EXO 20:8)<input id="eq-refs" value="' + esc((q.refs || []).join(', ')) + '"></label>' +
      '<label class="vdd-f">Nivel<select id="eq-niv">' + NIV.map((n, i) => '<option value="' + (i + 1) + '"' + ((q.nivel || 1) === i + 1 ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label><label class="vdd-f">Materia (curso)<select id="eq-cur"><option value="">Todas las materias</option>' + D.cursos.map(c => '<option value="' + c.id + '"' + (q.curso === c.id ? ' selected' : '') + '>' + esc(c.t) + '</option>').join('') + '</select></label>' +
      '<label class="vdd-f">Estado<select id="eq-est"><option value="publicada">Publicada</option><option value="oculta"' + (q.estado === 'oculta' ? ' selected' : '') + '>Oculta</option></select></label><div id="eq-err"></div><div class="btns"><button class="btn solid" data-act="ev-bsave">Guardar</button>' + (id !== 'nueva' ? '<button class="btn" data-act="ev-bdel">Eliminar</button>' : '') + '</div></div>';
  }
  function collectQ() {
    const v = id => document.getElementById(id).value; const lines = id => v(id).split('\n').map(x => x.trim()).filter(Boolean); const fmt0 = v('eq-fmt'); const id = document.querySelector('.bm-edit').dataset.id;
    const q = { id, q: v('eq-q').trim(), exp: v('eq-exp').trim(), refs: v('eq-refs').split(',').map(x => x.trim().toUpperCase()).filter(Boolean), nivel: +v('eq-niv'), curso: v('eq-cur'), estado: v('eq-est') }; const errs = [];
    if (!q.q) errs.push('Escribe el enunciado.');
    if (fmt0 === 'single') { Object.assign(q, { fmt: 'single', tipo: 'Alternativa única', ops: lines('eq-ops'), ok: v('eq-ok').trim() }); if (q.ops.length < 2) errs.push('Escribe al menos dos alternativas.'); if (!q.ops.includes(q.ok)) errs.push('La respuesta correcta debe ser igual a una de las alternativas.'); }
    if (fmt0 === 'multi') { Object.assign(q, { fmt: 'multi', tipo: 'Selección múltiple', ops: lines('eq-ops'), okm: lines('eq-ok') }); if (q.ops.length < 3) errs.push('Escribe al menos tres alternativas.'); if (!q.okm.length || q.okm.some(x => !q.ops.includes(x))) errs.push('Cada respuesta correcta debe ser igual a una alternativa.'); }
    if (fmt0 === 'vf') { const ok = /^v/i.test(v('eq-ok').trim()) ? 'Verdadero' : 'Falso'; Object.assign(q, { fmt: 'single', vf: true, tipo: 'Verdadero o falso', ops: ['Verdadero', 'Falso'], ok }); }
    if (fmt0 === 'text') { Object.assign(q, { fmt: 'text', tipo: 'Respuesta escrita', answer: v('eq-ok').trim() }); if (!q.answer) errs.push('Escribe la respuesta correcta.'); }
    if (fmt0 === 'order') { const t = lines('eq-ok'); Object.assign(q, { fmt: 'order', tipo: 'Ordenar', target: t, tiles: shuffle(t) }); if (t.length < 3) errs.push('Escribe al menos tres elementos en orden.'); }
    if (fmt0 === 'match') { const p = lines('eq-ok').map(l => l.split('=').map(x => x.trim())).filter(p => p.length === 2 && p[0] && p[1]); Object.assign(q, { fmt: 'match', tipo: 'Relacionar', pairs: p }); if (p.length < 2) errs.push('Escribe al menos dos parejas con el formato «elemento = pareja».'); }
    q.refs.forEach(r => { const m = r.match(/^([1-3]?[A-Z]{2,3}) (\d+):(\d+)$/); if (!m || !B.BY[m[1]]) errs.push('La referencia «' + r + '» no tiene el formato LIBRO capítulo:versículo.'); });
    return { q, errs };
  }
  document.addEventListener('change', async e => {
    if (e.target.id === 'ev-bimp') { const f = e.target.files[0]; if (!f) return; try { const J = JSON.parse(await f.text()); const L = Array.isArray(J) ? J : J.preguntas; if (!Array.isArray(L)) throw 0; const cur = BANK(); L.forEach(q => { if (q && q.id && q.q && !cur.find(x => x.id === q.id)) cur.push(q); }); B.Store.set('ev:banco', cur); B.toast('Preguntas importadas'); vBanco(); } catch (er) { B.toast('El archivo no tiene un formato válido'); } }
    if (e.target.dataset && e.target.dataset.act === 'ev-match' && EV) { const a = EV.ans[EV.i] || {}; a[e.target.dataset.l] = e.target.value; EV.ans[EV.i] = a; save(); upd(); }
  });
  document.addEventListener('input', e => { if (e.target.id === 'ev-text' && EV && !EV.fin) { EV.ans[EV.i] = e.target.value; save(); upd(); } });
  function upd() { const n = nAns(); const bar = document.querySelector('.ex-prog span'); if (bar) bar.style.width = Math.round(n / EV.Q.length * 100) + '%'; const cnt = document.querySelector('.ex-count b'); if (cnt) cnt.textContent = n + ' de ' + EV.Q.length; const dot = document.querySelectorAll('.ex-dots button')[EV.i]; if (dot) dot.classList.toggle('done', answered(EV.i)); }

  /* ---------- Acciones y rutas ---------- */
  async function start(cfg, sameQ) {
    const msg = document.querySelector('.ev-start'); if (msg) { msg.disabled = true; msg.textContent = 'Preparando la evaluación…'; }
    DATA_C = BM() ? await BM().data() : null; const Q = sameQ || await build(cfg);
    if (!Q.length) { B.toast('No hay preguntas disponibles para esta selección'); if (msg) { msg.disabled = false; msg.textContent = 'Comenzar'; } return; }
    EV = Object.assign({ Q: JSON.parse(JSON.stringify(Q)), i: 0, ans: {}, locked: {}, touched: {}, opts: {}, start: Date.now(), limit: cfg.modo === 'formal' && +cfg.tiempo ? +cfg.tiempo * 60 : 0, fin: false }, cfg); save(); B.go('ev-run'); vRun();
  }
  Object.assign(EXT.act, {
    'ev-start': async el => { const modo = (document.querySelector('input[name=modo]:checked') || {}).value || 'practica'; const nivel = +((document.querySelector('input[name=nivel]:checked') || {}).value || 2); const tiempo = +((document.getElementById('ev-tiempo') || {}).value || 0); const modulo = (document.getElementById('ev-mod') || {}).value; const a = el.dataset.a; const D = BM() ? await BM().data() : { cursos: [] }; const c = D.cursos.find(x => x.id === el.dataset.c);
      const cfg = { alcance: a, curso: el.dataset.c, modulo, modo, nivel, tiempo, nombre: el.dataset.n + (c && modulo !== '' && modulo != null ? ' · módulo ' + (+modulo + 1) : ''), materia: c ? c.t : a === 'nivel' ? 'General' : a === 'repaso' ? 'Repaso' : 'Personalizada', temas: a === 'personalizada' ? ((B.Store.get('ev:cfg', {}) || {}).temas || []) : [], kinds: a === 'personalizada' ? ((B.Store.get('ev:cfg', {}) || {}).kinds || []) : [] };
      B.Store.set('ev:cfg', Object.assign({}, B.Store.get('ev:cfg', {}) || {}, { modo, nivel, tiempo })); start(cfg); },
    'ev-pick': el => { const q = EV.Q[EV.i]; if (EV.modo === 'practica' && EV.locked[EV.i]) return; const o = q.ops[+el.dataset.k]; if (q.fmt === 'multi') { const A = (EV.ans[EV.i] || []).slice(); const i = A.indexOf(o); if (i >= 0) A.splice(i, 1); else A.push(o); EV.ans[EV.i] = A; } else EV.ans[EV.i] = o; if (EV.modo === 'practica' && q.fmt === 'single') { EV.locked[EV.i] = true; save(); return vRun(); } save(); el.parentElement.querySelectorAll('.ex-op').forEach((b, k) => { const on = q.fmt === 'multi' ? EV.ans[EV.i].includes(q.ops[k]) : q.ops[k] === o; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); upd(); },
    'ev-check': () => { if (!answered(EV.i)) return B.toast('Responde antes de comprobar'); EV.locked[EV.i] = true; save(); vRun(); },
    'ev-mv': el => { const q = EV.Q[EV.i]; const A = (EV.ans[EV.i] || q.tiles).slice(); const i = +el.dataset.i, j = i + +el.dataset.d; [A[i], A[j]] = [A[j], A[i]]; EV.ans[EV.i] = A; EV.touched[EV.i] = true; save(); vRun(); },
    'ev-okorder': () => { if (!EV.ans[EV.i]) EV.ans[EV.i] = EV.Q[EV.i].tiles.slice(); EV.touched[EV.i] = true; save(); vRun(); },
    'ev-next': () => { EV.i = Math.min(EV.Q.length - 1, EV.i + 1); vRun(); window.scrollTo(0, 0); },
    'ev-prev': () => { EV.i = Math.max(0, EV.i - 1); vRun(); window.scrollTo(0, 0); },
    'ev-go': el => { EV.i = +el.dataset.i; B.go('ev-run'); vRun(); window.scrollTo(0, 0); },
    'ev-review': () => { B.go('ev-revision'); vReview(); window.scrollTo(0, 0); },
    'ev-submit': el => { if (EV.fin || EV.sending) return; const miss = EV.Q.filter((q, k) => !answered(k)).length; if (miss && !confirm('Hay ' + miss + ' pregunta' + (miss > 1 ? 's' : '') + ' sin responder. Cuentan como incorrectas. ¿Entregar de todos modos?')) return; el.disabled = true; el.textContent = 'Entregando…'; finish(); B.go('ev-resultado'); window.scrollTo(0, 0); },
    'ev-retry': el => { const cfg = Object.assign({}, EV); ['Q', 'ans', 'locked', 'touched', 'opts', 'fin', 'res', 'sending', 'i', 'rev'].forEach(k => delete cfg[k]); start(cfg, el.dataset.same ? EV.Q : null); },
    'ev-perso': () => { const bad = EV.Q.filter((q, k) => q.fmt !== 'dev' && !correct(k)); B.Store.set('ev:cfg', Object.assign({}, B.Store.get('ev:cfg', {}) || {}, { temas: [...new Set(bad.map(q => q.rid).filter(Boolean))], kinds: [...new Set(bad.map(q => q.kind).filter(Boolean))] })); B.go('ev-config-personalizada'); },
    'ev-meta': el => { B.Store.set('ev:meta', +el.dataset.n); vLogros(); },
    'ev-bsave': () => { const { q, errs } = collectQ(); const box = document.getElementById('eq-err'); if (errs.length) { box.innerHTML = '<div class="ex-warn">' + errs.map(esc).join('<br>') + '</div>'; return; } const L = BANK(); const i = L.findIndex(x => x.id === q.id); q.m = Date.now(); if (i >= 0) L[i] = q; else L.unshift(q); B.Store.set('ev:banco', L); B.toast('Pregunta guardada'); B.go('ev-banco'); },
    'ev-bdel': () => { const id = document.querySelector('.bm-edit').dataset.id; if (!confirm('¿Eliminar esta pregunta del banco?')) return; B.Store.set('ev:banco', BANK().filter(x => x.id !== id)); B.toast('Pregunta eliminada'); B.go('ev-banco'); },
    'ev-bexp': () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ preguntas: BANK() }, null, 1)], { type: 'application/json' })); a.download = 'banco-de-preguntas.json'; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 600); }
  });
  Object.assign(EXT.routes, {
    evaluaciones: vCentro,
    ev: p => { const k = p[1]; if (k === 'config') return vConfig(p[2], p.slice(3).join('-')); if (k === 'run') { if (!EV) EV = B.Store.get('ev:actual', null); return vRun(); } if (k === 'revision') { if (!EV) EV = B.Store.get('ev:actual', null); return EV && !EV.fin ? vReview() : B.go('evaluaciones'); } if (k === 'resultado') { if (!EV) EV = B.Store.get('ev:actual', null); DATA_C = DATA_C || null; return (BM() ? BM().data() : Promise.resolve(null)).then(D => { DATA_C = D; vResult(); }); } if (k === 'historial') return vHistorial(); if (k === 'logros') return vLogros(); if (k === 'banco') return vBanco(); if (k === 'editar') return vEditar(p.slice(2).join('-')); return vCentro(); }
  });
  ['evaluaciones', 'ev'].forEach(r => { EXT.tabs[r] = ''; });
  EXT.evaluaciones = { config: (a, c) => vConfig(a, c), build, _ev: () => EV };
})();
