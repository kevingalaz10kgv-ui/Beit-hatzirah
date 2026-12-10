/* BEIT HATZIRAH — Moreh Gabriel ben Eliyah: «Investigar un tema», shiurim y evaluaciones.
   Recupera el contenido real de todos los módulos (índice del Moreh: Biblia, léxico, raíces, biblioteca, cronología, Atlas,
   arqueología, Mishkán, parashiot, Besorá, Sefarim Jitzonim…) y lo organiza en una investigación de diez secciones.
   Cada dato lleva su tipo (texto bíblico, traducción, interpretación, tradición, evidencia histórica, evidencia arqueológica,
   hipótesis académica) y cada referencia abre el pasaje en la app. No se redacta nada que no esté en los datos: si falta
   información, la sección lo dice. No es un modelo de lenguaje: es recuperación y organización de contenido verificado. */
(function () {
  'use strict';
  const EXT = window.BH_EXT;
  let B = null;
  const prevInit = EXT.init;
  EXT.init = api => { if (prevInit) prevInit(api); B = api; };
  const esc = s => B.esc(s);
  const N = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const cons = s => (s || '').replace(/[^א-ת]/g, '').replace(/[ךםןףץ]/g, c => ({ 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' })[c]);
  const TAG = { texto: 'Texto bíblico', trad: 'Traducción', interp: 'Interpretación', trad2: 'Tradición', hist: 'Evidencia histórica', arq: 'Evidencia arqueológica', hip: 'Hipótesis académica', datos: 'Datos lingüísticos' };
  const tag = k => '<span class="iv-tag t-' + k + '">' + TAG[k] + '</span>';
  const refBtn = r => '<button class="iv-ref" data-act="iv-ref" data-r="' + esc(r) + '">' + esc(B.refLabel(r)) + '</button>';
  const REF = /^([1-3]?[A-Z]{2,3}) (\d+):(\d+)$/;
  const g = n => B.getJSON(n).catch(() => null);
  const FUENTES_BUSQUEDA = [['Biblia y léxico', 'lex'], ['Biblioteca del Moreh', 'bib'], ['Raíces hebreas', 'raiz'], ['Cronología', 'evento'], ['Atlas', 'lugar'], ['Arqueología', 'hallazgo'], ['Mishkán y Beit Hamikdash', 'museo'], ['Parashiot', 'par'], ['Besorá y Sefarim Jitzonim', 'tema']];

  async function verso(ref) { const m = ref.match(REF); if (!m) return null; try { const d = await B.getBookV(m[1]); const c = d.c[+m[2] - 1][+m[3] - 1]; return c ? { es: B.es(c[0] || ''), he: c[1] && c[1] !== '^' && !B.BY[m[1]].nt ? B.heb(c[1]) : '' } : null; } catch (e) { return null; } }
  const refsDe = x => (x && (x.refs || x.refsAll) || []).filter(r => REF.test(r));

  /* ---------- recuperación ---------- */
  async function recuperar(q, prog) {
    const tick = i => prog && prog(i);
    const R = EXT.kb ? await EXT.kb.search(q, { limit: 30 }) : []; tick(1);
    const by = t => R.filter(r => r.d.type === t).map(r => r.d);
    const LX = await g('lexico.json') || {}; tick(2);
    // palabras hebreas: escritas en la pregunta, halladas por el índice o por el significado en español
    const keys = [];
    (q.match(/[א-ת][ְ-ׇא-ת]*/g) || []).forEach(h => { const c0 = cons(h); const hit = Object.entries(LX).filter(([k, L]) => cons(L[0]) === c0).sort((a, b) => b[1][5] - a[1][5])[0]; if (hit && !keys.includes(hit[0])) keys.push(hit[0]); });
    by('lex').slice(0, 3).forEach(d => { if (!keys.includes(d.data.k) && keys.length < 3) keys.push(d.data.k); });
    if (keys.length < 2) { const words = N(q).replace(/^(el|la|los|las) (significado|concepto|historia) de (la palabra )?/, '').split(/\s+/).filter(w => w.length > 3 && !/^(sobre|entre|desde|hasta|cual|como|para|significado|concepto|historia|palabra|hebreo|hebrea|torah|tora|raices|expresion|relacion|conexiones|otros|pasajes)$/.test(w));
      words.forEach(w => { const hit = Object.entries(LX).filter(([k, L]) => L[3] && N(L[3]).split(/[;,()]/).some(x => x.trim() === w || x.trim().startsWith(w + ' '))).sort((a, b) => b[1][5] - a[1][5])[0]; if (hit && !keys.includes(hit[0]) && keys.length < 3) keys.push(hit[0]); }); }
    const RL = EXT.raicesLab ? await EXT.raicesLab.catalogo().catch(() => []) : []; tick(3);
    const rootOf = k => { const L = LX[k]; return L && L[7] ? RL.find(r => r.c === cons(L[7])) : null; };
    const BIB = by('bib').slice(0, 3); const EV = by('evento').concat(by('periodo')).slice(0, 5); tick(4);
    const LUG = by('lugar').concat(by('tribu'), by('region')).slice(0, 5); tick(5);
    const ARQ = by('hallazgo').concat(by('manuscrito')).slice(0, 4); tick(6);
    const MUS = by('museo').concat(by('mishkan')).slice(0, 3); tick(7);
    const PAR = by('par').slice(0, 2); const BES = by('tema').concat(by('prof'), by('faq')).slice(0, 2); const SEF = by('sefcmp').slice(0, 2); tick(8);
    return { q, R, LX, keys, rootOf, BIB, EV, LUG, ARQ, MUS, PAR, BES, SEF };
  }

  /* ---------- las diez secciones ---------- */
  async function construir(D) {
    const S = []; const vacio = '<p class="iv-vacio">No hay información verificada suficiente en Beit Hatzirah sobre este punto.</p>';
    const top = D.BIB[0] || D.MUS[0] || D.EV[0] || D.LUG[0] || null;
    const allRefs = [];
    const addRefs = rs => rs.forEach(r => { if (REF.test(r) && !allRefs.includes(r)) allRefs.push(r); });
    D.BIB.forEach(b => addRefs(refsDe(b.data))); D.EV.forEach(e => addRefs(refsDe(e.data))); D.MUS.forEach(m => addRefs(refsDe(m.data))); D.LUG.forEach(l => addRefs(refsDe(l.data).slice(0, 3)));
    const LM = await g('lemas.json') || {}; D.keys.forEach(k => { addRefs((LM[k] || []).slice(0, 3)); if (D.LX[k] && D.LX[k][6]) addRefs([D.LX[k][6]]); });
    // 1. Introducción
    let intro = '';
    if (top) { const d = top.data || {}; let txt = d.directa || d.desc || d.rasgos || d.nota || d.terr || ''; if (txt.length < 80 && d.sencillo && d.sencillo !== txt) txt = d.sencillo.startsWith(txt.replace(/\.$/, '')) ? d.sencillo : (txt ? txt + ' ' : '') + d.sencillo; if (txt.length < 80 && d.profundo && d.profundo[0]) txt += ' ' + d.profundo[0]; intro = '<p>' + esc(txt) + '</p><p class="iv-src">Fuente: ' + esc(fuenteDe(top)) + '.</p>'; }
    else if (D.keys.length) { const L = D.LX[D.keys[0]]; intro = '<p>El tema se centra en la palabra hebrea <b class="he" lang="he">' + esc(L[0]) + '</b> («' + esc(BH_glosa(L)) + '»), que aparece ' + L[5] + ' veces en el Tanaj.</p>'; }
    S.push(['Introducción', intro || vacio, top && top.type === 'bib' ? 'interp' : 'datos']);
    // 2. Definición del concepto
    let def = '';
    D.BIB.slice(0, 2).forEach(b => { if (b.data.sencillo) def += '<p><b>' + esc(b.title) + ':</b> ' + esc(b.data.sencillo) + '</p>'; });
    D.keys.slice(0, 2).forEach(k => { const L = D.LX[k]; const r = D.rootOf(k); def += '<p><b class="he" lang="he">' + esc(L[0]) + '</b>: ' + esc(BH_glosa(L)) + (r ? '. Raíz ' + esc(r.rd) + ': ' + esc(r.sig) + '.' : '.') + '</p>'; });
    S.push(['Definición del concepto', def || vacio, 'datos']);
    // 3. Análisis de palabras hebreas
    let pal = '';
    for (const k of D.keys) {
      const L = D.LX[k]; const r = D.rootOf(k); const verb = r && r.vb === k ? r : null;
      pal += '<div class="iv-word"><p class="he iv-he" lang="he">' + esc(L[0]) + '</p><p><b>' + esc(EXT.translit ? EXT.translit(L[0]) : '') + '</b> · ' + esc(BH_glosa(L)) + ' · ' + L[5] + ' apariciones · primera en ' + (L[6] ? refBtn(L[6]) : '—') + '</p>' +
        (/n-pr/.test(L[2]) ? '<p class="iv-small">Nombre propio: su etimología es discutida y no se le asigna raíz verbal.</p>' : L[7] ? '<p>Raíz <a href="#' + (r ? 'raices-r-' + r.c : 'raiz-' + encodeURIComponent(cons(L[7]))) + '" class="he" lang="he">' + esc(cons(L[7]).split('').join('־')) + '</a>' + (r ? ': ' + esc(r.sig) + (r.nota ? ' <span class="iv-small">' + esc(r.nota) + '</span>' : '') : ' (índice BDB)') + '</p>' : '') +
        (verb ? '<p class="iv-small">Binyanim documentados: ' + Object.entries(verb.bin).sort((a, b) => b[1].n - a[1].n).map(([s, x]) => s + ' ' + x.n).join(' · ') + ' (q = Paal, N = Nifal, p = Piel, P = Pual, h = Hifil, H = Hofal, t = Hitpael).</p>' : '') +
        '<p><a href="#raices-w-' + k + '">Ficha lingüística</a> · <a href="#concordancia-' + k + '">Todas las apariciones</a></p></div>';
    }
    S.push(['Análisis de palabras hebreas', pal || vacio, 'datos']);
    // 4. Referencias bíblicas (texto real de cada versículo)
    let refs = '';
    for (const r of allRefs.slice(0, 10)) { const v = await verso(r); if (!v) continue; refs += '<div class="iv-v">' + (v.he ? '<p class="he" lang="he" dir="rtl">' + esc(v.he) + '</p>' : '') + '<p>' + esc(v.es) + '</p>' + refBtn(r) + '</div>'; }
    S.push(['Referencias bíblicas', refs ? refs + '<p class="iv-src">' + tag('texto') + ' hebreo masorético (Códice de Leningrado) · ' + tag('trad') + ' según la versión elegida en Configuración.</p>' : vacio, 'texto']);
    // 5. Contexto histórico
    let ctx = '';
    D.EV.forEach(e => { const x = e.data; ctx += '<p><a href="#' + e.route + '"><b>' + esc(e.title) + '</b></a> (' + esc(x.fecha || '') + ')' + (x.cert ? ' · ' + esc(({ texto: 'cronología del texto', debatida: 'fecha debatida', aprox: 'fecha aproximada', segura: 'fecha firme', tradicion: 'tradición' })[x.cert]) : '') + ': ' + esc(x.desc || x.rasgos || '') + (x.pol ? ' ' + esc(x.pol) : '') + '</p>'; });
    D.BIB.forEach(b => { if (b.data.cron) ctx += '<p><b>' + esc(b.title) + ':</b> cronología aproximada: ' + esc(b.data.cron) + '.</p>'; });
    S.push(['Contexto histórico', ctx || vacio, 'hist']);
    // 6. Relación con otros pasajes (referencias cruzadas de OpenBible, como relación temática)
    let rel = '';
    for (const r of allRefs.slice(0, 2)) {
      const m = r.match(REF); const X = await g('xref/' + m[1] + '.json'); const xs = X ? (X[m[2] + ':' + m[3]] || []).filter(x => REF.test(x)).slice(0, 6) : [];
      if (xs.length) rel += '<p>Con ' + refBtn(r) + ': ' + xs.map(refBtn).join(' ') + '</p>';
    }
    D.PAR.forEach(p => { rel += '<p>Parashá <a href="#parasha-' + p.data.n + '">' + esc(p.data.tr) + '</a>' + (p.data.sig ? ' («' + esc(p.data.sig) + '»)' : '') + '.</p>'; });
    S.push(['Relación con otros pasajes', rel ? rel + '<p class="iv-src">Referencias cruzadas de OpenBible.info (CC BY): indican relación temática, no citas.</p>' : vacio, 'interp']);
    // 7. Interpretaciones y perspectivas (cada una con su tipo)
    let inter = '';
    D.BIB.forEach(b => (b.data.profundo || []).slice(0, 3).forEach(t => { const k = /tradici[oó]n|rab[ií]nic|talmud|mishn/i.test(t) ? 'trad2' : /debate|propuesta|hip[oó]tesis|se discute|acad[eé]mic/i.test(t) ? 'hip' : 'interp'; inter += '<p>' + tag(k) + ' ' + esc(t) + '</p>'; }));
    D.BES.forEach(b => { const x = b.data; inter += '<p>' + tag('interp') + ' <b>Lectura mesiánica (Besorá):</b> ' + esc(x.b || x.rel || x.ctx || b.title) + ' <a href="#' + b.route + '">Ver</a></p>'; });
    D.SEF.forEach(s => { inter += '<p>' + tag('trad2') + ' <b>Sefarim Jitzonim:</b> ' + esc(s.title) + '. ' + esc(s.data.exp || '') + '</p>'; });
    S.push(['Interpretaciones y perspectivas', inter || vacio, 'interp']);
    // 8. Evidencia histórica o arqueológica
    let ev = '';
    D.ARQ.forEach(a => { const x = a.data; ev += '<p><a href="#' + a.route + '"><b>' + esc(a.title) + '</b></a> (' + esc(x.datacion || '') + '): ' + esc(x.relacion || x.importancia || x.desc || '') + '</p>'; });
    D.EV.forEach(e => { const x = e.data; if (x.fuentes && !ev.includes(x.fuentes)) ev += '<p>' + tag('hist') + ' ' + esc(e.title) + ': ' + esc(x.fuentes) + '</p>'; });
    S.push(['Evidencia histórica o arqueológica', ev || '<p class="iv-vacio">No hay evidencia arqueológica directa registrada en Beit Hatzirah para este tema.</p>', 'arq']);
    // 9. Conclusiones: solo lo que muestran los datos reunidos
    const c = [];
    if (D.keys.length) c.push('Las palabras hebreas centrales son ' + D.keys.map(k => '<b class="he" lang="he">' + esc(D.LX[k][0]) + '</b> («' + esc(BH_glosa(D.LX[k])) + '»)').join(', ') + '.');
    if (allRefs.length) c.push('Se reunieron ' + allRefs.length + ' referencias verificadas, de ' + [...new Set(allRefs.map(r => r.split(' ')[0]))].length + ' libros.');
    if (D.EV.length) c.push('El tema se sitúa en: ' + D.EV.slice(0, 3).map(e => esc(e.title)).join(', ') + '.');
    if (D.ARQ.length) c.push('Hay ' + D.ARQ.length + ' hallazgo(s) o manuscrito(s) relacionados; su relación con el texto se clasifica en cada ficha.');
    if (inter) c.push('Las interpretaciones se presentan separadas del texto bíblico y de la evidencia histórica.');
    S.push(['Conclusiones', c.length ? '<ul>' + c.map(x => '<li>' + x + '</li>').join('') + '</ul><p class="iv-src">Conclusiones derivadas solo de los datos reunidos arriba.</p>' : vacio, 'datos']);
    // 10. Preguntas para profundizar
    const qs = [];
    if (D.keys[0]) qs.push('¿Qué matices aporta el uso de ' + D.LX[D.keys[0]][0] + ' en sus distintos libros? Compara sus apariciones.');
    if (allRefs[0]) qs.push('¿Cómo cambia la comprensión de ' + B.refLabel(allRefs[0]) + ' al leerlo en hebreo?');
    if (D.EV[0]) qs.push('¿Qué aporta el contexto de «' + D.EV[0].title + '» a la lectura del texto?');
    if (D.BIB[0]) qs.push('¿Qué diferencia hay entre lo que dice el texto y las interpretaciones sobre ' + D.BIB[0].title + '?');
    if (D.LUG[0]) qs.push('¿Qué importancia tiene la geografía de ' + D.LUG[0].title + ' en este tema?');
    qs.push('¿Qué otros pasajes del Tanaj y de la Brit Hadashá se relacionan con este tema?');
    S.push(['Preguntas para profundizar', '<ol>' + qs.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol>', 'datos']);
    return { S, refs: allRefs };
  }
  const fuenteDe = d => ({ bib: 'Biblioteca del Moreh', evento: 'Cronología de Beit Hatzirah', periodo: 'Cronología de Beit Hatzirah', lugar: 'Atlas bíblico (OpenBible.info)', tribu: 'Atlas bíblico', region: 'Atlas bíblico', museo: 'Museo del Mishkán', mishkan: 'Mishkán y Beit Hamikdash', hallazgo: 'Arqueología e historia' })[d.type] || 'Beit Hatzirah';

  /* ---------- pantalla «Investigar un tema» ---------- */
  const EJEMPLOS = ['El significado de la palabra שָׁלוֹם', 'El concepto de pacto en la Torá', 'El significado del Mishkán', 'La historia del Segundo Templo', 'Las raíces hebreas de emunah', 'La parashá Noaj y otros pasajes'];
  async function vInvestigar(p) {
    const q = decodeURIComponent((p || []).slice(1).join('-') || '');
    const av = EXT.moreh && EXT.moreh.avatar ? EXT.moreh.avatar(64, 'mo-idle iv-av', q ? 'reflexivo' : 'sonriente', true) : '';
    B.view().innerHTML = B.top('Investigar un tema', { back: 'moreh' }) + '<div class="wrap iv">' +
      '<div class="iv-head">' + av + '<div><p class="he" lang="he">מֶחְקָר עִם הַמּוֹרֶה</p><h2>Investigar un tema</h2><p class="muted">El Moreh Gabriel reúne lo que Beit Hatzirah sabe del tema —texto bíblico, hebreo, historia, lugares, arqueología e interpretaciones— y lo organiza en diez secciones con referencias verificables.</p></div></div>' +
      '<form class="field" data-act="iv-form">' + B.ic('search') + '<input id="iv-q" type="search" value="' + esc(q) + '" placeholder="Escribe un tema, una palabra hebrea o un pasaje" aria-label="Tema para investigar"><button class="btn solid">Investigar</button></form>' +
      (q ? '<div id="iv-out"></div>' : '<div class="chips">' + EJEMPLOS.map(e => '<a class="chip" href="#investigar-' + encodeURIComponent(e) + '">' + esc(e) + '</a>').join('') + '</div>' +
        '<div class="rl-tools iv-tools"><a href="#shiur"><b>Preparar un shiur</b><span>Clases de 30, 60 o 90 minutos, también para Shabat</span></a><a href="#moreh"><b>Conversar con el Moreh</b><span>Preguntas, explicaciones y estudios</span></a></div>') + '</div>';
    if (!q) return;
    const out = document.getElementById('iv-out');
    out.innerHTML = '<div class="iv-busca"><p><b>Investigando…</b></p><ul>' + FUENTES_BUSQUEDA.map((f, i) => '<li id="iv-f' + i + '">' + esc(f[0]) + '</li>').join('') + '</ul></div>';
    const D = await recuperar(q, i => { for (let k = 0; k < i && k < FUENTES_BUSQUEDA.length; k++) { const li = document.getElementById('iv-f' + k); if (li) li.classList.add('ok'); } });
    const { S, refs } = await construir(D); if (!document.getElementById('iv-out')) return;
    const hist = B.Store.get('moreh:investigaciones', []) || []; B.Store.set('moreh:investigaciones', [{ q, t: Date.now() }].concat(hist.filter(x => x.q !== q)).slice(0, 30));
    ST.ultimo = { q, S, refs };
    out.innerHTML = '<article class="iv-doc"><h2>' + esc(q) + '</h2><p class="iv-src">Investigación preparada por el Moreh Gabriel ben Eliyah con el contenido de Beit Hatzirah · ' + new Date().toLocaleDateString('es') + '</p>' +
      S.map(([t, h, k], i) => '<section class="iv-sec"><h3><span>' + (i + 1) + '</span>' + esc(t) + ' ' + tag(k) + '</h3>' + h + '</section>').join('') +
      '<div class="btns"><button class="btn solid" data-act="iv-guardar">Guardar en el cuaderno</button><a class="btn" href="#shiur-' + encodeURIComponent(q) + '">Convertir en shiur</a><button class="btn" data-act="iv-copiar">Copiar texto</button><button class="btn" data-act="iv-moreh">Seguir con el Moreh</button></div>' +
      '<p class="iv-src">Tipos de información: ' + Object.keys(TAG).map(tag).join(' ') + '</p></article>';
  }
  const ST = { ultimo: null, quiz: null };
  const texto = () => { const u = ST.ultimo; if (!u) return ''; const d = document.createElement('div'); return u.q + '\n\n' + u.S.map(([t, h], i) => { d.innerHTML = h; return (i + 1) + '. ' + t + '\n' + d.innerText.trim(); }).join('\n\n'); };

  /* ---------- shiurim de 30, 60 y 90 minutos ---------- */
  const PLAN = {
    30: [['Apertura y pregunta inicial', 3], ['Lectura del texto central', 8], ['Palabras hebreas', 7], ['Contexto', 5], ['Preguntas y aplicación', 5], ['Cierre', 2]],
    60: [['Apertura y pregunta inicial', 5], ['Lectura del texto central', 10], ['Palabras hebreas y raíces', 10], ['Contexto histórico y geográfico', 8], ['Relación Tanaj – Brit Hadashá', 8], ['Interpretaciones', 7], ['Cuestionario', 8], ['Cierre', 4]],
    90: [['Apertura y pregunta inicial', 5], ['Lectura del texto central', 12], ['Palabras hebreas y raíces', 12], ['Ejercicio: analizar una palabra del texto', 10], ['Contexto histórico y geográfico', 10], ['Evidencia arqueológica', 8], ['Relación Tanaj – Brit Hadashá', 10], ['Interpretaciones y debate', 10], ['Cuestionario', 8], ['Cierre y tarea', 5]]
  };
  async function vShiur(p) {
    const q = decodeURIComponent((p || []).slice(1).join('-') || ''); const pr = B.Store.get('moreh:shiur', { min: 60, nivel: 'principiante', shabat: false }) || {};
    B.view().innerHTML = B.top('Preparar un shiur', { back: 'investigar' }) + '<div class="wrap iv"><div class="reader-head sec-head"><p class="he" lang="he">שִׁעוּר</p><h2>Preparar un shiur</h2><p class="muted" style="margin:0">El Moreh arma la clase con los pasajes, el hebreo, el contexto y las preguntas que encuentra en Beit Hatzirah. Revísala y complétala antes de enseñarla.</p></div>' +
      '<form class="iv-sform" data-act="iv-shiur"><label>Tema o pasaje<input id="sh-q" value="' + esc(q) + '" placeholder="Por ejemplo: la parashá de esta semana, el Shabat, la palabra jésed" required></label>' +
      '<label>Duración<select id="sh-min">' + [30, 60, 90].map(m => '<option value="' + m + '"' + (+pr.min === m ? ' selected' : '') + '>' + m + ' minutos</option>').join('') + '</select></label>' +
      '<label>Nivel<select id="sh-niv"><option value="principiante"' + (pr.nivel === 'principiante' ? ' selected' : '') + '>Principiantes</option><option value="avanzado"' + (pr.nivel === 'avanzado' ? ' selected' : '') + '>Estudiantes avanzados</option></select></label>' +
      '<label class="iv-chk"><input type="checkbox" id="sh-shabat"' + (pr.shabat ? ' checked' : '') + '> Estudio para Shabat</label><button class="btn solid">Preparar el shiur</button></form><div id="sh-out"></div></div>';
    if (q) generarShiur(q, +pr.min || 60, pr.nivel || 'principiante', !!pr.shabat);
  }
  async function generarShiur(q, min, nivel, shabat) {
    const out = document.getElementById('sh-out'); if (!out) return; out.innerHTML = '<p class="muted">Preparando el shiur…</p>';
    let tema = q;
    if (/parash[aá] (de )?(esta|la) semana/i.test(q) && EXT.tiempos && EXT.tiempos.weekInfo) { try { const w = await EXT.tiempos.weekInfo(); if (w && w.list && w.list[0]) tema = 'Parashá ' + w.list[0].tr; } catch (e) { } }
    const D = await recuperar(tema); const { S, refs } = await construir(D);
    const sec = t => (S.find(x => x[0] === t) || [0, ''])[1];
    const cont = {
      'Apertura y pregunta inicial': '<p>' + esc(shabat ? 'Shabat shalom. ' : '') + 'Pregunta para abrir: ' + esc((D.BIB[0] && D.BIB[0].title) ? '¿Qué sabemos de ' + D.BIB[0].title.toLowerCase() + '?' : '¿Qué esperamos aprender sobre ' + tema + '?') + '</p>',
      'Lectura del texto central': sec('Referencias bíblicas').split('</div>').slice(0, min === 30 ? 2 : 4).join('</div>') + '</div>',
      'Palabras hebreas': sec('Análisis de palabras hebreas'), 'Palabras hebreas y raíces': sec('Análisis de palabras hebreas'),
      'Contexto': sec('Contexto histórico'), 'Contexto histórico y geográfico': sec('Contexto histórico') + (D.LUG.length ? '<p>Lugares: ' + D.LUG.map(l => '<a href="#' + l.route.replace('recorridos-mapa-', 'atlas-lugar-') + '">' + esc(l.title) + '</a>').join(', ') + '.</p>' : ''),
      'Relación Tanaj – Brit Hadashá': sec('Relación con otros pasajes'), 'Interpretaciones': sec('Interpretaciones y perspectivas'), 'Interpretaciones y debate': sec('Interpretaciones y perspectivas') + '<p><b>Para debatir:</b> distinguir qué dice el texto, qué dice la tradición y qué es interpretación.</p>',
      'Evidencia arqueológica': sec('Evidencia histórica o arqueológica'),
      'Ejercicio: analizar una palabra del texto': D.keys[0] ? '<p>Analizar <b class="he" lang="he">' + esc(D.LX[D.keys[0]][0]) + '</b>: raíz, forma, apariciones. <a href="#raices-w-' + D.keys[0] + '">Abrir la ficha lingüística</a>.</p>' : '<p>Elegir una palabra del texto central y abrir «Analizar palabra» en el lector.</p>',
      'Preguntas y aplicación': sec('Preguntas para profundizar'), 'Cuestionario': '<p>Al final de la clase: <button class="btn" data-act="iv-quiz">Crear el cuestionario</button></p><div id="iv-quiz"></div>',
      'Cierre': '<p>' + esc(nivel === 'avanzado' ? 'Resumen de las conclusiones y bibliografía de las fuentes usadas.' : 'Resumen en tres ideas y una palabra hebrea para recordar.') + (shabat ? ' Bendición de cierre de Shabat según la costumbre de la comunidad.' : '') + '</p>' + sec('Conclusiones'),
      'Cierre y tarea': sec('Conclusiones') + '<p><b>Tarea:</b> leer los pasajes de la sección «Relación con otros pasajes» y anotar en el cuaderno una pregunta propia.</p>'
    };
    let t = 0; const P = PLAN[min] || PLAN[60];
    ST.ultimo = { q: 'Shiur: ' + tema + ' (' + min + ' min)', S: P.map(([n]) => [n, cont[n] || '']), refs };
    ST.quizData = D;
    out.innerHTML = '<article class="iv-doc"><h2>Shiur: ' + esc(tema) + '</h2><p class="iv-src">' + min + ' minutos · ' + (nivel === 'avanzado' ? 'estudiantes avanzados' : 'principiantes') + (shabat ? ' · estudio para Shabat' : '') + ' · preparado por el Moreh con el contenido de Beit Hatzirah</p>' +
      P.map(([n, m]) => { const a = t; t += m; return '<section class="iv-sec"><h3><span>' + a + '′</span>' + esc(n) + ' <small>(' + m + ' min)</small></h3>' + (cont[n] || '') + '</section>'; }).join('') +
      '<div class="btns"><button class="btn solid" data-act="iv-guardar">Guardar en el cuaderno</button><button class="btn" data-act="iv-copiar">Copiar texto</button></div></article>';
  }
  // cuestionario con corrección: preguntas construidas con datos verificables
  async function quiz() {
    const D = ST.quizData; const box = document.getElementById('iv-quiz'); if (!D || !box) return;
    const LX = D.LX; const all = Object.entries(LX).filter(([k, L]) => L[3] && L[5] > 40 && !/n-pr/.test(L[2]));
    const sh = a => a.slice().sort(() => Math.random() - .5); const Q = [];
    D.keys.forEach(k => { const L = LX[k]; if (!L || !L[3]) return; const ds = sh(all.filter(x => x[0] !== k)).slice(0, 3).map(x => BH_glosa(x[1])); Q.push({ p: '¿Qué significa ' + L[0] + '?', ok: BH_glosa(L), op: sh([BH_glosa(L)].concat(ds)), ex: L[0] + ' significa «' + BH_glosa(L) + '»; aparece ' + L[5] + ' veces.' }); });
    D.EV.filter(e => e.data.fecha).slice(0, 2).forEach(e => { const otros = sh(D.R.filter(r => r.d.type === 'evento' && r.d.id !== e.id).map(r => r.d.data.fecha)).slice(0, 3); if (otros.length >= 1) Q.push({ p: '¿Cuándo ocurrió «' + e.title + '»?', ok: e.data.fecha, op: sh([e.data.fecha].concat(otros)), ex: e.title + ': ' + e.data.fecha + '.' }); });
    const r0 = D.keys.map(k => D.rootOf(k)).find(Boolean);
    if (r0) { const RL = await EXT.raicesLab.catalogo(); const ds = sh(RL.filter(x => x !== r0)).slice(0, 3).map(x => x.rd); Q.push({ p: '¿Cuál es la raíz de ' + r0.pal[0].he + '?', ok: r0.rd, op: sh([r0.rd].concat(ds)), ex: r0.pal[0].he + ' pertenece a la raíz ' + r0.rd + ' («' + r0.sig + '»).' }); }
    const rf = (ST.ultimo.refs || [])[0];
    if (rf) { const bk = rf.split(' ')[0]; const ds = sh(B.BOOKS.filter(b => b.c !== bk)).slice(0, 3).map(b => B.bookName(b.c)); const v = await verso(rf); if (v) Q.push({ p: '¿En qué libro está este versículo? «' + v.es.slice(0, 120) + (v.es.length > 120 ? '…' : '') + '»', ok: B.bookName(bk), op: sh([B.bookName(bk)].concat(ds)), ex: 'Es ' + B.refLabel(rf) + '.' }); }
    if (!Q.length) { box.innerHTML = '<p class="iv-vacio">No hay datos suficientes para un cuestionario sobre este tema.</p>'; return; }
    ST.quiz = Q; box.innerHTML = '<ol class="iv-quiz">' + Q.map((q, i) => '<li><p>' + esc(q.p) + '</p><div class="rl-ops">' + q.op.map(o => '<button class="rl-op" data-act="iv-qr" data-i="' + i + '" data-v="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div><p class="iv-qex" id="iv-qex' + i + '"></p></li>').join('') + '</ol>';
  }

  /* ---------- respuesta en la conversación del Moreh ---------- */
  async function responderMoreh(q) {
    const D = await recuperar(q); const { S, refs } = await construir(D);
    const pick = t => (S.find(x => x[0] === t) || [0, ''])[1];
    return { expr: 'reflexivo', title: 'Investigación: ' + q, blocks: [{ type: 'ctx', html: pick('Introducción') }, { type: 'ling', html: pick('Análisis de palabras hebreas') }, { type: 'dato', html: pick('Contexto histórico') }, { type: 'dato', html: pick('Conclusiones') }],
      sources: [['Investigación completa (diez secciones)', 'investigar-' + encodeURIComponent(q)], ['Preparar un shiur sobre el tema', 'shiur-' + encodeURIComponent(q)]], refsAll: refs };
  }

  Object.assign(EXT.act, {
    'iv-ref': el => EXT.act['rc2-ref'] ? EXT.act['rc2-ref'](el) : B.go(B.refRoute(el.dataset.r)),
    'iv-guardar': () => { const u = ST.ultimo; if (!u || !EXT.cuaderno) return; const d = document.createElement('div'); EXT.cuaderno.saveDoc({ id: 'd' + Date.now().toString(36), t: Date.now(), title: u.q, origen: 'Preparado por el Moreh Gabriel ben Eliyah con el contenido de Beit Hatzirah; revísalo y complétalo.', sections: u.S.map(([t, h]) => { d.innerHTML = h; return [t, d.innerText.trim()]; }), refs: u.refs }); B.toast('Guardado en tu cuaderno'); },
    'iv-copiar': async () => { try { await navigator.clipboard.writeText(texto()); B.toast('Texto copiado'); } catch (e) { B.toast('No se pudo copiar en este dispositivo'); } },
    'iv-moreh': () => { if (!ST.ultimo) return; try { sessionStorage.setItem('bh:moreh-pregunta', 'Profundiza: ' + ST.ultimo.q); } catch (e) { } B.go('moreh'); },
    'iv-quiz': () => quiz(),
    'iv-qr': el => { const i = +el.dataset.i; const q = ST.quiz[i]; const ok = el.dataset.v === q.ok; el.closest('li').querySelectorAll('.rl-op').forEach(b => { b.disabled = true; if (b.dataset.v === q.ok) b.classList.add('ok'); }); if (!ok) el.classList.add('no'); const ex = document.getElementById('iv-qex' + i); if (ex) ex.innerHTML = '<b>' + (ok ? 'Correcto.' : 'No es correcto.') + '</b> ' + esc(q.ex); }
  });
  document.addEventListener('submit', e => {
    const a = e.target && e.target.dataset && e.target.dataset.act;
    if (a === 'iv-form') { e.preventDefault(); const v = document.getElementById('iv-q').value.trim(); if (v) location.hash = 'investigar-' + encodeURIComponent(v); }
    if (a === 'iv-shiur') { e.preventDefault(); const q = document.getElementById('sh-q').value.trim(); const min = +document.getElementById('sh-min').value, nivel = document.getElementById('sh-niv').value, shabat = document.getElementById('sh-shabat').checked; B.Store.set('moreh:shiur', { min, nivel, shabat }); if (q) { history.replaceState(null, '', '#shiur-' + encodeURIComponent(q)); generarShiur(q, min, nivel, shabat); } }
  });
  Object.assign(EXT.routes, { investigar: vInvestigar, shiur: vShiur });
  EXT.investigar = { recuperar, construir, responderMoreh };
  ['investigar', 'shiur'].forEach(r => { EXT.tabs[r] = ''; });
})();
