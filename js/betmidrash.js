/* BEIT HATZIRAH — בֵּית מִדְרָשׁ · Bet Midrash: centro de estudios.
   Cursos de data/betmidrash.json (contenido de la biblioteca, pasajes, parashiot y fiestas), lecciones guiadas,
   evaluaciones con explicación, certificados internos con identificador, constructor de clases con versiones,
   borradores fundamentados en la biblioteca y administración local. Todo se guarda en este dispositivo. */
(function () {
  'use strict';
  const EXT = window.BH_EXT;
  let B = null;
  const prevInit = EXT.init;
  EXT.init = api => { if (prevInit) prevInit(api); B = api; };
  const esc = s => B.esc(s);
  let DATA = null;
  async function data() {
    if (!DATA) { DATA = await B.getJSON('betmidrash.json'); const loc = B.Store.get('bm:cursos-local', null); if (loc && loc.cursos) DATA = loc; }
    if (EXT.biblioteca) await EXT.biblioteca.data(); return DATA;
  }
  const rec = id => EXT.biblioteca && EXT.biblioteca.rec(id);
  const fuenteTxt = f => !f ? '' : typeof f === 'string' ? f : [f.autor, f.obra || f.titulo, f.fecha, f.confiabilidad].filter(Boolean).join(' · ');
  const PR = () => B.Store.get('bm:progreso', {}) || {};
  const savePR = p => B.Store.set('bm:progreso', p);
  const CL = () => B.Store.get('bm:clases', []) || [];
  const saveCL = L => B.Store.set('bm:clases', L);
  const log = txt => { const L = B.Store.get('bm:log', []) || []; L.unshift({ t: Date.now(), txt }); B.Store.set('bm:log', L.slice(0, 200)); };
  const hidden = () => B.Store.get('bm:ocultos', []) || [];
  const lessons = c => c.mods.flatMap((m, mi) => m[1].map((l, li) => Object.assign({ mod: m[0], mi, li }, l)));
  const NIV = ['Inicial', 'Básico', 'Intermedio', 'Avanzado', 'Investigación'];
  const hash = s => { let h = 2166136261; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36).toUpperCase().padStart(7, '0'); };

  /* ---------- Portada ---------- */
  async function vHome() {
    const D = await data(); const P = PR(); const H = hidden(); const cs = D.cursos.filter(c => !H.includes(c.id));
    const cont = Object.entries(P).filter(([k, v]) => v.last && cs.find(c => c.id === k)).sort((a, b) => b[1].t - a[1].t)[0];
    const mine = CL();
    B.view().innerHTML = B.top('Bet Midrash', { back: 'menu' }) + '<div class="wrap bm">' +
      '<section class="sf-hero"><img src="' + B.LOGO + '" alt="" class="sf-logo"><h2 class="he" lang="he">בֵּית מִדְרָשׁ</h2><p class="sf-sub">Centro de estudios de Beit Hatzirah</p><p class="sf-lead">Cursos con lecciones guiadas, evaluaciones explicadas y certificados internos; clases que puedes crear, editar y publicar; y el Moreh a tu lado.</p></section>' +
      (cont ? (() => { const c = cs.find(x => x.id === cont[0]); return '<a class="sf-continue" href="#bm-leccion-' + c.id + '-' + cont[1].last + '"><small>Continuar estudiando</small><b>' + esc(c.t) + ' · lección ' + (cont[1].last + 1) + '</b></a>'; })() : '') +
      '<div class="btns" style="margin:10px 0"><a class="btn solid" href="#bm-clases">Mis clases (' + mine.length + ')</a><a class="btn" href="#bm-editar-nueva">Crear una clase</a><a class="btn" href="#evaluaciones">Evaluaciones</a><a class="btn" href="#bm-progreso">Mi progreso</a><a class="btn" href="#moreh">Consultar al Moreh</a></div>' +
      NIV.map(n => { const L = cs.filter(c => c.nivel === n); if (!L.length) return ''; return '<div class="group-title"><h3>' + n + '</h3></div><div class="sf-books">' + L.map(c => { const pr = P[c.id] || {}; const tot = lessons(c).length; const done = Object.keys(pr.lec || {}).length; return '<a class="sf-book" href="#bm-curso-' + c.id + '"><span class="he sf-bhe" lang="he">' + esc(c.he) + '</span><b>' + esc(c.t) + '</b><small>' + esc(c.cat) + ' · ' + tot + ' lecciones</small><em class="sf-st ' + (pr.cert ? 'ok' : done ? 'part' : 'pend') + '">' + (pr.cert ? 'Completado' : done ? done + ' de ' + tot + ' lecciones' : 'Sin empezar') + '</em></a>'; }).join('') + '</div>'; }).join('') +
      (mine.filter(c => c.estado === 'publicada').length ? '<div class="group-title"><h3>Clases publicadas en este dispositivo</h3></div><div class="rows">' + mine.filter(c => c.estado === 'publicada').map(c => '<a class="row" href="#bm-clase-' + c.id + '"><span class="t"><b>' + esc(c.titulo) + '</b><span>' + esc(c.nivel || '') + ' · ' + (c.lecciones || []).length + ' lecciones</span></span></a>').join('') + '</div>' : '') +
      '<p class="sf-note">Los certificados del Bet Midrash son constancias internas de Beit Hatzirah; no son títulos académicos oficiales. <a href="#bm-admin">Administración</a> · <a href="#bm-verificar">Verificar un certificado</a></p></div>';
  }

  /* ---------- Curso ---------- */
  async function vCurso(id) {
    const D = await data(); const c = D.cursos.find(x => x.id === id); if (!c) return B.go('betmidrash'); const pr = PR()[id] || {}; const ls = lessons(c);
    B.view().innerHTML = B.top(esc(c.t), { back: 'betmidrash' }) + '<div class="wrap bm"><section class="sf-hero small"><h2 class="he" lang="he">' + esc(c.he) + '</h2><p class="sf-sub">' + esc(c.t) + '</p><p class="sf-type">' + esc(c.nivel) + ' · ' + esc(c.cat) + '</p></section><p>' + esc(c.desc) + '</p><h3 class="h-sec">Objetivos</h3><ul class="bb-list">' + c.obj.map(o => '<li>' + esc(o) + '</li>').join('') + '</ul>' +
      c.mods.map((m, mi) => '<h3 class="h-sec" style="margin-top:14px">Módulo ' + (mi + 1) + ': ' + esc(m[0]) + '</h3><div class="rows">' + m[1].map((l, li) => { const i = ls.findIndex(x => x.mi === mi && x.li === li); return '<a class="row" href="#bm-leccion-' + id + '-' + i + '"><span class="t"><b>' + ((pr.lec || {})[i] ? '✓ ' : '') + esc(l.t) + '</b><span>' + (l.recs.length ? l.recs.length + ' temas' : '') + (l.refs.length ? ' · ' + l.refs.length + ' pasajes' : '') + '</span></span></a>'; }).join('') + '</div>').join('') +
      '<div class="btns" style="margin:16px 0"><a class="btn solid" href="#bm-eval-' + id + '">Evaluación del curso</a><a class="btn" href="#ev-historial">Mi historial</a>' + (pr.cert ? '<a class="btn" href="#bm-cert-' + id + '">Ver mi certificado</a>' : '') + '<button class="btn" data-act="bm-save" data-r="bm-curso-' + id + '" data-t="' + esc(c.t) + '">Guardar en el cuaderno</button></div>' +
      (pr.eval ? '<p class="muted">Última evaluación: ' + pr.eval.pct + ' % (' + new Date(pr.eval.t).toLocaleDateString('es') + '). Se aprueba con 70 %.</p>' : '<p class="muted">La evaluación se aprueba con 70 % y habilita el certificado interno.</p>') + '</div>';
  }

  /* ---------- Lección guiada ---------- */
  async function vLeccion(id, i) {
    const D = await data(); const c = D.cursos.find(x => x.id === id); if (!c) return B.go('betmidrash'); const ls = lessons(c); const l = ls[i]; if (!l) return B.go('bm-curso-' + id);
    const P = PR(); const pr = P[id] = P[id] || {}; pr.last = i; pr.t = Date.now(); savePR(P);
    const pas = await Promise.all(l.refs.map(async r => { const [b, cv] = r.split(' '); const [x, y] = cv.split(':').map(Number); try { const d = await B.getBookV(b); const cell = d.c[x - 1][y - 1]; return [r, cell[1] && cell[1] !== '^' ? B.heb(cell[1]).replace(/[\u0591-\u05AF]/g, '') : '', B.es(cell[0] || '')]; } catch (e) { return [r, '', '']; } }));
    let par = null; if (l.par) { try { par = (await B.getJSON('parashiot.json')).find(p => p.n === l.par); } catch (e) { } }
    const recs = l.recs.map(rec).filter(Boolean); const note = (B.Store.get('bm:notas', {}) || {})[id + '-' + i] || '';
    const others = shuffle(ls.flatMap(x => x.recs).map(rec).filter(r => r && !l.recs.includes(r.id))).slice(0, 3); const qr = recs[0];
    const q = qr ? shuffle([[qr.directa, 1]].concat(others.map(o => [o.directa, 0]))) : null;
    B.view().innerHTML = B.top(esc(c.t), { back: 'bm-curso-' + id }) + '<div class="wrap bm bm-lesson"><p class="muted">Módulo ' + (l.mi + 1) + ': ' + esc(l.mod) + ' · lección ' + (i + 1) + ' de ' + ls.length + '</p><h2 class="bm-lt">' + esc(l.t) + '</h2>' +
      (par ? '<section class="sf-sec"><p class="he" lang="he" style="font-size:1.4rem">' + esc(par.he) + '</p><p>' + esc(par.res || '') + '</p>' + (par.temas ? '<p><b>Temas:</b> ' + esc((par.temas || []).join(', ')) + '</p>' : '') + '</section>' : '') +
      recs.map(r => '<section class="sf-sec"><h3>' + esc(r.t) + (r.he ? ' · <span class="he" lang="he">' + esc(r.he) + '</span>' : '') + '</h3><p><b>' + esc(r.directa) + '</b></p><p>' + esc(r.sencillo || '') + '</p>' + (r.ejemplo ? '<p class="muted">' + esc(r.ejemplo) + '</p>' : '') + (r.profundo || []).slice(0, 4).map(x => '<p>' + esc(x) + '</p>').join('') + '<p class="mk-small">Fuente: ' + esc(fuenteTxt(r.fuente) || 'Biblioteca del Moreh') + ' · <a href="#bib-' + r.id + '">Abrir el registro</a></p></section>').join('') +
      (pas.length ? '<section class="sf-sec"><h3>Pasajes</h3>' + pas.map(([r, he, es]) => '<div class="bm-pas">' + (he ? '<p class="he" lang="he" dir="rtl">' + esc(he) + '</p>' : '') + '<p>' + esc(es) + '</p><p class="mk-small"><a href="#mikra-' + r.replace(' ', '-').replace(':', '-') + '">' + esc(B.refLabel(r)) + ' · estudiar con Mikra</a></p></div>').join('') + '</section>' : '') +
      (l.extra.length ? '<div class="btns">' + l.extra.map(x => '<a class="btn" href="#' + x.r + '">' + esc(x.l) + '</a>').join('') + '</div>' : '') +
      (q ? '<section class="sf-sec"><h3>Pregunta de comprensión</h3><p>¿Qué afirmación corresponde a «' + esc(qr.t) + '»?</p><div class="bm-ops ex-ops" role="radiogroup">' + q.map(([t, ok], k) => '<button class="ex-op ex-radio" role="radio" aria-checked="false" data-act="bm-cq" data-ok="' + ok + '"><span class="ex-mk" aria-hidden="true"></span><span class="ex-l" aria-hidden="true">' + 'ABCD'[k] + '</span><span class="ex-tx">' + esc(t) + '</span></button>').join('') + '</div><div id="bm-cqr"></div></section>' : '') +
      '<section class="sf-sec"><h3>Mis notas</h3><textarea id="bm-nota" rows="3" placeholder="Escribe lo que aprendiste">' + esc(note) + '</textarea><div class="btns"><button class="btn" data-act="bm-nota" data-k="' + id + '-' + i + '">Guardar nota</button><button class="btn" data-act="bm-save" data-r="bm-leccion-' + id + '-' + i + '" data-t="' + esc(c.t + ': ' + l.t) + '">Marcador en el cuaderno</button><button class="btn" data-act="bb-ask" data-q="' + esc('Explícame ' + (qr ? qr.t : l.t)) + '">Preguntar al Moreh</button></div></section>' +
      '<div class="mo-steps">' + (i > 0 ? '<a class="btn" href="#bm-leccion-' + id + '-' + (i - 1) + '">Lección anterior</a>' : '<span></span>') + '<button class="btn solid" data-act="bm-done" data-c="' + id + '" data-i="' + i + '">' + (i < ls.length - 1 ? 'Completar y seguir' : 'Completar e ir a la evaluación') + '</button></div></div>';
  }
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- Evaluación ---------- */
  let EV = null;
  async function buildEval(c) {
    const ls = lessons(c); const all = shuffle([...new Set(ls.flatMap(l => l.recs))].map(rec).filter(Boolean)); const Q = [];
    all.slice(0, 5).forEach(r => { const o = shuffle(all.filter(x => x.id !== r.id)).slice(0, 3); Q.push({ tipo: 'Selección múltiple', q: '¿Qué afirmación corresponde a «' + r.t + '»?', ops: shuffle([r.directa].concat(o.map(x => x.directa))), ok: r.directa, exp: r.sencillo || r.directa, src: 'bib-' + r.id }); });
    all.slice(5, 8).forEach((r, i) => { const other = all[(i + 9) % all.length]; const tru = i % 2 === 0 || !other || other.id === r.id; const st = tru ? r.directa : other.directa; Q.push({ tipo: 'Verdadero o falso', q: 'Sobre «' + r.t + '»: ' + st, ops: ['Verdadero', 'Falso'], ok: tru ? 'Verdadero' : 'Falso', exp: tru ? 'Es la definición del tema en la biblioteca.' : 'Esa afirmación corresponde a «' + other.t + '». Sobre «' + r.t + '»: ' + r.directa, src: 'bib-' + r.id }); });
    if (all.length >= 4) { const pool = all.length >= 12 ? all.slice(8, 12) : all.slice(0, 4); const tr = pool.slice(0, 2), fa = pool.slice(2, 4); const T = tr.map(r => '«' + r.t + '»: ' + r.directa), F = [ '«' + fa[0].t + '»: ' + fa[1].directa, '«' + fa[1].t + '»: ' + fa[0].directa ]; Q.push({ tipo: 'Selección múltiple (varias respuestas)', q: 'Marca todas las afirmaciones que describen correctamente su tema.', multi: true, ops: shuffle(T.concat(F)), okm: T, exp: 'Son correctas las que unen cada tema con su propia definición: ' + tr.map(r => '«' + r.t + '»').join(' y ') + '. Las otras intercambian las definiciones de «' + fa[0].t + '» y «' + fa[1].t + '».', src: 'bib-' + tr[0].id }); }
    const refs = shuffle([...new Set(ls.flatMap(l => l.refs))]).slice(0, 2);
    for (const r of refs) { const [b, cv] = r.split(' '); const [x, y] = cv.split(':').map(Number); try { const d = await B.getBookV(b); const es = B.es(d.c[x - 1][y - 1][0]); const bks = shuffle(B.BOOKS.filter(k => k.c !== b && !!k.nt === !!B.BY[b].nt)).slice(0, 3).map(k => k.tr); Q.push({ tipo: 'Comprensión de pasajes', q: '«' + (es.length > 160 ? es.slice(0, 157) + '…' : es) + '» ¿En qué libro está este versículo?', ops: shuffle([B.BY[b].tr].concat(bks)), ok: B.BY[b].tr, exp: 'Es ' + B.refLabel(r) + '.', src: 'mikra-' + r.replace(' ', '-').replace(':', '-') }); } catch (e) { } }
    if (/hebreo/i.test(c.cat) && EXT.academiaGen) { await EXT.academiaData(); for (const g of (c.id === 'binyanim' ? ['conjuga', 'raiz'] : c.id === 'hebreo-fund' ? ['letra', 'nikud'] : ['raiz', 'significa'])) { try { const q = await EXT.academiaGen[g](2); if (q && q.ops) Q.push({ tipo: { conjuga: 'Reconocer formas verbales', raiz: 'Identificar raíces', letra: 'Reconocer letras', nikud: 'Completar palabras hebreas', significa: 'Relacionar palabra y significado' }[g], q: q.prompt + (q.he ? ' ' + q.he : ''), he: q.he, ops: q.ops, ok: q.ops[q.ok], exp: q.exp || '', src: '' }); } catch (e) { } } }
    const dv = all[0]; if (dv) Q.push({ tipo: 'Pregunta de desarrollo', q: 'Explica con tus palabras: ' + dv.t + '.', dev: true, ok: '', exp: 'Respuesta de referencia: ' + dv.directa + ' ' + (dv.sencillo || ''), src: 'bib-' + dv.id });
    return Q;
  }
  /* Examen interactivo: alternativas seleccionables, navegación libre, progreso, revisión y resultado.
     El estado se guarda en el dispositivo para continuar si se sale de la evaluación. */
  const LET = 'ABCDEFGH';
  // aísla los fragmentos hebreos dentro de frases en español (dirección de escritura correcta)
  const hx = t => esc(t).replace(/[\u05D0-\u05EA][\u05D0-\u05EA\u0591-\u05C7\u05BE\u05F3\u05F4 ]*[\u05D0-\u05EA\u05B0-\u05C7]/g, m => '<bdi lang="he" class="he">' + m + '</bdi>');
  const saveEV = () => B.Store.set('bm:examen', EV);
  async function vEval(id) {
    const D = await data(); const c = D.cursos.find(x => x.id === id); if (!c) return B.go('betmidrash');
    const prev = B.Store.get('bm:examen', null);
    if (prev && prev.id === id && !prev.fin && prev.Q && prev.Q.length) { EV = prev; return EV.rev ? evalReview() : evalStep(); }
    EV = { id, Q: await buildEval(c), i: 0, ans: {}, t: Date.now() }; saveEV(); evalStep();
  }
  const answered = k => { const a = EV.ans[k]; return Array.isArray(a) ? a.length > 0 : typeof a === 'string' && a.trim().length > 0; };
  const nAns = () => EV.Q.filter((q, k) => answered(k)).length;
  function header(c, title) {
    const n = nAns(), N = EV.Q.length;
    return B.top('Evaluación', { back: 'bm-curso-' + EV.id }) + '<div class="wrap bm ex"><p class="ex-course">' + esc(c.t) + '</p>' +
      '<div class="ex-prog" role="progressbar" aria-valuemin="0" aria-valuemax="' + N + '" aria-valuenow="' + n + '" aria-label="Preguntas respondidas"><span style="width:' + Math.round(n / N * 100) + '%"></span></div>' +
      '<p class="ex-count">' + title + ' · <b>' + n + ' de ' + N + '</b> respondidas</p>' +
      '<nav class="ex-dots" aria-label="Ir a una pregunta">' + EV.Q.map((q, k) => '<button data-act="ex-go" data-i="' + k + '" class="' + (answered(k) ? 'done' : '') + (k === EV.i && !EV.rev ? ' cur' : '') + '" aria-label="Pregunta ' + (k + 1) + (answered(k) ? ', respondida' : ', sin responder') + '">' + (k + 1) + '</button>').join('') + '</nav>';
  }
  function evalStep() {
    const c = DATA.cursos.find(x => x.id === EV.id); const q = EV.Q[EV.i]; EV.rev = false; saveEV();
    const a = EV.ans[EV.i]; const multi = !!q.multi;
    const qtxt = q.he && q.q.includes(q.he) ? hx(q.q.replace(q.he, '')) + ' <span class="he" lang="he">' + esc(q.he) + '</span>' : hx(q.q);
    B.view().innerHTML = header(c, 'Pregunta ' + (EV.i + 1) + ' de ' + EV.Q.length) +
      '<section class="ex-card"><p class="ex-type">' + esc(q.tipo) + '</p><h3 class="ex-q">' + qtxt + '</h3><p class="ex-hint">' + (q.dev ? 'Escribe tu respuesta. Se compara con una respuesta de referencia y no se califica automáticamente.' : multi ? 'Marca todas las alternativas correctas.' : 'Elige una alternativa.') + '</p>' +
      (q.dev ? '<textarea id="ex-dev" rows="5" placeholder="Tu respuesta" aria-label="Tu respuesta">' + esc(a || '') + '</textarea>' :
        '<div class="ex-ops" role="' + (multi ? 'group' : 'radiogroup') + '" aria-label="Alternativas">' + q.ops.map((o, k) => { const on = multi ? (a || []).includes(o) : a === o; const heOnly = /[\u05D0-\u05EA]/.test(o) && !/[a-záéíóúñ]/i.test(o); return '<button class="ex-op ' + (multi ? 'ex-check' : 'ex-radio') + (on ? ' on' : '') + '" role="' + (multi ? 'checkbox' : 'radio') + '" aria-checked="' + on + '" data-act="ex-pick" data-k="' + k + '"><span class="ex-mk" aria-hidden="true"></span><span class="ex-l" aria-hidden="true">' + LET[k] + '</span><span class="ex-tx' + (heOnly ? ' he" lang="he' : '') + '">' + (heOnly ? esc(o) : hx(o)) + '</span></button>'; }).join('') + '</div>') + '</section>' +
      '<div class="ex-nav"><button class="btn" data-act="ex-prev"' + (EV.i ? '' : ' disabled') + '>Anterior</button>' + (EV.i < EV.Q.length - 1 ? '<button class="btn solid" data-act="ex-next">Siguiente</button>' : '<button class="btn solid" data-act="ex-review">Revisar respuestas</button>') + '</div>' +
      '<p class="ex-foot"><button class="mc-tool" data-act="ex-review">Revisar todas las respuestas</button> · Tus respuestas se guardan en este dispositivo.</p></div>';
  }
  const showAns = (q, k) => { const a = EV.ans[k]; if (!answered(k)) return '<span class="ex-miss">Sin responder</span>'; if (q.dev) return esc(a.length > 120 ? a.slice(0, 117) + '…' : a); return (Array.isArray(a) ? a : [a]).map(x => LET[q.ops.indexOf(x)] + ') ' + hx(x.length > 90 ? x.slice(0, 87) + '…' : x)).join('<br>'); };
  function evalReview() {
    const c = DATA.cursos.find(x => x.id === EV.id); EV.rev = true; saveEV(); const miss = EV.Q.map((q, k) => k).filter(k => !answered(k));
    B.view().innerHTML = header(c, 'Revisión') + '<h3 class="ex-q" style="margin-top:6px">Revisa tus respuestas antes de enviar</h3>' +
      (miss.length ? '<div class="ex-warn" role="alert">Hay <b>' + miss.length + '</b> pregunta' + (miss.length > 1 ? 's' : '') + ' sin responder: ' + miss.map(k => '<button class="mc-tool" data-act="ex-go" data-i="' + k + '">' + (k + 1) + '</button>').join(' ') + '</div>' : '<div class="ex-ok">Respondiste todas las preguntas.</div>') +
      '<ol class="ex-rev">' + EV.Q.map((q, k) => '<li class="' + (answered(k) ? '' : 'miss') + '"><button data-act="ex-go" data-i="' + k + '"><span class="ex-rq">' + hx(q.q.length > 110 ? q.q.slice(0, 107) + '…' : q.q) + '</span><span class="ex-ra">' + showAns(q, k) + '</span><span class="ex-edit">Cambiar</span></button></li>').join('') + '</ol>' +
      '<div class="ex-nav"><button class="btn" data-act="ex-go" data-i="' + (EV.Q.length - 1) + '">Volver a las preguntas</button><button class="btn solid" data-act="ex-submit">Enviar evaluación</button></div></div>';
  }
  function grade() {
    let ok = 0, scored = 0; const det = EV.Q.map((q, k) => { if (q.dev) return { q, k, dev: true }; scored++; const a = EV.ans[k]; const good = q.multi ? (a || []).length === q.okm.length && q.okm.every(x => (a || []).includes(x)) : a === q.ok; if (good) ok++; return { q, k, good, a }; });
    return { ok, scored, det, pct: Math.round(ok / Math.max(1, scored) * 100) };
  }
  function evalEnd() {
    const c = DATA.cursos.find(x => x.id === EV.id); const R = grade(); EV.fin = true; EV.res = { ok: R.ok, scored: R.scored, pct: R.pct }; saveEV();
    const P = PR(); const pr = P[EV.id] = P[EV.id] || {}; pr.eval = { pct: R.pct, ok: R.ok, n: R.scored, t: Date.now() }; savePR(P);
    const pass = R.pct >= 70; if (pass && EXT.moreh && EXT.moreh.celebrate) EXT.moreh.celebrate('¡Aprobaste la evaluación de ' + c.t + '!', true);
    const bad = R.det.filter(d => !d.dev && !d.good).length; const blank = R.det.filter(d => !d.dev && !answered(d.k)).length;
    B.view().innerHTML = B.top('Resultado', { back: 'bm-curso-' + EV.id }) + '<div class="wrap bm ex"><section class="ex-score ' + (pass ? 'pass' : 'fail') + '"><p class="ex-course">' + esc(c.t) + '</p><p class="ex-pct">' + R.pct + ' %</p><p class="ex-pts">' + R.ok + ' de ' + R.scored + ' puntos</p><p class="ex-state">' + (pass ? '✓ Aprobada' : 'No aprobada') + ' · se aprueba con 70 %</p><div class="ex-sum"><span class="g">✓ ' + R.ok + ' correctas</span><span class="b">✗ ' + bad + ' incorrectas' + (blank ? ' (' + blank + ' sin responder)' : '') + '</span>' + (R.det.some(d => d.dev) ? '<span>✎ 1 de desarrollo (sin puntaje)</span>' : '') + '</div></section>' +
      '<div class="btns" style="justify-content:center">' + (pass ? '<a class="btn solid" href="#bm-cert-' + EV.id + '">Obtener el certificado</a>' : '<button class="btn solid" data-act="ex-retry">Intentar de nuevo</button>') + '<a class="btn" href="#bm-curso-' + EV.id + '">Volver al curso</a></div>' +
      '<h3 class="h-sec" style="margin-top:16px">Detalle de tus respuestas</h3>' + R.det.map(d => { const q = d.q; return '<section class="ex-res ' + (d.dev ? 'dev' : d.good ? 'g' : 'b') + '"><p class="ex-type">' + (d.k + 1) + '. ' + esc(q.tipo) + ' · ' + (d.dev ? 'sin puntaje' : d.good ? '✓ Correcta' : '✗ Incorrecta') + '</p><p class="ex-rq">' + hx(q.q) + '</p><p><b>Tu respuesta:</b><br>' + showAns(q, d.k) + '</p>' + (d.dev ? '' : !d.good ? '<p><b>Respuesta correcta:</b><br>' + (q.multi ? q.okm : [q.ok]).map(x => LET[q.ops.indexOf(x)] + ') ' + hx(x)).join('<br>') + '</p>' : '') + (q.exp ? '<p class="ex-exp">' + esc(q.exp) + '</p>' : '') + (q.src ? '<p class="mk-small"><a href="#' + q.src + '">Ver la fuente</a></p>' : '') + '</section>'; }).join('') + '</div>';
  }

  document.addEventListener('input', e => { if (e.target.id === 'ex-dev' && EV) { EV.ans[EV.i] = e.target.value; saveEV(); const n = nAns(); const bar = document.querySelector('.ex-prog span'); if (bar) bar.style.width = Math.round(n / EV.Q.length * 100) + '%'; const cnt = document.querySelector('.ex-count b'); if (cnt) cnt.textContent = n + ' de ' + EV.Q.length; const dot = document.querySelectorAll('.ex-dots button')[EV.i]; if (dot) dot.classList.toggle('done', answered(EV.i)); } });
  /* ---------- Certificado ---------- */
  async function vCert(id) {
    const D = await data(); const c = D.cursos.find(x => x.id === id); const P = PR(); const pr = P[id] || {};
    if (!c || !pr.eval || pr.eval.pct < 70) { B.view().innerHTML = B.top('Certificado', { back: 'bm-curso-' + id }) + '<div class="wrap bm"><div class="notice" style="margin-top:14px">Para obtener el certificado, aprueba la evaluación del curso con 70 % o más.</div><a class="btn solid" href="#bm-eval-' + id + '">Ir a la evaluación</a></div>'; return; }
    if (!pr.cert) { const name = B.Store.get('bm:nombre', ''); B.view().innerHTML = B.top('Certificado', { back: 'bm-curso-' + id }) + '<div class="wrap bm"><p style="margin-top:14px">Escribe tu nombre tal como quieres que aparezca en el certificado.</p><label class="vdd-f">Nombre del estudiante<input id="bm-nombre" value="' + esc(name) + '" maxlength="80"></label><button class="btn solid" data-act="bm-cert" data-c="' + id + '">Emitir certificado</button></div>'; return; }
    const k = pr.cert; B.view().innerHTML = B.top('Certificado', { back: 'bm-curso-' + id }) + '<div class="wrap bm"><div class="bm-cert" id="bm-cert-doc"><img src="' + B.LOGO + '" alt="" class="bm-clogo"><p class="he" lang="he">בֵּית הַצְּרָעָה · בֵּית מִדְרָשׁ</p><h2>Constancia de finalización</h2><p>Se deja constancia de que</p><p class="bm-cname">' + esc(k.nombre) + '</p><p>completó el curso</p><p class="bm-ccourse">' + esc(c.t) + '</p><p>Nivel: ' + esc(c.nivel) + ' · Evaluación: ' + pr.eval.pct + ' % · ' + new Date(k.fecha).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }) + '</p><p class="bm-cid">Identificador: ' + esc(k.cid) + '</p><p class="bm-cnote">Constancia interna de Beit Hatzirah. No es un título académico oficial ni una acreditación externa.</p></div><div class="btns"><button class="btn solid" data-act="bm-cprint">Imprimir o guardar en PDF</button><a class="btn" href="#bm-verificar">Verificar</a></div></div>';
  }
  function vVerificar() {
    B.view().innerHTML = B.top('Verificar un certificado', { back: 'betmidrash' }) + '<div class="wrap bm"><p style="margin-top:12px">El identificador se calcula a partir del nombre, el curso y la fecha. Escribe los datos del certificado para comprobar que el identificador corresponde.</p><label class="vdd-f">Identificador<input id="vf-id" placeholder="BH-…"></label><label class="vdd-f">Nombre<input id="vf-n"></label><label class="vdd-f">Curso<select id="vf-c">' + (DATA ? DATA.cursos : []).map(c => '<option value="' + c.id + '">' + esc(c.t) + '</option>').join('') + '</select></label><label class="vdd-f">Fecha de emisión<input id="vf-f" type="date"></label><button class="btn solid" data-act="bm-verif">Verificar</button><div id="vf-r"></div><p class="mk-small">La verificación comprueba que los datos y el identificador coinciden. No existe un registro central de certificados.</p></div>';
    if (!DATA) data().then(vVerificar);
  }
  const certId = (n, c, f) => 'BH-' + c.slice(0, 3).toUpperCase() + '-' + hash(n.trim().toLowerCase() + '|' + c + '|' + f);

  /* ---------- Mis clases y constructor ---------- */
  function vClases() {
    const L = CL(); B.view().innerHTML = B.top('Mis clases', { back: 'betmidrash' }) + '<div class="wrap bm"><div class="btns" style="margin:12px 0"><a class="btn solid" href="#bm-editar-nueva">Crear una clase</a><button class="btn" data-act="bm-draft">Pedir un borrador al Moreh</button></div>' +
      (L.length ? '<div class="rows">' + L.map(c => '<div class="row"><a class="t" href="#bm-clase-' + c.id + '"><b>' + esc(c.titulo || 'Clase sin título') + '</b><span>' + (c.estado === 'publicada' ? 'Publicada' : 'Borrador') + ' · ' + esc(c.nivel || '') + ' · ' + (c.lecciones || []).length + ' lecciones · ' + (c.versiones || []).length + ' versiones</span></a><a class="icon-btn" href="#bm-editar-' + c.id + '" aria-label="Editar">✎</a></div>').join('') + '</div>' : '<div class="empty"><p>Todavía no creaste clases. Puedes empezar desde cero o pedir al Moreh un borrador basado en la biblioteca.</p></div>') + '</div>';
  }
  const F = [['titulo', 'Título', 'i'], ['descripcion', 'Descripción', 't'], ['nivel', 'Nivel', 's'], ['objetivos', 'Objetivos (uno por línea)', 't'], ['introduccion', 'Introducción', 't'], ['material', 'Material complementario', 't'], ['ejercicios', 'Ejercicios', 't'], ['evaluacion', 'Evaluación (indicaciones)', 't'], ['conclusion', 'Conclusión', 't'], ['bibliografia', 'Bibliografía', 't']];
  function vEditar(id) {
    let c = id === 'nueva' ? { id: 'c' + Date.now().toString(36), titulo: '', nivel: 'Inicial', lecciones: [{ t: '', contenido: '', pasajes: '', hebreo: '', analisis: '' }], preguntas: [], estado: 'borrador', versiones: [], items: [] } : CL().find(x => x.id === id);
    if (!c) return B.go('bm-clases'); window.__bmEdit = c;
    const fld = ([k, l, t]) => '<label class="vdd-f">' + l + (t === 'i' ? '<input data-f="' + k + '" value="' + esc(c[k] || '') + '">' : t === 's' ? '<select data-f="' + k + '">' + NIV.map(n => '<option' + (c[k] === n ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>' : '<textarea data-f="' + k + '" rows="3">' + esc(c[k] || '') + '</textarea>') + '</label>';
    B.view().innerHTML = B.top(id === 'nueva' ? 'Nueva clase' : 'Editar clase', { back: 'bm-clases' }) + '<div class="wrap bm bm-edit">' + F.slice(0, 5).map(fld).join('') +
      '<h3 class="h-sec">Lecciones</h3>' + c.lecciones.map((l, i) => '<div class="bm-le" data-i="' + i + '"><label class="vdd-f">Lección ' + (i + 1) + ': título<input data-l="t" value="' + esc(l.t) + '"></label><label class="vdd-f">Contenido<textarea data-l="contenido" rows="4">' + esc(l.contenido) + '</textarea></label><label class="vdd-f">Pasajes bíblicos (por ejemplo: GEN 12:1, DEU 6:4)<input data-l="pasajes" value="' + esc(l.pasajes) + '"></label><label class="vdd-f">Texto hebreo (opcional)<textarea data-l="hebreo" rows="2" dir="rtl" class="he" lang="he">' + esc(l.hebreo) + '</textarea></label><label class="vdd-f">Análisis lingüístico (opcional)<textarea data-l="analisis" rows="2">' + esc(l.analisis || '') + '</textarea></label><button class="btn" data-act="bm-ldel" data-i="' + i + '">Quitar esta lección</button></div>').join('') + '<button class="btn" data-act="bm-ladd">Agregar una lección</button>' +
      '<h3 class="h-sec" style="margin-top:14px">Preguntas</h3>' + c.preguntas.map((q, i) => '<div class="bm-le" data-q="' + i + '"><label class="vdd-f">Pregunta<input data-p="q" value="' + esc(q.q) + '"></label><label class="vdd-f">Opciones (una por línea; la primera es la correcta)<textarea data-p="ops" rows="3">' + esc((q.ops || []).join('\n')) + '</textarea></label><label class="vdd-f">Explicación<input data-p="exp" value="' + esc(q.exp || '') + '"></label><button class="btn" data-act="bm-qdel" data-i="' + i + '">Quitar</button></div>').join('') + '<button class="btn" data-act="bm-qadd">Agregar una pregunta</button>' +
      F.slice(5).map(fld).join('') + (c.items && c.items.length ? '<h3 class="h-sec">Material añadido desde otros módulos</h3><ul class="bb-list">' + c.items.map(x => '<li>' + esc(x.label) + '</li>').join('') + '</ul>' : '') +
      '<div class="btns" style="margin:16px 0"><button class="btn solid" data-act="bm-csave">Guardar</button><button class="btn" data-act="bm-cpub">' + (c.estado === 'publicada' ? 'Despublicar' : 'Publicar') + '</button>' + (id !== 'nueva' ? '<button class="btn" data-act="bm-cdel">Eliminar</button>' : '') + '</div>' + ((c.versiones || []).length ? '<details><summary>Versiones (' + c.versiones.length + ')</summary><ul class="bb-list">' + c.versiones.slice(0, 20).map((v, i) => '<li>' + new Date(v.t).toLocaleString('es') + ' · ' + esc(v.nota) + ' <button class="mc-tool" data-act="bm-vrest" data-i="' + i + '">restaurar</button></li>').join('') + '</ul></details>' : '') + '</div>';
  }
  function collect() {
    const c = window.__bmEdit; document.querySelectorAll('.bm-edit [data-f]').forEach(e => { c[e.dataset.f] = e.value; });
    c.lecciones = [...document.querySelectorAll('.bm-le[data-i]')].map(d => { const o = {}; d.querySelectorAll('[data-l]').forEach(e => { o[e.dataset.l] = e.value; }); return o; });
    c.preguntas = [...document.querySelectorAll('.bm-le[data-q]')].map(d => { const o = {}; d.querySelectorAll('[data-p]').forEach(e => { o[e.dataset.p] = e.value; }); o.ops = (o.ops || '').split('\n').map(x => x.trim()).filter(Boolean); return o; });
    return c;
  }
  function storeClass(c, nota) {
    const L = CL(); const i = L.findIndex(x => x.id === c.id); const snap = JSON.parse(JSON.stringify(Object.assign({}, c, { versiones: [] })));
    c.versiones = [{ t: Date.now(), nota, snap }].concat(c.versiones || []).slice(0, 30); c.m = Date.now();
    if (i >= 0) L[i] = c; else L.unshift(c); saveCL(L); log((nota || 'Cambio') + ': ' + (c.titulo || 'clase'));
  }
  async function vClase(id) {
    const c = CL().find(x => x.id === id); if (!c) return B.go('bm-clases');
    const pas = async s => (await Promise.all((s || '').split(/[,;]/).map(x => x.trim()).filter(Boolean).map(async r => { const m = r.match(/^([1-3]?[A-Z]{2,3})\s+(\d+):(\d+)$/i); if (!m || !B.BY[m[1].toUpperCase()]) return '<p class="muted">' + esc(r) + '</p>'; const b = m[1].toUpperCase(); try { const d = await B.getBookV(b); const cell = d.c[m[2] - 1][m[3] - 1]; return '<div class="bm-pas">' + (cell[1] && cell[1] !== '^' ? '<p class="he" lang="he" dir="rtl">' + esc(B.heb(cell[1]).replace(/[\u0591-\u05AF]/g, '')) + '</p>' : '') + '<p>' + esc(B.es(cell[0])) + '</p><p class="mk-small"><a href="#mikra-' + b + '-' + m[2] + '-' + m[3] + '">' + esc(B.bookName(b) + ' ' + m[2] + ':' + m[3]) + ' · Mikra</a></p></div>'; } catch (e) { return ''; } }))).join('');
    const lec = await Promise.all((c.lecciones || []).map(async (l, i) => '<section class="sf-sec"><h3>Lección ' + (i + 1) + ': ' + esc(l.t) + '</h3>' + (l.contenido || '').split('\n').map(p => '<p>' + esc(p) + '</p>').join('') + (l.hebreo ? '<p class="he" lang="he" dir="rtl" style="font-size:1.3rem">' + esc(l.hebreo) + '</p>' : '') + (l.analisis ? '<p class="muted">' + esc(l.analisis) + '</p>' : '') + await pas(l.pasajes) + '</section>'));
    const qs = (c.preguntas || []).filter(q => q.q && (q.ops || []).length >= 2);
    B.view().innerHTML = B.top(esc(c.titulo || 'Clase'), { back: 'bm-clases' }) + '<div class="wrap bm"><p class="muted">' + esc(c.nivel || '') + ' · ' + (c.estado === 'publicada' ? 'Publicada' : 'Borrador') + '</p>' + (c.descripcion ? '<p>' + esc(c.descripcion) + '</p>' : '') + (c.objetivos ? '<h3 class="h-sec">Objetivos</h3><ul class="bb-list">' + c.objetivos.split('\n').filter(Boolean).map(o => '<li>' + esc(o) + '</li>').join('') + '</ul>' : '') + (c.introduccion ? '<section class="sf-sec"><h3>Introducción</h3><p>' + esc(c.introduccion) + '</p></section>' : '') + lec.join('') +
      (c.items && c.items.length ? '<section class="sf-sec"><h3>Material añadido</h3>' + c.items.map(x => '<p><a href="#' + x.route + '">' + esc(x.label) + '</a></p>').join('') + '</section>' : '') +
      (qs.length ? '<section class="sf-sec"><h3>Preguntas</h3>' + qs.map((q, qi) => '<p><b>' + esc(q.q) + '</b></p><div class="bm-ops ex-ops" role="radiogroup">' + shuffle(q.ops.map((o, oi) => [o, oi === 0])).map(([o, ok], k) => '<button class="ex-op ex-radio" role="radio" aria-checked="false" data-act="bm-cq" data-ok="' + (ok ? 1 : 0) + '" data-exp="' + esc(q.exp || '') + '"><span class="ex-mk" aria-hidden="true"></span><span class="ex-l" aria-hidden="true">' + 'ABCDEFGH'[k] + '</span><span class="ex-tx">' + esc(o) + '</span></button>').join('') + '</div>').join('') + '<div id="bm-cqr"></div></section>' : '') +
      ['material', 'ejercicios', 'evaluacion', 'conclusion', 'bibliografia'].filter(k => c[k]).map(k => '<section class="sf-sec"><h3>' + F.find(f => f[0] === k)[1] + '</h3>' + c[k].split('\n').map(p => '<p>' + esc(p) + '</p>').join('') + '</section>').join('') +
      '<div class="btns" style="margin:16px 0"><a class="btn solid" href="#bm-editar-' + c.id + '">Editar</a><button class="btn" data-act="bm-cexport" data-id="' + c.id + '">Exportar (documento)</button><button class="btn" data-act="bm-save" data-r="bm-clase-' + c.id + '" data-t="' + esc(c.titulo) + '">Guardar en el cuaderno</button></div></div>';
  }
  async function draftFromMoreh(topic) {
    const R = EXT.kb ? await EXT.kb.search(topic, { limit: 12 }) : []; const recs = R.filter(r => r.d.type === 'bib' && r.s > 4).map(r => r.d.data).slice(0, 4);
    if (!recs.length) return null;
    const refs = [...new Set(recs.flatMap(r => r.refs || []))].slice(0, 6);
    return { id: 'c' + Date.now().toString(36), titulo: 'Clase: ' + topic, descripcion: 'Borrador preparado con la biblioteca de Beit Hatzirah sobre «' + topic + '». Revísalo y complétalo antes de publicarlo.', nivel: 'Básico', objetivos: recs.map(r => 'Comprender: ' + r.t).join('\n'), introduccion: recs[0].directa,
      lecciones: recs.map(r => ({ t: r.t, contenido: [r.sencillo, ...(r.profundo || []).slice(0, 3)].filter(Boolean).join('\n'), pasajes: (r.refs || []).slice(0, 3).join(', '), hebreo: r.he || '', analisis: '' })),
      preguntas: recs.slice(0, 3).map((r, i) => ({ q: '¿Qué afirmación corresponde a «' + r.t + '»?', ops: [r.directa].concat(recs.filter(x => x !== r).slice(0, 2).map(x => x.directa)), exp: r.sencillo || '' })),
      material: refs.length ? 'Pasajes para leer: ' + refs.join(', ') : '', conclusion: '', bibliografia: [...new Set(recs.map(r => fuenteTxt(r.fuente)).filter(Boolean))].join('\n') || 'Biblioteca del Moreh, Beit Hatzirah.', estado: 'borrador', versiones: [], items: [], origen: 'Moreh' };
  }
  function classHTML(c) { return '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>' + esc(c.titulo) + '</title><style>body{font-family:Georgia,serif;max-width:720px;margin:40px auto;padding:0 20px;line-height:1.6}h1,h2{color:#6E5220}.he{direction:rtl;font-size:1.3em}</style></head><body><h1>' + esc(c.titulo) + '</h1><p>' + esc(c.nivel || '') + '</p><p>' + esc(c.descripcion || '') + '</p>' + (c.objetivos ? '<h2>Objetivos</h2><p>' + esc(c.objetivos).replace(/\n/g, '<br>') + '</p>' : '') + (c.introduccion ? '<h2>Introducción</h2><p>' + esc(c.introduccion) + '</p>' : '') + (c.lecciones || []).map((l, i) => '<h2>Lección ' + (i + 1) + ': ' + esc(l.t) + '</h2><p>' + esc(l.contenido).replace(/\n/g, '<br>') + '</p>' + (l.hebreo ? '<p class="he">' + esc(l.hebreo) + '</p>' : '') + (l.pasajes ? '<p><i>Pasajes: ' + esc(l.pasajes) + '</i></p>' : '')).join('') + (c.preguntas || []).map(q => '<p><b>' + esc(q.q) + '</b></p>').join('') + ['conclusion', 'bibliografia'].filter(k => c[k]).map(k => '<h2>' + (k === 'conclusion' ? 'Conclusión' : 'Bibliografía') + '</h2><p>' + esc(c[k]).replace(/\n/g, '<br>') + '</p>').join('') + '<p style="margin-top:40px;font-size:.85em;color:#666">Beit Hatzirah — Bet Midrash</p></body></html>'; }

  /* ---------- Progreso y administración ---------- */
  async function vProgreso() {
    const D = await data(); const P = PR(); B.view().innerHTML = B.top('Mi progreso', { back: 'betmidrash' }) + '<div class="wrap bm"><div class="rows" style="margin-top:12px">' + D.cursos.map(c => { const p = P[c.id] || {}; const tot = lessons(c).length; const d = Object.keys(p.lec || {}).length; return '<a class="row" href="#bm-curso-' + c.id + '"><span class="t"><b>' + esc(c.t) + '</b><span>' + d + ' de ' + tot + ' lecciones' + (p.eval ? ' · evaluación ' + p.eval.pct + ' %' : '') + (p.cert ? ' · certificado ' + esc(p.cert.cid) : '') + '</span></span></a>'; }).join('') + '</div></div>';
  }
  async function vAdmin() {
    const D = await data(); const H = hidden(); const lg = B.Store.get('bm:log', []) || [];
    B.view().innerHTML = B.top('Administración del Bet Midrash', { back: 'betmidrash' }) + '<div class="wrap bm"><div class="notice" style="margin-top:12px">Los cursos oficiales están en <code>data/betmidrash.json</code> (versión ' + esc(D.version || '') + '). Desde aquí puedes ocultarlos en este dispositivo, importar una versión corregida del archivo sin cambiar el código y exportar o importar tus clases. Para que todos reciban un cambio, el archivo debe publicarse con la app.</div>' +
      '<h3 class="h-sec">Cursos</h3><div class="rows">' + D.cursos.map(c => '<div class="row"><span class="t"><b>' + esc(c.t) + '</b><span>' + esc(c.nivel) + ' · ' + (H.includes(c.id) ? 'Oculto' : 'Visible') + '</span></span><button class="btn" data-act="bm-hide" data-c="' + c.id + '">' + (H.includes(c.id) ? 'Mostrar' : 'Ocultar') + '</button></div>').join('') + '</div>' +
      '<div class="btns" style="margin:12px 0"><button class="btn" data-act="bm-exp-cursos">Exportar cursos</button><label class="btn">Importar cursos corregidos<input type="file" accept="application/json" id="bm-imp-cursos" hidden></label>' + (B.Store.get('bm:cursos-local', null) ? '<button class="btn" data-act="bm-reset-cursos">Volver a los cursos publicados</button>' : '') + '<button class="btn" data-act="bm-exp-clases">Exportar mis clases</button><label class="btn">Importar clases<input type="file" accept="application/json" id="bm-imp-clases" hidden></label></div>' +
      '<h3 class="h-sec">Registro de cambios</h3>' + (lg.length ? '<ul class="bb-list">' + lg.slice(0, 40).map(x => '<li>' + new Date(x.t).toLocaleString('es') + ' · ' + esc(x.txt) + '</li>').join('') + '</ul>' : '<p class="muted">Sin cambios registrados.</p>') + '</div>';
  }
  document.addEventListener('change', async e => {
    const id = e.target.id; if (id !== 'bm-imp-cursos' && id !== 'bm-imp-clases') return; const f = e.target.files[0]; if (!f) return;
    try { const J = JSON.parse(await f.text()); if (id === 'bm-imp-cursos') { if (!J.cursos || !Array.isArray(J.cursos)) throw new Error('formato'); B.Store.set('bm:cursos-local', J); DATA = null; log('Cursos importados (' + J.cursos.length + ')'); B.toast('Cursos importados'); } else { const L = Array.isArray(J) ? J : J.clases; if (!Array.isArray(L)) throw new Error('formato'); const cur = CL(); L.forEach(c => { if (c.id && !cur.find(x => x.id === c.id)) cur.push(c); }); saveCL(cur); log('Clases importadas (' + L.length + ')'); B.toast('Clases importadas'); } vAdmin(); }
    catch (err) { B.toast('El archivo no tiene el formato esperado'); }
  });
  // añadir material a una clase desde cualquier módulo
  async function pick(it) {
    const L = CL(); let label = '', route = '';
    if (it.tipo === 'palabra') { const LX = await B.getJSON('lexico.json'); label = 'Palabra ' + LX[it.k][0] + ' — ' + (LX[it.k][3] || '').split(/[;,]/)[0]; route = 'dic-' + it.k; }
    else if (it.tipo === 'pasaje') { label = 'Pasaje ' + B.refLabel(it.ref); route = 'mikra-' + it.ref.replace(' ', '-').replace(':', '-'); }
    else { label = it.label; route = it.route; }
    B.sheet('<h4>Añadir a una clase</h4><p class="muted">' + esc(label) + '</p>' + (L.length ? L.map(c => '<button class="act" data-act="bm-pick" data-id="' + c.id + '" data-l="' + esc(label) + '" data-r="' + esc(route) + '">' + esc(c.titulo || 'Clase sin título') + '</button>').join('') : '<p>Todavía no tienes clases.</p>') + '<button class="act" data-act="bm-pick" data-id="nueva" data-l="' + esc(label) + '" data-r="' + esc(route) + '">➕ Nueva clase con este material</button>');
  }
  EXT.betmidrash = { pick, data, draftFromMoreh, storeClass, _ev: () => EV, rec: id => rec(id), lessons, PR, savePR, certId, shuffle };

  Object.assign(EXT.act, {
    'bm-cq': el => { const ok = el.dataset.ok === '1'; el.classList.add('on'); el.setAttribute('aria-checked', 'true'); el.parentElement.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.dataset.ok === '1') b.classList.add('ok'); }); if (!ok) el.classList.add('no'); const r = document.getElementById('bm-cqr'); if (r) r.innerHTML = '<p class="' + (ok ? 'ah-ok' : 'ah-no') + '">' + (ok ? 'Correcto.' : 'No es esa.') + ' ' + esc(el.dataset.exp || '') + '</p>'; const g = document.querySelector('.mo-av'); if (g && EXT.moreh && EXT.moreh.react) EXT.moreh.react(g.parentElement, ok ? 'ok' : 'error'); },
    'bm-done': el => { const P = PR(); const id = el.dataset.c, i = +el.dataset.i; const pr = P[id] = P[id] || {}; pr.lec = pr.lec || {}; pr.lec[i] = Date.now(); savePR(P); const c = DATA.cursos.find(x => x.id === id); const n = lessons(c).length; if (Object.keys(pr.lec).length === 1 && EXT.moreh && EXT.moreh.celebrate) EXT.moreh.celebrate('¡Primera lección completada en ' + c.t + '!'); B.go(i < n - 1 ? 'bm-leccion-' + id + '-' + (i + 1) : 'bm-eval-' + id); },
    'bm-nota': el => { const N = B.Store.get('bm:notas', {}) || {}; N[el.dataset.k] = document.getElementById('bm-nota').value; B.Store.set('bm:notas', N); B.toast('Nota guardada'); },
    'bm-save': el => EXT.cuaderno && EXT.cuaderno.add({ type: 'clase', title: el.dataset.t, route: el.dataset.r, text: 'Bet Midrash' }),
    'ex-pick': el => { const q = EV.Q[EV.i]; const o = q.ops[+el.dataset.k]; if (q.multi) { const A = (EV.ans[EV.i] || []).slice(); const i = A.indexOf(o); if (i >= 0) A.splice(i, 1); else A.push(o); EV.ans[EV.i] = A; } else EV.ans[EV.i] = o; saveEV(); el.parentElement.querySelectorAll('.ex-op').forEach((b, k) => { const on = q.multi ? EV.ans[EV.i].includes(q.ops[k]) : q.ops[k] === o; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); const n = nAns(); const bar = document.querySelector('.ex-prog span'); if (bar) bar.style.width = Math.round(n / EV.Q.length * 100) + '%'; const cnt = document.querySelector('.ex-count b'); if (cnt) cnt.textContent = n + ' de ' + EV.Q.length; const dot = document.querySelectorAll('.ex-dots button')[EV.i]; if (dot) dot.classList.toggle('done', answered(EV.i)); },
    'ex-next': () => { EV.i = Math.min(EV.Q.length - 1, EV.i + 1); evalStep(); window.scrollTo(0, 0); },
    'ex-prev': () => { EV.i = Math.max(0, EV.i - 1); evalStep(); window.scrollTo(0, 0); },
    'ex-go': el => { EV.i = +el.dataset.i; evalStep(); window.scrollTo(0, 0); },
    'ex-review': () => { evalReview(); window.scrollTo(0, 0); },
    'ex-submit': () => { const miss = EV.Q.filter((q, k) => !answered(k)).length; if (miss && !confirm('Hay ' + miss + ' pregunta' + (miss > 1 ? 's' : '') + ' sin responder. Las preguntas sin responder cuentan como incorrectas. ¿Enviar de todos modos?')) return; evalEnd(); window.scrollTo(0, 0); },
    'ex-retry': () => { B.Store.set('bm:examen', null); vEval(EV.id); },
    'bm-cert': el => { const n = document.getElementById('bm-nombre').value.trim(); if (n.length < 2) return B.toast('Escribe tu nombre'); B.Store.set('bm:nombre', n); const P = PR(); const id = el.dataset.c; const f = new Date().toISOString().slice(0, 10); P[id].cert = { nombre: n, fecha: f, cid: certId(n, id, f) }; savePR(P); log('Certificado emitido: ' + id); vCert(id); },
    'bm-cprint': () => { const d = document.getElementById('bm-cert-doc'); const w = window.open('', '_blank'); if (!w) return B.toast('Permite las ventanas emergentes para imprimir'); w.document.write('<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Certificado</title><style>body{background:#fff;font-family:Georgia,serif;margin:30px}.bm-cert{max-width:640px;margin:auto;padding:36px 24px;text-align:center;border:2px solid #C6A15B;box-shadow:inset 0 0 0 6px #fff,inset 0 0 0 7px #E4C989;color:#111}.bm-cert h2{color:#6E5220}.he{color:#6E5220;direction:rtl}.bm-clogo{width:80px}.bm-cname{font-size:1.7rem;font-weight:700}.bm-ccourse{font-size:1.25rem;font-style:italic}.bm-cid{font-family:monospace;color:#555}.bm-cnote{font-size:.75rem;color:#666;margin-top:16px}</style></head><body>' + d.outerHTML + '</body></html>'); w.document.close(); setTimeout(() => w.print(), 600); },
    'bm-verif': () => { const id = document.getElementById('vf-id').value.trim().toUpperCase(); const ok = id === certId(document.getElementById('vf-n').value, document.getElementById('vf-c').value, document.getElementById('vf-f').value); document.getElementById('vf-r').innerHTML = '<p class="' + (ok ? 'ah-ok' : 'ah-no') + '"><b>' + (ok ? 'El identificador corresponde a esos datos.' : 'El identificador no corresponde a esos datos.') + '</b></p>'; },
    'bm-ladd': () => { const c = collect(); c.lecciones.push({ t: '', contenido: '', pasajes: '', hebreo: '', analisis: '' }); vEditarKeep(c); },
    'bm-ldel': el => { const c = collect(); c.lecciones.splice(+el.dataset.i, 1); vEditarKeep(c); },
    'bm-qadd': () => { const c = collect(); c.preguntas.push({ q: '', ops: [], exp: '' }); vEditarKeep(c); },
    'bm-qdel': el => { const c = collect(); c.preguntas.splice(+el.dataset.i, 1); vEditarKeep(c); },
    'bm-csave': () => { const c = collect(); if (!c.titulo.trim()) return B.toast('Escribe un título'); storeClass(c, 'Guardada'); B.toast('Clase guardada'); B.go('bm-clase-' + c.id); },
    'bm-cpub': () => { const c = collect(); if (!c.titulo.trim()) return B.toast('Escribe un título'); c.estado = c.estado === 'publicada' ? 'borrador' : 'publicada'; storeClass(c, c.estado === 'publicada' ? 'Publicada' : 'Despublicada'); B.toast(c.estado === 'publicada' ? 'Clase publicada en este dispositivo' : 'Clase despublicada'); B.go('bm-clase-' + c.id); },
    'bm-cdel': () => { const c = window.__bmEdit; if (!confirm('¿Eliminar la clase «' + (c.titulo || '') + '»? Esta acción no se puede deshacer.')) return; saveCL(CL().filter(x => x.id !== c.id)); log('Eliminada: ' + c.titulo); B.toast('Clase eliminada'); B.go('bm-clases'); },
    'bm-vrest': el => { const c = window.__bmEdit; const v = c.versiones[+el.dataset.i]; if (!v || !confirm('¿Restaurar esta versión?')) return; const r = Object.assign({}, v.snap, { versiones: c.versiones }); storeClass(r, 'Restaurada la versión del ' + new Date(v.t).toLocaleString('es')); B.toast('Versión restaurada'); vEditar(r.id); },
    'bm-cexport': el => { const c = CL().find(x => x.id === el.dataset.id); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([classHTML(c)], { type: 'text/html' })); a.download = (c.titulo || 'clase').replace(/[^\wáéíóúñ ]+/gi, '').trim().replace(/\s+/g, '-') + '.html'; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 600); },
    'bm-draft': () => B.sheet('<h4>Borrador con el Moreh</h4><p>¿Sobre qué tema quieres la clase? El borrador se arma solo con contenido de la biblioteca de Beit Hatzirah y sus fuentes.</p><input id="bm-topic" placeholder="Por ejemplo: el pacto, Shabat, los binyanim" style="width:100%"><button class="btn solid" data-act="bm-draft-go" style="margin-top:10px">Preparar el borrador</button>'),
    'bm-draft-go': async () => { const t = document.getElementById('bm-topic').value.trim(); if (!t) return; const c = await draftFromMoreh(t); B.closeSheet && B.closeSheet(); if (!c) return B.toast('La biblioteca no tiene contenido suficiente sobre ese tema'); storeClass(c, 'Borrador del Moreh'); B.toast('Borrador creado: revísalo antes de publicar'); B.go('bm-editar-' + c.id); },
    'bm-pick': async el => { let L = CL(); let c = L.find(x => x.id === el.dataset.id); if (!c) { c = { id: 'c' + Date.now().toString(36), titulo: el.dataset.l, nivel: 'Inicial', lecciones: [{ t: el.dataset.l, contenido: '', pasajes: /^Pasaje /.test(el.dataset.l) ? el.dataset.r.replace(/^mikra-/, '').replace(/^(\w+)-(\d+)-(\d+)$/, '$1 $2:$3') : '', hebreo: '', analisis: '' }], preguntas: [], estado: 'borrador', versiones: [], items: [] }; } c.items = (c.items || []).concat({ label: el.dataset.l, route: el.dataset.r }); storeClass(c, 'Material añadido'); B.closeSheet && B.closeSheet(); B.toast('Añadido a «' + (c.titulo || 'la clase') + '»'); },
    'bm-hide': el => { const H = hidden(); const id = el.dataset.c; B.Store.set('bm:ocultos', H.includes(id) ? H.filter(x => x !== id) : H.concat(id)); log((H.includes(id) ? 'Curso visible: ' : 'Curso oculto: ') + id); vAdmin(); },
    'bm-exp-cursos': async () => { const D = await data(); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(D, null, 1)], { type: 'application/json' })); a.download = 'betmidrash.json'; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 600); },
    'bm-exp-clases': () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(CL(), null, 1)], { type: 'application/json' })); a.download = 'mis-clases.json'; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 600); },
    'bm-reset-cursos': () => { B.Store.set('bm:cursos-local', null); DATA = null; log('Cursos restablecidos'); vAdmin(); }
  });
  function vEditarKeep(c) { const L = CL(); const i = L.findIndex(x => x.id === c.id); window.__bmEdit = c; if (i >= 0) { const tmp = L.slice(); tmp[i] = c; B.Store.set('bm:clases', tmp); vEditar(c.id); B.Store.set('bm:clases', L); window.__bmEdit = c; } else { const tmp = [c].concat(L); B.Store.set('bm:clases', tmp); vEditar(c.id); B.Store.set('bm:clases', L); window.__bmEdit = c; } }
  Object.assign(EXT.routes, {
    betmidrash: vHome,
    bm: p => { const k = p[1]; if (k === 'curso') return vCurso(p.slice(2).join('-')); if (k === 'leccion') return vLeccion(p.slice(2, -1).join('-'), +p[p.length - 1]); if (k === 'eval') return EXT.evaluaciones ? EXT.evaluaciones.config('curso', p.slice(2).join('-')) : vEval(p.slice(2).join('-')); if (k === 'cert') return vCert(p.slice(2).join('-')); if (k === 'verificar') return vVerificar(); if (k === 'clases') return vClases(); if (k === 'editar') return vEditar(p.slice(2).join('-')); if (k === 'clase') return vClase(p.slice(2).join('-')); if (k === 'progreso') return vProgreso(); if (k === 'admin') return vAdmin(); return vHome(); }
  });
  ['betmidrash', 'bm'].forEach(r => { EXT.tabs[r] = ''; });
})();
