/* BEIT HATZIRAH — Academia «Yo aprendo hebreo con la Torá», ampliación (versión 0.29).
   Panel del estudiante, programa de 7 niveles, nuevos juegos con mecánicas propias, ejercicios de gramática sobre
   palabras reales de la Torá (análisis morfológico del Open Scriptures Hebrew Bible), repaso espaciado con
   autoevaluación, desafío diario, aprendizaje adaptativo, clase con el Moreh, escritura, lectura en voz alta,
   exámenes con certificado digital y administración de contenidos.
   Todo el hebreo sale del texto bíblico, del léxico, de PEALIM, del curso y de la biblioteca de la app:
   aquí no se inventan palabras, raíces, vocalizaciones ni ejemplos. */
(function () {
  'use strict';
  const EXT = window.BH_EXT;
  let B = null;
  const prevInit = EXT.init;
  EXT.init = api => { if (prevInit) prevInit(api); B = api; };
  const esc = s => B.esc(s);
  const A = () => EXT.academiaApi;
  const L1 = () => EXT.learnApi;
  const N = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  const cons = h => (h || '').replace(/[^א-ת]/g, '');
  const plain = h => cons(h).replace(/[ךםןףץ]/g, c => FIN[c]);
  const noTeam = h => (h || '').replace(/[֑-֯׀ֽ]/g, '').replace(/\//g, '');
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  const pick = a => a[rnd(a.length)];
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const weekKey = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
  // azar con semilla (para que el desafío de cada día sea el mismo todo el día y distinto al día siguiente)
  function seeded(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }

  /* ---------- estado del estudiante (se sincroniza con su cuenta) ---------- */
  const AS = () => Object.assign({ visto: {}, conf: { l: {}, b: {}, n: {} }, lst: {}, raices: {}, j2: {}, diario: {}, semana: {}, meta: 200, escritura: {}, cert2: {} }, B.Store.get('acad2', {}) || {});
  const ASAVE = s => B.Store.set('acad2', s);
  const gain = xp => { if (A()) A().gain(xp); };

  /* ---------- datos ---------- */
  let PD = null, AP = null, BIB = null;
  async function pdata() {
    if (!PD) { const o = B.Store.get('override:academia-plus.json', null); PD = o && o.v ? o : await B.getJSON('academia-plus.json'); }
    return PD;
  }
  async function aprender() { if (!AP) AP = await B.getJSON('aprender.json'); return AP; }
  async function biblioteca() { if (!BIB) BIB = await B.getJSON('biblioteca.json'); return BIB; }
  async function base() { await A().data(); return A().D(); }
  const LETRAS = async () => { const ap = await aprender(); const w = id => ap.worlds.find(x => x.id === id); return w('m1').units.slice(0, 5).flatMap(u => u.items).concat(w('m2').units[0].items); };
  const VOCALES = async () => { const ap = await aprender(); return ap.worlds.find(x => x.id === 'm3').units.flatMap(u => u.items); };

  /* ---------- voz hebrea ---------- */
  const NAME_RX = /י[ְ-ׇ]*ה[ְ-ׇ]*ו[ְ-ׇ]*ה[ְ-ׇ]*/g;
  const habla = h => noTeam(h).replace(NAME_RX, 'יָהּ').replace(/־/g, ' ').replace(/׃/g, '.');   // el Nombre se lee «YAH»
  const say = (h, rate) => A() && A().sayHe(habla(h), rate);
  const hayVoz = () => !!(A() && A().heVoice());
  const vozAviso = () => hayVoz() ? '' : '<p class="ac2-aviso">Este dispositivo no tiene una voz en hebreo. En iPhone: Ajustes → Accesibilidad → Contenido leído → Voces → Hebreo. En Android: Ajustes → Texto a voz → instalar el idioma hebreo. Las voces del dispositivo hablan hebreo moderno: sirven para practicar, pero no reproducen la pronunciación antigua.</p>';

  /* ======================================================================
     EJERCICIOS DE GRAMÁTICA SOBRE PALABRAS REALES DE LA TORÁ
     ====================================================================== */
  const TORA = ['GEN', 'EXO', 'LEV', 'NUM', 'DEU'];
  const MCACHE = {};
  async function morph(b) { if (!MCACHE[b]) MCACHE[b] = await B.getJSON('morph/' + b + '.json'); return MCACHE[b]; }
  const segsOf = code => (code || '').slice(1).split('/');
  async function palabra(test, tries) {
    let b = null, M = null, keys = null;
    for (let t = 0; t < (tries || 600); t++) {
      if (t % 60 === 0) { b = pick(TORA); M = await morph(b); keys = Object.keys(M); }
      const k = pick(keys); const ws = M[k];
      const cand = ws.map((w, i) => [w, i]).filter(([w]) => w[2] && w[2][0] === 'H' && test(segsOf(w[2]), w));
      if (cand.length) { const [w, i] = pick(cand); const [c, v] = k.split(':'); return { he: noTeam(w[0]), segs: segsOf(w[2]), parts: w[0].split('/').map(noTeam), lemma: w[1], ref: b + ' ' + c + ':' + v, verse: ws, idx: i }; }
    }
    return null;
  }
  const main = segs => segs.find(s => /^[NVA]/.test(s)) || segs[segs.length - 1];
  const STEMS = { q: 'Qal', N: 'Nifal', p: 'Piel', P: 'Pual', h: 'Hifil', H: 'Hofal', t: 'Hitpael' };
  const FORMAS = { p: 'perfecto (qatal)', q: 'perfecto con vav (veqatal)', i: 'imperfecto (yiqtol)', w: 'imperfecto con vav (vayyiqtol)', v: 'imperativo', r: 'participio activo', s: 'participio pasivo', a: 'infinitivo absoluto', c: 'infinitivo constructo', j: 'yusivo', h: 'cohortativo' };
  const PERS = { '1cs': 'yo', '2ms': 'tú (m.)', '2fs': 'tú (f.)', '3ms': 'él', '3fs': 'ella', '1cp': 'nosotros', '2mp': 'vosotros', '2fp': 'vosotras', '3mp': 'ellos', '3fp': 'ellas', '3cp': 'ellos / ellas' };
  const POSS = { '1cs': 'mi', '2ms': 'tu (de ti, m.)', '2fs': 'tu (de ti, f.)', '3ms': 'su (de él)', '3fs': 'su (de ella)', '1cp': 'nuestro', '2mp': 'vuestro (m.)', '2fp': 'vuestro (f.)', '3mp': 'su (de ellos)', '3fp': 'su (de ellas)' };
  // formas idénticas en hebreo: en yiqtol/vayyiqtol/yusivo «tú (m.)» = «ella» y «vosotras» = «ellas»; no se ofrecen juntas
  const AMBIG = { '2ms': '3fs', '3fs': '2ms', '2fp': '3fp', '3fp': '2fp' };
  const persOpts = (pgn, tense) => { const ok = PERS[pgn]; const ex = /[iwjh]/.test(tense) && AMBIG[pgn] ? PERS[AMBIG[pgn]] : null; return [ok].concat(shuffle(Object.values(PERS).filter(x => x !== ok && x !== ex)).slice(0, 3)); };
  const optL = (label, he) => ({ label, he });
  const descr = w => (EXT.decodeMorph ? EXT.decodeMorph('H' + w.segs.join('/')) : []).map(s => s.txt).filter(Boolean).join(' + ');
  const gq = (w, prompt, opts, okLabel, kind, bib, extraExp) => {
    const o = shuffle(opts); return { type: 'choice', kind, prompt, big: w.he, sub: B.refLabel(w.ref), opts: o.map(x => optL(x)), ok: o.indexOf(okLabel),
      exp: 'En ' + B.refLabel(w.ref) + ', ' + w.he + ': ' + descr(w) + '.' + (extraExp ? ' ' + extraExp : ''), link: bib ? 'bib-' + bib : B.refRoute(w.ref), key: 'G:' + w.ref + ':' + w.idx + ':' + kind };
  };
  const GENG = {
    async 'gram-numero'() { const w = await palabra(s => /^Nc[mf][spd][ac]/.test(main(s)) && !s.some(x => /^S/.test(x))); const n = main(w.segs)[3]; const L = { s: 'singular', p: 'plural', d: 'dual' }; return gq(w, '¿En qué número está este sustantivo?', ['singular', 'plural', 'dual'], L[n], 'gramatica', n === 'd' ? 'g-dual' : 'g-genero-numero'); },
    async 'gram-genero'() { const w = await palabra(s => /^Nc[mf][sp][ac]/.test(main(s)) && !s.some(x => /^S/.test(x))); const g = main(w.segs)[2]; return gq(w, '¿Qué género tiene este sustantivo?', ['masculino', 'femenino'], g === 'm' ? 'masculino' : 'femenino', 'gramatica', 'g-genero-numero', 'El género lo da el léxico; no siempre se ve en la terminación.'); },
    async 'gram-estado'() { const w = await palabra(s => /^Nc[mf][sp][ac]/.test(main(s)) && !s.includes('Td') && !s.some(x => /^S/.test(x))); const st = main(w.segs)[4]; return gq(w, '¿Está en estado absoluto o constructo?', ['absoluto', 'constructo'], st === 'a' ? 'absoluto' : 'constructo', 'gramatica', 'g-constructo', 'El constructo se une a la palabra siguiente («… de …»).'); },
    async 'gram-articulo'() { const want = Math.random() < .5; const w = await palabra(s => /^N/.test(main(s)) && (s.includes('Td') || s.includes('Rd')) === want); const has = w.segs.includes('Td') || w.segs.includes('Rd'); return gq(w, '¿Esta palabra lleva el artículo definido («el, la»)?', ['Sí, lleva artículo', 'No lleva artículo'], has ? 'Sí, lleva artículo' : 'No lleva artículo', 'gramatica', 'g-articulo', has && w.segs.includes('Rd') ? 'Aquí el artículo está «escondido» en la vocal de la preposición.' : ''); },
    async 'gram-prefijo'() { const kinds = ['C', 'R', 'Td', '']; const want = pick(kinds); const w = await palabra(s => s.length >= (want ? 2 : 1) && /^[NV]/.test(main(s)) && (want === '' ? !/^(C|R|Td)/.test(s[0]) || s.length === 1 : s[0] === want || (want === 'R' && /^R/.test(s[0])))); const f = w.segs.length > 1 && /^(C|R|Td)/.test(w.segs[0]) ? w.segs[0] : ''; const L = { C: 'וְ «y» (conjunción)', R: 'una preposición (בְּ, לְ, כְּ, מִ)', Td: 'הַ «el, la» (artículo)' }; const ok = f ? L[f[0] === 'R' ? 'R' : f] : 'ninguno: empieza por la palabra'; return gq(w, '¿Con qué prefijo empieza esta palabra?', [L.C, L.R, L.Td, 'ninguno: empieza por la palabra'], ok, 'gramatica', 'g-prefijos'); },
    async 'gram-sufijo'() { const w = await palabra(s => /^N/.test(s[s.length - 2] || '') && /^Sp[123][mfc][sp]$/.test(s[s.length - 1])); const pgn = w.segs[w.segs.length - 1].slice(2); const ok = POSS[pgn]; const otros = shuffle(Object.values(POSS).filter(x => x !== ok)).slice(0, 3); return gq(w, '¿Qué posesivo expresa el sufijo de esta palabra?', [ok].concat(otros), ok, 'gramatica', 'g-sufijos'); },
    async 'gram-clase'() { const C = { N: 'sustantivo', V: 'verbo', A: 'adjetivo', P: 'pronombre', D: 'adverbio' }; const want = pick(Object.keys(C)); const w = await palabra(s => s.length === 1 && s[0][0] === want && !(want === 'N' && s[0][1] !== 'c') && !(want === 'A' && s[0][1] !== 'a')); return gq(w, '¿Qué clase de palabra es?', Object.values(C).slice(0, 5), C[want], 'gramatica', want === 'A' ? 'g-adjetivo' : want === 'P' ? 'g-pronombres' : null); },
    async 'gram-binyan'() { const want = pick(['q', 'q', 'N', 'p', 'h', 'h', 't', 'P', 'H']); const w = await palabra(s => /^V/.test(main(s)) && main(s)[1] === want); const st = STEMS[main(w.segs)[1]]; const otros = shuffle(Object.values(STEMS).filter(x => x !== st)).slice(0, 3); const q = gq(w, '¿En qué binyán está este verbo?', [st].concat(otros), st, 'verbos', 'b-' + N(st).replace(/[^a-z]/g, '')); q.binyan = st; return q; },
    async 'gram-tiempo'() { const want = pick(['p', 'i', 'w', 'q', 'v', 'r', 'c']); const w = await palabra(s => /^V/.test(main(s)) && main(s)[2] === want); const f = FORMAS[main(w.segs)[2]]; const otros = shuffle(['p', 'i', 'w', 'q', 'v', 'r', 'c'].map(x => FORMAS[x]).filter(x => x !== f)).slice(0, 3); return gq(w, '¿Qué forma verbal es?', [f].concat(otros), f, 'verbos', 'g-aspectos'); },
    async 'gram-persona'() { const w = await palabra(s => /^V/.test(main(s)) && /^V.[piwqvjh][123][mfc][sp]/.test(main(s))); const pgn = main(w.segs).slice(3, 6); const ok = PERS[pgn] || pgn; return gq(w, '¿Cuál es el sujeto de este verbo?', persOpts(pgn, main(w.segs)[2]), ok, 'verbos', 'g-personas', /[iwj]/.test(main(w.segs)[2]) && AMBIG[pgn] ? 'En esta forma, «' + PERS[pgn] + '» y «' + PERS[AMBIG[pgn]] + '» se escriben igual: decide el contexto.' : ''); }
  };
  const TIT = { 'gram-numero': 'Gramática: el número', 'gram-genero': 'Gramática: el género', 'gram-estado': 'Gramática: absoluto o constructo', 'gram-articulo': 'Gramática: el artículo', 'gram-prefijo': 'Gramática: los prefijos', 'gram-sufijo': 'Gramática: el posesivo', 'gram-clase': 'Gramática: clases de palabras', 'gram-binyan': 'Verbos: el binyán', 'gram-tiempo': 'Verbos: la forma verbal', 'gram-persona': 'Verbos: la persona', propias: 'Preguntas de Beit Hatzirah' };
  function registrar() {
    if (!A() || A().GEN['gram-numero']) return;
    Object.assign(A().GEN, GENG);
    A().GEN.propias = async () => { const P = await pdata(); const Q = (P.preguntas || []).filter(q => q.pub !== false); if (!Q.length || (Q.length < 6 && Math.random() < .5)) return A().GEN.tora(1); const q = pick(Q); const o = shuffle([q.ok].concat(q.no)); return { type: 'choice', kind: q.kind || 'tora', prompt: esc(q.q), opts: o.map(x => optL(x)), ok: o.indexOf(q.ok), exp: q.exp || '', link: q.ref ? B.refRoute(q.ref) : null, key: 'P:' + q.q }; };
    EXT.academiaTitles = Object.assign(EXT.academiaTitles || {}, TIT);
  }
  registrar();

  /* ---------- registro adaptativo: qué confunde el estudiante ---------- */
  EXT.academiaHook = (q, ok) => {
    const s = AS(); let ch = false;
    if (q.kind === 'letras' && q.opts && q.ok >= 0) {
      const t = q.opts[q.ok].label; const r = s.lst[t] = s.lst[t] || [0, 0]; r[1]++; if (ok) r[0]++; ch = true;
      if (!ok && q.picked >= 0 && q.opts[q.picked]) { const k = [t, q.opts[q.picked].label].sort().join('|'); s.conf.l[k] = (s.conf.l[k] || 0) + 1; }
    }
    if (q.binyan) { const r = s.conf.b[q.binyan] = s.conf.b[q.binyan] || [0, 0]; r[1]++; if (ok) r[0]++; ch = true; }
    if (q.kind === 'nikud') { const r = s.conf.n.t = s.conf.n.t || [0, 0]; r[1]++; if (ok) r[0]++; ch = true; }
    if (q.kind === 'raices' && ok && q.key) { s.raices[q.key] = 1; ch = true; }
    if (ch) ASAVE(s);
  };
  const letraStat = (s, l) => { const r = s.lst[l] || [0, 0]; return r; };

  /* ======================================================================
     JUEGOS NUEVOS (mecánicas propias)
     ====================================================================== */
  const JUEGOS = [
    // [id, título, icono, descripción, grupo]
    ['letras22', 'Desafío de las 22 letras', 'אב', 'Orden, nombres, formas finales y sonidos: domina el alfabeto contra el reloj.', 'Alfabeto y lectura'],
    ['escalera', 'Escalera de letras', '⇡', 'Sube diez peldaños: letras, parecidas, finales, nikud y palabras. Tres vidas.', 'Alfabeto y lectura'],
    ['escuchaste', '¿Qué palabra escuchaste?', '👂', 'Distingue palabras parecidas solo por el oído.', 'Alfabeto y lectura'],
    ['memoria', 'Memoria hebrea', '▦', 'Encuentra parejas: elige el tablero (6, 8 o 10 parejas) y el tipo de tarjetas.', 'Vocabulario'],
    ['parejas', 'Une las parejas', '⇄', 'Arrastra cada tarjeta a su pareja (o tócalas): letras, palabras, raíces y verbos.', 'Vocabulario'],
    ['bingo', 'Bingo hebreo', '▩', 'Marca en tu cartón lo que se anuncia. ¡Completa una línea!', 'Vocabulario'],
    ['adivina', 'Adivina la palabra', '?', 'Pistas progresivas: letras, primera letra, categoría, significado y versículo.', 'Vocabulario'],
    ['traductor', 'Traductor desafío', '⇆', 'Del hebreo al español y del español al hebreo, palabras y frases.', 'Vocabulario'],
    ['carrera', 'Carrera de vocabulario', '⏱', 'Rondas de rapidez, con o sin reloj, contra tu récord.', 'Vocabulario'],
    ['caza', 'Caza de raíces', 'שׁ', 'Encuentra todas las palabras de una misma raíz.', 'Raíces y verbos'],
    ['verbolab', 'Laboratorio de verbos', 'פ', 'Binyán, forma, persona y conjugación con formas reales de PEALIM.', 'Raíces y verbos'],
    ['detective', 'Detective bíblico', '🔍', 'En un versículo de la Torá, encuentra los verbos, sustantivos, prefijos o sufijos.', 'Torá y gramática'],
    ['supera', 'Supera al Moreh', '✦', 'Preguntas cada vez más difíciles. El Moreh da pistas y explica. Tres vidas.', 'Desafíos']
  ];
  const TITULO = id => (JUEGOS.find(j => j[0] === id) || [0, (typeof JUEGOS_T !== 'undefined' && JUEGOS_T[id]) || id])[1];
  let G2 = null;
  const top2 = (t, back) => B.top(esc(t), { back: back || 'juegos' });
  function fin2(id, score, ok, n, extra, back) {
    const s = AS(); const j = s.j2[id] = s.j2[id] || { plays: 0, best: 0, ok: 0, n: 0 };
    const rec = score > j.best; j.plays++; j.best = Math.max(j.best, score); j.ok += ok; j.n += n; j.last = Date.now();
    if (G2 && G2.diario) { const d = s.diario[today()] = s.diario[today()] || {}; d[G2.diario] = 1; }
    ASAVE(s); gain(Math.max(5, Math.round(score / 10)));
    if (EXT.moreh && n && ok / n >= .8) EXT.moreh.celebrate('¡Excelente! ' + ok + ' de ' + n + '.');
    const back2 = G2 && G2.diario ? 'desafio-diario' : (back || 'juegos');
    B.view().innerHTML = top2(TITULO(id), back2) + '<div class="wrap ah"><div class="ah-end"><p class="ah-score">' + (n ? ok + ' / ' + n : score) + '</p><p>' + score + ' puntos' + (rec ? ' · <b class="ah-rec">¡nuevo récord personal!</b>' : ' · récord: ' + j.best) + '</p>' + (extra || '') +
      '<div class="btns"><a class="btn solid" href="#juego2-' + id + '" data-act="ac2-otra" data-id="' + id + '">Jugar otra vez</a><a class="btn" href="#' + back2 + '">Volver</a></div></div></div>';
    G2 = Object.assign(G2 || {}, { done: true });
  }
  const opts4 = (ok, pool, key) => shuffle([ok].concat(shuffle(pool.filter(x => (key ? key(x) : x) !== (key ? key(ok) : ok))).slice(0, 3)));
  const hdr2 = (txt, right) => '<div class="ah-top"><b>' + txt + '</b><span>' + (right || '') + '</span></div>';
  const guia = (expr) => EXT.moreh ? '<div class="ah-guide">' + EXT.moreh.avatar(44, '', expr || 'atento', false) + '</div>' : '';
  const reportar = ctx => '<button class="chip ac2-rep" data-act="ac2-reportar" data-c="' + esc(ctx) + '">Reportar un error</button>';

  /* ---- 1. Desafío de las 22 letras ---- */
  async function jLetras22() {
    const Ls = (await LETRAS()); const base22 = Ls.slice(0, 22), fin = Ls.slice(22);
    G2 = { id: 'letras22', fase: 0, t0: Date.now(), err: 0, n: 0, ok: 0, next: 0, sel: [], diario: G2 && G2.diarioNext };
    G2.orden = shuffle(base22.map(x => x.he)); G2.base = base22; G2.fin = fin;
    pintaL22();
  }
  function pintaL22() {
    const g = G2; const fases = ['Ordena el alef-bet', 'Nombres', 'Formas finales', 'Sonidos']; let body = '';
    if (g.fase === 0) body = '<p class="ah-prompt">Toca las 22 letras en el orden del alef-bet: primero Álef, luego Bet, Guímel… hasta Tav.</p><div class="ac2-seq he" lang="he" dir="rtl">' + (g.base.slice(0, g.next).map(x => '<span>' + x.he + '</span>').join('') || '<span class="muted">—</span>') + '</div><div class="ac2-grid22 he" lang="he" dir="rtl">' + g.orden.map((h, i) => '<button class="ah-tile" data-act="ac2-l22o" data-h="' + h + '"' + (g.base.slice(0, g.next).some(x => x.he === h) ? ' disabled' : '') + '>' + h + '</button>').join('') + '</div>';
    else if (g.q) body = '<p class="ah-prompt">' + g.q.prompt + '</p>' + (g.q.big ? '<p class="he ah-big" lang="he">' + esc(g.q.big) + '</p>' : '') + '<div class="ah-opts' + (g.q.heOpts ? ' he-opts' : '') + '">' + g.q.opts.map((o, i) => '<button class="ah-opt' + (g.q.heOpts ? ' he" lang="he' : '') + '" data-act="ac2-l22q" data-i="' + i + '">' + esc(o) + '</button>').join('') + '</div><div id="ah-fb"></div>';
    B.view().innerHTML = top2('Desafío de las 22 letras') + '<div class="wrap ah">' + hdr2('Fase ' + (g.fase + 1) + ' de 4 · ' + fases[g.fase], '⏱ ' + Math.round((Date.now() - g.t0) / 1000) + ' s · errores: ' + g.err) + '<div class="ah-card-q">' + guia() + body + '</div></div>';
  }
  function nuevaL22() {
    const g = G2;
    if (g.fase === 1) { const l = pick(g.base); const o = opts4(l, g.base, x => x.he); g.q = { prompt: '¿Cuál es la letra <b>' + esc(l.tr) + '</b>?', opts: o.map(x => x.he), ok: o.indexOf(l), heOpts: true, exp: l.tr + ': ' + l.he + ' — ' + l.snd }; }
    if (g.fase === 2) { const f = pick(g.fin); const o = opts4(f, g.fin, x => x.he); const nf = f.tr.replace(' final', ''); g.q = { prompt: '¿Cuál es la forma final de <b>' + esc(nf) + '</b>?', opts: o.map(x => x.he), ok: o.indexOf(f), heOpts: true, exp: f.snd }; }
    if (g.fase === 3) { const l = pick(g.base.filter(x => x.es && !/muda/.test(x.es))); const o = opts4(l, g.base, x => x.es); g.q = { prompt: '¿Qué letra suena «' + esc(l.es) + '»?', opts: o.map(x => x.he), ok: o.indexOf(l), heOpts: true, exp: l.tr + ' (' + l.he + '): ' + l.snd }; }
    g.qi = (g.qi || 0) + 1; pintaL22();
  }

  /* ---- 2. Escalera de letras ---- */
  async function jEscalera() { await base(); G2 = { id: 'escalera', paso: 0, vidas: 3, score: 0, ok: 0, n: 0, diario: G2 && G2.diarioNext }; await nuevaEsc(); }
  async function nuevaEsc() {
    const g = G2; const p = g.paso; const GEN = A().GEN; let q;
    if (p < 2) q = await GEN.letra(1); else if (p < 4) q = await GEN.letra(2); else if (p < 5) q = await GEN.letra(3); else if (p < 7) q = await GEN.nikud(p < 6 ? 1 : 2); else q = await GEN.significa(p - 6);
    g.q = q; g.answered = false; pintaEsc();
  }
  function pintaEsc() {
    const g = G2, q = g.q;
    const esc10 = '<div class="ac2-ladder">' + Array.from({ length: 10 }, (_, i) => '<i class="' + (i < g.paso ? 'ok' : i === g.paso ? 'cur' : '') + '">' + (i + 1) + '</i>').reverse().join('') + '</div>';
    B.view().innerHTML = top2('Escalera de letras') + '<div class="wrap ah">' + hdr2('Peldaño ' + (g.paso + 1) + ' de 10', '❤'.repeat(g.vidas) + '♡'.repeat(3 - g.vidas) + ' · ' + g.score + ' pts') + '<div class="ac2-two">' + esc10 + '<div class="ah-card-q">' + guia() +
      '<p class="ah-prompt">' + q.prompt + '</p>' + (q.big ? '<p class="he ah-big" lang="he">' + esc(q.big) + '</p>' : '') + (q.sub ? '<p class="ah-sub">' + q.sub + '</p>' : '') +
      '<div class="ah-opts' + (q.opts.every(o => o.he) ? ' he-opts' : '') + '">' + q.opts.map((o, i) => '<button class="ah-opt' + (o.he ? ' he' : '') + '"' + (o.he ? ' lang="he"' : '') + ' data-act="ac2-escq" data-i="' + i + '">' + esc(o.label) + '</button>').join('') + '</div><div id="ah-fb"></div></div></div></div>';
  }

  /* ---- 3. ¿Qué palabra escuchaste? ---- */
  async function jEscuchaste() {
    const D = await base(); G2 = { id: 'escuchaste', i: 0, n: 10, ok: 0, score: 0, diario: G2 && G2.diarioNext };
    G2.pool = D.words.filter(w => w.n >= 30 && cons(w.he).length >= 3 && cons(w.he).length <= 5); nuevaEscu();
  }
  function parecidas(w, pool) {
    const c = plain(w.he); const sc = x => { const d = plain(x.he); let s = 0; for (let i = 0; i < Math.min(c.length, d.length); i++) if (c[i] === d[i]) s++; return s - Math.abs(c.length - d.length); };
    return shuffle(pool.filter(x => plain(x.he) !== c)).sort((a, b) => sc(b) - sc(a)).slice(0, 3);
  }
  function nuevaEscu() {
    const g = G2; if (g.i >= g.n) return fin2('escuchaste', g.score, g.ok, g.n);
    const w = pick(g.pool); const o = shuffle([w].concat(parecidas(w, g.pool))); g.q = { w, o, ok: o.indexOf(w) }; g.i++; g.answered = false;
    B.view().innerHTML = top2('¿Qué palabra escuchaste?') + '<div class="wrap ah">' + hdr2(g.i + ' / ' + g.n, g.score + ' pts') + '<div class="ah-card-q">' + guia() + vozAviso() +
      '<p class="ah-prompt">Escucha y elige la palabra. Las opciones se parecen: atención a cada sonido.</p><div class="btns" style="justify-content:center"><button class="btn solid" data-act="ac2-escu-oir">🔊 Escuchar</button><button class="btn" data-act="ac2-escu-lento">🐢 Más despacio</button></div>' +
      (hayVoz() ? '' : '<p class="ah-sub">Sin voz hebrea: lee la transliteración <b>' + esc(w.tr) + '</b> y elige la palabra.</p>') +
      '<div class="ah-opts he-opts">' + o.map((x, i) => '<button class="ah-opt he" lang="he" data-act="ac2-escu" data-i="' + i + '">' + esc(x.he) + '</button>').join('') + '</div><div id="ah-fb"></div></div></div>';
    setTimeout(() => say(w.he, .8), 350);
  }

  /* ---- 4. Memoria (tamaños y modos) ---- */
  async function jMemoria(p) {
    const tam = +(p[2] || 0), modo = p[3] || '';
    if (!tam || !modo) {
      B.view().innerHTML = top2('Memoria hebrea') + '<div class="wrap ah-home"><p style="margin-top:12px">Elige el tamaño del tablero y el tipo de tarjetas.</p><div class="ac2-choose">' +
        [[6, 'Pequeño · 6 parejas'], [8, 'Mediano · 8 parejas'], [10, 'Grande · 10 parejas']].map(([n, t]) => '<div><h4>' + t + '</h4><div class="chips">' + [['letra', 'Letra y nombre'], ['palabra', 'Palabra y traducción'], ['verbo', 'Verbo y significado'], ['raiz', 'Raíz y familia'], ['nikud', 'Nikud y sonido']].map(([m, mt]) => '<a class="chip" href="#juego2-memoria-' + n + '-' + m + '">' + mt + '</a>').join('') + '</div></div>').join('') + '</div></div>';
      return;
    }
    const D = await base(); let pairs = [];
    if (modo === 'letra') pairs = shuffle((await LETRAS())).slice(0, tam).map(l => [l.he, l.tr, true]);
    if (modo === 'palabra') pairs = shuffle(D.words.filter(w => w.n >= 60)).filter((w, i, a) => a.findIndex(x => x.es === w.es) === i).slice(0, tam).map(w => [w.he, w.es, true]);
    if (modo === 'verbo') pairs = shuffle(D.PI.filter(v => v.n >= 80 && v.es)).filter((w, i, a) => a.findIndex(x => x.es === w.es) === i).slice(0, tam).map(v => [v.he, v.es.split(',')[0], true]);
    if (modo === 'raiz') { const R = Object.entries(D.RA || {}).filter(([r, ks]) => r.length === 3 && ks.some(k => D.LX[k] && D.LX[k][3] && plain(D.LX[k][0]) !== r && !/^n-pr/.test(D.LX[k][2]))); pairs = shuffle(R).slice(0, tam).map(([r, ks]) => { const k = ks.find(k => D.LX[k] && D.LX[k][3] && plain(D.LX[k][0]) !== r && !/^n-pr/.test(D.LX[k][2])); return [r.split('').join('־'), D.LX[k][0], true, true]; }); }
    if (modo === 'nikud') pairs = shuffle((await VOCALES()).filter(v => v.he && v.es)).filter((v, i, a) => a.findIndex(x => x.he === v.he) === i).slice(0, tam).map(v => [v.he, v.tr + ' · «' + v.es + '»', true]);
    pairs = pairs.slice(0, tam);
    const cards = shuffle(pairs.flatMap((p, i) => [[p[0], i, true], [p[1], i, !!p[3]]]));
    G2 = { id: 'memoria', cards, open: [], found: [], tries: 0, t0: Date.now(), n: pairs.length, modo, tam, diario: G2 && G2.diarioNext };
    pintaMem();
  }
  function pintaMem() {
    const g = G2; const cols = g.cards.length <= 12 ? 3 : 4;
    B.view().innerHTML = top2('Memoria hebrea', 'juego2-memoria') + '<div class="wrap ah">' + hdr2(g.found.length + ' de ' + g.n + ' parejas', 'intentos: ' + g.tries) + '<div class="ac2-mem" style="--c:' + cols + '">' + g.cards.map((c, i) => '<button class="ac2-mc' + (g.found.includes(c[1]) ? ' found' : '') + (g.open.includes(i) ? ' open' : '') + '" data-act="ac2-mem" data-i="' + i + '"><span' + (c[2] ? ' class="he" lang="he"' : '') + '>' + esc(c[0]) + '</span></button>').join('') + '</div></div>';
  }

  /* ---- 5. Une las parejas (arrastrar y soltar, o tocar) ---- */
  async function jParejas(p) {
    const modo = p[2] || ''; const D = await base();
    if (!modo) { B.view().innerHTML = top2('Une las parejas') + '<div class="wrap ah-home"><p style="margin-top:12px">Arrastra cada tarjeta de la derecha sobre su pareja, o toca una y luego la otra.</p><div class="chips">' + [['letra', 'Letra y nombre'], ['palabra', 'Palabra y significado'], ['raiz', 'Raíz y derivado'], ['verbo', 'Verbo y persona'], ['frase', 'Hebreo y español (frases)']].map(([m, t]) => '<a class="chip" href="#juego2-parejas-' + m + '">' + t + '</a>').join('') + '</div></div>'; return; }
    G2 = { id: 'parejas', modo, ronda: 0, rondas: 3, ok: 0, n: 0, err: 0, diario: G2 && G2.diarioNext }; await rondaPar();
  }
  async function rondaPar() {
    const g = G2; const D = await base(); let pairs = [];
    if (g.modo === 'letra') pairs = shuffle(await LETRAS()).slice(0, 5).map(l => [l.he, l.tr]);
    if (g.modo === 'palabra') pairs = shuffle(D.words.filter(w => w.n >= 50)).filter((w, i, a) => a.findIndex(x => x.es === w.es) === i).slice(0, 5).map(w => [w.he, w.es]);
    if (g.modo === 'raiz') { const okK = (k, r) => D.LX[k] && D.LX[k][3] && D.LX[k][5] >= 15 && plain(D.LX[k][0]) !== r && !/^n-pr/.test(D.LX[k][2]); const R = shuffle(Object.entries(D.RA || {}).filter(([r, ks]) => r.length === 3 && ks.some(k => okK(k, r)))).slice(0, 5); pairs = R.map(([r, ks]) => { const k = ks.find(k => okK(k, r)); return [D.LX[k][0], r.split('').join('־'), D.LX[k][3].split(/[;,(]/)[0].trim()]; }); g.rtlR = true; }
    if (g.modo === 'verbo') { for (let t = 0; t < 10 && pairs.length < 5; t++) { const v = pick(D.PI.filter(x => x.n >= 150)); const F = await verbo(v.id); const cs = shuffle(Object.keys(F).filter(c => /^q(p(1cs|2ms|3ms|3fs|1cp|2mp|3cp)|i(1cs|3ms|1cp|3mp|2mp))$/.test(c) && F[c][0])); const used = new Set(pairs.map(x => x[1])); for (const c of cs) { const pr = PERS[c.slice(2, 5)]; if (pr && !used.has(pr)) { pairs.push([F[c][0][0], pr]); used.add(pr); if (pairs.length >= 5) break; } } } g.hint = 'Formas del Qal; une cada una con su sujeto.'; }
    if (g.modo === 'frase') { const E = (await biblioteca()).registros.filter(r => r.cat === 'expresiones' && r.he); pairs = shuffle(E).slice(0, 5).map(r => [r.he, (r.directa.match(/«([^»]+)»/) || [0, r.t])[1]]); }
    g.pairs = pairs; g.right = shuffle(pairs.map((p, i) => i)); g.done = []; g.sel = null; g.ronda++; pintaPar();
  }
  function pintaPar() {
    const g = G2; const heR = g.modo === 'raiz';
    B.view().innerHTML = top2('Une las parejas', 'juego2-parejas') + '<div class="wrap ah">' + hdr2('Ronda ' + g.ronda + ' de ' + g.rondas, 'aciertos: ' + g.ok + ' · errores: ' + g.err) + (g.hint ? '<p class="ah-sub">' + esc(g.hint) + '</p>' : '') +
      '<div class="ac2-pairs"><div>' + g.pairs.map((p, i) => '<div class="ac2-drop' + (g.done.includes(i) ? ' done' : '') + '" data-i="' + i + '"><span class="he" lang="he">' + esc(p[0]) + '</span>' + (p[2] ? '<em>«' + esc(p[2]) + '»</em>' : '') + (g.done.includes(i) ? '<small' + (heR ? ' class="he" lang="he"' : '') + '>' + esc(p[1]) + '</small>' : '') + '</div>').join('') + '</div>' +
      '<div>' + g.right.filter(i => !g.done.includes(i)).map(i => '<button class="ac2-drag' + (g.sel === i ? ' sel' : '') + (heR ? ' he' : '') + '"' + (heR ? ' lang="he"' : '') + ' data-act="ac2-par-sel" data-i="' + i + '">' + esc(g.pairs[i][1]) + '</button>').join('') + '</div></div><div id="ah-fb"></div></div>';
    dragInit();
  }
  function dragInit() {
    document.querySelectorAll('.ac2-drag').forEach(el => {
      el.addEventListener('pointerdown', ev => {
        if (ev.button > 0) return; const i = +el.dataset.i; let moved = false; const sx = ev.clientX, sy = ev.clientY; const ghost = el.cloneNode(true); ghost.classList.add('ghost');
        const move = e => { if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) { moved = true; document.body.appendChild(ghost); el.classList.add('dragging'); } if (moved) { ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; document.querySelectorAll('.ac2-drop').forEach(d => { const r = d.getBoundingClientRect(); d.classList.toggle('over', e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom); }); e.preventDefault(); } };
        const up = e => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); ghost.remove(); el.classList.remove('dragging'); if (!moved) return; const d = [...document.querySelectorAll('.ac2-drop')].find(d => d.classList.contains('over')); document.querySelectorAll('.ac2-drop').forEach(x => x.classList.remove('over')); if (d) emparejar(i, +d.dataset.i); };
        window.addEventListener('pointermove', move, { passive: false }); window.addEventListener('pointerup', up);
      });
    });
    document.querySelectorAll('.ac2-drop').forEach(d => d.addEventListener('click', () => { if (G2 && G2.sel != null) emparejar(G2.sel, +d.dataset.i); }));
  }
  function emparejar(i, j) {
    const g = G2; if (g.done.includes(j)) return; g.n++;
    if (i === j) { g.done.push(i); g.ok++; g.sel = null; if (navigator.vibrate) navigator.vibrate(15); }
    else { g.err++; g.sel = null; B.toast('No es su pareja: ' + g.pairs[j][0] + ' ≠ ' + g.pairs[i][1]); }
    if (g.done.length === g.pairs.length) { if (g.ronda >= g.rondas) return fin2('parejas', Math.max(0, g.ok * 10 - g.err * 3), g.ok, g.ok + g.err); return rondaPar(); }
    pintaPar();
  }

  /* ---- 6. Bingo hebreo ---- */
  async function jBingo(p) {
    const modo = p[2] || ''; if (!modo) { B.view().innerHTML = top2('Bingo hebreo') + '<div class="wrap ah-home"><p style="margin-top:12px">Se anuncia una pista; si está en tu cartón, márcala. Si no está, toca «No está». Completa una fila, una columna o una diagonal.</p><div class="chips"><a class="chip" href="#juego2-bingo-letras">Cartón de letras</a><a class="chip" href="#juego2-bingo-palabras">Cartón de palabras</a></div></div>'; return; }
    const D = await base(); let items;
    if (modo === 'letras') items = (await LETRAS()).slice(0, 22).map(l => ({ he: l.he, pista: 'la letra ' + l.tr, say: l.name }));
    else items = shuffle(D.words.filter(w => w.n >= 80)).filter((w, i, a) => a.findIndex(x => x.es === w.es) === i).slice(0, 30).map(w => ({ he: w.he, pista: '«' + w.es + '»', say: w.he }));
    const board = shuffle(items).slice(0, 16); const calls = shuffle(board.concat(shuffle(items.filter(x => !board.includes(x))).slice(0, 6)));
    G2 = { id: 'bingo', modo, board, calls, ci: 0, marks: [], err: 0, ok: 0, diario: G2 && G2.diarioNext }; pintaBingo();
  }
  function lineaBingo(m) { const L = []; for (let r = 0; r < 4; r++) L.push([0, 1, 2, 3].map(c => r * 4 + c)); for (let c = 0; c < 4; c++) L.push([0, 1, 2, 3].map(r => r * 4 + c)); L.push([0, 5, 10, 15], [3, 6, 9, 12]); return L.some(l => l.every(i => m.includes(i))); }
  function pintaBingo() {
    const g = G2; const c = g.calls[g.ci];
    if (!c || lineaBingo(g.marks)) { const win = lineaBingo(g.marks); return fin2('bingo', win ? Math.max(10, 120 - g.ci * 4 - g.err * 5) : g.ok * 3, g.ok, g.ok + g.err, win ? '<p class="ah-rec">¡Bingo! Línea completa con ' + g.ci + ' anuncios.</p>' : '<p>Se acabaron los anuncios sin completar una línea.</p>'); }
    B.view().innerHTML = top2('Bingo hebreo', 'juego2-bingo') + '<div class="wrap ah">' + hdr2('Anuncio ' + (g.ci + 1) + ' de ' + g.calls.length, 'errores: ' + g.err) + '<div class="ac2-call"><small>Se anuncia</small><b>' + esc(c.pista) + '</b><button class="chip" data-act="ac2-bingo-oir">🔊</button></div>' +
      '<div class="ac2-bingo he" lang="he" dir="rtl">' + g.board.map((x, i) => '<button class="' + (g.marks.includes(i) ? 'on' : '') + '" data-act="ac2-bingo" data-i="' + i + '">' + esc(x.he) + '</button>').join('') + '</div><div class="btns" style="justify-content:center"><button class="btn" data-act="ac2-bingo-no">No está en mi cartón</button></div><div id="ah-fb"></div></div>';
  }

  /* ---- 7. Adivina la palabra ---- */
  async function jAdivina() {
    const D = await base(); G2 = { id: 'adivina', i: 0, n: 5, score: 0, ok: 0, diario: G2 && G2.diarioNext };
    G2.pool = D.words.filter(w => w.n >= 60 && cons(w.he).length >= 2 && cons(w.he).length <= 5); nuevaAdiv();
  }
  const POSN = { v: 'verbo', a: 'adjetivo', 'n-m': 'sustantivo masculino', 'n-f': 'sustantivo femenino', 'n': 'sustantivo' };
  function nuevaAdiv() {
    const g = G2; if (g.i >= g.n) return fin2('adivina', g.score, g.ok, g.n);
    const w = pick(g.pool); const D = A().D(); const L = D.LX[w.k];
    g.w = w; g.pistas = 1; g.escrito = ''; g.i++; g.ref = L[6] || ''; pintaAdiv();
  }
  function pintaAdiv() {
    const g = G2, w = g.w, c = cons(w.he);
    const P = [['Cantidad de letras', c.length + ' letras'], ['Primera letra', '<span class="he" lang="he">' + c[0] + '</span>'], ['Categoría', POSN[w.pos] || POSN[(w.pos || '').split(' ')[0]] || 'palabra'], ['Significado', '«' + esc(w.es) + '»'], ['En el Tanaj', g.ref ? esc(B.refLabel(g.ref)) + ' · aparece ' + w.n + ' veces' : 'aparece ' + w.n + ' veces']];
    const teclas = 'אבגדהוזחטיכלמנסעפצקרשתךםןףץ'.split('');
    B.view().innerHTML = top2('Adivina la palabra') + '<div class="wrap ah">' + hdr2('Palabra ' + g.i + ' de ' + g.n, g.score + ' pts') + '<div class="ah-card-q">' + guia() +
      '<ol class="ac2-pistas">' + P.slice(0, g.pistas).map(p => '<li><small>' + p[0] + '</small><b>' + p[1] + '</b></li>').join('') + '</ol>' +
      '<div class="ah-slot he" lang="he" dir="rtl">' + (g.escrito || '&nbsp;') + '</div><div class="ac2-teclado he" lang="he" dir="rtl">' + teclas.map(t => '<button data-act="ac2-adv-t" data-t="' + t + '">' + t + '</button>').join('') + '<button class="wide" data-act="ac2-adv-borra">⌫</button></div>' +
      '<div class="btns"><button class="btn solid" data-act="ac2-adv-ok">Comprobar</button>' + (g.pistas < 5 ? '<button class="btn" data-act="ac2-adv-pista">Otra pista (−10)</button>' : '') + '<button class="btn" data-act="ac2-adv-rinde">Me rindo</button></div><p class="ah-sub">Escribe las consonantes (sin vocales). Cuantas menos pistas uses, más puntos.</p><div id="ah-fb"></div></div></div>';
  }

  /* ---- 8. Traductor desafío ---- */
  async function jTraductor() {
    const D = await base(); const E = (await biblioteca()).registros.filter(r => r.cat === 'expresiones' && r.he);
    G2 = { id: 'traductor', i: 0, n: 12, ok: 0, score: 0, E, pool: D.words.filter(w => w.n >= 40).filter((w, i, a) => a.findIndex(x => x.es === w.es) === i), diario: G2 && G2.diarioNext }; nuevaTrad();
  }
  function nuevaTrad() {
    const g = G2; if (g.i >= g.n) return fin2('traductor', g.score, g.ok, g.n);
    const tipo = ['he-es', 'es-he', 'frase'][g.i % 3]; g.i++;
    if (tipo === 'frase' && g.E.length >= 4) { const r = pick(g.E); const tr = x => (x.directa.match(/«([^»]+)»/) || [0, x.t.replace(/\s*\(.*\)/, '')])[1]; const o = opts4(r, g.E, tr); g.q = { prompt: 'Traduce la expresión', big: r.he, opts: o.map(tr), ok: o.indexOf(r), exp: r.he + ' — ' + r.directa, heOpts: false }; }
    else if (tipo === 'es-he') { const w = pick(g.pool); const o = opts4(w, g.pool, x => x.es); g.q = { prompt: '¿Cómo se dice <b>«' + esc(w.es) + '»</b> en hebreo bíblico?', opts: o.map(x => x.he), ok: o.indexOf(w), exp: w.he + ' (' + w.tr + ') = «' + w.es + '».', heOpts: true }; }
    else { const w = pick(g.pool); const o = opts4(w, g.pool, x => x.es); g.q = { prompt: 'Traduce al español', big: w.he, opts: o.map(x => x.es), ok: o.indexOf(w), exp: w.he + ' (' + w.tr + ') = «' + w.es + '».', heOpts: false }; }
    g.answered = false; const q = g.q;
    B.view().innerHTML = top2('Traductor desafío') + '<div class="wrap ah">' + hdr2(g.i + ' / ' + g.n + ' · ' + { 'he-es': 'hebreo → español', 'es-he': 'español → hebreo', frase: 'frase' }[tipo], g.score + ' pts') + '<div class="ah-card-q">' + guia() + '<p class="ah-prompt">' + q.prompt + '</p>' + (q.big ? '<p class="he ah-big" lang="he">' + esc(q.big) + '</p>' : '') +
      '<div class="ah-opts' + (q.heOpts ? ' he-opts' : '') + '">' + q.opts.map((o, i) => '<button class="ah-opt' + (q.heOpts ? ' he" lang="he' : '') + '" data-act="ac2-std" data-i="' + i + '">' + esc(o) + '</button>').join('') + '</div><div id="ah-fb"></div></div></div>';
  }

  /* ---- 9. Carrera de vocabulario (con o sin reloj) ---- */
  function jCarrera() {
    const rec = (A().ST().record || 0);
    B.view().innerHTML = top2('Carrera de vocabulario') + '<div class="wrap ah-home"><p style="margin-top:12px">Aparecen palabras hebreas: elige su significado lo más rápido que puedas. La dificultad sube con tus aciertos. Récord con reloj: <b>' + rec + '</b> puntos.</p><div class="btns"><button class="btn solid" data-act="ac2-carrera" data-t="1">Con reloj (60 segundos)</button><button class="btn" data-act="ac2-carrera" data-t="0">Sin reloj (20 palabras)</button></div></div>';
  }

  /* ---- 10. Caza de raíces ---- */
  async function jCaza() { await base(); G2 = { id: 'caza', i: 0, n: 5, ok: 0, score: 0, diario: G2 && G2.diarioNext }; nuevaCaza(); }
  function nuevaCaza() {
    const g = G2; if (g.i >= g.n) return fin2('caza', g.score, g.ok, g.n);
    const D = A().D(); const fam = (r, ks) => ks.filter(k => D.LX[k] && D.LX[k][3] && !/^n-pr/.test(D.LX[k][2]));
    const R = Object.entries(D.RA || {}).filter(([r, ks]) => r.length === 3 && fam(r, ks).length >= 3);
    const [r, ks] = pick(R); const F = shuffle(fam(r, ks)).slice(0, Math.min(4, fam(r, ks).length));
    const otros = shuffle(D.words.filter(w => w.root && plain(w.root) !== r && plain(w.root).length === 3 && [...r].some(c => plain(w.root).includes(c)))).slice(0, 8 - F.length);
    const items = shuffle(F.map(k => ({ k, he: D.LX[k][0], es: D.LX[k][3].split(/[;(]/)[0], ok: true })).concat(otros.map(w => ({ k: w.k, he: w.he, es: w.es, ok: false, root: plain(w.root) }))));
    g.r = r; g.items = items; g.sel = []; g.i++; g.answered = false;
    B.view().innerHTML = top2('Caza de raíces') + '<div class="wrap ah">' + hdr2('Ronda ' + g.i + ' de ' + g.n, g.score + ' pts') + '<div class="ah-card-q">' + guia() + '<p class="ah-prompt">Toca todas las palabras que vienen de esta raíz:</p><p class="he ah-big" lang="he">' + r.split('').join('־') + '</p>' +
      '<div class="ac2-caza">' + items.map((it, i) => '<button data-act="ac2-caza" data-i="' + i + '"><span class="he" lang="he">' + esc(it.he) + '</span><small>«' + esc(it.es) + '»</small></button>').join('') + '</div><div class="btns"><button class="btn solid" data-act="ac2-caza-ok">Comprobar</button></div><div id="ah-fb"></div></div></div>';
  }

  /* ---- 11. Laboratorio de verbos ---- */
  const VC = {};
  async function verbo(id) { const i = +id % 8; if (!VC[i]) VC[i] = await B.getJSON('pealim/p' + i + '.json'); return (VC[i][id] || {}).f || {}; }
  async function jVerbolab() { await base(); G2 = { id: 'verbolab', i: 0, n: 10, ok: 0, score: 0, diario: G2 && G2.diarioNext }; await nuevaVL(); }
  async function nuevaVL() {
    const g = G2; if (g.i >= g.n) return fin2('verbolab', g.score, g.ok, g.n);
    const D = A().D(); let q = null;
    for (let t = 0; t < 12 && !q; t++) {
      const v = pick(D.PI.filter(x => !x.arc && x.n >= 40)); const F = await verbo(v.id); const codes = Object.keys(F).filter(c => /^[qNphHtP][piwqv][123][mfc][sp]$/.test(c) && F[c][0]); if (codes.length < 4) continue;
      const c = pick(codes); const f = F[c][0]; const tipo = ['binyan', 'forma', 'persona', 'completa'][g.i % 4];
      const head = '<span class="ac2-vhead"><bdi class="he" lang="he">' + esc(v.he) + '</bdi> <span>«' + esc((v.es || '').split(',')[0]) + '»</span> <small>raíz <bdi class="he" lang="he">' + esc(v.r) + '</bdi></small></span>';
      if (tipo === 'binyan') { const sts = [...new Set(codes.map(x => x[0]))]; const ok = STEMS[c[0]]; const o = shuffle([ok].concat(shuffle(Object.values(STEMS).filter(x => x !== ok)).slice(0, 3))); q = { prompt: head + '<br>¿En qué binyán está esta forma?', big: f[0], opts: o, ok: o.indexOf(ok), binyan: ok, exp: f[0] + ': ' + ok + ', ' + FORMAS[c[1]] + ', ' + PERS[c.slice(2)] + '. Aparece ' + f[1] + ' veces (primera: ' + B.refLabel(f[2]) + ').' + (sts.length === 1 ? '' : '') }; }
      else if (tipo === 'forma') { const ok = FORMAS[c[1]]; const o = shuffle([ok].concat(shuffle(['p', 'i', 'w', 'q', 'v'].map(x => FORMAS[x]).filter(x => x !== ok)).slice(0, 3))); q = { prompt: head + '<br>¿Qué forma verbal es?', big: f[0], opts: o, ok: o.indexOf(ok), exp: f[0] + ': ' + STEMS[c[0]] + ', ' + ok + ', ' + PERS[c.slice(2)] + ' (' + B.refLabel(f[2]) + ').' }; }
      else if (tipo === 'persona') { const ok = PERS[c.slice(2)]; if (!ok) continue; const o = shuffle(persOpts(c.slice(2), c[1])); q = { prompt: head + '<br>¿Quién es el sujeto?', big: f[0], opts: o, ok: o.indexOf(ok), exp: f[0] + ': ' + STEMS[c[0]] + ', ' + FORMAS[c[1]] + ', ' + ok + ' (' + B.refLabel(f[2]) + ').' }; }
      else { const same = codes.filter(x => x[0] === c[0] && x[1] === c[1] && x !== c && F[x][0][0] !== f[0]); if (same.length < 3) continue; const o = shuffle([f[0]].concat(shuffle(same).slice(0, 3).map(x => F[x][0][0]))); q = { prompt: head + '<br>Completa la conjugación: ' + STEMS[c[0]] + ', ' + FORMAS[c[1]] + ', <b>' + PERS[c.slice(2)] + '</b>', opts: o, ok: o.indexOf(f[0]), he: true, exp: 'Forma documentada: ' + f[0] + ' (' + f[1] + ' veces; primera en ' + B.refLabel(f[2]) + ').' }; }
      if (q) q.link = 'pealim-' + v.id;
    }
    g.q = q; g.i++; g.answered = false;
    B.view().innerHTML = top2('Laboratorio de verbos') + '<div class="wrap ah">' + hdr2(g.i + ' / ' + g.n, g.score + ' pts') + '<div class="ah-card-q">' + guia() + '<p class="ah-prompt">' + q.prompt + '</p>' + (q.big ? '<p class="he ah-big" lang="he">' + esc(q.big) + '</p>' : '') +
      '<div class="ah-opts' + (q.he ? ' he-opts' : '') + '">' + q.opts.map((o, i) => '<button class="ah-opt' + (q.he ? ' he" lang="he' : '') + '" data-act="ac2-std" data-i="' + i + '">' + esc(o) + '</button>').join('') + '</div><div id="ah-fb"></div></div></div>';
  }

  /* ---- 12. Detective bíblico ---- */
  const TAREAS = [
    ['verbos', 'todos los verbos', s => s.some(x => x[0] === 'V')],
    ['sustantivos', 'todos los sustantivos comunes', s => s.some(x => /^Nc/.test(x))],
    ['prefijos', 'las palabras que llevan un prefijo (וְ, preposición o artículo)', s => s.length > 1 && /^(C|R|Td)/.test(s[0])],
    ['sufijos', 'las palabras que llevan un sufijo pronominal', s => s.some(x => /^Sp/.test(x))],
    ['articulo', 'las palabras con artículo definido («el, la»)', s => s.includes('Td') || s.includes('Rd')]
  ];
  async function jDetective(diarioVerso) {
    G2 = { id: 'detective', i: 0, n: 5, ok: 0, score: 0, diario: G2 && G2.diarioNext }; await nuevaDet();
  }
  async function nuevaDet() {
    const g = G2; if (g.i >= g.n) return fin2('detective', g.score, g.ok, g.n);
    let ws = null, ref = '', T = null;
    for (let t = 0; t < 30; t++) {
      const b = pick(TORA); const M = await morph(b); const k = pick(Object.keys(M)); const v = M[k].filter(w => w[2] && w[2][0] === 'H');
      if (v.length < 5 || v.length > 12) continue; T = TAREAS[g.i % TAREAS.length]; const hits = v.filter(w => T[2](segsOf(w[2]))).length;
      if (hits < 1 || hits > v.length - 2) continue; ws = v; ref = b + ' ' + k; break;
    }
    if (!ws) { g.i++; return nuevaDet(); }
    g.ws = ws; g.ref = ref; g.T = T; g.sel = []; g.i++; g.answered = false;
    B.view().innerHTML = top2('Detective bíblico') + '<div class="wrap ah">' + hdr2('Caso ' + g.i + ' de ' + g.n, g.score + ' pts') + '<div class="ah-card-q">' + guia() + '<p class="ah-prompt">En <b>' + esc(B.refLabel(ref)) + '</b>, toca ' + T[1] + '.</p>' +
      '<div class="ac2-verso he" lang="he" dir="rtl">' + ws.map((w, i) => '<button data-act="ac2-det" data-i="' + i + '">' + esc(noTeam(w[0])) + '</button>').join(' ') + '</div><div class="btns"><button class="btn solid" data-act="ac2-det-ok">Comprobar</button></div><div id="ah-fb"></div></div></div>';
  }

  /* ---- 13. Supera al Moreh ---- */
  async function jSupera() { await base(); G2 = { id: 'supera', i: 0, n: 12, vidas: 3, ok: 0, score: 0, diario: G2 && G2.diarioNext }; await nuevaSup(); }
  async function nuevaSup() {
    const g = G2; if (g.i >= g.n || g.vidas <= 0) return fin2('supera', g.score, g.ok, g.i, g.vidas > 0 ? '<p class="ah-rec">¡Superaste al Moreh en las ' + g.n + ' preguntas!</p>' : '<p>El Moreh ganó esta vez. Revisa las explicaciones y vuelve a intentarlo.</p>');
    const lvl = 1 + Math.floor(g.i / 4); const P = await pdata();
    const gens = lvl === 1 ? ['letra', 'significa', 'nikud'] : lvl === 2 ? ['raiz', 'significa', 'gram-articulo', 'gram-numero', 'error'] : ['conjuga', 'gram-binyan', 'gram-tiempo', 'gram-persona', 'gram-estado', 'raiz'];
    if ((P.preguntas || []).length) gens.push('propias');
    let q = null; for (let t = 0; t < 4 && !q; t++) { try { q = await A().GEN[pick(gens)](lvl); if (q && q.type !== 'choice') q = null; } catch (e) { q = null; } }
    g.q = q; g.i++; g.answered = false; g.pista = false; g.lvl = lvl;
    const frases = ['Empecemos con algo sencillo.', 'Veamos si conoces esta.', 'Ahora un poco más difícil.', 'Esta requiere atención.', 'Pregunta de nivel avanzado.'];
    B.view().innerHTML = top2('Supera al Moreh') + '<div class="wrap ah">' + hdr2('Pregunta ' + g.i + ' de ' + g.n + ' · nivel ' + lvl, '❤'.repeat(g.vidas) + '♡'.repeat(3 - g.vidas) + ' · ' + g.score + ' pts') +
      '<div class="ah-card-q">' + guia(lvl === 3 ? 'pensativo' : 'sonriente') + '<p class="ac2-moreh-dice">«' + esc(frases[Math.min(frases.length - 1, Math.floor(g.i / 3))]) + '»</p><p class="ah-prompt">' + q.prompt + '</p>' + (q.big ? '<p class="he ah-big" lang="he">' + esc(q.big) + '</p>' : '') + (q.sub ? '<p class="ah-sub">' + q.sub + '</p>' : '') +
      '<div class="ah-opts' + (q.opts.every(o => o.he) ? ' he-opts' : '') + '">' + q.opts.map((o, i) => '<button class="ah-opt' + (o.he ? ' he' : '') + '"' + (o.he ? ' lang="he"' : '') + ' data-act="ac2-std" data-i="' + i + '">' + esc(o.label) + '</button>').join('') + '</div><div class="btns"><button class="btn" data-act="ac2-sup-pista">Pista del Moreh (−5)</button></div><div id="ah-fb"></div></div></div>';
  }

  /* ---- Cuestionario breve (retos del día y clases) ---- */
  async function jQuiz(id, gens, n, title) { await base(); G2 = { id: 'quiz', qid: id, gens, n, i: 0, ok: 0, score: 0, title, diario: G2 && G2.diarioNext }; await nuevaQuiz(); }
  async function nuevaQuiz() {
    const g = G2; if (g.i >= g.n) { JUEGOS_T[g.qid] = g.title; return fin2(g.qid, g.score, g.ok, g.n); }
    let q = null; for (let t = 0; t < 4 && !q; t++) { try { q = await A().GEN[g.gens[g.i % g.gens.length]](1 + Math.floor(g.i / 2)); if (q && q.type !== 'choice') q = null; } catch (e) { q = null; } }
    g.q = q; g.i++; g.answered = false;
    B.view().innerHTML = top2(g.title, g.diario ? 'desafio-diario' : 'juegos') + '<div class="wrap ah">' + hdr2(g.i + ' / ' + g.n, g.score + ' pts') + '<div class="ah-card-q">' + guia() + '<p class="ah-prompt">' + q.prompt + '</p>' + (q.big ? '<p class="he ah-big" lang="he">' + esc(q.big) + '</p>' : '') + (q.sub ? '<p class="ah-sub">' + q.sub + '</p>' : '') +
      '<div class="ah-opts' + (q.opts.every(o => o.he) ? ' he-opts' : '') + '">' + q.opts.map((o, i) => '<button class="ah-opt' + (o.he ? ' he' : '') + '"' + (o.he ? ' lang="he"' : '') + ' data-act="ac2-std" data-i="' + i + '">' + esc(o.label) + '</button>').join('') + '</div><div id="ah-fb"></div></div></div>';
  }
  const JUEGOS_T = { entrena: 'Diferenciar letras parecidas' };

  // respuesta común a los juegos de alternativas propios
  function responde(i) {
    const g = G2; if (!g || g.answered) return; g.answered = true; const q = g.q; const ok = i === q.ok;
    document.querySelectorAll('.ah-opt').forEach((b, j) => { b.disabled = true; if (j === q.ok) b.classList.add('ok'); else if (j === i) b.classList.add('bad'); });
    if (ok) { g.ok++; g.score += 10 + ((g.lvl || 1) - 1) * 5 - (g.pista ? 5 : 0); } else if (g.vidas != null && g.id !== 'escalera') g.vidas--;
    const lab = x => (x && x.label != null ? x.label : x);
    if (A()) { const qq = Object.assign({}, q, { kind: q.kind || (g.id === 'verbolab' ? 'verbos' : g.id === 'traductor' ? 'vocabulario' : q.kind), opts: (q.opts || []).map(o => ({ label: lab(o) })), picked: i }); A().logAnswer(qq, ok); EXT.academiaHook(qq, ok); }
    const fb = document.getElementById('ah-fb');
    if (fb) fb.innerHTML = '<div class="ah-fb ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? '¡Correcto!' : 'No es correcto.') + '</b><p>' + esc(q.exp || '') + '</p>' + (q.link ? '<a href="#' + q.link + '">Ver en Beit Hatzirah</a> ' : '') + reportar(g.id + ': ' + (q.prompt || '').replace(/<[^>]+>/g, '') + ' ' + (q.big || '')) + '</div><div class="btns"><button class="btn solid" data-act="ac2-sig">Siguiente</button></div>';
    const st = document.querySelector('.ah-guide'); if (st && EXT.moreh) { if (EXT.moreh.react) EXT.moreh.react(st, ok ? 'ok' : 'error'); }
  }
  async function siguiente() {
    const g = G2; if (!g) return;
    const F = { quiz: nuevaQuiz, entrena: rondaEntrena, escuchaste: nuevaEscu, adivina: nuevaAdiv, traductor: nuevaTrad, caza: nuevaCaza, verbolab: nuevaVL, detective: nuevaDet, supera: nuevaSup };
    if (g.id === 'escalera') { if (g.ultimoOk) g.paso++; if (g.vidas <= 0) return fin2('escalera', g.score, g.ok, g.n, '<p>Llegaste al peldaño ' + (g.paso + 1) + '.</p>'); if (g.paso >= 10) return fin2('escalera', g.score + 50, g.ok, g.n, '<p class="ah-rec">¡Llegaste a la cima de la escalera!</p>'); return nuevaEsc(); }
    if (g.id === 'letras22') { if ((g.qi || 0) >= 6) { g.fase++; g.qi = 0; } if (g.fase > 3) { const secs = Math.round((Date.now() - g.t0) / 1000); const sc = Math.max(10, 300 - secs - g.err * 10); return fin2('letras22', sc, g.ok, g.n, '<p>Tiempo: ' + secs + ' s · errores: ' + g.err + '</p>' + (g.err <= 3 ? '<p class="ah-rec">Dominio del alfabeto: ¡muy bien!</p>' : '')); } return nuevaL22(); }
    if (F[g.id]) return F[g.id]();
  }

  /* ======================================================================
     PANTALLAS
     ====================================================================== */
  // ---- Juegos de hebreo (todos) ----
  async function vJuegos() {
    await base(); const a = A().ST(); const s = AS(); const old = A().GAMES;
    const card = (href, icon, t, d, st) => '<a class="ah-game" href="#' + href + '"><span class="ah-gi' + (/[א-ת]/.test(icon) ? ' he" lang="he' : '') + '">' + icon + '</span><b>' + esc(t) + '</b><small>' + esc(d) + '</small>' + (st ? '<em>' + st + '</em>' : '') + '</a>';
    const stOld = id => { const j = a.juegos[id]; return j ? 'récord ' + j.best + ' · ' + j.plays + ' partidas' : ''; };
    const stNew = id => { const j = s.j2[id]; return j ? 'récord ' + j.best + ' · ' + j.plays + ' partidas' : ''; };
    const grupos = {};
    JUEGOS.forEach(j => { (grupos[j[4]] = grupos[j[4]] || []).push(card('juego2-' + j[0], j[2], j[1], j[3], stNew(j[0]))); });
    const extraOld = { letra: 'Alfabeto y lectura', nikud: 'Alfabeto y lectura', construye: 'Alfabeto y lectura', escucha: 'Alfabeto y lectura', une: 'Vocabulario', significa: 'Vocabulario', error: 'Vocabulario', raiz: 'Raíces y verbos', conjuga: 'Raíces y verbos', moreh: 'Raíces y verbos', versiculo: 'Torá y gramática', ordena: 'Torá y gramática' };
    old.filter(g => extraOld[g[0]]).forEach(g => { (grupos[extraOld[g[0]]] = grupos[extraOld[g[0]]] || []).push(card('juego-' + g[0], g[2], g[1], g[3], stOld(g[0]))); });
    (grupos['Torá y gramática'] = grupos['Torá y gramática'] || []).push(card('juego-gram-clase', 'דִּקְדּוּק', 'Gramática con palabras reales', 'Número, género, estado, artículo, prefijos y posesivos en la Torá.', stOld('gram-clase')));
    const P = await pdata(); (P.juegos || []).forEach(j => { (grupos['Juegos de Beit Hatzirah'] = grupos['Juegos de Beit Hatzirah'] || []).push(card('juego-propias', '✎', j.t, j.d || 'Preguntas preparadas por la administración', '')); });
    const total = Object.values(grupos).reduce((t, x) => t + x.length, 0);
    B.view().innerHTML = B.top('Juegos de hebreo', { back: 'academia' }) + '<div class="wrap ah-home"><section class="ac2-hero small"><p class="he" lang="he">מִשְׂחָקֵי עִבְרִית</p><h2>Juegos de hebreo</h2><p>' + total + ' juegos con mecánicas propias, niveles de dificultad y récords personales. Funcionan con el dedo y con el ratón.</p></section>' +
      Object.entries(grupos).map(([g, cs]) => '<div class="group-title"><h3>' + esc(g) + '</h3></div><div class="ah-games">' + cs.join('') + '</div>').join('') +
      '<div class="group-title"><h3>Torá, historia y retos</h3></div><div class="ah-games">' + card('desafios-tora', '📜', 'Desafíos de la Torá', 'Preguntas, verdadero o falso, personajes y parashiot.', '') + card('juego-carrera', '⏱', 'Carrera del conocimiento', 'Mezcla de todo contra el reloj.', stOld('carrera')) + card('desafio-diario', '☀', 'Desafío diario', 'Siete retos nuevos cada día.', '') + '</div></div>';
  }

  // ---- Panel del estudiante ----
  function estad() {
    const s = AS(); const a = A().ST(); const Lr = L1(); const ls = Lr ? Lr.get() : { xp: 0, srs: {}, streak: { n: 0 }, units: {} };
    const srs = Object.values(ls.srs || {}); const pl = B.Store.get('pealim', { learned: [] }) || { learned: [] };
    const letras = Object.entries(s.lst).filter(([, r]) => r[0] >= 3 && r[0] / r[1] >= .8).length;
    const juegos = Object.values(a.juegos).reduce((t, j) => t + j.plays, 0) + Object.values(s.j2).reduce((t, j) => t + j.plays, 0);
    const aprob = Object.keys(a.cert || {}).length; const raices = Object.keys(s.raices).length + ((a.kinds.raices || [0])[0]);
    const sem = s.semana[weekKey()]; const xpSem = sem != null ? (ls.xp || 0) - sem : 0;
    return { s, a, ls, srs, pl, letras, juegos, aprob, raices, xpSem, nivel: Lr ? Lr.levelOf(ls.xp || 0) : 1, vocab: srs.filter(r => r.b >= 2).length, dominadas: srs.filter(r => r.b >= 5).length, due: srs.filter(r => r.due <= Date.now()).length, errs: Object.values(a.err).filter(e => e.due <= Date.now()).length };
  }
  let LNOM = {};
  async function recomendaciones(E) {
    (await LETRAS()).forEach(l => { LNOM[l.he] = l.tr; });
    const out = []; const s = E.s, a = E.a;
    Object.entries(s.conf.l).filter(([, n]) => n >= 2).sort((x, y) => y[1] - x[1]).slice(0, 2).forEach(([k, n]) => { const [x, y] = k.split('|'); const nm = h => (LNOM[h] || h) + ' (' + h + ')'; out.push(['Confundes ' + nm(x) + ' y ' + nm(y) + ' · ' + n + ' veces', 'Entrenamiento para diferenciarlas', 'entrena-letras-' + encodeURIComponent(x + y)]); });
    Object.entries(s.conf.b).filter(([, r]) => r[1] >= 3 && r[0] / r[1] < .7).forEach(([b, r]) => out.push(['El ' + b + ' te cuesta (' + Math.round(r[0] / r[1] * 100) + ' %)', 'Repasa el binyán y practica', 'bib-b-' + N(b).replace(/[^a-z]/g, '')]));
    const K = Object.entries(a.kinds).filter(([, v]) => v[1] >= 5 && v[0] / v[1] < .7).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1]);
    const MAP = { letras: ['las letras', 'juego2-escalera'], nikud: ['el nikud', 'bibcat-nikud'], vocabulario: ['el vocabulario', 'repaso-palabras'], raices: ['las raíces', 'juego2-caza'], verbos: ['los verbos', 'juego2-verbolab'], gramatica: ['la gramática', 'juego-gram-clase'], lectura: ['la lectura', 'juego2-detective'], escucha: ['la escucha', 'juego2-escuchaste'], escritura: ['la escritura', 'escritura'] };
    K.slice(0, 3).forEach(([k, v]) => { if (MAP[k]) out.push(['Refuerza ' + MAP[k][0] + ' (' + Math.round(v[0] / v[1] * 100) + ' % de aciertos)', 'Actividad recomendada', MAP[k][1]]); });
    if (E.due) out.push([E.due + ' palabras para repasar hoy', 'Repaso espaciado', 'repaso-palabras']);
    if (E.errs) out.push([E.errs + ' errores pendientes', 'Repasar mis errores', 'repaso-errores']);
    return out;
  }
  // bases mínimas antes de avanzar (no bloquea: aconseja)
  function aviso(E, n) {
    const acc = k => { const v = E.a.kinds[k]; return v && v[1] >= 8 ? v[0] / v[1] : null; };
    if (n >= 2 && acc('letras') != null && acc('letras') < .7) return 'Antes de avanzar conviene reforzar las letras (' + Math.round(acc('letras') * 100) + ' % de aciertos).';
    if (n >= 3 && acc('nikud') != null && acc('nikud') < .6) return 'El nikud todavía te cuesta: repásalo antes de seguir.';
    if (n >= 5 && acc('gramatica') != null && acc('gramatica') < .6) return 'Conviene afianzar la gramática antes de los verbos.';
    return '';
  }
  const LOGROS = E => {
    const a = E.a, s = E.s, j = id => s.j2[id] || { plays: 0, best: 0 };
    const pass = k => !!(a.cert || {})[k];
    return [
      ['אב', 'Maestro de las 22 letras', 'Domina las 22 letras (aciertos constantes en cada una) o completa el desafío de las 22 letras con 3 errores o menos.', E.letras >= 22 || j('letras22').best >= 200 || pass('u-letras')],
      ['אָ', 'Dominio del nikud', 'Aprueba el examen de nikud.', pass('u-nikud')],
      ['שׁ', 'Explorador de raíces', 'Estudia 20 raíces en juegos y ejercicios.', E.raices >= 20 || pass('u-raices')],
      ['מִלִּים', 'Maestro del vocabulario', '100 palabras aprendidas en el repaso espaciado.', E.vocab >= 100],
      ['פ', 'Experto en PEALIM', 'Aprueba el examen de verbos.', pass('u-verbos')],
      ['📖', 'Lector de la Torá', 'Aprueba el examen de comprensión de lectura.', pass('u-lectura')],
      ['🔎', 'Investigador del hebreo bíblico', 'Aprueba el examen del nivel 7.', pass('n7')],
      ['🔥', 'Siete días seguidos', 'Racha de 7 días de estudio.', ((E.ls.streak || {}).n || 0) >= 7],
      ['☀', 'Constancia diaria', 'Completa 5 desafíos diarios.', Object.values(s.diario).filter(d => d.todo).length >= 5],
      ['✦', 'Superaste al Moreh', 'Termina «Supera al Moreh» sin perder las tres vidas.', j('supera').best >= 100],
      ['🎓', 'Primer certificado', 'Aprueba cualquier examen con 80 % o más.', E.aprob >= 1],
      ['🏛', 'Programa completo', 'Aprueba los exámenes de los siete niveles.', ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7'].every(pass)]
    ];
  };
  async function vPanel() {
    await base(); const P = await pdata(); const E = estad(); const s = E.s;
    if (s.semana[weekKey()] == null) { s.semana[weekKey()] = E.ls.xp || 0; ASAVE(s); }
    const items = P.programa.flatMap(n => n.unidades.flatMap(u => u.items)); const vistos = items.filter(i => s.visto[i[1]]).length; const pct = Math.round(vistos / items.length * 100);
    const nivelAct = (P.programa.find(n => n.unidades.some(u => u.items.some(i => !s.visto[i[1]]))) || P.programa[P.programa.length - 1]);
    const prox = (nivelAct.unidades.flatMap(u => u.items).find(i => !s.visto[i[1]]) || ['Exámenes', 'examenes']);
    const rec = await recomendaciones(E); const LG = LOGROS(E); const d = s.diario[today()] || {};
    const unid = P.programa.flatMap(n => n.unidades).filter(u => u.items.every(i => s.visto[i[1]])).length, totU = P.programa.flatMap(n => n.unidades).length;
    const stat = (v, t) => '<span><b>' + v + '</b>' + t + '</span>';
    B.view().innerHTML = B.top('Panel del estudiante', { back: 'academia' }) + '<div class="wrap ah-home ac2-panel">' +
      '<section class="ac2-hero"><p class="he" lang="he">לוּחַ הַתַּלְמִיד</p><h2>' + esc(((window.BH_CUENTA || {}).user || {}).nombre || 'Tu progreso') + '</h2><div class="ac2-ring" style="--p:' + pct + '"><b>' + pct + ' %</b><small>del programa</small></div><p>Nivel de experiencia <b>' + E.nivel + '</b> · ' + (E.ls.xp || 0) + ' puntos · 🔥 racha de ' + ((E.ls.streak || {}).n || 0) + ' días</p>' +
      '<div class="ac2-meta"><span>Meta semanal: ' + E.xpSem + ' / ' + s.meta + ' puntos</span><i style="--w:' + Math.min(100, E.xpSem / s.meta * 100) + '%"></i><div class="chips">' + [100, 200, 400].map(m => '<button class="chip' + (s.meta === m ? ' on' : '') + '" data-act="ac2-meta" data-m="' + m + '">' + m + '</button>').join('') + '</div></div></section>' +
      '<div class="ah-stats ac2-stats">' + stat('Nivel ' + nivelAct.n, 'programa actual') + stat(unid + '/' + totU, 'unidades completas') + stat(E.letras + '/27', 'letras dominadas') + stat(E.vocab, 'palabras aprendidas') + stat(E.dominadas, 'palabras dominadas') + stat(E.raices, 'raíces estudiadas') + stat((E.pl.learned || []).length, 'verbos estudiados') + stat(E.juegos, 'partidas jugadas') + stat(E.aprob, 'exámenes aprobados') + '</div>' +
      '<div class="group-title"><h3>Próximas actividades</h3></div><div class="ah-today">' +
      '<a class="ah-big-card" href="#' + prox[1] + '"><small>Siguiente en el programa</small><b>' + esc(prox[0]) + '</b><span>Nivel ' + nivelAct.n + ' · ' + esc(nivelAct.t) + '</span></a>' +
      '<a class="ah-big-card' + (d.todo ? '' : ' warn') + '" href="#desafio-diario"><small>Desafío diario</small><b>' + (d.todo ? '✓ Completado' : Object.keys(d).filter(k => k !== 'todo').length + ' de 7 retos') + '</b><span>Siete retos nuevos cada día</span></a>' +
      '<a class="ah-big-card" href="#repaso-palabras"><small>Repaso espaciado</small><b>' + E.due + ' para hoy</b><span>Palabras que vuelven en el momento justo</span></a></div>' +
      (aviso(E, nivelAct.n) ? '<p class="ac2-aviso">' + esc(aviso(E, nivelAct.n)) + ' Puedes continuar igualmente.</p>' : '') +
      '<div class="group-title"><h3>Recomendaciones del Moreh</h3></div>' + (rec.length ? '<div class="rows">' + rec.map(r => '<a class="row" href="#' + r[2] + '"><span class="t"><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></span><span class="chev">›</span></a>').join('') + '</div>' : '<p class="muted">Juega y practica: con tus resultados el Moreh te recomendará qué reforzar.</p>') +
      '<div class="btns"><a class="btn solid" href="#moreh-clase">Aprende con el Moreh</a><a class="btn" href="#programa">Programa de 7 niveles</a><a class="btn" href="#examenes">Exámenes y certificados</a><a class="btn" href="#juegos">Juegos de hebreo</a></div>' +
      '<div class="group-title"><h3>Logros (' + LG.filter(x => x[3]).length + ' de ' + LG.length + ')</h3></div><div class="ah-grid">' + LG.map(([i, t, dsc, ok]) => '<div class="ah-sec' + (ok ? ' got' : ' locked') + '"><span class="ah-i' + (/[א-ת]/.test(i) ? ' he" lang="he' : '') + '">' + i + '</span><b>' + esc(t) + '</b><small>' + esc(dsc) + '</small></div>').join('') + '</div>' +
      '<div class="group-title"><h3>Récords personales</h3></div><div class="rows">' + [['Carrera del conocimiento', A().ST().record || 0]].concat(JUEGOS.filter(j => s.j2[j[0]]).map(j => [j[1], s.j2[j[0]].best])).map(([t, v]) => '<div class="row"><span class="t"><b>' + esc(t) + '</b></span><span>' + v + ' pts</span></div>').join('') + '</div>' +
      '<p class="muted" style="margin-top:16px">Tu progreso se guarda en tu cuenta y se sincroniza entre tus dispositivos.</p></div>';
  }

  // ---- Programa de 7 niveles ----
  const TIPO = { leccion: '📘', biblioteca: '📚', curso: '🎯', juego: '🎮', ejercicio: '✍', herramienta: '🛠' };
  async function vPrograma(p) {
    const P = await pdata(); const s = AS(); const n = +(p[1] || 0); const E = estad();
    if (!n) {
      B.view().innerHTML = B.top('Programa de 7 niveles', { back: 'academia' }) + '<div class="wrap ah-home"><p style="margin-top:12px">De no conocer ninguna letra a analizar pasajes completos. Cada nivel reúne lecciones del curso, fichas de la biblioteca, ejercicios, juegos y un examen. Un elemento se marca al visitarlo.</p>' +
        P.programa.map(nv => { const it = nv.unidades.flatMap(u => u.items); const v = it.filter(i => s.visto[i[1]]).length; const pass = (E.a.cert || {})[nv.examen]; return '<a class="ac2-nivel" href="#programa-' + nv.n + '"><span class="ac2-nn">' + nv.n + '</span><span class="t"><b>' + esc(nv.t) + '</b><span class="he" lang="he">' + esc(nv.he) + '</span><small>' + esc(nv.desc) + '</small><i style="--w:' + (v / it.length * 100).toFixed(0) + '%"></i></span><em>' + (pass ? '🎓' : v + '/' + it.length) + '</em></a>'; }).join('') +
        ((P.lecciones || []).length ? '<div class="group-title"><h3>Lecciones de Beit Hatzirah</h3></div><div class="rows">' + P.lecciones.map((l, i) => '<a class="row" href="#leccion2-' + i + '"><span class="t"><b>' + esc(l.t) + '</b><span>Nivel ' + (l.nivel || '') + '</span></span></a>').join('') + '</div>' : '') + '</div>';
      return;
    }
    const nv = P.programa.find(x => x.n === n); if (!nv) return B.go('programa'); const av = aviso(E, n);
    B.view().innerHTML = B.top('Nivel ' + n + ' · ' + esc(nv.t), { back: 'programa' }) + '<div class="wrap ah-home"><p class="he cq-he" lang="he">' + esc(nv.he) + '</p><p>' + esc(nv.desc) + '</p>' + (av ? '<p class="ac2-aviso">' + esc(av) + ' Puedes continuar igualmente.</p>' : '') +
      nv.unidades.map(u => { const v = u.items.filter(i => s.visto[i[1]]).length; return '<section class="ac2-unidad"><h3>' + esc(u.t) + ' <small>' + v + '/' + u.items.length + '</small></h3><div class="ac2-items">' + u.items.map(i => '<a href="#' + i[1] + '" class="' + (s.visto[i[1]] ? 'ok' : '') + '"><span>' + (TIPO[i[2]] || '•') + '</span>' + esc(i[0]) + (s.visto[i[1]] ? ' ✓' : '') + '</a>').join('') + '</div></section>'; }).join('') +
      ((P.lecciones || []).filter(l => +l.nivel === n).length ? '<section class="ac2-unidad"><h3>Lecciones de Beit Hatzirah</h3><div class="ac2-items">' + P.lecciones.map((l, i) => +l.nivel === n ? '<a href="#leccion2-' + i + '"><span>📘</span>' + esc(l.t) + '</a>' : '').join('') + '</div></section>' : '') +
      '<div class="btns"><a class="btn solid" href="#examen-' + nv.examen + '">Examen del nivel ' + n + '</a>' + (n < 7 ? '<a class="btn" href="#programa-' + (n + 1) + '">Nivel ' + (n + 1) + ' ›</a>' : '') + '</div></div>';
  }
  async function vLeccion2(p) {
    const P = await pdata(); const l = (P.lecciones || [])[+p[1]]; if (!l) return B.go('programa');
    B.view().innerHTML = B.top(esc(l.t), { back: 'programa-' + (l.nivel || '') }) + '<div class="wrap ah-home"><article class="ac2-lec">' + (l.texto || '').split(/\n{2,}/).map(t => '<p>' + esc(t) + '</p>').join('') + ((l.refs || []).length ? '<p>' + l.refs.map(r => '<a class="chip" href="#' + B.refRoute(r) + '">' + esc(B.refLabel(r)) + '</a>').join(' ') + '</p>' : '') + '</article></div>';
  }

  // ---- Introducción ----
  async function vIntro() {
    const P = await pdata(); const I = P.intro;
    B.view().innerHTML = B.top('Introducción al hebreo bíblico', { back: 'programa-1' }) + '<div class="wrap ah-home"><p class="he cq-he" lang="he">' + esc(I.he) + '</p>' +
      I.secciones.map(([h, t], i) => '<section class="ac2-lec"><h3><span>' + (i + 1) + '</span>' + esc(h) + '</h3><p>' + esc(t) + '</p>' + (i === 1 ? '<p class="ac2-rtl he" lang="he" dir="rtl">בְּרֵאשִׁית בָּרָא אֱלֹהִים <small>← se lee en este sentido</small></p>' : '') + '</section>').join('') +
      '<div class="group-title"><h3>Para saber más</h3></div><div class="chips">' + I.enlaces.map(([t, r]) => '<a class="chip" href="#' + r + '">' + esc(t) + '</a>').join('') + '</div>' +
      '<div class="group-title"><h3>Comprueba lo aprendido</h3></div><div id="ac2-iq">' + I.preguntas.map((q, i) => { const o = shuffle([q[1]].concat(q[2])); return '<div class="ac2-iq"><p><b>' + (i + 1) + '.</b> ' + esc(q[0]) + '</p><div class="chips">' + o.map(x => '<button class="chip" data-act="ac2-iq" data-ok="' + (x === q[1]) + '">' + esc(x) + '</button>').join('') + '</div></div>'; }).join('') + '</div>' +
      '<div class="btns"><a class="btn solid" href="#letras-hebreas">Siguiente: las 22 letras</a></div></div>';
  }

  // ---- Las letras, una por una ----
  async function vLetras(p) {
    const Ls = await LETRAS(); const s = AS();
    if (p[1] == null || p[1] === '') {
      B.view().innerHTML = B.top('Las 22 letras', { back: 'programa-1' }) + '<div class="wrap ah-home"><p style="margin-top:12px">Toca una letra para ver su nombre, su sonido, su forma final, un ejemplo bíblico, practicar su escritura y comprobar que la reconoces.</p><div class="ac2-letras he" lang="he" dir="rtl">' +
        Ls.map((l, i) => { const r = letraStat(s, l.he); return '<a href="#letra-' + i + '" class="' + (r[0] >= 3 && r[0] / r[1] >= .8 ? 'ok' : '') + '"><b>' + l.he + '</b><small lang="es" dir="ltr">' + esc(l.tr) + '</small></a>'; }).join('') + '</div></div>';
      return;
    }
    const i = +p[1]; const l = Ls[i]; if (!l) return B.go('letras-hebreas');
    const FINAL = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' }; const finIdx = Ls.findIndex(x => x.he === FINAL[l.he]);
    const o = opts4(l, Ls.slice(0, 22), x => x.he);
    B.view().innerHTML = B.top('La letra ' + esc(l.tr), { back: 'letras-hebreas' }) + '<div class="wrap ah-home ac2-letra"><div class="ac2-lhero"><p class="he" lang="he">' + l.he + '</p><div><h2>' + esc(l.tr) + (l.alt ? ' <small>(' + esc(l.alt) + ')</small>' : '') + '</h2><p class="he" lang="he">' + esc(l.name) + '</p><p><b>Sonido:</b> ' + esc(l.es) + '</p><button class="btn" data-act="ac2-say" data-h="' + esc(l.name) + '">🔊 Nombre</button></div></div>' +
      '<p>' + esc(l.snd) + '</p>' + (finIdx >= 0 ? '<p><b>Forma final:</b> <a class="he" lang="he" href="#letra-' + finIdx + '" style="font-size:1.6rem">' + FINAL[l.he] + '</a> — se escribe así al final de la palabra.</p>' : '') +
      (l.ex ? '<div class="ac2-ej"><small>Ejemplo bíblico</small><p class="he" lang="he">' + esc(l.ex.he) + '</p><p>' + esc(l.ex.tr) + ' — «' + esc(l.ex.es) + '» · <a href="#' + B.refRoute(l.ex.ref) + '">' + esc(B.refLabel(l.ex.ref)) + '</a> <button class="chip" data-act="ac2-say" data-h="' + esc(l.ex.he) + '">🔊</button></p></div>' : '') +
      '<div class="ac2-iq"><p><b>Identifícala:</b> ¿cuál es la letra ' + esc(l.tr) + '?</p><div class="chips he" lang="he">' + o.map(x => '<button class="chip ac2-big" data-act="ac2-lq" data-ok="' + (x === l) + '" data-l="' + x.he + '" data-t="' + l.he + '">' + x.he + '</button>').join('') + '</div></div>' +
      '<div class="btns"><a class="btn solid" href="#escritura-' + i + '">✍ Practicar la escritura</a>' + (i > 0 ? '<a class="btn" href="#letra-' + (i - 1) + '">‹ Anterior</a>' : '') + (i < Ls.length - 1 ? '<a class="btn" href="#letra-' + (i + 1) + '">Siguiente ›</a>' : '') + '</div></div>';
  }

  // ---- Escritura ----
  let PAD = null;
  async function vEscritura(p) {
    const Ls = await LETRAS(); const i = p[1] != null && p[1] !== '' ? +p[1] : -1; const pal = p[1] === 'p' ? decodeURIComponent(p.slice(2).join('-')) : '';
    const modelo = pal || (i >= 0 && Ls[i] ? Ls[i].he : 'א'); const s = AS(); const rr = s.escritura[modelo] || [0, 0];
    const D = await base(); const palabras = shuffle(D.words.filter(w => w.n >= 200 && cons(w.he).length <= 4)).slice(0, 8);
    B.view().innerHTML = B.top('Escritura hebrea', { back: 'letras-hebreas' }) + '<div class="wrap ah-home ac2-esc"><p style="margin-top:10px">Traza la letra con el dedo o el ratón sobre el modelo. Luego toca «Comparar» para superponer el modelo y evalúa tú mismo el resultado. <small class="muted">El orden de los trazos no está documentado en las fuentes de Beit Hatzirah, por eso no se indica; tampoco se califica automáticamente.</small></p>' +
      '<div class="ac2-padwrap"><canvas id="ac2-pad" width="600" height="600" aria-label="Zona de escritura"></canvas></div>' +
      '<div class="btns" style="justify-content:center"><button class="btn" data-act="ac2-pad" data-k="limpiar">Borrar</button><button class="btn" data-act="ac2-pad" data-k="modelo">Mostrar u ocultar modelo</button><button class="btn solid" data-act="ac2-pad" data-k="comparar">Comparar</button></div>' +
      '<div class="btns" style="justify-content:center"><button class="btn" data-act="ac2-pad-eval" data-ok="1" data-m="' + esc(modelo) + '">Me salió bien</button><button class="btn" data-act="ac2-pad-eval" data-ok="0" data-m="' + esc(modelo) + '">Debo practicar más</button></div><p class="muted" style="text-align:center">Tu autoevaluación de «' + esc(modelo) + '»: ' + rr[0] + ' bien de ' + rr[1] + '.</p>' +
      '<div class="group-title"><h3>Letras (incluidas las finales)</h3></div><div class="ac2-letras small he" lang="he" dir="rtl">' + Ls.map((l, j) => '<a href="#escritura-' + j + '" class="' + (l.he === modelo ? 'sel' : '') + '"><b>' + l.he + '</b></a>').join('') + '</div>' +
      '<div class="group-title"><h3>Palabras</h3></div><div class="chips he" lang="he">' + palabras.map(w => '<a class="chip" href="#escritura-p-' + encodeURIComponent(cons(w.he)) + '">' + esc(cons(w.he)) + '</a>').join('') + '</div></div>';
    const c = document.getElementById('ac2-pad'); const g = c.getContext('2d'); PAD = { c, g, modelo, ver: true, trazos: [] };
    const dib = () => { g.clearRect(0, 0, 600, 600); g.strokeStyle = 'rgba(138,106,46,.18)'; g.lineWidth = 2; for (const y of [150, 450]) { g.beginPath(); g.moveTo(20, y); g.lineTo(580, y); g.stroke(); }
      if (PAD.ver) { g.fillStyle = 'rgba(128,128,128,.22)'; g.font = '700 ' + (modelo.length > 2 ? 520 / modelo.length : 380) + 'px "BH Hebrew", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText(modelo, 300, 300); }
      g.strokeStyle = '#2a2216'; g.lineWidth = 22; g.lineCap = 'round'; g.lineJoin = 'round'; PAD.trazos.forEach(t => { g.beginPath(); t.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); });
      if (PAD.cmp) { g.globalAlpha = .55; g.fillStyle = '#C6A15B'; g.font = '700 ' + (modelo.length > 2 ? 520 / modelo.length : 380) + 'px "BH Hebrew", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(modelo, 300, 300); g.globalAlpha = 1; } };
    PAD.dib = dib; dib();
    const pos = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * 600 / r.width, (e.clientY - r.top) * 600 / r.height]; };
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); PAD.cmp = false; PAD.trazos.push([pos(e)]); dib(); });
    c.addEventListener('pointermove', e => { if (e.buttons || e.pressure) { const t = PAD.trazos[PAD.trazos.length - 1]; if (t) { t.push(pos(e)); dib(); } } });
    c.style.touchAction = 'none';
  }

  // ---- Lectura en voz alta ----
  const TEXTOS = [['DEU 6:4', 'El Shemá'], ['GEN 1:1', 'Bereshit 1:1'], ['NUM 6:24', 'Bendición sacerdotal (1)'], ['NUM 6:25', 'Bendición sacerdotal (2)'], ['NUM 6:26', 'Bendición sacerdotal (3)'], ['PSA 23:1', 'Salmo 23:1'], ['GEN 1:3', 'Yehí or'], ['LEV 19:18', 'Amarás a tu prójimo']];
  let VOZ = { rate: .8, rep: false };
  async function vLectura(p) {
    const ref = p[1] ? decodeURIComponent(p.slice(1).join(' ')).replace(/^([1-3]?[A-Z]{2,3}) (\d+) (\d+)$/, '$1 $2:$3') : 'DEU 6:4';
    const m = ref.match(/^([1-3]?[A-Z]{2,3}) (\d+):(\d+)$/); let he = '', es = '';
    if (m) { try { const d = await B.getBookV(m[1]); const cell = d.c[+m[2] - 1][+m[3] - 1]; he = noTeam(cell[1] || '').replace(/׃/g, ''); es = B.es(cell[0] || ''); } catch (e) { } }
    const Ls = await LETRAS();
    B.view().innerHTML = B.top('Lectura en voz alta', { back: 'academia' }) + '<div class="wrap ah-home ac2-voz">' + vozAviso() +
      '<div class="ac2-vctl"><label>Velocidad <input type="range" min="0.4" max="1.2" step="0.1" value="' + VOZ.rate + '" id="ac2-rate"> <b id="ac2-ratev">' + VOZ.rate + '</b></label><label class="rc2-sw"><input type="checkbox" id="ac2-rep"' + (VOZ.rep ? ' checked' : '') + '><span>Repetir</span></label></div>' +
      '<div class="chips">' + TEXTOS.map(([r, t]) => '<a class="chip' + (r === ref ? ' on' : '') + '" href="#lecturavoz-' + r.replace(' ', '-').replace(':', '-') + '">' + esc(t) + '</a>').join('') + '</div>' +
      (he ? '<section class="ac2-lect"><p class="ah-sub">' + esc(B.refLabel(ref)) + ' · toca una palabra para oírla</p><p class="he ac2-vwords" lang="he" dir="rtl">' + he.split(/\s+/).filter(Boolean).map(w => '<button data-act="ac2-say" data-h="' + esc(w) + '">' + esc(w.replace(/־/g, '־')) + '</button>').join(' ') + '</p><p>' + esc(es) + '</p><div class="btns"><button class="btn solid" data-act="ac2-say" data-h="' + esc(he) + '">▶ Leer el versículo</button><button class="btn" data-act="ac2-stop">■ Detener</button></div></section>' : '') +
      '<section class="ac2-lect"><h3>Graba tu lectura y compárala</h3><p class="muted">Escucha el modelo, grábate y escucha las dos versiones. La app no califica la pronunciación: la comparación la haces tú.</p><div class="btns"><button class="btn" data-act="rec-start">🎙 Grabar</button></div><div id="rec-out"></div></section>' +
      '<section class="ac2-lect"><h3>Letras</h3><div class="ac2-letras small he" lang="he" dir="rtl">' + Ls.slice(0, 22).map(l => '<button data-act="ac2-say" data-h="' + esc(l.name) + '"><b>' + l.he + '</b></button>').join('') + '</div></section>' +
      '<section class="ac2-lect"><h3>Vocabulario</h3><p><a href="#biblioteca-vocab">Abre una categoría de vocabulario</a>: cada palabra tiene su botón de audio.</p></section></div>';
  }

  // ---- Biblioteca de vocabulario ----
  async function vVocab(p) {
    const P = await pdata(); const D = await base(); const cat = p[1] || ''; const Ls = L1() ? L1().get() : { srs: {} };
    const RA = D.RA || {};
    if (!cat) {
      B.view().innerHTML = B.top('Biblioteca de vocabulario', { back: 'programa-2' }) + '<div class="wrap ah-home"><p style="margin-top:12px">' + P.vocab.reduce((t, c) => t + c.ks.length, 0) + ' palabras bíblicas en ' + P.vocab.length + ' categorías, con su escritura, significado, categoría gramatical, raíz y primera aparición en el Tanaj, según el léxico de Beit Hatzirah.</p><div class="ah-grid">' +
        P.vocab.map(c => '<a class="ah-sec" href="#vocabcat-' + c.id + '"><span class="ah-i he" lang="he">' + esc(c.he) + '</span><b>' + esc(c.t) + '</b><small>' + c.ks.length + ' palabras · ' + c.ks.filter(k => Ls.srs && Ls.srs['lx-' + k]).length + ' en tu repaso</small></a>').join('') + '</div></div>';
      return;
    }
    const c = P.vocab.find(x => x.id === cat); if (!c) return B.go('biblioteca-vocab');
    const POS = { v: 'verbo', a: 'adjetivo', 'n-m': 'sustantivo masculino', 'n-f': 'sustantivo femenino', n: 'sustantivo', adv: 'adverbio', prep: 'preposición', conj: 'conjunción' };
    const rootKey = r => plain(r || '');
    B.view().innerHTML = B.top(esc(c.t), { back: 'biblioteca-vocab' }) + '<div class="wrap ah-home"><p class="he cq-he" lang="he">' + esc(c.he) + '</p><div class="btns"><button class="btn solid" data-act="ac2-voc-todas" data-c="' + c.id + '">Añadir todas a mi repaso</button><a class="btn" href="#repaso-palabras">Ir al repaso</a></div><div class="ac2-vocab">' +
      c.ks.map(k => { const L = D.LX[k]; if (!L) return ''; const tr = BH_tr(L); const rk = rootKey(L[7]); const rel = (RA[rk] || []).filter(x => x !== k && D.LX[x] && D.LX[x][3] && !/^n-pr/.test(D.LX[x][2])).slice(0, 4);
        return '<article class="ac2-pal"><header><p class="he" lang="he">' + esc(L[0]) + '</p><div><b>' + esc(L[3]) + '</b><small>' + esc(tr) + ' · ' + esc(POS[L[2]] || POS[(L[2] || '').split(' ')[0]] || L[2]) + (L[7] ? ' · raíz <span class="he" lang="he">' + esc(L[7]) + '</span>' : '') + '</small></div><button class="chip" data-act="ac2-say" data-h="' + esc(L[0]) + '">🔊</button></header>' +
          '<p class="ac2-palref">Aparece ' + L[5] + ' veces' + (L[6] ? ' · primera aparición: <a href="#' + B.refRoute(L[6]) + '">' + esc(B.refLabel(L[6])) + '</a>' : '') + '</p>' +
          (rel.length ? '<p class="ac2-palrel">Misma raíz: ' + rel.map(x => '<a href="#dic-' + x + '"><span class="he" lang="he">' + esc(D.LX[x][0]) + '</span> «' + esc(D.LX[x][3].split(/[;,(]/)[0]) + '»</a>').join(' · ') + '</p>' : '') +
          '<div class="chips"><a class="chip" href="#dic-' + k + '">Ficha completa</a><button class="chip' + (Ls.srs && Ls.srs['lx-' + k] ? ' on' : '') + '" data-act="ac2-voc-add" data-k="' + k + '">' + (Ls.srs && Ls.srs['lx-' + k] ? '✓ En tu repaso' : '+ Repasar') + '</button></div></article>'; }).join('') + '</div></div>';
  }

  // ---- Repaso espaciado con autoevaluación ----
  const DIAS = [0, 1, 2, 4, 7, 15, 30];
  async function itemsRepaso() {
    const ap = await aprender(); const D = await base(); const s = L1().get(); const it = {};
    ap.worlds.forEach(w => w.units.forEach(u => u.items.forEach(x => { if (x.he && x.es) it[x.id] = { id: x.id, he: x.he, tr: x.tr || '', es: x.es, ref: x.ref || (x.ex && x.ex.ref) || '' }; })));
    Object.entries(s.custom || {}).forEach(([id, x]) => { it[id] = Object.assign({ id }, x); });
    Object.keys(s.srs || {}).filter(id => id.startsWith('lx-')).forEach(id => { const L = D.LX[id.slice(3)]; if (L) it[id] = { id, he: L[0], tr: BH_tr(L), es: L[3] || '', ref: L[6] || '' }; });
    return it;
  }
  const estado = r => !r || (r.ok + r.err === 0) ? 'nueva' : r.b >= 5 ? 'dominada' : r.due <= Date.now() ? 'repasar' : r.b <= 1 ? 'aprendiendo' : 'aprendida';
  let REP = null;
  async function vRepaso() {
    await base(); const s = L1().get(); const IT = await itemsRepaso(); const ids = Object.keys(s.srs || {}).filter(id => IT[id]);
    const cnt = { nueva: 0, aprendiendo: 0, aprendida: 0, repasar: 0, dominada: 0 }; ids.forEach(id => cnt[estado(s.srs[id])]++);
    const due = ids.filter(id => s.srs[id].due <= Date.now()).sort((a, b) => s.srs[a].due - s.srs[b].due);
    REP = { cola: due.slice(0, 20), i: 0, vista: false, IT, hechas: 0 };
    B.view().innerHTML = B.top('Repaso espaciado', { back: 'academia' }) + '<div class="wrap ah-home"><div class="ac2-srs">' + [['nueva', 'Nuevas'], ['aprendiendo', 'Aprendiendo'], ['aprendida', 'Aprendidas'], ['repasar', 'Para repasar hoy'], ['dominada', 'Dominadas']].map(([k, t]) => '<span class="' + k + '"><b>' + cnt[k] + '</b>' + t + '</span>').join('') + '</div>' +
      '<p class="muted">Las palabras vuelven a los 10 minutos si no la recordaste, y después a los 1, 2, 4, 7, 15 y 30 días según tu respuesta. Tú decides: <b>No la recordé</b>, <b>Difícil</b> o <b>Fácil</b>.</p>' +
      (due.length ? '<div class="btns"><button class="btn solid" data-act="ac2-rep-ini">Repasar ' + Math.min(20, due.length) + ' palabras</button></div>' : '<p class="ac2-ok">✓ No tienes palabras pendientes ahora.</p>') +
      '<div class="btns"><button class="btn" data-act="ac2-rep-nuevas">Añadir 10 palabras nuevas frecuentes</button><a class="btn" href="#biblioteca-vocab">Elegir por categorías</a><a class="btn" href="#mis-palabras">Mis palabras guardadas</a></div></div>';
  }
  function pintaRep() {
    const R = REP; const id = R.cola[R.i]; if (!id) { gain(R.hechas * 2); B.view().innerHTML = B.top('Repaso espaciado', { back: 'repaso-palabras' }) + '<div class="wrap ah"><div class="ah-end"><p class="ah-score">✓</p><p>Repasaste ' + R.hechas + ' palabras.</p><div class="btns"><a class="btn solid" href="#repaso-palabras">Volver</a></div></div></div>'; return; }
    const x = R.IT[id];
    B.view().innerHTML = B.top('Repaso espaciado', { back: 'repaso-palabras' }) + '<div class="wrap ah">' + hdr2((R.i + 1) + ' de ' + R.cola.length, '') + '<div class="ac2-flash' + (R.vista ? ' vista' : '') + '"><p class="he" lang="he">' + esc(x.he) + '</p><button class="chip" data-act="ac2-say" data-h="' + esc(x.he) + '">🔊</button>' +
      (R.vista ? '<p class="ac2-flash-es">' + esc(x.es) + '</p><p class="muted">' + esc(x.tr) + (x.ref ? ' · <a href="#' + B.refRoute(x.ref) + '">' + esc(B.refLabel(x.ref)) + '</a>' : '') + '</p><div class="ac2-rate"><button data-act="ac2-rate" data-r="0">No la recordé</button><button data-act="ac2-rate" data-r="1">Difícil</button><button data-act="ac2-rate" data-r="2">Fácil</button></div>' : '<div class="btns" style="justify-content:center"><button class="btn solid" data-act="ac2-rep-ver">Mostrar el significado</button></div>') + '</div></div>';
  }
  function calificar(id, r) {
    const s = L1().get(); const x = s.srs[id] || { b: 0, due: 0, err: 0, ok: 0 };
    if (r === 0) { x.b = 0; x.err++; x.due = Date.now() + 10 * 60000; }
    else if (r === 1) { x.b = Math.max(1, x.b); x.ok++; x.due = Date.now() + Math.max(.5, DIAS[x.b] * .6) * 86400000; }
    else { x.b = Math.min(6, x.b + 1); x.ok++; x.due = Date.now() + DIAS[x.b] * 86400000; }
    s.srs[id] = x; L1().touchStreak(s); L1().save(s);
  }

  // ---- Desafío diario ----
  const RETOS = [['letras', 'Cinco letras', 'אבג'], ['palabras', 'Diez palabras nuevas', 'מִלִּים'], ['nikud', 'Un ejercicio de nikud', 'אָ'], ['raiz', 'Una raíz', 'שׁ'], ['verbo', 'Una conjugación verbal', 'פ'], ['pasaje', 'Un pasaje bíblico', '📖'], ['sorpresa', 'Juego sorpresa', '🎁']];
  async function vDiario(p) {
    const s = AS(); const d = s.diario[today()] = s.diario[today()] || {}; const rng = seeded(today());
    const sub = p[1] || '';
    if (sub) return retoDiario(sub, rng);
    const hechos = RETOS.filter(r => d[r[0]]).length;
    if (hechos === 7 && !d.todo) { d.todo = 1; ASAVE(s); gain(30); if (EXT.moreh) EXT.moreh.celebrate('¡Completaste el desafío de hoy!'); }
    ASAVE(s);
    B.view().innerHTML = B.top('Desafío diario', { back: 'academia' }) + '<div class="wrap ah-home"><section class="ac2-hero small"><p class="he" lang="he">אֶתְגַּר הַיּוֹם</p><h2>' + new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' }) + '</h2><p>' + hechos + ' de 7 retos · 10 puntos cada uno y 30 de bonificación al completarlos todos. Cambian cada día.</p></section>' +
      '<div class="ac2-retos">' + RETOS.map(([k, t, i]) => '<a href="#diario-' + k + '" class="' + (d[k] ? 'ok' : '') + '"><span class="' + (/[א-ת]/.test(i) ? 'he" lang="he' : '') + '">' + i + '</span><b>' + t + '</b><em>' + (d[k] ? '✓' : '›') + '</em></a>').join('') + '</div></div>';
  }
  async function retoDiario(k, rng) {
    const s = AS(); const D = await base(); const r = a => a[Math.floor(rng() * a.length)]; const sh = a => a.map(x => [rng(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
    const marca = () => { const s2 = AS(); const d = s2.diario[today()] = s2.diario[today()] || {}; if (!d[k]) { d[k] = 1; ASAVE(s2); gain(10); } };
    EXT._ac2marca = marca;
    if (k === 'letras' || k === 'palabras') {
      const lista = k === 'letras' ? sh((await LETRAS()).slice(0, 27)).slice(0, 5).map(l => ({ he: l.he, es: l.tr + ' · ' + l.es, say: l.name })) : sh(D.words.filter(w => w.n >= 40)).slice(0, 10).map(w => ({ he: w.he, es: w.es + ' (' + w.tr + ')', say: w.he, k: w.k }));
      const quiz = lista.map(x => { const o = sh([x].concat(sh(lista.filter(y => y !== x)).slice(0, 3))); return { x, o }; });
      B.view().innerHTML = B.top(k === 'letras' ? 'Cinco letras de hoy' : 'Diez palabras de hoy', { back: 'desafio-diario' }) + '<div class="wrap ah-home"><div class="ac2-tarjetas">' + lista.map(x => '<div><p class="he" lang="he">' + esc(x.he) + '</p><small>' + esc(x.es) + '</small><button class="chip" data-act="ac2-say" data-h="' + esc(x.say) + '">🔊</button></div>').join('') + '</div>' +
        '<div class="group-title"><h3>Comprueba</h3></div>' + quiz.map((q, i) => '<div class="ac2-iq"><p><b class="he" lang="he">' + esc(q.x.he) + '</b></p><div class="chips">' + q.o.map(y => '<button class="chip" data-act="ac2-dq" data-ok="' + (y === q.x) + '">' + esc(y.es.split(' (')[0].split(' · ')[0]) + '</button>').join('') + '</div></div>').join('') +
        '<div class="btns"><button class="btn solid" data-act="ac2-dfin" data-n="' + quiz.length + '" data-k="' + k + '">Terminar el reto</button>' + (k === 'palabras' ? '<button class="btn" data-act="ac2-dadd" data-ks="' + lista.map(x => x.k).join(',') + '">Añadir a mi repaso</button>' : '') + '</div></div>';
      return;
    }
    if (k === 'nikud') { G2 = { diarioNext: 'nikud' }; return jQuiz('nikud-dia', ['nikud'], 4, 'Reto de nikud'); }
    if (k === 'verbo') { G2 = { diarioNext: 'verbo' }; await jVerbolab(); G2.n = 4; return; }
    if (k === 'raiz') {
      const R = Object.entries(D.RA || {}).filter(([rr, ks]) => rr.length === 3 && ks.filter(x => D.LX[x] && D.LX[x][3] && !/^n-pr/.test(D.LX[x][2])).length >= 3).sort((a, b) => a[0] < b[0] ? -1 : 1); const [rr, ks] = r(R); const fam = ks.filter(x => D.LX[x] && D.LX[x][3] && !/^n-pr/.test(D.LX[x][2])).slice(0, 8);
      B.view().innerHTML = B.top('La raíz de hoy', { back: 'desafio-diario' }) + '<div class="wrap ah-home"><p class="he cq-he" lang="he" style="font-size:2.6rem">' + rr.split('').join('־') + '</p><p>Palabras de esta raíz según el índice de raíces (léxico Brown-Driver-Briggs):</p><div class="rows">' + fam.map(x => '<a class="row" href="#dic-' + x + '"><span class="t"><b class="he" lang="he">' + esc(D.LX[x][0]) + '</b><span>' + esc(D.LX[x][3]) + ' · ' + D.LX[x][5] + ' veces</span></span></a>').join('') + '</div><div class="btns"><a class="btn" href="#raiz-' + encodeURIComponent(rr) + '">Explorar la raíz</a><button class="btn solid" data-act="ac2-dfin" data-n="0" data-k="raiz">La estudié ✓</button></div></div>';
      const s2 = AS(); s2.raices['R:' + rr] = 1; ASAVE(s2); return;
    }
    if (k === 'pasaje') {
      const b = r(TORA); const M = await morph(b); const keys = Object.keys(M).filter(x => M[x].length >= 4 && M[x].length <= 10); const key = r(keys); const ref = b + ' ' + key; const [c, v] = key.split(':');
      const dd = await B.getBookV(b); const cell = dd.c[+c - 1][+v - 1];
      B.view().innerHTML = B.top('El pasaje de hoy', { back: 'desafio-diario' }) + '<div class="wrap ah-home"><p class="ah-sub">' + esc(B.refLabel(ref)) + '</p><p class="he ac2-vwords" lang="he" dir="rtl">' + noTeam(cell[1] || '').replace(/׃/g, '').split(/\s+/).map(w => '<button data-act="ac2-say" data-h="' + esc(w) + '">' + esc(w) + '</button>').join(' ') + '</p><p>' + esc(B.es(cell[0] || '')) + '</p>' +
        '<div class="group-title"><h3>Palabra por palabra</h3></div><div class="rows">' + M[key].map(w => { const k2 = (w[1].split('/').map(x => x.replace(/\D/g, '')).filter(Boolean).pop() || ''); const L = D.LX[k2]; return '<div class="row"><span class="t"><b class="he" lang="he">' + esc(noTeam(w[0])) + '</b><span>' + esc(L ? (L[3] || BH_glosa(L)) : '') + ' · ' + esc(descr({ segs: segsOf(w[2]) })) + '</span></span></div>'; }).join('') + '</div>' +
        '<div class="btns"><button class="btn" data-act="ac2-say" data-h="' + esc(noTeam(cell[1] || '')) + '">▶ Escuchar</button><button class="btn solid" data-act="ac2-dfin" data-n="0" data-k="pasaje">Lo leí ✓</button></div></div>';
      return;
    }
    if (k === 'sorpresa') { const j = r(JUEGOS.filter(x => !['carrera'].includes(x[0]))); G2 = { diarioNext: 'sorpresa' }; B.toast('Juego sorpresa: ' + j[1]); return abrirJuego(j[0], ['juego2', j[0]]); }
  }

  // ---- Aprende con el Moreh ----
  const TEMAS = {
    letras: ['Las letras', ['letra', 'letra', 'construye'], 'g-alefbet', '¿Qué son las letras finales?'],
    nikud: ['El nikud', ['nikud'], 'g-nikud', '¿Qué es el qamatz qatán?'],
    vocabulario: ['El vocabulario', ['significa', 'une', 'error'], null, 'Recomiéndame una lección'],
    raices: ['Las raíces', ['raiz', 'moreh'], 'g-mishkal', '¿Qué es una raíz hebrea?'],
    gramatica: ['La gramática', ['gram-articulo', 'gram-numero', 'gram-estado', 'gram-prefijo', 'gram-sufijo'], 'g-articulo', '¿Qué es el estado constructo?'],
    verbos: ['Los verbos', ['gram-binyan', 'gram-tiempo', 'gram-persona', 'conjuga'], 'g-binyanim', '¿Cuáles son los siete binyanim?'],
    lectura: ['La lectura', ['versiculo', 'gram-clase'], 'g-oracion-verbal', 'Analiza Bereshit 1:1 palabra por palabra']
  };
  async function vMorehClase(p) {
    await base(); const E = estad(); const s = E.s; const bib = await biblioteca();
    let tema = p[1] || '';
    if (!tema) { const K = Object.entries(E.a.kinds).filter(([k, v]) => TEMAS[k] && v[1] >= 3).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1]); tema = K.length && K[0][1][0] / K[0][1][1] < .85 ? K[0][0] : (E.letras < 15 ? 'letras' : 'vocabulario'); }
    const T = TEMAS[tema] || TEMAS.letras;
    let rec = T[2] && bib.registros.find(r => r.id === T[2]);
    const conf = Object.entries(s.conf.l).sort((x, y) => y[1] - x[1])[0];
    if (tema === 'letras' && conf) { const [x] = conf[0].split('|'); rec = bib.registros.find(r => r.cat === 'alefbet' && (r.t || '').includes('(' + x + ')')) || rec; }
    const bin = Object.entries(s.conf.b).filter(([, r]) => r[1] >= 3).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1])[0];
    if (tema === 'verbos' && bin && bin[1][0] / bin[1][1] < .7) rec = bib.registros.find(r => r.id === 'b-' + N(bin[0]).replace(/[^a-z]/g, '')) || rec;
    const v = E.a.kinds[tema]; const pct = v && v[1] ? Math.round(v[0] / v[1] * 100) : null;
    B.view().innerHTML = B.top('Aprende con el Moreh', { back: 'academia' }) + '<div class="wrap ah-home"><div class="ah-moreh">' + (EXT.moreh ? EXT.moreh.fig('teach', '', 'sonriente', { wasp: 'rest' }) : '') +
      '<div class="mo-board"><h4>Clase de hoy: ' + esc(T[0]) + '</h4><p>' + (pct != null ? 'Tus resultados en este tema: <b>' + pct + ' %</b> de aciertos. ' : '') + 'Primero te explico, luego practicamos seis preguntas y te corrijo cada respuesta.</p></div></div>' +
      (rec ? '<section class="ac2-lec"><h3>' + esc(rec.t) + '</h3><p>' + esc(rec.sencillo && rec.sencillo.length > (rec.directa || '').length ? rec.sencillo : (rec.directa || '')) + '</p>' + '<p><a href="#bib-' + rec.id + '">Leer la ficha completa en la biblioteca</a></p></section>' : '') +
      '<div class="btns"><button class="btn solid" data-act="ac2-clase" data-t="' + tema + '">Practicar con el Moreh</button><button class="btn" data-act="bb-ask" data-q="' + esc(T[3]) + '">Pregúntale: «' + esc(T[3]) + '»</button></div>' +
      '<div class="group-title"><h3>Elegir otro tema</h3></div><div class="chips">' + Object.entries(TEMAS).map(([k, t]) => '<a class="chip' + (k === tema ? ' on' : '') + '" href="#morehclase-' + k + '">' + esc(t[0]) + '</a>').join('') + '</div></div>';
  }

  // ---- Exámenes y certificados ----
  async function vExamenes() {
    const P = await pdata(); await base(); const a = A().ST(); const ocult = P.ocultos || [];
    const fila = ([k, e]) => { const r = (a.pruebas || {})[k]; const c = (a.cert || {})[k]; return '<div class="row"><span class="t"><b>' + esc(e[0]) + (c ? ' 🎓' : '') + '</b><span>' + esc(e[1]) + (r ? ' · mejor: ' + Math.round(r.pct * 100) + ' % (' + r.fecha + ')' : '') + '</span></span><span class="ac2-exb"><a class="btn" href="#examen-' + k + '">' + (r ? 'Repetir' : 'Rendir') + '</a>' + (c ? '<a class="btn solid" href="#certificado-' + k + '">Certificado</a>' : '') + '</span></div>'; };
    const ex = Object.entries(P.examenes).filter(([k]) => !ocult.includes(k));
    B.view().innerHTML = B.top('Exámenes y certificados', { back: 'academia' }) + '<div class="wrap ah-home"><p style="margin-top:12px">Cada examen tiene 15 preguntas variadas. Al terminar verás tu puntaje, el porcentaje, las respuestas correctas e incorrectas con su explicación y qué repasar. Con 80 % o más obtienes un certificado digital de la Academia de Beit Hatzirah (constancia interna, no un título oficial). Puedes repetirlos cuando quieras.</p>' +
      '<div class="group-title"><h3>Exámenes por unidad</h3></div><div class="rows">' + ex.filter(([k]) => k.startsWith('u-')).map(fila).join('') + '</div><div class="group-title"><h3>Exámenes generales por nivel</h3></div><div class="rows">' + ex.filter(([k]) => /^n\d/.test(k)).map(fila).join('') + '</div></div>';
  }
  async function vExamen(p) {
    const P = await pdata(); const k = p.slice(1).join('-'); const e = P.examenes[k]; if (!e) return B.go('examenes');
    A().LEVELS[k] = A().LEVELS[k] || [e[0], e[1], e[2], e[3]];
    return A().startGame('examen-' + k, { gens: e[2], n: 15, lvl: e[3], exam: k, title: e[0], back: 'examenes' });
  }
  async function vCertificado(p) {
    const P = await pdata(); const k = p.slice(1).join('-'); const a = A().ST(); const c = (a.cert || {})[k]; const r = (a.pruebas || {})[k]; const e = P.examenes[k] || (A().LEVELS[k]);
    if (!c || !e) return B.go('examenes');
    const nombre = ((window.BH_CUENTA || {}).user || {}).nombre || 'Estudiante de Beit Hatzirah';
    B.view().innerHTML = B.top('Certificado', { back: 'examenes' }) + '<div class="wrap"><div class="ac2-cert" id="ac2-cert"><img src="' + B.LOGO + '" alt=""><p class="he" lang="he">בֵּית הַצִּרְעָה</p><h2>Certificado digital de finalización</h2><p>La Academia «Yo aprendo hebreo con la Torá» de Beit Hatzirah certifica que</p><h3>' + esc(nombre) + '</h3><p>aprobó</p><h4>' + esc(e[0]) + '</h4><p>' + esc(e[1]) + '</p><p>Resultado: <b>' + (r ? Math.round(r.pct * 100) + ' %' : 'aprobado') + '</b> · Fecha: ' + esc(c) + '</p><small>Constancia interna de la Academia de Beit Hatzirah. No es un título académico oficial.</small></div>' +
      '<div class="btns" style="justify-content:center"><button class="btn solid" data-act="ac2-cert-print">Imprimir o guardar en PDF</button><button class="btn" data-act="ac2-cert-img" data-k="' + k + '">Compartir como imagen</button></div></div>';
  }

  // ---- Entrenamiento focalizado de dos letras (aprendizaje adaptativo) ----
  async function vEntrena(p) {
    const par = decodeURIComponent(p[2] || ''); const ls = [...par].filter(c => /[א-ת]/.test(c)); if (ls.length < 2) return B.go('academia-panel');
    const Ls = await LETRAS(); const info = h => Ls.find(l => l.he === h) || { he: h, tr: h, snd: '' };
    G2 = { id: 'entrena', i: 0, n: 10, ok: 0, score: 0, ls, nom: ls.map(h => info(h).tr).join(' y ') };
    B.view().innerHTML = B.top('Diferenciar ' + esc(G2.nom), { back: 'academia-panel' }) + '<div class="wrap ah-home"><div class="ac2-dif">' + ls.map(h => { const l = info(h); return '<div><p class="he" lang="he">' + h + '</p><b>' + esc(l.tr) + '</b><small>' + esc(l.snd || '') + '</small></div>'; }).join('') + '</div><div class="btns"><button class="btn solid" data-act="ac2-entrena">Entrenar 10 rondas</button></div></div>';
  }
  async function rondaEntrena() {
    const g = G2; if (g.i >= g.n) { const s = AS(); const k = g.ls.slice().sort().join('|'); if (g.ok >= 8 && s.conf.l[k]) { s.conf.l[k] = Math.max(0, s.conf.l[k] - 2); ASAVE(s); } return fin2('entrena', g.score, g.ok, g.n, '', 'academia-panel'); }
    const Ls = await LETRAS(); const t = pick(g.ls); const l = Ls.find(x => x.he === t) || { tr: t };
    const D = await base(); const ws = D.words.filter(w => cons(w.he).includes(t) && w.n >= 20); const w = Math.random() < .5 && ws.length ? pick(ws) : null;
    g.q = w ? { prompt: '¿Qué letra falta en «' + esc(w.es) + '»?', big: w.he.replace(new RegExp(t, 'g'), '◌'), opts: g.ls, ok: g.ls.indexOf(t), exp: 'La palabra es ' + w.he + ' (' + w.tr + ').', kind: 'letras' } : { prompt: '¿Cuál es la letra <b>' + esc(l.tr) + '</b>?', opts: g.ls, ok: g.ls.indexOf(t), exp: l.tr + ': ' + t + '. ' + (l.snd || ''), kind: 'letras' };
    g.q.opts = g.q.opts.map(x => ({ label: x, he: true })); g.i++; g.answered = false;
    B.view().innerHTML = B.top('Diferenciar ' + esc(g.nom), { back: 'academia-panel' }) + '<div class="wrap ah">' + hdr2(g.i + ' / ' + g.n, g.score + ' pts') + '<div class="ah-card-q">' + guia() + '<p class="ah-prompt">' + g.q.prompt + '</p>' + (g.q.big ? '<p class="he ah-big" lang="he">' + esc(g.q.big) + '</p>' : '') + '<div class="ah-opts he-opts">' + g.q.opts.map((o, i) => '<button class="ah-opt he" lang="he" data-act="ac2-std" data-i="' + i + '">' + esc(o.label) + '</button>').join('') + '</div><div id="ah-fb"></div></div></div>';
  }

  // ---- Administración de la academia ----
  const esAdmin = () => { const C = window.BH_CUENTA; if (!C || C.mode !== 'cuenta') return true; return !!(C.user && ['principal', 'admin'].includes(C.user.rol)); };
  async function vAdmin() {
    if (!esAdmin()) return B.go('academia');
    const P = JSON.parse(JSON.stringify(await pdata())); P.preguntas = P.preguntas || []; P.lecciones = P.lecciones || []; P.juegos = P.juegos || []; P.ocultos = P.ocultos || [];
    let rep = []; try { const r = await fetch('api/admin/registro?accion=reporte_contenido', { credentials: 'same-origin', headers: { 'X-BH': '1' } }); if (r.ok) { const j = await r.json(); rep = (j.registro || j.items || []).slice(0, 30); } } catch (e) { }
    const loc = AS().reportes || [];
    B.view().innerHTML = B.top('Administración de la academia', { back: 'academia' }) + '<div class="wrap ah-home ac2-admin"><p style="margin-top:12px">Los cambios se guardan en este dispositivo y se aplican de inmediato aquí. Para publicarlos para todos, descarga el archivo y súbelo como <code>data/academia-plus.json</code>.</p>' +
      '<div class="btns"><button class="btn solid" data-act="ac2-adm-exp">Descargar academia-plus.json</button><button class="btn" data-act="ac2-adm-reset">Descartar mis cambios locales</button></div>' +
      '<details open><summary>Preguntas propias (' + P.preguntas.length + ')</summary><p class="muted">Se usan en «Supera al Moreh», en los juegos de preguntas de Beit Hatzirah y en «Preguntas de Beit Hatzirah». La referencia se verifica contra la Biblia de la app.</p>' +
      '<form data-ac2="pregunta" class="ac2-form"><input name="q" placeholder="Pregunta" required><input name="ok" placeholder="Respuesta correcta" required><input name="no1" placeholder="Alternativa incorrecta 1" required><input name="no2" placeholder="Alternativa incorrecta 2" required><input name="no3" placeholder="Alternativa incorrecta 3" required><input name="exp" placeholder="Explicación"><input name="ref" placeholder="Referencia (p. ej. GEN 1:1)"><select name="kind"><option value="tora">Torá</option><option value="vocabulario">Vocabulario</option><option value="gramatica">Gramática</option><option value="verbos">Verbos</option><option value="letras">Letras</option></select><button class="btn solid">Agregar pregunta</button></form>' +
      '<div class="rows">' + P.preguntas.map((q, i) => '<div class="row"><span class="t"><b>' + esc(q.q) + '</b><span>✓ ' + esc(q.ok) + ' · ✗ ' + q.no.map(esc).join(' / ') + (q.ref ? ' · ' + esc(q.ref) : '') + '</span></span><button class="chip" data-act="ac2-adm-del" data-t="preguntas" data-i="' + i + '">Eliminar</button></div>').join('') + '</div></details>' +
      '<details><summary>Lecciones propias (' + P.lecciones.length + ')</summary><form data-ac2="leccion" class="ac2-form"><input name="t" placeholder="Título" required><select name="nivel">' + [1, 2, 3, 4, 5, 6, 7].map(n => '<option value="' + n + '">Nivel ' + n + '</option>').join('') + '</select><textarea name="texto" rows="6" placeholder="Texto de la lección (párrafos separados por una línea en blanco)" required></textarea><input name="refs" placeholder="Referencias separadas por coma (GEN 1:1, EXO 3:14)"><button class="btn solid">Agregar lección</button></form>' +
      '<div class="rows">' + P.lecciones.map((l, i) => '<div class="row"><span class="t"><b>' + esc(l.t) + '</b><span>Nivel ' + l.nivel + '</span></span><button class="chip" data-act="ac2-adm-del" data-t="lecciones" data-i="' + i + '">Eliminar</button></div>').join('') + '</div></details>' +
      '<details><summary>Vocabulario por categorías</summary><form data-ac2="vocab" class="ac2-form"><select name="cat">' + P.vocab.map(c => '<option value="' + c.id + '">' + esc(c.t) + '</option>').join('') + '</select><input name="k" placeholder="Número del léxico (p. ej. 3899)" inputmode="numeric" required><button class="btn solid">Agregar palabra</button></form><p class="muted">La palabra se agrega solo si existe en el léxico y tiene significado en español.</p></details>' +
      '<details><summary>Juegos de preguntas</summary><form data-ac2="juego" class="ac2-form"><input name="t" placeholder="Nombre del juego" required><input name="d" placeholder="Descripción"><button class="btn solid">Crear juego</button></form><p class="muted">Un juego creado aquí aparece en «Juegos de hebreo» y usa tus preguntas propias.</p><div class="rows">' + P.juegos.map((j, i) => '<div class="row"><span class="t"><b>' + esc(j.t) + '</b></span><button class="chip" data-act="ac2-adm-del" data-t="juegos" data-i="' + i + '">Eliminar</button></div>').join('') + '</div></details>' +
      '<details><summary>Evaluaciones publicadas</summary>' + Object.entries(P.examenes).map(([k, e]) => '<label class="rc2-sw"><input type="checkbox" data-ac2ex="' + k + '"' + (P.ocultos.includes(k) ? '' : ' checked') + '><span>' + esc(e[0]) + '</span></label>').join('') + '</details>' +
      '<details><summary>Niveles del programa</summary>' + P.programa.map((n, i) => '<form data-ac2="nivel" data-i="' + i + '" class="ac2-form"><b>Nivel ' + n.n + '</b><input name="t" value="' + esc(n.t) + '"><input name="desc" value="' + esc(n.desc) + '"><button class="btn">Guardar</button></form>').join('') + '</details>' +
      '<details open><summary>Reportes de errores (' + (rep.length + loc.length) + ')</summary><p class="muted">Los estudiantes pueden reportar un error desde cada pregunta. También aparecen en Administración de usuarios → Registro de actividad.</p><div class="rows">' + rep.map(x => '<div class="row"><span class="t"><b>' + esc(x.detalle || '') + '</b><span>' + esc(x.actor || '') + ' · ' + new Date(x.ts).toLocaleString('es') + '</span></span></div>').join('') + loc.map(x => '<div class="row"><span class="t"><b>' + esc(x.c) + '</b><span>en este dispositivo · ' + new Date(x.t).toLocaleString('es') + '</span></span></div>').join('') + '</div></details></div>';
    ADM = P;
  }
  let ADM = null;
  function admGuardar() { B.Store.set('override:academia-plus.json', ADM); PD = ADM; B.toast('Guardado en este dispositivo'); vAdmin(); }

  /* ---------- registro de lo visitado del programa ---------- */
  window.addEventListener('hashchange', () => {
    const h = location.hash.slice(1); if (!h) return; const s = AS(); if (s.visto[h]) return;
    pdata().then(P => { if (P.programa.some(n => n.unidades.some(u => u.items.some(i => i[1] === h)))) { const s2 = AS(); s2.visto[h] = Date.now(); ASAVE(s2); } }).catch(() => { });
  });

  /* ---------- acciones ---------- */
  async function abrirJuego(id, p) {
    const F = { letras22: jLetras22, escalera: jEscalera, escuchaste: jEscuchaste, memoria: () => jMemoria(p), parejas: () => jParejas(p), bingo: () => jBingo(p), adivina: jAdivina, traductor: jTraductor, carrera: jCarrera, caza: jCaza, verbolab: jVerbolab, detective: () => jDetective(), supera: jSupera };
    if (!F[id]) return B.go('juegos');
    await base(); return F[id]();
  }
  Object.assign(EXT.act, {
    'ac2-std': el => responde(+el.dataset.i),
    'ac2-sig': () => siguiente(),
    'ac2-otra': (el, ev) => { if (ev) ev.preventDefault(); G2 = null; abrirJuego(el.dataset.id, location.hash.slice(1).split('-')); },
    'ac2-escq': el => { const g = G2; if (g.answered) return; const i = +el.dataset.i; const ok = i === g.q.ok; g.q.picked = i; g.n++; g.answered = true; g.ultimoOk = ok; document.querySelectorAll('.ah-opt').forEach((b, j) => { b.disabled = true; if (j === g.q.ok) b.classList.add('ok'); else if (j === i) b.classList.add('bad'); }); if (ok) { g.ok++; g.score += 10 + g.paso * 2; } else g.vidas--; A().logAnswer(g.q, ok); EXT.academiaHook(g.q, ok); document.getElementById('ah-fb').innerHTML = '<div class="ah-fb ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? '¡Subes un peldaño!' : 'Pierdes una vida.') + '</b><p>' + esc(g.q.exp || '') + '</p>' + reportar('escalera: ' + (g.q.prompt || '').replace(/<[^>]+>/g, '')) + '</div><div class="btns"><button class="btn solid" data-act="ac2-sig">Siguiente</button></div>'; },
    'ac2-l22o': el => { const g = G2; const h = el.dataset.h; if (h === g.base[g.next].he) { g.next++; g.ok++; g.n++; if (g.next >= 22) { g.fase = 1; g.qi = 0; return nuevaL22(); } pintaL22(); } else { g.err++; g.n++; B.toast('No: después de ' + (g.next ? g.base[g.next - 1].he : 'el comienzo') + ' viene otra letra'); pintaL22(); } },
    'ac2-l22q': el => { const g = G2; if (g.answered) return; const i = +el.dataset.i, ok = i === g.q.ok; g.n++; g.answered = true; document.querySelectorAll('.ah-opt').forEach((b, j) => { b.disabled = true; if (j === g.q.ok) b.classList.add('ok'); else if (j === i) b.classList.add('bad'); }); if (ok) g.ok++; else g.err++; const lq = { kind: 'letras', opts: g.q.opts.map(x => ({ label: x })), ok: g.q.ok, picked: i }; EXT.academiaHook(lq, ok); document.getElementById('ah-fb').innerHTML = '<div class="ah-fb ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? '¡Correcto!' : 'No es correcto.') + '</b><p>' + esc(g.q.exp) + '</p></div><div class="btns"><button class="btn solid" data-act="ac2-l22n">Siguiente</button></div>'; },
    'ac2-l22n': () => { G2.answered = false; siguiente(); },
    'ac2-escu': el => responde(+el.dataset.i),
    'ac2-escu-oir': () => G2 && G2.q && say(G2.q.w.he, .8), 'ac2-escu-lento': () => G2 && G2.q && say(G2.q.w.he, .5),
    'ac2-mem': el => { const g = G2; const i = +el.dataset.i; if (g.open.length === 2 || g.open.includes(i) || g.found.includes(g.cards[i][1])) return; g.open.push(i); pintaMem(); if (g.open.length === 2) { g.tries++; const [a, b] = g.open; setTimeout(() => { if (g.cards[a][1] === g.cards[b][1]) { g.found.push(g.cards[a][1]); if (navigator.vibrate) navigator.vibrate(15); } g.open = []; if (g.found.length === g.n) { const secs = Math.round((Date.now() - g.t0) / 1000); return fin2('memoria', Math.max(10, g.n * 20 - (g.tries - g.n) * 4), g.n, g.n, '<p>' + g.tries + ' intentos en ' + secs + ' s (tablero de ' + g.n + ' parejas).</p>', 'juego2-memoria'); } pintaMem(); }, 750); } },
    'ac2-par-sel': el => { const g = G2; const i = +el.dataset.i; g.sel = g.sel === i ? null : i; pintaPar(); },
    'ac2-bingo': el => { const g = G2; const i = +el.dataset.i; const c = g.calls[g.ci]; if (g.marks.includes(i)) return; if (g.board[i] === c) { g.marks.push(i); g.ok++; g.ci++; } else { g.err++; B.toast('No corresponde: ' + c.pista); } pintaBingo(); },
    'ac2-bingo-no': () => { const g = G2; const c = g.calls[g.ci]; if (g.board.includes(c)) { g.err++; B.toast('¡Sí estaba en tu cartón!'); g.marks.push(g.board.indexOf(c)); } else g.ok++; g.ci++; pintaBingo(); },
    'ac2-bingo-oir': () => { const c = G2.calls[G2.ci]; if (c) say(c.say); },
    'ac2-adv-t': el => { G2.escrito += el.dataset.t; pintaAdiv(); }, 'ac2-adv-borra': () => { G2.escrito = G2.escrito.slice(0, -1); pintaAdiv(); },
    'ac2-adv-pista': () => { G2.pistas = Math.min(5, G2.pistas + 1); pintaAdiv(); },
    'ac2-adv-ok': () => { const g = G2; const ok = plain(g.escrito) === plain(g.w.he); if (ok) { g.ok++; g.score += Math.max(10, 60 - g.pistas * 10); } document.getElementById('ah-fb').innerHTML = '<div class="ah-fb ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? '¡La descubriste!' : 'No es esa palabra.') + '</b>' + (ok ? '<p>' + esc(g.w.he) + ' (' + esc(g.w.tr) + ') = «' + esc(g.w.es) + '».</p><div class="btns"><button class="btn solid" data-act="ac2-sig">Siguiente</button></div>' : '<p>Puedes corregir, pedir otra pista o rendirte.</p>') + '</div>'; A().logAnswer({ kind: 'vocabulario', key: 'W:' + g.w.k }, ok); },
    'ac2-adv-rinde': () => { const g = G2; A().logAnswer({ kind: 'vocabulario', key: 'W:' + g.w.k }, false); document.getElementById('ah-fb').innerHTML = '<div class="ah-fb bad"><b>La palabra era ' + esc(g.w.he) + '</b><p>' + esc(g.w.tr) + ' = «' + esc(g.w.es) + '».</p></div><div class="btns"><button class="btn solid" data-act="ac2-sig">Siguiente</button></div>'; },
    'ac2-carrera': el => { if (el.dataset.t === '1') A().startGame('carrera', { gens: ['significa'], timed: true, title: 'Carrera de vocabulario', back: 'juego2-carrera' }); else A().startGame('significa', { n: 20, title: 'Carrera de vocabulario (sin reloj)', back: 'juego2-carrera' }); },
    'ac2-caza': el => { const g = G2; if (g.answered) return; const i = +el.dataset.i; g.sel = g.sel.includes(i) ? g.sel.filter(x => x !== i) : g.sel.concat(i); el.classList.toggle('on'); },
    'ac2-caza-ok': () => { const g = G2; if (g.answered) return; g.answered = true; const D = A().D(); let bien = 0, mal = 0; g.items.forEach((it, i) => { const b = document.querySelector('[data-act="ac2-caza"][data-i="' + i + '"]'); const s = g.sel.includes(i); if (it.ok && s) { bien++; b.classList.add('ok'); } else if (!it.ok && s) { mal++; b.classList.add('bad'); } else if (it.ok) b.classList.add('miss'); b.disabled = true; }); const tot = g.items.filter(x => x.ok).length; const ok = bien === tot && !mal; if (ok) g.ok++; g.score += Math.max(0, bien * 5 - mal * 5); const s = AS(); s.raices['R:' + g.r] = 1; ASAVE(s); A().logAnswer({ kind: 'raices', key: 'R:' + g.r }, ok);
      document.getElementById('ah-fb').innerHTML = '<div class="ah-fb ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? '¡Encontraste toda la familia!' : bien + ' de ' + tot + ' correctas' + (mal ? ', ' + mal + ' de otra raíz' : '')) + '</b><p>Familia de ' + g.r.split('').join('־') + ': ' + g.items.filter(x => x.ok).map(x => x.he + ' «' + x.es + '»').join(' · ') + '. Las demás tienen otra raíz según el índice de raíces del léxico.</p><a href="#raiz-' + encodeURIComponent(g.r) + '">Explorar la raíz</a> ' + reportar('caza: raíz ' + g.r) + '</div><div class="btns"><button class="btn solid" data-act="ac2-sig">Siguiente</button></div>'; },
    'ac2-det': el => { const g = G2; if (g.answered) return; const i = +el.dataset.i; g.sel = g.sel.includes(i) ? g.sel.filter(x => x !== i) : g.sel.concat(i); el.classList.toggle('on'); },
    'ac2-det-ok': () => { const g = G2; if (g.answered) return; g.answered = true; let bien = 0, mal = 0, tot = 0; const det = [];
      g.ws.forEach((w, i) => { const b = document.querySelector('[data-act="ac2-det"][data-i="' + i + '"]'); const t = g.T[2](segsOf(w[2])); const s = g.sel.includes(i); if (t) tot++; if (t && s) { bien++; b.classList.add('ok'); } else if (!t && s) { mal++; b.classList.add('bad'); } else if (t) b.classList.add('miss'); b.disabled = true; if (t || s) det.push(noTeam(w[0]) + ': ' + descr({ segs: segsOf(w[2]) })); });
      const ok = bien === tot && !mal; if (ok) g.ok++; g.score += Math.max(0, bien * 5 - mal * 5); A().logAnswer({ kind: 'lectura', key: 'D:' + g.ref }, ok);
      document.getElementById('ah-fb').innerHTML = '<div class="ah-fb ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? '¡Caso resuelto!' : bien + ' de ' + tot + ' encontradas' + (mal ? ', ' + mal + ' que no corresponden' : '')) + '</b><ul>' + det.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul><a href="#' + B.refRoute(g.ref) + '">Leer ' + esc(B.refLabel(g.ref)) + '</a> ' + reportar('detective: ' + g.ref + ' ' + g.T[0]) + '</div><div class="btns"><button class="btn solid" data-act="ac2-sig">Siguiente</button></div>'; },
    'ac2-sup-pista': el => { const g = G2; if (g.answered || g.pista) return; g.pista = true; const malas = [...document.querySelectorAll('.ah-opt')].map((b, j) => j).filter(j => j !== g.q.ok); shuffle(malas).slice(0, Math.max(0, malas.length - 1)).forEach(j => { const b = document.querySelectorAll('.ah-opt')[j]; b.disabled = true; b.classList.add('off'); }); el.disabled = true; B.toast('El Moreh descartó opciones incorrectas'); },
    'ac2-entrena': () => rondaEntrena(),
    'ac2-say': el => say(el.dataset.h, VOZ.rate), 'ac2-stop': () => { if (window.speechSynthesis) speechSynthesis.cancel(); },
    'ac2-iq': el => { const ok = el.dataset.ok === 'true'; el.parentElement.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.dataset.ok === 'true') b.classList.add('on'); }); el.classList.add(ok ? 'on' : 'bad'); if (ok) gain(2); },
    'ac2-lq': el => { const ok = el.dataset.ok === 'true'; el.parentElement.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.dataset.ok === 'true') b.classList.add('on'); }); el.classList.add(ok ? 'on' : 'bad'); const t = el.dataset.t; const s = AS(); const r = s.lst[t] = s.lst[t] || [0, 0]; r[1]++; if (ok) r[0]++; else { const k = [t, el.dataset.l].sort().join('|'); s.conf.l[k] = (s.conf.l[k] || 0) + 1; } ASAVE(s); if (ok) gain(2); },
    'ac2-pad': el => { if (!PAD) return; const k = el.dataset.k; if (k === 'limpiar') { PAD.trazos = []; PAD.cmp = false; } if (k === 'modelo') PAD.ver = !PAD.ver; if (k === 'comparar') PAD.cmp = !PAD.cmp; PAD.dib(); },
    'ac2-pad-eval': el => { const s = AS(); const m = el.dataset.m; const r = s.escritura[m] = s.escritura[m] || [0, 0]; r[1]++; if (el.dataset.ok === '1') r[0]++; ASAVE(s); gain(2); B.toast('Anotado'); PAD.trazos = []; PAD.cmp = false; PAD.dib(); },
    'ac2-meta': el => { const s = AS(); s.meta = +el.dataset.m; ASAVE(s); vPanel(); },
    'ac2-voc-add': el => { const s = L1().get(); const id = 'lx-' + el.dataset.k; if (!s.srs[id]) s.srs[id] = { b: 0, due: Date.now(), err: 0, ok: 0 }; L1().save(s); el.textContent = '✓ En tu repaso'; el.classList.add('on'); },
    'ac2-voc-todas': async el => { const P = await pdata(); const c = P.vocab.find(x => x.id === el.dataset.c); const s = L1().get(); c.ks.forEach(k => { if (!s.srs['lx-' + k]) s.srs['lx-' + k] = { b: 0, due: Date.now(), err: 0, ok: 0 }; }); L1().save(s); B.toast(c.ks.length + ' palabras en tu repaso'); vVocab(['', c.id]); },
    'ac2-rep-ini': () => { REP.i = 0; REP.vista = false; pintaRep(); }, 'ac2-rep-ver': () => { REP.vista = true; pintaRep(); say(REP.IT[REP.cola[REP.i]].he); },
    'ac2-rate': el => { const id = REP.cola[REP.i]; calificar(id, +el.dataset.r); REP.hechas++; if (+el.dataset.r === 0) REP.cola.push(id); REP.i++; REP.vista = false; pintaRep(); },
    'ac2-rep-nuevas': async () => { const D = await base(); const s = L1().get(); const nuevas = D.words.filter(w => w.n >= 100 && !s.srs['lx-' + w.k]).sort((a, b) => b.n - a.n).slice(0, 10); nuevas.forEach(w => { s.srs['lx-' + w.k] = { b: 0, due: Date.now(), err: 0, ok: 0 }; }); L1().save(s); B.toast(nuevas.length + ' palabras nuevas'); vRepaso(); },
    'ac2-dq': el => { const ok = el.dataset.ok === 'true'; el.parentElement.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.dataset.ok === 'true') b.classList.add('on'); }); el.classList.add(ok ? 'on' : 'bad'); },
    'ac2-dfin': el => { const n = +el.dataset.n; const ok = document.querySelectorAll('.ac2-iq button.on:not(.bad)').length; if (n && document.querySelectorAll('.ac2-iq button:disabled').length < n * 2) { B.toast('Responde todas las preguntas'); return; } EXT._ac2marca && EXT._ac2marca(); B.go('desafio-diario'); },
    'ac2-dadd': el => { const s = L1().get(); el.dataset.ks.split(',').filter(Boolean).forEach(k => { if (!s.srs['lx-' + k]) s.srs['lx-' + k] = { b: 0, due: Date.now(), err: 0, ok: 0 }; }); L1().save(s); B.toast('Añadidas a tu repaso'); },
    'ac2-clase': el => { const T = TEMAS[el.dataset.t] || TEMAS.letras; A().startGame('clase-' + el.dataset.t, { gens: T[1], n: 6, title: 'Clase con el Moreh: ' + T[0], back: 'morehclase-' + el.dataset.t }); },
    'ac2-cert-print': () => window.print(),
    'ac2-cert-img': async el => { const box = document.getElementById('ac2-cert'); if (!box) return; const W = 1600, H = 1130; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#F6F1E7'; x.fillRect(0, 0, W, H); x.strokeStyle = '#C6A15B'; x.lineWidth = 10; x.strokeRect(40, 40, W - 80, H - 80); x.lineWidth = 2; x.strokeRect(62, 62, W - 124, H - 124); x.textAlign = 'center'; x.fillStyle = '#8A6A2E'; x.font = '700 64px "BH Hebrew", serif'; x.fillText('בֵּית הַצִּרְעָה', W / 2, 200); x.fillStyle = '#111'; x.font = '600 58px "BH Serif", Georgia, serif'; x.fillText('Certificado digital de finalización', W / 2, 300); const t = [...box.querySelectorAll('p,h3,h4,small')].map(e => [e.tagName, e.textContent]).filter(e => !/בֵּית/.test(e[1])); let y = 390; t.forEach(([tg, s]) => { x.font = (tg === 'H3' ? '600 64px' : tg === 'H4' ? '600 48px' : tg === 'SMALL' ? 'italic 28px' : '36px') + ' "BH Serif", Georgia, serif'; x.fillStyle = tg === 'SMALL' ? '#5E5546' : '#111'; x.fillText(s, W / 2, y); y += tg === 'H3' ? 100 : 70; }); c.toBlob(async b => { const f = new File([b], 'certificado-beit-hatzirah.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: 'Certificado' }); return; } catch (e) { } } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); }, 'image/png'); },
    'ac2-reportar': async el => { const txt = prompt('Describe el error que encontraste:', ''); if (!txt) return; const c = (el.dataset.c || '') + ' — ' + txt; const s = AS(); s.reportes = (s.reportes || []).concat([{ t: Date.now(), c: c.slice(0, 400), ruta: location.hash }]).slice(-50); ASAVE(s); try { await fetch('api/academia/reporte', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-BH': '1' }, body: JSON.stringify({ texto: c.slice(0, 400), ruta: location.hash.slice(1, 80) }) }); } catch (e) { } B.toast('Gracias: el reporte llegó a la administración'); },
    'ac2-adm-exp': () => { const b = new Blob([JSON.stringify(ADM)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'academia-plus.json'; a.click(); },
    'ac2-adm-reset': () => { if (!confirm('¿Descartar los cambios locales de la academia?')) return; B.Store.set('override:academia-plus.json', null); PD = null; vAdmin(); },
    'ac2-adm-del': el => { ADM[el.dataset.t].splice(+el.dataset.i, 1); admGuardar(); }
  });
  // reto de nikud del desafío diario: se marca al terminar la partida
  const prevHook = EXT.academiaHook;
  document.addEventListener('submit', async e => {
    const f = e.target; const t = f.dataset && f.dataset.ac2; if (!t) return; e.preventDefault(); const fd = Object.fromEntries(new FormData(f).entries());
    if (t === 'pregunta') { if (fd.ref && !(await refOk(fd.ref.trim().toUpperCase()))) return B.toast('La referencia no existe en la Biblia de la app'); ADM.preguntas.push({ q: fd.q.trim(), ok: fd.ok.trim(), no: [fd.no1, fd.no2, fd.no3].map(x => x.trim()), exp: fd.exp.trim(), ref: (fd.ref || '').trim().toUpperCase(), kind: fd.kind }); }
    if (t === 'leccion') { const refs = (fd.refs || '').split(',').map(x => x.trim().toUpperCase()).filter(Boolean); for (const r of refs) if (!(await refOk(r))) return B.toast('Referencia inexistente: ' + r); ADM.lecciones.push({ t: fd.t.trim(), nivel: +fd.nivel, texto: fd.texto, refs }); }
    if (t === 'vocab') { const D = await base(); const L = D.LX[fd.k.trim()]; if (!L || !L[3]) return B.toast('Ese número no existe en el léxico o no tiene significado en español'); const c = ADM.vocab.find(x => x.id === fd.cat); if (!c.ks.includes(fd.k.trim())) c.ks.push(fd.k.trim()); }
    if (t === 'juego') ADM.juegos.push({ t: fd.t.trim(), d: (fd.d || '').trim() });
    if (t === 'nivel') { const n = ADM.programa[+f.dataset.i]; n.t = fd.t; n.desc = fd.desc; }
    admGuardar();
  });
  document.addEventListener('change', e => {
    const t = e.target; if (t.dataset && t.dataset.ac2ex && ADM) { ADM.ocultos = ADM.ocultos || []; const k = t.dataset.ac2ex; ADM.ocultos = t.checked ? ADM.ocultos.filter(x => x !== k) : ADM.ocultos.concat(k); admGuardar(); }
    if (t.id === 'ac2-rate') { VOZ.rate = +t.value; const v = document.getElementById('ac2-ratev'); if (v) v.textContent = t.value; }
    if (t.id === 'ac2-rep') VOZ.rep = t.checked;
  });
  document.addEventListener('input', e => { if (e.target.id === 'ac2-rate') { VOZ.rate = +e.target.value; const v = document.getElementById('ac2-ratev'); if (v) v.textContent = e.target.value; } });
  async function refOk(r) { const m = r.match(/^([1-3]?[A-Z]{2,3}) (\d+):(\d+)$/); if (!m || !B.BY[m[1]]) return false; try { const d = await B.getBookV(m[1]); return !!(d.c[+m[2] - 1] && d.c[+m[2] - 1][+m[3] - 1]); } catch (e) { return false; } }

  /* ---------- rutas ---------- */
  Object.assign(EXT.routes, {
    juegos: vJuegos, 'academia-panel': vPanel, programa: vPrograma, 'intro-hebreo': vIntro, 'letras-hebreas': p => vLetras(['', '']), letra: p => vLetras(p), escritura: vEscritura, 'lectura-voz': () => vLectura(['']),
    'biblioteca-vocab': () => vVocab(['', '']), vocabcat: p => vVocab(['', p.slice(1).join('-')]), 'repaso-palabras': vRepaso, 'desafio-diario': () => vDiario(['', '']), diario: p => vDiario(['', p.slice(1).join('-')]), 'moreh-clase': () => vMorehClase(['', '']), morehclase: p => vMorehClase(['', p.slice(1).join('-')]), lecturavoz: p => vLectura(['', ...p.slice(1)]),
    examenes: vExamenes, examen: vExamen, certificado: vCertificado, 'academia-admin': vAdmin, leccion2: vLeccion2, entrena: vEntrena,
    juego2: async p => { G2 = G2 && G2.diarioNext ? { diarioNext: G2.diarioNext } : null; return abrirJuego(p[1], p); }
  });
  ['juegos', 'academia-panel', 'programa', 'intro-hebreo', 'letras-hebreas', 'letra', 'escritura', 'lectura-voz', 'biblioteca-vocab', 'repaso-palabras', 'desafio-diario', 'moreh-clase', 'examenes', 'examen', 'certificado', 'academia-admin', 'leccion2', 'entrena', 'juego2', 'vocabcat', 'diario', 'morehclase', 'lecturavoz'].forEach(r => { EXT.tabs[r] = 'aprender'; });
  EXT.academiaPlusHome = () => {
    const it = (r, i, t, d, cls) => '<a class="' + (cls || '') + '" href="#' + r + '"><span' + (/[\u05D0-\u05EA]/.test(i) ? ' class="he" lang="he"' : '') + '>' + i + '</span><div><b>' + t + '</b><small>' + d + '</small></div></a>';
    return '<div class="group-title"><h3>Tu camino de estudio</h3></div><div class="ac2-home-new">' + it('academia-panel', '📊', 'Panel del estudiante', 'Tu progreso, recomendaciones y logros', 'main') + it('programa', '①', 'Programa de 7 niveles', 'De las letras al análisis') + it('juegos', '🎮', 'Juegos de hebreo', 'מִשְׂחָקֵי עִבְרִית') +
      it('desafio-diario', '☀', 'Desafío diario', 'Siete retos nuevos cada día') + it('repaso-palabras', '↻', 'Repaso espaciado', 'Fácil, difícil o no la recordé') + it('moreh-clase', '✦', 'Aprende con el Moreh', 'Clase guiada según tus resultados') + it('escritura', '✍', 'Escritura', 'Traza las letras con el dedo') +
      it('lectura-voz', '🔊', 'Lectura en voz alta', 'Escucha, repite y grábate') + it('examenes', '🎓', 'Exámenes y certificados', '14 exámenes con certificado') + (esAdmin() && window.BH_CUENTA && window.BH_CUENTA.mode === 'cuenta' ? it('academia-admin', '⚙', 'Administrar la academia', 'Preguntas, lecciones y reportes') : '') + '</div>';
  };
  EXT.academiaPlus = { JUEGOS, pdata, estad, GENG, palabra, estado: () => G2, AS, logros: E => LOGROS(E) };
})();
