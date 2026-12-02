/* BEIT HATZIRAH — Mikra (מִקְרָא), Laboratorio de palabras hebreas y cuaderno personal.
   Mikra: estudio versículo por versículo con el texto hebreo, la traducción, el contexto inmediato, histórico
   y literario, el análisis palabra por palabra (análisis morfológico real), referencias cruzadas clasificadas
   con criterio explícito, interpretaciones separadas por tipo y un generador de estudio editable.
   Laboratorio: buscador universal (hebreo con o sin nikud, español, raíz, forma conjugada, referencia),
   comparador de palabras con coapariciones reales y acciones de aprendizaje.
   Cuaderno: un solo lugar para estudios, notas, pasajes, palabras, clases, respuestas y colecciones. */
(function () {
  'use strict';
  const EXT = window.BH_EXT;
  let B = null;
  const prevInit = EXT.init;
  EXT.init = api => { if (prevInit) prevInit(api); B = api; };
  const esc = s => B.esc(s);
  const FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  const cons = h => (h || '').replace(/[^\u05D0-\u05EA]/g, '').replace(/[ךםןףץ]/g, c => FIN[c]);
  const rootStr = r => ((r || '').match(/[\u05D0-\u05EA][\u05C1\u05C2]?/g) || []).join('־');
  const lemNum = l => (l.split('/').map(x => x.replace(/[^\d]/g, '')).filter(Boolean).pop() || '');
  const gloss = L => (L && (L[3] || L[4]) || '').split(/[;,(]/)[0].trim();
  let LX = null;
  async function lex() { if (!LX) LX = await B.getJSON('lexico.json'); return LX; }

  /* ================= Cuaderno personal unificado ================= */
  const items = () => B.Store.get('cuaderno:items', []) || [];
  const docs = () => B.Store.get('cuaderno:docs', []) || [];
  function addItem(it) { const L = items(); if (L.some(x => x.route === it.route && x.type === it.type && (x.col || '') === (it.col || ''))) { B.toast('Ya está en tu cuaderno'); return false; } L.unshift(Object.assign({ id: 'i' + Date.now().toString(36), t: Date.now() }, it)); B.Store.set('cuaderno:items', L.slice(0, 500)); B.toast('Guardado en tu cuaderno'); return true; }
  function saveDoc(d) { const D = docs(); const i = D.findIndex(x => x.id === d.id); d.m = Date.now(); if (i >= 0) D[i] = d; else D.unshift(d); B.Store.set('cuaderno:docs', D); return d; }
  EXT.cuaderno = { add: addItem, saveDoc, docs, items };
  const TYPES = { pasaje: 'Pasajes', palabra: 'Palabras', estudio: 'Estudios', nota: 'Notas', clase: 'Clases', moreh: 'Respuestas del Moreh', fuente: 'Fuentes', hallazgo: 'Arqueología', pregunta: 'Preguntas' };
  async function vCuaderno(p) {
    const tab = p[1] || 'todo'; const q = (B.Store.get('cuaderno:q', '') || '');
    const notes = B.Store.get('notes', {}) || {}; const favs = (B.Store.get('favs', []) || []).filter(f => f.type === 'v'); const fav = B.Store.get('moreh:fav', []) || [];
    const bm = (B.Store.get('bm:clases', []) || []);
    let all = items().map(x => Object.assign({ src: 'item' }, x))
      .concat(docs().map(d => ({ type: 'estudio', title: d.title, route: 'estudio-doc-' + d.id, text: (d.sections || []).map(s => s[1]).join(' ').slice(0, 160), t: d.m || d.t })))
      .concat(Object.entries(notes).map(([id, n]) => { const [b, c, v] = id.split('-'); return { type: 'nota', title: B.bookName(b) + ' ' + c + ':' + v, route: 'leer-' + id, text: n.t, t: n.m }; }))
      .concat(favs.map(f => { const [b, c, v] = f.id.split('-'); return { type: 'pasaje', title: B.bookName(b) + ' ' + c + ':' + v, route: 'mikra-' + f.id, text: 'Favorito', t: f.t }; }))
      .concat(fav.map((f, i) => ({ type: 'moreh', title: f.q || 'Respuesta del Moreh', route: 'moreh-guardadas', text: (f.html || '').replace(/<[^>]+>/g, ' ').slice(0, 140), t: f.t })))
      .concat(bm.map(c => ({ type: 'clase', title: c.titulo || 'Clase sin título', route: 'bm-clase-' + c.id, text: c.descripcion || '', t: c.m })));
    const cols = [...new Set(items().map(x => x.col).filter(Boolean))];
    const nq = q.toLowerCase(); let list = all.filter(x => (tab === 'todo' || x.type === tab || (tab.startsWith('col:') && x.col === tab.slice(4))) && (!nq || ((x.title || '') + ' ' + (x.text || '')).toLowerCase().includes(nq))).sort((a, b) => (b.t || 0) - (a.t || 0));
    const counts = {}; all.forEach(x => { counts[x.type] = (counts[x.type] || 0) + 1; });
    B.view().innerHTML = B.top('Mi cuaderno', { back: 'menu' }) + '<div class="wrap cq"><p class="he cq-he" lang="he">מַחְבֶּרֶת</p><p class="muted">Todo lo que guardas en Beit Hatzirah, en un solo lugar. Se guarda solo en este dispositivo.</p>' +
      '<div class="field">' + B.ic('search') + '<input id="cq-q" type="search" placeholder="Buscar en mi cuaderno" value="' + esc(q) + '"></div>' +
      '<div class="chips"><a class="chip" href="#cuaderno" aria-pressed="' + (tab === 'todo') + '">Todo (' + all.length + ')</a>' + Object.entries(TYPES).filter(([k]) => counts[k]).map(([k, l]) => '<a class="chip" href="#cuaderno-' + k + '" aria-pressed="' + (tab === k) + '">' + l + ' (' + counts[k] + ')</a>').join('') + cols.map(c => '<a class="chip" href="#cuaderno-col:' + encodeURIComponent(c) + '" aria-pressed="' + (tab === 'col:' + c) + '">📁 ' + esc(c) + '</a>').join('') + '</div>' +
      (list.length ? '<div class="rows">' + list.slice(0, 200).map(x => '<div class="row"><a class="t" href="#' + x.route + '"><b>' + esc(x.title) + '</b><span>' + esc(TYPES[x.type] || x.type) + (x.col ? ' · 📁 ' + esc(x.col) : '') + (x.text ? ' · ' + esc(String(x.text).slice(0, 90)) : '') + '</span></a>' + (x.src === 'item' ? '<button class="icon-btn" data-act="cq-del" data-id="' + x.id + '" aria-label="Quitar del cuaderno">✕</button>' : '') + '</div>').join('') + '</div>' : '<div class="empty"><p>' + (q ? 'No hay resultados para esa búsqueda.' : 'Todavía no guardaste nada. En los versículos, palabras, clases y hallazgos encontrarás «Guardar en el cuaderno».') + '</p></div>') +
      '<div class="btns" style="margin:16px 0"><button class="btn" data-act="cq-export">Exportar mi cuaderno</button></div></div>';
  }
  let cqT = null; document.addEventListener('input', e => { if (e.target.id === 'cq-q') { clearTimeout(cqT); cqT = setTimeout(() => { B.Store.set('cuaderno:q', e.target.value); const pos = e.target.selectionStart; cuadernoRoute(location.hash.slice(1).split('-')).then(() => { const i = document.getElementById('cq-q'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } }); }, 350); } });

  /* ================= Documentos de estudio (editables y exportables) ================= */
  function vDoc(p) {
    const d = docs().find(x => x.id === p[2]); if (!d) return B.go('cuaderno-estudio');
    B.view().innerHTML = B.top('Estudio', { back: 'cuaderno-estudio' }) + '<div class="wrap doc"><label class="vdd-f">Título<input id="doc-t" value="' + esc(d.title) + '"></label>' +
      d.sections.map(([t, x], i) => '<section class="doc-s"><h3>' + esc(t) + '</h3><textarea data-i="' + i + '" rows="' + Math.min(14, 3 + Math.ceil(String(x).length / 60)) + '">' + esc(x) + '</textarea></section>').join('') +
      '<div class="btns" style="margin:16px 0"><button class="btn solid" data-act="doc-save" data-id="' + d.id + '">Guardar cambios</button><button class="btn" data-act="doc-export" data-id="' + d.id + '">Exportar (documento)</button><button class="btn" data-act="doc-print" data-id="' + d.id + '">Imprimir o guardar en PDF</button><button class="btn" data-act="doc-del" data-id="' + d.id + '">Eliminar</button></div>' +
      '<p class="muted">Creado ' + new Date(d.t).toLocaleDateString('es') + (d.m ? ' · modificado ' + new Date(d.m).toLocaleDateString('es') : '') + '. ' + esc(d.origen || '') + '</p></div>';
  }
  function docHTML(d) {
    return '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>' + esc(d.title) + '</title><style>body{font-family:Georgia,serif;max-width:720px;margin:40px auto;padding:0 20px;color:#111;line-height:1.6}h1{color:#6E5220}h2{color:#6E5220;border-bottom:1px solid #C6A15B;padding-bottom:4px}.he{font-family:"Noto Serif Hebrew","SBL Hebrew",serif;direction:rtl;font-size:1.3em}footer{margin-top:40px;font-size:.85em;color:#666}</style></head><body><h1>' + esc(d.title) + '</h1>' +
      d.sections.map(([t, x]) => '<h2>' + esc(t) + '</h2>' + String(x).split('\n').map(l => '<p' + (/[\u05D0-\u05EA]{3}/.test(l) && !/[a-záéíóú]{3}/i.test(l) ? ' class="he" dir="rtl"' : '') + '>' + esc(l) + '</p>').join('')).join('') + '<footer>Beit Hatzirah — בֵּית הַצְּרָעָה · ' + new Date().toLocaleDateString('es') + '</footer></body></html>';
  }
  const download = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/html' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 800); };

  /* ================= MIKRA ================= */
  const GENRE = b => { const c = b.c; if (['GEN', 'EXO', 'NUM'].includes(c)) return 'Narrativa con leyes (Torá)'; if (['LEV', 'DEU'].includes(c)) return 'Ley e instrucción (Torá); Devarim en forma de discursos'; if (['PSA', 'LAM', 'SNG'].includes(c)) return 'Poesía'; if (['PRO', 'JOB', 'ECC'].includes(c)) return 'Literatura sapiencial (en gran parte poética)'; if (['ISA', 'JER', 'EZK', 'HOS', 'JOL', 'AMO', 'OBA', 'JON', 'MIC', 'NAM', 'HAB', 'ZEP', 'HAG', 'ZEC', 'MAL'].includes(c)) return c === 'JON' ? 'Profeta, en forma narrativa' : 'Profecía (oráculos en gran parte poéticos)'; if (c === 'DAN') return 'Narrativa y visiones apocalípticas'; if (['MAT', 'MRK', 'LUK', 'JHN'].includes(c)) return 'Evangelio (narrativa con enseñanzas)'; if (c === 'ACT') return 'Narrativa histórica'; if (c === 'REV') return 'Literatura apocalíptica'; if (b.nt) return 'Epístola (carta)'; return 'Narrativa histórica'; };
  function periodOf(b, c) {
    const m = { GEN: c <= 11 ? 'creacion' : c >= 37 ? 'h-egipto' : 'h-patriarcas', EXO: c <= 15 ? 'h-exodo' : 'h-desierto', LEV: 'h-desierto', NUM: 'h-desierto', DEU: 'h-desierto', JOS: 'h-canaan', JDG: 'h-jueces', RUT: 'h-jueces', '1SA': 'h-monarquia', '2SA': 'h-monarquia', '1KI': c <= 11 ? 'h-monarquia' : 'h-israel-norte', '2KI': c <= 17 ? 'h-israel-norte' : 'h-juda', '1CH': 'h-monarquia', '2CH': c <= 9 ? 'h-monarquia' : 'h-juda', AMO: 'h-israel-norte', HOS: 'h-israel-norte', JON: 'h-israel-norte', ISA: c <= 39 ? 'h-juda' : 'h-babilonia', MIC: 'h-juda', JOL: 'h-juda', OBA: 'h-babilonia', NAM: 'h-juda', HAB: 'h-juda', ZEP: 'h-juda', JER: 'h-babilonia', LAM: 'h-babilonia', EZK: 'h-babilonia', DAN: 'h-babilonia', EZR: 'h-persia', NEH: 'h-persia', EST: 'h-persia', HAG: 'h-persia', ZEC: 'h-persia', MAL: 'h-persia' }[b];
    return m || (B.BY[b] && B.BY[b].nt ? 'h-roma' : null);
  }
  let MK = null;
  async function vMikra(p) {
    if (!p[1]) return vMikraHome();
    const b = p[1], c = +p[2] || 1, v = +p[3] || 1; if (!B.BY[b]) return vMikraHome();
    B.view().innerHTML = B.top('Mikra · ' + esc(B.bookName(b)) + ' ' + c + ':' + v, { back: 'leer-' + b + '-' + c }) + '<div class="loading">Preparando el estudio…</div>';
    const L = await lex(); const bk = await B.getBookV(b); const ch = bk.c[c - 1] || []; const cell = ch[v - 1]; if (!cell) return vMikraHome('Ese versículo no existe.');
    const nt = B.BY[b].nt; const he = cell[1] && cell[1] !== '^' ? B.heb(cell[1]) : ''; const heClean = he.replace(/[\u0591-\u05AF]/g, '');
    const BIB = EXT.biblioteca ? (await EXT.biblioteca.data(), EXT.biblioteca) : null; const per = periodOf(b, c); const pr = per && BIB ? BIB.rec(per) : null;
    // palabras: análisis morfológico real (Tanaj) o texto de la traducción hebrea (Brit Hadashá)
    let words = []; let CA = null;
    if (!nt && EXT.chapterAnalysis) { CA = await EXT.chapterAnalysis(b, c); const V = CA.C.verses.find(x => x.v === v); words = V ? V.words.map(w => { const k = lemNum(w[1]); return { f: w[0].replace(/\//g, ''), k, L: L[k], code: w[2] }; }) : []; }
    else words = heClean.split(/\s+/).filter(Boolean).map(f => ({ f: f.replace(/[׃]/g, ''), k: '', L: null, code: '' }));
    MK = { b, c, v, words, he: heClean, es: B.es(cell[0] || ''), CA };
    // contexto inmediato
    const around = [v - 2, v - 1, v + 1, v + 2].filter(x => x >= 1 && x <= ch.length);
    // referencias cruzadas con criterio explícito
    let X = []; try { const XR = await B.getJSON('xref/' + b + '.json'); X = (XR[c + ':' + v] || []).slice(0, 12); } catch (e) { }
    const xrefs = await classify(b, c, v, words, X, L);
    // interpretaciones y estudios relacionados
    const ref = b + ' ' + c + ':' + v; const recs = BIB ? BIB.all().filter(r => (r.refs || []).some(x => x === ref || (x.startsWith(b + ' ' + c + ':') && rangeHas(x, v)))).slice(0, 8) : [];
    let prof = null, sefc = []; try { const S = await B.getJSON('besora.json'); prof = (S.profecias || []).find(x => x.ta === ref || x.ap === ref); } catch (e) { }
    try { const SF = await B.getJSON('sefarim.json'); sefc = SF.cmp.filter(x => x.refs.includes(ref)); } catch (e) { }
    const reps = CA ? CA.S.reps.filter(([g, vs]) => vs.includes(v)) : [];
    const poet = ['PSA', 'PRO', 'JOB', 'SNG', 'LAM'].includes(b) && /\u0591/.test(he);
    let cola = ''; if (poet) { const ws = he.split(' '); const i = ws.findIndex(w => /\u0591/.test(w)); cola = '<p class="muted">Los dos miembros del verso (división por el acento atnaj):</p><div class="il-cola"><p class="he" lang="he" dir="rtl">' + esc(ws.slice(0, i + 1).join(' ').replace(/[\u0591-\u05AF]/g, '')) + '</p><p class="he" lang="he" dir="rtl">' + esc(ws.slice(i + 1).join(' ').replace(/[\u0591-\u05AF]/g, '')) + '</p></div>'; }
    const id = b + '-' + c + '-' + v; const sec = (k, t, h, body) => '<section class="mk-sec" id="mk-' + k + '"><h3>' + esc(t) + (h ? ' · <span class="he" lang="he">' + h + '</span>' : '') + '</h3>' + body + '</section>';
    B.view().innerHTML = B.top('Mikra · ' + esc(B.bookName(b)) + ' ' + c + ':' + v, { back: 'leer-' + b + '-' + c }) + '<div class="wrap mk">' +
      '<nav class="mk-nav"><a class="btn" href="#mikra-' + b + '-' + c + '-' + Math.max(1, v - 1) + '"' + (v > 1 ? '' : ' style="visibility:hidden"') + '>‹ ' + (v - 1) + '</a><span class="he" lang="he">מִקְרָא</span><a class="btn" href="#mikra-' + b + '-' + c + '-' + (v + 1) + '"' + (v < ch.length ? '' : ' style="visibility:hidden"') + '>' + (v + 1) + ' ›</a></nav>' +
      '<section class="mk-text">' + (he ? '<p class="he mk-he" lang="he" dir="rtl">' + esc(heClean) + '</p>' : '<p class="muted">Sin texto hebreo disponible para este versículo.</p>') + (nt && he ? '<p class="mk-small">Traducción hebrea de Franz Delitzsch (1885); no es el texto original del Brit Hadashá.</p>' : '') + '<p class="mk-es">' + esc(MK.es) + '</p><p class="mk-small">' + esc(B.bookName(b) + ' ' + c + ':' + v) + ' · ' + esc(B.verShort ? B.verShort() : '') + '</p></section>' +
      '<div class="mk-tools"><button class="btn solid" data-act="mk-study">Generar estudio profundo</button><button class="btn" data-act="mk-save">Guardar en el cuaderno</button><button class="btn" data-act="v-note" data-id="' + id + '">Nota</button><button class="btn" data-act="v-fav" data-id="' + id + '">Favorito</button><button class="btn" data-act="v-compare" data-id="' + id + '">Comparar traducciones</button><button class="btn" data-act="v-share" data-id="' + id + '">Compartir</button><button class="btn" data-act="bb-ask" data-q="' + esc((nt ? '' : 'Analiza ') + B.bookName(b) + ' ' + c + ':' + v + (nt ? '' : ' palabra por palabra')) + '">Consultar al Moreh</button><button class="btn" data-act="mk-class">Añadir a una clase</button></div>' +
      sec('words', 'Palabra por palabra', 'מִלָּה בְּמִלָּה', (words.length ? '<div class="mk-tog"><button class="chip" data-act="mk-tr" aria-pressed="' + !!MK.tr + '">Mostrar transliteración</button><button class="chip" data-act="mk-mode" aria-pressed="' + !!MK.full + '">' + (MK.full ? 'Ver palabra por palabra' : 'Ver como oración') + '</button></div><div class="il-ws mk-ws" dir="rtl" id="mk-ws">' + wordsHTML() + '</div><div id="mk-word"></div>' + (nt ? '<p class="mk-small">El Brit Hadashá no tiene análisis morfológico en esta app: al tocar una palabra se busca la misma forma en el Tanaj.</p>' : '<p class="mk-small">Análisis morfológico del Open Scriptures Hebrew Bible (CC BY 4.0). Toca una palabra para ver su ficha.</p>') : '<p class="muted">Sin palabras para analizar en este versículo.</p>')) +
      (await enVersiculo(b, c, v, words)) +
      sec('ctx', 'Contexto inmediato', 'הֶקְשֵׁר', around.map(x => '<p class="mk-around' + (x === v ? ' cur' : '') + '"><a href="#mikra-' + b + '-' + c + '-' + x + '"><sup>' + x + '</sup></a> ' + esc(B.es(ch[x - 1][0] || '')) + '</p>').join('').replace('<p class="mk-around', (around.filter(x => x < v).length ? '<p class="mk-around' : '<p class="mk-around')) + '<p><a href="#leer-' + b + '-' + c + '">Leer el capítulo completo</a>' + (!nt ? ' · <a href="#interlineal-' + b + '-' + c + '-' + v + '">Análisis del capítulo</a>' : '') + '</p>') +
      sec('hist', 'Contexto histórico', 'הִיסְטוֹרְיָה', pr ? '<p><b>' + esc(pr.t) + '</b>' + (pr.cron ? ' · ' + esc(pr.cron) : '') + '</p><p>' + esc(pr.directa) + '</p>' + (pr.profundo || []).filter(x => /Debate|debate/.test(x)).map(x => '<p class="mk-warn">' + esc(x) + '</p>').join('') + '<p class="mk-small">Las fechas son aproximadas; cuando hay propuestas distintas, se indica. <a href="#bib-' + pr.id + '">Abrir el período</a> · <a href="#arqueologia">Arqueología</a></p>' : '<p class="muted">Sin período histórico asignado en la biblioteca para este pasaje.</p>') +
      sec('lit', 'Contexto literario', 'סִפְרוּת', '<p><b>Género:</b> ' + esc(GENRE(B.BY[b])) + '.</p>' + cola + (reps.length ? '<p><b>Repeticiones del capítulo presentes en este versículo:</b> ' + reps.map(([g, vs]) => '<span class="he" lang="he">' + esc(g) + '</span> (' + vs.length + ' veces en el capítulo)').join('; ') + '. Las fórmulas repetidas suelen marcar la estructura.</p>' : '')) +
      sec('xref', 'Referencias cruzadas', 'מְקוֹרוֹת מַקְבִּילִים', xrefs.length ? '<p class="mk-small">Referencias de OpenBible.info (CC BY). Clasificación de Beit Hatzirah: «relación lingüística» cuando ambos versículos comparten una palabra hebrea poco frecuente (se indica cuál); las demás se muestran como «relación temática» y no se presentan como citas.</p>' + xrefs.map(x => '<div class="mk-x"><a href="#mikra-' + x.r.replace(' ', '-').replace(':', '-') + '"><b>' + esc(B.refLabel(x.r)) + '</b></a> <em class="mk-tag ' + x.cls + '">' + esc(x.tipo) + '</em><p>' + esc(x.es) + '</p></div>').join('') : '<p class="muted">No hay referencias cruzadas registradas para este versículo.</p>') +
      sec('interp', 'Perspectivas e interpretaciones', 'פֵּרוּשִׁים', '<p><b>Sentido literal:</b> el texto mismo, arriba, con su análisis palabra por palabra.</p><p><b>Contexto literario e histórico:</b> en las secciones anteriores.</p>' +
        (prof ? '<p><b>Lectura mesiánica (interpretación, Besorá):</b> ' + esc(prof.rel) + ' <a href="#besora-profecias">Ver en Besorá</a></p>' : '') +
        (sefc.length ? sefc.map(x => '<p><b>Paralelo en Sefarim Jitzonim (' + esc(x.tipo.toLowerCase()) + '):</b> ' + esc(x.exp) + ' <a href="#sefarim-comparar-' + x.libro + '">Ver</a></p>').join('') : '') +
        (recs.length ? '<p><b>Estudios de Beit Hatzirah que citan este versículo:</b></p><div class="rows">' + recs.map(r => '<a class="row" href="#bib-' + r.id + '"><span class="t"><b>' + esc(r.t) + '</b><span>' + esc(r.directa.slice(0, 100)) + '</span></span></a>').join('') + '</div>' : '') +
        (!prof && !sefc.length && !recs.length ? '<p class="muted">La biblioteca no registra interpretaciones específicas de este versículo. No se presentan opiniones sin fuente.</p>' : '')) +
      sec('tema', 'Estudiar un tema desde este versículo', 'נוֹשֵׂא', '<div class="lab-in"><input id="mk-tema-q" placeholder="Por ejemplo: pacto, emunah, bendición"><button class="btn" data-act="mk-tema">Buscar</button></div><div id="mk-tema-r"></div>') + '</div>';
    const s = B.Store.get('mikra:hist', []) || []; B.Store.set('mikra:hist', [id].concat(s.filter(x => x !== id)).slice(0, 30));
  }
  async function enVersiculo(b, c, v, words) {
    const ALT = { '87': '85', '8297': '8283' }; // Avram → Avraham, Sarai → Sará
    const ks = new Set(words.map(w => ALT[w.k] || w.k).filter(Boolean)); const out = []; const ld = f => (EXT.mundo ? EXT.mundo.load(f) : B.getJSON(f)).catch(() => null);
    const [G, E, R, P] = await Promise.all([ld('genealogias.json'), ld('enciclopedia.json'), ld('recorridos.json'), B.getJSON('parashiot.json').catch(() => null)]);
    if (G) G.personas.filter(p => ks.has(p.k)).forEach(p => out.push(['Persona', p.es, 'genealogias-p-' + p.id, p.he]));
    if (R) R.lugares.filter(l => l.k && ks.has(l.k)).forEach(l => out.push(['Lugar', l.es, 'recorridos-mapa-' + l.id, l.he]));
    if (E) E.entradas.filter(e => ks.has(e.k)).forEach(e => out.push(['Enciclopedia', e.es, 'enciclopedia-e-' + e.id, e.he]));
    let par = null; if (P && ['GEN', 'EXO', 'LEV', 'NUM', 'DEU'].includes(b)) par = P.find(p => { if (p.lec.b !== b) return false; const [sc, sv] = p.lec.s.split(':').map(Number), [ec, ev] = p.lec.e.split(':').map(Number); return (c > sc || (c === sc && v >= sv)) && (c < ec || (c === ec && v <= ev)); });
    if (par) out.unshift(['Parashá', par.tr, 'psem-' + par.n, par.he]);
    if (b === 'PSA') out.unshift(['Tehilim', 'Salmo ' + c + ' en modo de oración', 'orar-PSA-' + c, '']);
    if (!out.length) return '';
    return '<section class="mk-sec" id="mk-en"><h3>En este versículo</h3><div class="rows">' + out.map(([t, l, r, h]) => '<a class="row" href="#' + r + '"><span class="t"><b>' + esc(l) + '</b><span>' + esc(t) + '</span></span>' + (h ? '<span class="he" lang="he">' + esc(h) + '</span>' : '') + '</a>').join('') + '</div><p class="mk-small">Detectado a partir del análisis del texto hebreo (palabras y nombres del versículo).</p></section>';
  }
  const rangeHas = (r, v) => { const m = r.match(/:(\d+)(?:-(\d+))?$/); return m && v >= +m[1] && v <= +(m[2] || m[1]); };
  function wordsHTML() {
    if (MK.full) return '<p class="he mk-he" lang="he" dir="rtl">' + MK.words.map((w, i) => '<a class="mk-wl" data-act="mk-w" data-i="' + i + '">' + esc(w.f) + '</a>').join(' ') + '</p>';
    return MK.words.map((w, i) => '<button class="il-w" data-act="mk-w" data-i="' + i + '"><span class="he" lang="he">' + esc(w.f) + '</span>' + (MK.tr ? '<small>' + esc(EXT.translit ? EXT.translit(w.f) : '') + '</small>' : '') + '<em>' + esc(w.L ? gloss(w.L) : '') + '</em></button>').join('');
  }
  async function classify(b, c, v, words, X, L) {
    const mine = new Set(words.map(w => w.k).filter(k => k && L[k] && L[k][5] < 80)); const out = [];
    for (const r of X) { const [rb, rcv] = r.split(' '); const [rc, rv] = rcv.split(':').map(Number); if (!B.BY[rb]) continue; let es = ''; try { es = B.es((await B.getBookV(rb)).c[rc - 1][rv - 1][0] || ''); } catch (e) { }
      let tipo = 'Relación temática', cls = 't';
      if (!B.BY[b].nt && !B.BY[rb].nt && mine.size) { try { const MO = await B.getJSON('morph/' + rb + '.json'); const H2E = await B.getJSON('h2e.json'); const hk = Object.keys(H2E).find(k => k.startsWith(rb + ' ') && H2E[k] === rc + ':' + rv); const ws = MO[hk ? hk.split(' ')[1] : rc + ':' + rv] || []; const sh = [...new Set(ws.map(w => lemNum(w[1])).filter(k => mine.has(k)))]; if (sh.length) { tipo = 'Relación lingüística: comparten ' + sh.map(k => L[k][0]).join(', '); cls = 'l'; } } catch (e) { } }
      else if (B.BY[b].nt !== B.BY[rb].nt) { tipo = B.BY[rb].nt ? 'Relación con la Brit Hadashá (temática)' : 'Relación con el Tanaj (temática)'; }
      out.push({ r: rb + ' ' + rc + ':' + rv, es: es.length > 220 ? es.slice(0, 217) + '…' : es, tipo, cls }); }
    return out.sort((a, b2) => (a.cls === 'l' ? 0 : 1) - (b2.cls === 'l' ? 0 : 1));
  }
  function vMikraHome(msg) {
    const H = B.Store.get('mikra:hist', []) || [];
    B.view().innerHTML = B.top('Mikra', { back: 'menu' }) + '<div class="wrap mk"><p class="he cq-he" lang="he">מִקְרָא</p><p>Estudio profundo de cualquier versículo: texto hebreo, traducción, contexto inmediato, histórico y literario, palabra por palabra, referencias cruzadas e interpretaciones separadas por tipo. También se abre desde cualquier versículo de la Biblia con «Estudiar con Mikra».</p>' + (msg ? '<div class="notice">' + esc(msg) + '</div>' : '') +
      '<div class="lab-in"><input id="mk-ref" placeholder="Referencia, por ejemplo: Bereshit 12:1 o Juan 1:1"><button class="btn solid" data-act="mk-go">Estudiar</button></div><div class="chips">' + [['GEN-1-1', 'Bereshit 1:1'], ['GEN-12-1', 'Bereshit 12:1'], ['DEU-6-4', 'Devarim 6:4'], ['PSA-23-1', 'Tehilim 23:1'], ['ISA-53-5', 'Yeshayahu 53:5'], ['JHN-1-1', 'Yojanán 1:1']].map(([r, l]) => '<a class="chip" href="#mikra-' + r + '">' + l + '</a>').join('') + '</div>' +
      (H.length ? '<h3 class="h-sec" style="margin-top:16px">Estudiados recientemente</h3><div class="rows">' + H.slice(0, 10).map(id => { const [b, c, v] = id.split('-'); return '<a class="row" href="#mikra-' + id + '"><span class="t"><b>' + esc(B.bookName(b) + ' ' + c + ':' + v) + '</b></span></a>'; }).join('') + '</div>' : '') + '</div>';
  }
  async function wordSheet(w) {
    const L = w.L; const segs = EXT.decodeMorph && w.code ? EXT.decodeMorph(w.code) : []; const vb = segs.find(s => s.kind === 'verbo'); const obj = segs.find(s => s.obj);
    let PIv = null; try { if (w.k) PIv = (await B.getJSON('pealim/indice.json')).find(v => v.id === w.k); } catch (e) { }
    const ref = MK ? MK.b + ' ' + MK.c + ':' + MK.v : '';
    return '<div class="mk-card"><p class="he an-he" lang="he" dir="rtl">' + esc(w.f) + '</p>' + (segs.length ? '<div class="an-segs">' + segs.map(s => '<span class="an-seg k-' + (s.kind || 'x') + '">' + esc(s.txt) + '</span>').join('') + '</div>' : '') +
      (L ? '<p>Lema <b class="he" lang="he">' + esc(L[0]) + '</b>: ' + esc(L[3] || L[4] + ' (léxico de Strong, en inglés)') + (L[7] ? ' · raíz <b class="he" lang="he">' + esc(rootStr(L[7])) + '</b>' : '') + ' · ' + L[5] + ' apariciones en el Tanaj.</p>' : '<p class="muted">Sin análisis registrado para esta forma.</p>') +
      (vb ? '<p><b>' + esc(vb.binyan) + ', ' + esc(vb.forma) + '</b>: ' + esc(vb.formaInfo) + '. ' + (vb.persona ? 'Sujeto: ' + esc(vb.persona) + '. ' : '') + (obj ? 'Objeto: ' + esc(obj.obj) + '.' : '') + '</p>' : '') +
      '<p class="mk-small">La raíz agrupa palabras emparentadas, pero el significado de cada palabra se establece por su uso, no solo por su raíz.</p>' +
      '<div class="btns">' + (w.k && L ? '<a class="btn solid" href="#dic-' + w.k + '">Ficha en el Laboratorio</a><a class="btn" href="#concordancia-' + w.k + '">Apariciones</a>' + (L[7] ? '<a class="btn" href="#raiz-' + encodeURIComponent(cons(L[7])) + '">Familia de la raíz</a>' : '') + (PIv ? '<a class="btn" href="#pealim-' + w.k + '">Conjugaciones</a>' : '') : '<a class="btn solid" href="#analizador-' + encodeURIComponent(w.f) + '">Analizar la forma</a>') +
      '<button class="btn" data-act="mk-say" data-h="' + esc(w.f) + '">🔊 Escuchar (lento)</button>' + (w.k && L ? '<button class="btn" data-act="lab-save" data-k="' + w.k + '">Guardar en el cuaderno</button><button class="btn" data-act="lab-vocab" data-k="' + w.k + '">A mi vocabulario</button>' : '') + '<button class="btn" data-act="bb-ask" data-q="' + esc('¿Qué significa ' + (L ? L[0] : w.f) + (ref ? ' en ' + B.refLabel(ref) : '') + '?') + '">Preguntar al Moreh</button></div><p class="mk-small">Pronunciación didáctica moderna con la voz del dispositivo; no es una reconstrucción de la pronunciación antigua.</p></div>';
  }
  async function buildStudy() {
    const { b, c, v, words, he, es } = MK; const ref = B.bookName(b) + ' ' + c + ':' + v; const L = await lex();
    const get = id => { const el = document.getElementById('mk-' + id); return el ? el.innerText.replace(/^[^\n]*\n/, '').trim() : ''; };
    const ws = words.filter(w => w.L && w.L[3] && !/^(prep|conj|prt|art|d$)/.test(w.L[2])).map(w => w.f + ' — ' + gloss(w.L) + (w.L[7] ? ' (raíz ' + rootStr(w.L[7]) + ')' : '') + (w.code && EXT.decodeMorph ? ': ' + EXT.decodeMorph(w.code).map(s => s.txt).join(' + ') : '')).join('\n');
    return { id: 'd' + Date.now().toString(36), t: Date.now(), title: 'Estudio de ' + ref, ref: b + '-' + c + '-' + v, origen: 'Generado por Mikra a partir de los datos de Beit Hatzirah; revísalo y complétalo.',
      sections: [['Pasaje', ref], ['Texto original', he || '(sin texto hebreo)'], ['Traducción', es], ['Contexto', get('ctx')], ['Análisis lingüístico', ws || get('words')], ['Referencias cruzadas', get('xref')], ['Contexto histórico', get('hist')], ['Contexto literario', get('lit')], ['Interpretaciones documentadas', get('interp')], ['Preguntas', '¿Qué dice el texto, literalmente?\n¿Qué palabra hebrea es clave en este versículo y por qué?\n¿Cómo se relaciona con los versículos que lo rodean?\n¿Qué otro pasaje lo ilumina?'], ['Reflexión', ''], ['Fuentes', 'Texto hebreo: Westminster Leningrad Codex (Tanaj) o traducción de Delitzsch (Brit Hadashá).\nAnálisis morfológico: Open Scriptures Hebrew Bible (CC BY 4.0).\nReferencias cruzadas: OpenBible.info (CC BY).\nContextos y estudios: Biblioteca del Moreh, Beit Hatzirah.']] };
  }

  /* ================= LABORATORIO DE PALABRAS ================= */
  async function vLab(p) {
    await lex(); const q = decodeURIComponent((p || []).slice(1).join('-') || '');
    B.view().innerHTML = B.top('Laboratorio de palabras', { back: 'menu' }) + '<div class="wrap lab"><p class="he cq-he" lang="he">מַעְבָּדָה לְמִלִּים עִבְרִיּוֹת</p><p>Busca una palabra hebrea (con o sin nikud), una forma conjugada, una raíz, una palabra española o una referencia bíblica.</p>' +
      '<div class="field">' + B.ic('search') + '<input id="lab-q" type="search" placeholder="שָׁלוֹם · שלום · paz · שמר · Bereshit 1:1" value="' + esc(q) + '" autocomplete="off"></div><div id="lab-res"></div>' +
      '<div class="group-title"><h3>Herramientas</h3></div><div class="pl-tools"><a class="pl-tool" href="#analizador"><b>Analizador morfológico</b><small>Prefijos, raíz, binyán, persona y sufijos de cualquier forma</small></a><a class="pl-tool" href="#lab-comparar"><b>Comparar palabras</b><small>Raíces, significados, usos y coapariciones reales</small></a><a class="pl-tool" href="#dicraices"><b>Raíces</b><small>' + '1.453 familias de raíces</small></a><a class="pl-tool" href="#laboratorio"><b>Conjugación</b><small>Formas documentadas y generadas por reglas</small></a><a class="pl-tool" href="#pealim"><b>PEALIM</b><small>1.534 verbos con sus tablas</small></a><a class="pl-tool" href="#clase-binyanim"><b>Los siete binyanim</b><small>Clase guiada</small></a><a class="pl-tool" href="#dices"><b>Español → hebreo</b><small>Equivalentes según el contexto</small></a><a class="pl-tool" href="#mis-palabras"><b>Mi vocabulario</b><small>Repaso con repetición espaciada</small></a></div>' +
      '<p class="mk-small">Fuentes: léxico de Strong y Brown-Driver-Briggs (Open Scriptures Hebrew Lexicon), análisis morfológico del Open Scriptures Hebrew Bible, significados en español de Beit Hatzirah. Detalles y licencias en <a href="#fuentes">Fuentes</a>.</p></div>';
    if (q) labSearch(q);
  }
  async function labSearch(q) {
    const out = document.getElementById('lab-res'); if (!out) return; q = q.trim(); if (q.length < 2) { out.innerHTML = ''; return; }
    const L = await lex(); const groups = []; const hq = cons(q);
    // referencia bíblica
    const pr = B.parseCV ? null : null; let refHit = null; try { const m = q.match(/^(.+?)\s+(\d+):(\d+)$/); if (m) { const bk = B.BOOKS.find(x => [x.tr, x.es, x.c].some(n => n && n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') === m[1].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')) || (x.al || []).includes(m[1].toLowerCase())); if (bk) refHit = bk.c + '-' + m[2] + '-' + m[3]; } } catch (e) { }
    if (refHit) groups.push(['Referencia', '<a class="row" href="#mikra-' + refHit + '"><span class="t"><b>Estudiar ' + esc(q) + ' con Mikra</b></span></a>']);
    if (hq) {
      const lem = Object.entries(L).filter(([k, v]) => cons(v[0]) === hq).sort((a, b) => b[1][5] - a[1][5]).slice(0, 8);
      if (lem.length) groups.push(['Palabras (lemas)', lem.map(([k, v]) => row(k, v)).join('')]);
      let RA = null; try { RA = await B.getJSON('raices.json'); } catch (e) { }
      if (RA && RA[hq]) groups.push(['Raíz', '<a class="row" href="#raiz-' + encodeURIComponent(hq) + '"><span class="t"><b class="he" lang="he">' + hq.split('').join('־') + '</b><span>' + RA[hq].length + ' palabras de la familia</span></span></a>']);
      if (EXT.analizar) { const R = await EXT.analizar(q); if (R.forms && R.forms.length) groups.push(['Formas del texto (analizador)', R.forms.slice(0, 4).map(F => '<a class="row" href="#analizador-' + encodeURIComponent(F.form) + '"><span class="t"><b>' + esc(F.an[0] ? F.an[0].segs.map(s => s.txt).join(' + ') : '') + '</b><span>' + F.an.reduce((t, a) => t + a.n, 0) + ' apariciones' + (F.an[0] && L[F.an[0].lemma] ? ' · lema ' + esc(L[F.an[0].lemma][0]) + ' «' + esc(gloss(L[F.an[0].lemma])) + '»' : '') + '</span></span><span class="he" lang="he">' + esc(F.form) + '</span></a>').join('')]); }
    } else {
      const n = q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const es = Object.entries(L).filter(([k, v]) => v[3] && v[3].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[;,()]/).some(x => x.trim() === n || x.trim().startsWith(n + ' '))).sort((a, b) => b[1][5] - a[1][5]).slice(0, 10);
      if (es.length) groups.push(['Español → hebreo', es.map(([k, v]) => row(k, v)).join('')]);
      const tr = Object.entries(L).filter(([k, v]) => (EXT.translit ? EXT.translit(v[0]) : v[1] || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') === n).slice(0, 6);
      if (tr.length) groups.push(['Transliteración', tr.map(([k, v]) => row(k, v)).join('')]);
    }
    out.innerHTML = groups.length ? groups.map(([t, h]) => '<h3 class="h-sec" style="margin-top:14px">' + esc(t) + '</h3><div class="rows">' + h + '</div>').join('') : '<p class="muted">No se encontraron resultados. Prueba con otra forma, sin vocales o en español.</p>';
  }
  const row = (k, v) => '<a class="row" href="#dic-' + k + '"><span class="t"><b>' + esc(v[3] || v[4]) + '</b><span>' + esc(EXT.translit ? EXT.translit(v[0]) : v[1]) + (v[7] ? ' · raíz ' + esc(rootStr(v[7])) : '') + ' · ' + v[5] + ' veces</span></span><span class="he" lang="he">' + esc(v[0]) + '</span></a>';
  let labT = null; document.addEventListener('input', e => { if (e.target.id === 'lab-q') { clearTimeout(labT); labT = setTimeout(() => labSearch(e.target.value), 380); } });
  // comparador de palabras
  let CMPW = [];
  async function vComparar() {
    const L = await lex();
    B.view().innerHTML = B.top('Comparar palabras', { back: 'lab' }) + '<div class="wrap lab"><p style="margin-top:12px">Elige dos o tres palabras. Se comparan raíz, categoría, significados, frecuencia, distribución y los versículos donde aparecen juntas. Dos palabras parecidas por la escritura no están emparentadas salvo que el léxico registre la misma raíz.</p><div class="field">' + B.ic('search') + '<input id="cw-q" type="search" placeholder="Palabra en hebreo o en español"></div><div id="cw-s"></div><div class="chips">' + [['2617', 'חֶסֶד'], ['7356', 'רַחֲמִים'], ['571', 'אֱמֶת'], ['530', 'אֱמוּנָה'], ['6664', 'צֶדֶק'], ['4941', 'מִשְׁפָּט']].map(([k, h]) => '<button class="chip he" lang="he" data-act="cw-add" data-k="' + k + '">' + h + '</button>').join('') + '</div><div id="cw-t"></div></div>';
    cwTable();
  }
  async function cwTable() {
    const out = document.getElementById('cw-t'); if (!out || !CMPW.length) return; const L = await lex(); let D = null; try { D = await B.getJSON('indices/distribucion.json'); } catch (e) { }
    let co = ''; if (CMPW.length >= 2 && D) { const [a, b] = CMPW; const ba = new Set((D[a] || []).map(x => x[0])), common = (D[b] || []).map(x => x[0]).filter(x => ba.has(x)); const hits = []; for (const bi of common.slice(0, 12)) { const bc = B.BOOKS[bi].c; let MO; try { MO = await B.getJSON('morph/' + bc + '.json'); } catch (e) { continue; } for (const [cv, ws] of Object.entries(MO)) { const ks = new Set(ws.map(w => lemNum(w[1]))); if (ks.has(a) && ks.has(b)) hits.push(bc + ' ' + cv); } if (hits.length > 60) break; } const H2E = await B.getJSON('h2e.json'); const shown = hits.slice(0, 8).map(h => { const [bc, cv] = h.split(' '); return bc + ' ' + (H2E[h] || cv); }); co = '<p><b>' + L[a][0] + ' y ' + L[b][0] + ' aparecen juntas en ' + hits.length + (hits.length > 60 ? '+' : '') + ' versículos</b>' + (shown.length ? ': ' + shown.map(r => '<a href="#mikra-' + r.replace(' ', '-').replace(':', '-') + '">' + esc(B.refLabel(r)) + '</a>').join(', ') : '') + '.</p>'; }
    const rows = [['Hebreo', k => '<span class="he" lang="he">' + esc(L[k][0]) + '</span>'], ['Significado', k => esc(L[k][3] || L[k][4])], ['Raíz', k => L[k][7] ? '<span class="he" lang="he">' + esc(rootStr(L[k][7])) + '</span>' : '—'], ['Categoría', k => esc(({ v: 'verbo', 'n-m': 'sustantivo masculino', 'n-f': 'sustantivo femenino', a: 'adjetivo' })[L[k][2]] || L[k][2])], ['Apariciones', k => L[k][5]], ['Primera', k => L[k][6] ? '<a href="#mikra-' + L[k][6].replace(' ', '-').replace(':', '-') + '">' + esc(B.refLabel(L[k][6])) + '</a>' : '—'], ['Libros donde más aparece', k => D && D[k] ? D[k].slice().sort((x, y) => y[1] - x[1]).slice(0, 3).map(x => esc(B.BOOKS[x[0]].tr) + ' ' + x[1]).join(', ') : '—']];
    const sameRoot = CMPW.length >= 2 && CMPW.every(k => L[k][7] && cons(L[k][7]) === cons(L[CMPW[0]][7]));
    out.innerHTML = '<div class="lab-tbl"><table><tr><th></th>' + CMPW.map(k => '<th><a href="#dic-' + k + '">' + esc(L[k][0]) + '</a><br><button class="mc-tool" data-act="cw-del" data-k="' + k + '">quitar</button></th>').join('') + '</tr>' + rows.map(([l, f]) => '<tr><th>' + l + '</th>' + CMPW.map(k => '<td>' + f(k) + '</td>').join('') + '</tr>').join('') + '</table></div>' + (CMPW.length >= 2 ? '<p>' + (sameRoot ? 'Comparten la misma raíz según el léxico: están emparentadas etimológicamente.' : 'No comparten raíz según el léxico: son palabras distintas, aunque a veces se traduzcan parecido.') + '</p>' : '') + co;
  }
  document.addEventListener('input', async e => { if (e.target.id !== 'cw-q') return; const q = e.target.value.trim(); const out = document.getElementById('cw-s'); if (q.length < 2) { out.innerHTML = ''; return; } const L = await lex(); const hq = cons(q); const n = q.toLowerCase(); const hits = Object.entries(L).filter(([k, v]) => hq ? cons(v[0]) === hq : (v[3] || '').toLowerCase().split(/[;,()]/).some(x => x.trim() === n)).sort((a, b) => b[1][5] - a[1][5]).slice(0, 6); out.innerHTML = '<div class="rows">' + hits.map(([k, v]) => '<button class="row" data-act="cw-add" data-k="' + k + '"><span class="t"><b>' + esc(v[3] || v[4]) + '</b><span>' + v[5] + ' veces</span></span><span class="he" lang="he">' + esc(v[0]) + '</span></button>').join('') + '</div>'; });
  // barra del Laboratorio en la ficha del diccionario
  new MutationObserver(() => { const el = document.getElementById('dc-flex'); if (el && !document.getElementById('lab-bar')) { const k = el.dataset.k; el.insertAdjacentHTML('beforebegin', '<div id="lab-bar" class="btns lab-bar"><button class="btn" data-act="lab-save" data-k="' + k + '">Guardar en el cuaderno</button><button class="btn" data-act="lab-vocab" data-k="' + k + '">A mi vocabulario</button><button class="btn" data-act="lab-cmp" data-k="' + k + '">Comparar con otra palabra</button><button class="btn" data-act="lab-say" data-k="' + k + '">🔊 Escuchar lento</button><button class="btn" data-act="lab-quiz" data-k="' + k + '">Practicar</button><button class="btn" data-act="mk-class" data-k="' + k + '">Añadir a una clase</button></div>'); } }).observe(document.documentElement, { childList: true, subtree: true });

  /* ================= Acciones y rutas ================= */
  Object.assign(EXT.act, {
    'cq-del': el => { B.Store.set('cuaderno:items', items().filter(x => x.id !== el.dataset.id)); cuadernoRoute(location.hash.slice(1).split('-')); B.toast('Quitado del cuaderno'); },
    'cq-export': () => { const data = { items: items(), docs: docs(), notas: B.Store.get('notes', {}), favoritos: B.Store.get('favs', []), clases: B.Store.get('bm:clases', []), fecha: new Date().toISOString() }; download('cuaderno-beit-hatzirah.json', JSON.stringify(data, null, 1), 'application/json'); },
    'doc-save': el => { const d = docs().find(x => x.id === el.dataset.id); if (!d) return; d.title = document.getElementById('doc-t').value.trim() || d.title; document.querySelectorAll('.doc-s textarea').forEach(t => { d.sections[+t.dataset.i][1] = t.value; }); saveDoc(d); B.toast('Estudio guardado'); },
    'doc-export': el => { EXT.act['doc-save'](el); const d = docs().find(x => x.id === el.dataset.id); download(d.title.replace(/[^\wáéíóúñ ]+/gi, '').trim().replace(/\s+/g, '-') + '.html', docHTML(d)); },
    'doc-print': el => { EXT.act['doc-save'](el); const d = docs().find(x => x.id === el.dataset.id); const w = window.open('', '_blank'); if (!w) return B.toast('Permite las ventanas emergentes para imprimir'); w.document.write(docHTML(d)); w.document.close(); setTimeout(() => w.print(), 400); },
    'doc-del': el => { if (!confirm('¿Eliminar este estudio de tu cuaderno?')) return; B.Store.set('cuaderno:docs', docs().filter(x => x.id !== el.dataset.id)); B.toast('Estudio eliminado'); B.go('cuaderno-estudio'); },
    'mk-w': async el => { const w = MK.words[+el.dataset.i]; document.querySelectorAll('[data-act=mk-w]').forEach(x => x.classList.toggle('on', x === el)); const box = document.getElementById('mk-word'); box.innerHTML = await wordSheet(w); box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); },
    'mk-tr': el => { MK.tr = !MK.tr; el.setAttribute('aria-pressed', MK.tr); document.getElementById('mk-ws').innerHTML = wordsHTML(); },
    'mk-mode': el => { MK.full = !MK.full; el.setAttribute('aria-pressed', MK.full); el.textContent = MK.full ? 'Ver palabra por palabra' : 'Ver como oración'; document.getElementById('mk-ws').innerHTML = wordsHTML(); },
    'mk-say': el => { if (EXT.sayHe) EXT.sayHe(el.dataset.h, .55); },
    'mk-save': () => addItem({ type: 'pasaje', title: B.bookName(MK.b) + ' ' + MK.c + ':' + MK.v, route: 'mikra-' + MK.b + '-' + MK.c + '-' + MK.v, text: MK.es.slice(0, 120) }),
    'mk-study': async () => { const d = saveDoc(await buildStudy()); B.toast('Estudio creado en tu cuaderno'); B.go('estudio-doc-' + d.id); },
    'mk-class': el => { const k = el.dataset.k; const it = k ? { tipo: 'palabra', k } : { tipo: 'pasaje', ref: MK.b + ' ' + MK.c + ':' + MK.v }; if (EXT.betmidrash) EXT.betmidrash.pick(it); },
    'mk-go': () => { const q = document.getElementById('mk-ref').value; const m = q.match(/^(.+?)\s+(\d+):(\d+)$/); const nk = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ''); const bk = m && B.BOOKS.find(x => [x.tr, x.es, x.c].some(n => n && nk(n) === nk(m[1])) || (x.al || []).includes(nk(m[1]))); if (bk) B.go('mikra-' + bk.c + '-' + m[2] + '-' + m[3]); else B.toast('Escribe una referencia como «Bereshit 12:1»'); },
    'mk-tema': async () => { const q = document.getElementById('mk-tema-q').value.trim(); const out = document.getElementById('mk-tema-r'); if (!q || !EXT.kb) return; out.innerHTML = '<div class="loading">Buscando…</div>'; const R = await EXT.kb.search(q, { limit: 10 }); const T = { bib: 'Biblioteca', tema: 'Besorá', lex: 'Palabra hebrea', par: 'Parashá', sefer: 'Sefarim Jitzonim', hallazgo: 'Arqueología', curso: 'Bet Midrash' }; out.innerHTML = R.length ? '<div class="rows">' + R.filter(r => r.s > 4).map(r => '<a class="row" href="#' + r.d.route + '"><span class="t"><b>' + esc(r.d.title) + '</b><span>' + esc(T[r.d.type] || r.d.type) + '</span></span></a>').join('') + '</div><button class="btn" data-act="bb-ask" data-q="' + esc('Explícame ' + q) + '">Pedir una explicación al Moreh</button>' : '<p class="muted">Sin resultados para ese tema.</p>'; },
    'lab-save': async el => { const L = await lex(); const k = el.dataset.k; addItem({ type: 'palabra', title: L[k][0] + ' — ' + gloss(L[k]), route: 'dic-' + k, text: L[k][3] || '' }); },
    'lab-vocab': async el => { const Lst = B.Store.get('academia:lista', []) || []; if (!Lst.includes(el.dataset.k)) { B.Store.set('academia:lista', Lst.concat(el.dataset.k)); B.toast('Agregada a tu vocabulario de la academia'); } else B.toast('Ya está en tu vocabulario'); },
    'lab-cmp': el => { CMPW = [el.dataset.k]; B.go('lab-comparar'); },
    'lab-say': async el => { const L = await lex(); if (EXT.sayHe) EXT.sayHe(L[el.dataset.k][0], .55); },
    'lab-quiz': el => B.go('juego-significa'),
    'cw-add': el => { if (!CMPW.includes(el.dataset.k)) CMPW = CMPW.concat(el.dataset.k).slice(-3); const s = document.getElementById('cw-s'); if (s) s.innerHTML = ''; const q = document.getElementById('cw-q'); if (q) q.value = ''; cwTable(); },
    'cw-del': el => { CMPW = CMPW.filter(k => k !== el.dataset.k); cwTable(); const t = document.getElementById('cw-t'); if (t && !CMPW.length) t.innerHTML = ''; }
  });
  const prevEstudio = EXT.routes.estudio;
  const cuadernoRoute = p => vCuaderno([p[0], p.slice(1).join('-') ? decodeURIComponent(p.slice(1).join('-')) : '']);
  Object.assign(EXT.routes, { mikra: vMikra, lab: p => p[1] === 'comparar' ? vComparar() : vLab(p), cuaderno: cuadernoRoute, estudio: p => p[1] === 'doc' ? vDoc(p) : (prevEstudio ? prevEstudio(p) : B.go('inicio')) });
  ['mikra', 'lab', 'cuaderno'].forEach(r => { EXT.tabs[r] = ''; });
})();
