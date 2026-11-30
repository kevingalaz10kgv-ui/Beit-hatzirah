/* BEIT HATZIRAH — סְפָרִים חִיצוֹנִים · Sefarim Jitzonim: biblioteca de literatura judía antigua.
   Textos: español de la «Santa Biblia libre para el mundo» (dominio público) para 1 y 2 Macabeos, Ben Sirá,
   Tobías, Judit y Baruc; manuscritos hebreos de Ben Sirá (Rey y Reymond 2024, CC BY-SA 4.0); fragmentos de
   Qumrán de 1 Enoc, Jubileos, Tobit y Ben Sirá (Qumran-Digital, Academia de Gotinga, CC BY-SA 4.0).
   No se inventa texto: lo que no está disponible se indica como pendiente o ausente. */
(function () {
  'use strict';
  const EXT = window.BH_EXT;
  let B = null;
  const prevInit = EXT.init;
  EXT.init = api => { if (prevInit) prevInit(api); B = api; };
  const esc = s => B.esc(s);
  let S = null; const TX = {}; let SIRA = null, QUM = null;
  async function data() { if (!S) S = await B.getJSON('sefarim.json'); return S; }
  async function text(id) { if (id === 'ENO' || id === 'JUB') return null; if (!TX[id]) { try { TX[id] = await B.getJSON('sefarim/' + id + '.json'); } catch (e) { TX[id] = null; } } return TX[id]; }
  async function sira() { if (!SIRA) { try { SIRA = await B.getJSON('sefarim/sira-he.json'); } catch (e) { SIRA = false; } } return SIRA; }
  async function qum() { if (!QUM) { try { QUM = await B.getJSON('sefarim/qumran.json'); } catch (e) { QUM = false; } } return QUM; }
  const book = id => S.libros.find(b => b.id === id);
  const SHORT = { '1MA': '1 Macabeos', '2MA': '2 Macabeos', SIR: 'Ben Sirá', ENO: '1 Enoc', JUB: 'Jubileos', TOB: 'Tobías', JDT: 'Judit', BAR: 'Baruc' };
  const QBOOK = { ENO: ['enoc', 'enoc-astr'], JUB: ['jubileos'], TOB: ['tobit', 'tobit-he'], SIR: ['sira'] };
  const ST = () => Object.assign({ pos: {}, fav: [], notas: {}, hist: [] }, B.Store.get('sefarim', {}) || {});
  const SAVE = s => B.Store.set('sefarim', s);
  const estado = b => b.texto === 'pendiente' ? ['pend', 'Texto completo pendiente · fragmentos de Qumrán'] : /parcial/.test(b.texto) ? ['part', 'Español completo · hebreo parcial'] : ['ok', 'Texto completo en español'];
  const refL = r => B.refLabel(r); const refA = r => '<a href="#' + B.refRoute(r) + '">' + esc(refL(r)) + '</a>';
  // marcas editoriales: [ ] reconstrucción; letra con punto o círculo: lectura dudosa
  const heMarks = t => esc(t).replace(/\[([^\]]*)\]/g, '<span class="sf-rec">[$1]</span>');
  const heLinked = t => heMarks(t).replace(/(^|[\s>])([\u05D0-\u05EA][\u05B0-\u05C7\u05D0-\u05EA\u0307\u030A]*)(?=[\s<]|$)/g, (m, p, w) => { const clean = w.replace(/[^\u05D0-\u05EA]/g, ''); return clean.length >= 2 ? p + '<a class="sf-hw" href="#analizador-' + encodeURIComponent(clean) + '">' + w + '</a>' : m; });

  /* ---------- Portada ---------- */
  async function vHome() {
    await data(); const s = ST(); const last = s.hist[0];
    B.view().innerHTML = B.top('Sefarim Jitzonim', { back: 'menu' }) + '<div class="wrap sf">' +
      '<section class="sf-hero"><img src="' + B.LOGO + '" alt="" class="sf-logo"><h2 class="he" lang="he">סְפָרִים חִיצוֹנִים</h2><p class="sf-sub">Biblioteca de literatura judía antigua</p><p class="sf-lead">Libros del período del Segundo Templo que no forman parte del Tanaj: historia, sabiduría, revelaciones y relatos, con sus manuscritos y su relación con las Escrituras.</p></section>' +
      '<div class="field">' + B.ic('search') + '<input id="sf-q" type="search" placeholder="Buscar en la biblioteca: palabras, personajes, lugares, temas o manuscritos" aria-label="Buscar en Sefarim Jitzonim" autocomplete="off"></div><div id="sf-res"></div>' +
      (last ? '<a class="sf-continue" href="#sefer-leer-' + last.id + '-' + last.c + '"><small>Continuar leyendo</small><b>' + esc(SHORT[last.id]) + ' ' + last.c + '</b></a>' : '') +
      S.cats.map(([k, t, h]) => { const bs = S.libros.filter(b => b.cat === k); return '<div class="group-title"><h3>' + esc(t) + ' · <span class="he" lang="he">' + h + '</span></h3></div><div class="sf-books">' + bs.map(b => { const e = estado(b); return '<a class="sf-book" href="#sefer-' + b.id + '"><span class="he sf-bhe" lang="he">' + esc(b.he) + '</span><b>' + esc(b.es) + '</b><small>' + esc(b.tipo) + '</small><em class="sf-st ' + e[0] + '">' + esc(e[1]) + '</em></a>'; }).join('') + '</div>'; }).join('') +
      '<div class="group-title"><h3>Herramientas · <span class="he" lang="he">כֵּלִים</span></h3></div><div class="sf-tools"><a class="pl-tool" href="#sefarim-qumran"><b>Manuscritos de Qumrán</b><small>31 manuscritos en hebreo y arameo</small></a><a class="pl-tool" href="#sefarim-comparar"><b>Comparar con la Biblia</b><small>' + S.cmp.length + ' paralelos con la Torá, el Tanaj y la Brit Hadashá</small></a><a class="pl-tool" href="#sefarim-canon"><b>Clasificación canónica</b><small>Cómo reconoce cada tradición estos libros</small></a><a class="pl-tool" href="#sefarim-guardados"><b>Mis marcadores y notas</b><small>Favoritos, notas e historial</small></a></div>' +
      '<p class="sf-note">Estado de la biblioteca: 6 libros con texto completo en español; Ben Sirá con sus manuscritos hebreos; 1 Enoc y Jubileos con ficha y fragmentos originales de Qumrán, y su texto completo pendiente por falta de una traducción española de dominio público verificada.</p></div>';
  }

  /* ---------- Ficha ---------- */
  async function vFicha(id) {
    await data(); const b = book(id); if (!b) return B.go('sefarim'); const e = estado(b); const cm = S.cmp.filter(c => c.libro === id);
    const T = ['Canon judío', 'Canon católico', 'Canon protestante', 'Iglesias ortodoxas', 'Iglesia ortodoxa etíope'];
    const sec = (t, h, body) => '<section class="sf-sec"><h3>' + esc(t) + (h ? ' · <span class="he" lang="he">' + h + '</span>' : '') + '</h3>' + body + '</section>';
    const p = x => '<p>' + esc(x) + '</p>', ul = xs => '<ul class="bb-list">' + xs.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>';
    B.view().innerHTML = B.top(esc(SHORT[id]), { back: 'sefarim' }) + '<div class="wrap sf">' +
      '<section class="sf-hero small"><h2 class="he" lang="he">' + esc(b.he) + '</h2><p class="sf-sub">' + esc(b.es) + '</p><p class="sf-type">' + esc(b.tipo) + '</p><em class="sf-st ' + e[0] + '">' + esc(e[1]) + '</em></section>' +
      '<div class="btns">' + (b.texto !== 'pendiente' ? '<a class="btn solid" href="#sefer-leer-' + id + '-' + ((ST().pos[id]) || 1) + '">' + (ST().pos[id] ? 'Continuar leyendo' : 'Leer el libro') + '</a>' : '') + (QBOOK[id] ? '<a class="btn" href="#sefarim-qumran-' + id + '">Fragmentos de Qumrán</a>' : '') + (cm.length ? '<a class="btn" href="#sefarim-comparar-' + id + '">Comparar con la Biblia</a>' : '') + '<button class="btn" data-act="bb-ask" data-q="Explícame el libro de ' + esc(SHORT[id]) + '">Preguntar al Moreh</button></div>' +
      sec('Datos generales', 'פְּרָטִים', '<dl class="sf-dl"><dt>Nombre alternativo</dt><dd>' + esc(b.alt) + '</dd><dt>Autoría</dt><dd>' + esc(b.autor) + '</dd><dt>Fecha</dt><dd>' + esc(b.fecha) + '</dd><dt>Lugar</dt><dd>' + esc(b.lugar) + '</dd><dt>Idioma original</dt><dd>' + esc(b.idioma) + '</dd><dt>Se conserva en</dt><dd>' + esc(b.conserva) + '</dd><dt>Período</dt><dd>' + esc(b.periodo) + '</dd></dl>') +
      sec('Resumen', 'תַּקְצִיר', p(b.resumen)) + sec('Contexto', 'הֶקְשֵׁר', '<p><b>Histórico:</b> ' + esc(b.contexto) + '</p><p><b>Religioso:</b> ' + esc(b.religioso) + '</p><p><b>Cultural:</b> ' + esc(b.cultural) + '</p>') +
      sec('Estructura', 'מִבְנֶה', ul(b.estructura)) + sec('Temas principales', 'נוֹשְׂאִים', ul(b.temas)) + sec('Personajes y lugares', 'דְּמֻיּוֹת וּמְקוֹמוֹת', '<p><b>Personajes:</b> ' + esc(b.personajes.join(', ')) + '.</p><p><b>Lugares:</b> ' + esc(b.lugares.join(', ')) + '.</p>') +
      sec('Manuscritos y arqueología', 'כְּתַב יָד', p(b.manuscritos) + p(b.arqueologia)) +
      sec('Relación con las Escrituras', 'תּוֹרָה, תַּנַ״ךְ וּבְרִית חֲדָשָׁה', '<p><b>Torá:</b> ' + esc(b.tora) + '</p><p><b>Tanaj:</b> ' + esc(b.tanaj) + '</p><p><b>Segundo Templo:</b> ' + esc(b.templo) + '</p><p><b>Brit Hadashá:</b> ' + esc(b.brit) + '</p>' + (cm.length ? '<p><a href="#sefarim-comparar-' + id + '">Ver los ' + cm.length + ' paralelos con sus pasajes</a></p>' : '')) +
      sec('Reconocimiento en los cánones', 'קָנוֹן', '<div class="lab-tbl"><table>' + T.map((t, i) => '<tr><th>' + t + '</th><td>' + esc(b.canon[i]) + '</td></tr>').join('') + '</table></div><p class="muted">' + esc(S.canon.split('. ')[0]) + '. <a href="#sefarim-canon">Más sobre la clasificación</a></p>') +
      sec('Edición y fuentes', 'מְקוֹרוֹת', '<p><b>Edición utilizada:</b> ' + esc(b.edicion) + '</p>' + ul(b.biblio)) + '</div>';
  }

  /* ---------- Lector ---------- */
  async function vLeer(id, c) {
    await data(); const b = book(id); const T = await text(id); if (!b) return B.go('sefarim');
    if (!T) { B.view().innerHTML = B.top(esc(SHORT[id]), { back: 'sefer-' + id }) + '<div class="wrap sf"><div class="notice" style="margin-top:14px">' + (b.texto === 'pendiente' ? 'El texto completo de este libro todavía no está incorporado: no hay una traducción española de dominio público verificada. Puedes consultar sus fragmentos originales de Qumrán.' : 'El texto de la biblioteca se carga desde la app publicada.') + '</div>' + (QBOOK[id] ? '<a class="btn solid" href="#sefarim-qumran-' + id + '">Fragmentos de Qumrán</a>' : '') + '</div>'; return; }
    c = Math.max(1, Math.min(c || 1, T.c.length)); const s = ST(); s.pos[id] = c; s.hist = [{ id, c, t: Date.now() }].concat(s.hist.filter(h => !(h.id === id && h.c === c))).slice(0, 30); SAVE(s);
    const he = id === 'SIR' ? await sira() : null; const heHere = he ? Object.entries(he).map(([k, m]) => [m.n, m.v.filter(x => x[0] === String(c))]).filter(x => x[1].length) : [];
    const vs = T.c[c - 1] || [];
    B.view().innerHTML = B.top('<button data-act="sf-chs" style="font-weight:600">' + esc(SHORT[id]) + ' ' + c + ' ▾</button>', { back: 'sefer-' + id }) + '<div class="wrap sf reader">' +
      '<div class="sf-chbar" id="sf-chbar" hidden>' + T.c.map((x, i) => '<a href="#sefer-leer-' + id + '-' + (i + 1) + '"' + (i + 1 === c ? ' aria-current="true"' : '') + '>' + (i + 1) + '</a>').join('') + '</div>' +
      (heHere.length ? '<div class="sf-he-toggle"><button class="btn" data-act="sf-he" aria-pressed="false">Ver los manuscritos hebreos de este capítulo (' + heHere.reduce((t, x) => t + x[1].length, 0) + ')</button></div><section class="sf-hebox" id="sf-hebox" hidden><p class="muted">Transcripción de Rey y Reymond (2024). <span class="sf-rec">[ ]</span> = texto reconstruido por los editores; letras con punto o círculo = lectura dudosa. La numeración de los manuscritos puede diferir de la de la traducción.</p>' + heHere.map(([n, xs]) => '<h4>' + esc(n) + '</h4>' + xs.map(x => '<p class="he sf-hel" lang="he" dir="rtl"><span class="sf-vl" dir="ltr">' + esc(x[1] || '·') + '</span> ' + heLinked(x[2]) + '</p>').join('')).join('') + '</section>' : '') +
      '<div class="sf-text">' + vs.map((t, i) => { const k = id + ' ' + c + ':' + (i + 1); const fav = s.fav.includes(k); const note = s.notas[k]; return '<p class="sf-v' + (fav ? ' fav' : '') + '" data-act="sf-v" data-k="' + k + '"><sup>' + (i + 1) + '</sup>' + (t ? esc(B.es(t)) : '<span class="muted">— Este versículo no figura en la edición utilizada.</span>') + (note ? '<span class="sf-note-i" title="Nota">✎</span>' : '') + '</p>'; }).join('') + '</div>' +
      '<p class="sf-src">' + esc(b.edicion) + '</p><div class="mo-steps"><a class="btn" href="#sefer-leer-' + id + '-' + (c - 1) + '"' + (c > 1 ? '' : ' aria-disabled="true" style="visibility:hidden"') + '>Capítulo anterior</a><a class="btn solid" href="#sefer-leer-' + id + '-' + (c + 1) + '"' + (c < T.c.length ? '' : ' style="visibility:hidden"') + '>Capítulo siguiente</a></div></div>';
  }
  function verseSheet(k) {
    const [id, cv] = k.split(' '); const [c, v] = cv.split(':').map(Number); const t = B.es((TX[id].c[c - 1] || [])[v - 1] || ''); const s = ST(); const fav = s.fav.includes(k); const lab = SHORT[id] + ' ' + cv;
    const cm = S.cmp.filter(x => x.libro === id && x.ref === cv);
    B.sheet('<div class="sf-sheet"><h3>' + esc(lab) + '</h3><p>' + esc(t) + '</p>' + (cm.length ? '<div class="sf-cmp-mini">' + cm.map(x => '<p><b>' + esc(x.tipo) + ':</b> ' + x.refs.map(refA).join(', ') + '</p>').join('') + '</div>' : '') +
      '<div class="btns"><button class="btn" data-act="sf-fav" data-k="' + k + '">' + (fav ? '★ Quitar de favoritos' : '☆ Favorito') + '</button><button class="btn" data-act="sf-copy" data-k="' + k + '">Copiar</button><button class="btn" data-act="sf-share" data-k="' + k + '">Compartir</button><button class="btn" data-act="bb-ask" data-q="Explícame ' + esc(SHORT[id] + ' ' + c) + '">Preguntar al Moreh</button></div>' +
      '<label class="vdd-f">Mi nota<textarea id="sf-nota" rows="3">' + esc(s.notas[k] || '') + '</textarea></label><button class="btn solid" data-act="sf-nota" data-k="' + k + '">Guardar nota</button></div>');
  }

  /* ---------- Qumrán ---------- */
  async function vQumran(id) {
    await data(); const Q = await qum(); if (!Q) { B.view().innerHTML = B.top('Manuscritos de Qumrán', { back: 'sefarim' }) + '<div class="wrap sf"><div class="notice">Los manuscritos se cargan desde la app publicada.</div></div>'; return; }
    const groups = id ? QBOOK[id] : null; const list = Object.entries(Q).filter(([, m]) => !groups || groups.includes(m.grupo));
    B.view().innerHTML = B.top('Manuscritos de Qumrán', { back: id ? 'sefer-' + id : 'sefarim' }) + '<div class="wrap sf"><p class="he sf-he-title" lang="he">מְגִלּוֹת מִדְבַּר יְהוּדָה</p><p>' + esc(S.qumran) + '</p><p class="muted">Transcripciones: Qumran-Digital: Text und Lexikon (Niedersächsische Akademie der Wissenschaften zu Göttingen), CC BY-SA 4.0. Las imágenes de los manuscritos pueden verse en la Biblioteca Digital Leon Levy de la Autoridad de Antigüedades de Israel; la app no las reproduce por sus condiciones de uso. <a href="#bib-sitio-qumran">Qumrán en la biblioteca</a></p>' +
      '<div class="chips">' + [['', 'Todos'], ['ENO', '1 Enoc'], ['JUB', 'Jubileos'], ['TOB', 'Tobit'], ['SIR', 'Ben Sirá']].map(([k, l]) => '<a class="chip" href="#sefarim-qumran' + (k ? '-' + k : '') + '" aria-pressed="' + ((id || '') === k) + '">' + l + '</a>').join('') + '</div>' +
      '<div class="rows">' + list.map(([ms, m]) => '<a class="row" href="#sefarim-ms-' + encodeURIComponent(ms) + '"><span class="t"><b>' + esc(ms) + ' · ' + esc(m.libro) + '</b><span>' + esc(m.idioma) + ' · ' + m.frg.length + ' fragmentos · ' + m.frg.reduce((t, f) => t + f[1].length, 0) + ' líneas</span></span></a>').join('') + '</div></div>';
  }
  async function vMs(ms) {
    await data(); const Q = await qum(); const m = Q && Q[ms]; if (!m) return B.go('sefarim-qumran');
    B.view().innerHTML = B.top(esc(ms), { back: 'sefarim-qumran' }) + '<div class="wrap sf"><p style="margin-top:12px"><b>' + esc(m.libro) + '</b> · ' + esc(m.idioma) + '. <span class="sf-rec">[ ]</span> = reconstrucción de los editores; letras con un pequeño círculo o punto = lectura dudosa; ○ = letra ilegible.' + (m.idioma === 'hebreo' ? ' Toca una palabra para buscarla en el diccionario y el analizador.' : ' Texto arameo: el diccionario de la app es de hebreo bíblico.') + '</p>' +
      m.frg.map(([n, lines]) => '<section class="sf-frg"><h4>' + esc(n.replace('frg.', 'fragmento')) + '</h4>' + lines.map(([l, t]) => '<p class="he" lang="' + (m.idioma === 'hebreo' ? 'he' : 'arc') + '" dir="rtl"><span class="sf-vl" dir="ltr">' + esc(l) + '</span> ' + (m.idioma === 'hebreo' ? heLinked(t) : heMarks(t)) + '</p>').join('') + '</section>').join('') + '<p class="sf-src">Qumran-Digital (Gotinga), CC BY-SA 4.0.</p></div>';
  }

  /* ---------- Comparaciones, canon y guardados ---------- */
  async function vComparar(id) {
    await data(); const L = S.cmp.filter(c => !id || c.libro === id);
    const blocks = await Promise.all(L.map(async c => { const T = await text(c.libro); const [cc, vv] = c.ref.split(':').map(Number); const st = T && T.c[cc - 1] && T.c[cc - 1][vv - 1]; const bib = await Promise.all(c.refs.slice(0, 2).map(async r => { const [b, cv] = r.split(' '); const [x, y] = cv.split(':').map(Number); const d = await B.getBookV(b); return [r, B.es(d.c[x - 1][y - 1][0] || '')]; }));
      return '<article class="sf-cmp"><div class="sf-cmp-h"><b>' + esc(SHORT[c.libro]) + ' ' + esc(c.ref) + '</b> ↔ ' + c.refs.map(refA).join(', ') + '<em>' + esc(c.tipo) + '</em></div>' + (st ? '<blockquote>' + esc(B.es(st)) + '</blockquote>' : '<p class="muted">Texto de ' + esc(SHORT[c.libro]) + ' pendiente en la biblioteca (referencia según la numeración habitual de las ediciones).</p>') + bib.map(([r, t]) => '<blockquote class="bib"><small>' + esc(refL(r)) + '</small>' + esc(t) + '</blockquote>').join('') + '<p>' + esc(c.exp) + '</p></article>'; }));
    B.view().innerHTML = B.top('Comparar con la Biblia', { back: id ? 'sefer-' + id : 'sefarim' }) + '<div class="wrap sf"><p style="margin-top:12px">Cada paralelo indica su tipo: cita explícita, reescritura, alusión o semejanza temática. Una semejanza no demuestra por sí misma dependencia literaria.</p><div class="chips"><a class="chip" href="#sefarim-comparar" aria-pressed="' + !id + '">Todos</a>' + Object.keys(SHORT).filter(k => S.cmp.some(c => c.libro === k)).map(k => '<a class="chip" href="#sefarim-comparar-' + k + '" aria-pressed="' + (id === k) + '">' + esc(SHORT[k]) + '</a>').join('') + '</div>' + blocks.join('') + '</div>';
  }
  async function vCanon() { await data(); const T = ['Judío', 'Católico', 'Protestante', 'Ortodoxo', 'Etíope']; B.view().innerHTML = B.top('Clasificación canónica', { back: 'sefarim' }) + '<div class="wrap sf"><p style="margin-top:12px">' + esc(S.canon) + '</p><div class="lab-tbl"><table><tr><th>Libro</th>' + T.map(t => '<th>' + t + '</th>').join('') + '</tr>' + S.libros.map(b => '<tr><th><a href="#sefer-' + b.id + '">' + esc(SHORT[b.id]) + '</a><br><small>' + esc(b.tipo) + '</small></th>' + b.canon.map(x => '<td class="' + (/^Sí/.test(x) ? 'sf-yes' : 'sf-no') + '">' + esc(x) + '</td>').join('') + '</tr>').join('') + '</table></div><h3 class="h-sec" style="margin-top:16px">Categorías</h3><ul class="bb-list"><li><b>Canónico:</b> reconocido como Escritura por una tradición.</li><li><b>Deuterocanónico:</b> libros del canon católico y ortodoxo que no están en el Tanaj.</li><li><b>Apócrifo:</b> término protestante para esos mismos libros; en otros contextos, obra no canónica.</li><li><b>Pseudepigráfico:</b> atribuido a un personaje antiguo que no es su autor real (1 Enoc, Jubileos).</li><li><b>Histórico, sapiencial, apocalíptico:</b> géneros literarios, independientes del reconocimiento canónico.</li></ul></div>'; }
  async function vGuardados() { await data(); const s = ST(); B.view().innerHTML = B.top('Mis marcadores y notas', { back: 'sefarim' }) + '<div class="wrap sf">' + '<h3 class="h-sec" style="margin-top:14px">Favoritos</h3>' + (s.fav.length ? '<div class="rows">' + s.fav.map(k => '<a class="row" href="#sefer-leer-' + k.split(' ')[0] + '-' + k.split(' ')[1].split(':')[0] + '"><span class="t"><b>' + esc(SHORT[k.split(' ')[0]] + ' ' + k.split(' ')[1]) + '</b></span></a>').join('') + '</div>' : '<p class="muted">Toca un versículo para marcarlo como favorito.</p>') + '<h3 class="h-sec" style="margin-top:14px">Notas</h3>' + (Object.keys(s.notas).length ? Object.entries(s.notas).map(([k, n]) => '<div class="sf-nrow"><b>' + esc(SHORT[k.split(' ')[0]] + ' ' + k.split(' ')[1]) + '</b><p>' + esc(n) + '</p></div>').join('') : '<p class="muted">Todavía no hay notas.</p>') + '<h3 class="h-sec" style="margin-top:14px">Historial de lectura</h3>' + (s.hist.length ? '<div class="rows">' + s.hist.map(h => '<a class="row" href="#sefer-leer-' + h.id + '-' + h.c + '"><span class="t"><b>' + esc(SHORT[h.id] + ' ' + h.c) + '</b><span>' + new Date(h.t).toLocaleDateString('es') + '</span></span></a>').join('') + '</div>' : '<p class="muted">Sin lecturas todavía.</p>') + '</div>'; }

  /* ---------- Buscador ---------- */
  const N = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  async function search(q) {
    await data(); const n = N(q.trim()); const out = []; if (n.length < 3) return out; const hq = q.replace(/[^\u05D0-\u05EA]/g, '');
    S.libros.forEach(b => { const blob = N([b.es, b.he, b.alt, b.resumen, b.temas.join(' '), b.personajes.join(' '), b.lugares.join(' '), b.manuscritos, b.contexto].join(' ')); if (blob.includes(n)) out.push(['Ficha', b.es, 'sefer-' + b.id, b.resumen.slice(0, 120)]); });
    S.cmp.forEach(c => { if (N(c.exp + ' ' + c.tipo).includes(n)) out.push(['Paralelo', SHORT[c.libro] + ' ' + c.ref, 'sefarim-comparar-' + c.libro, c.exp.slice(0, 120)]); });
    for (const id of ['1MA', '2MA', 'SIR', 'TOB', 'JDT', 'BAR']) { const T = await text(id); if (!T) continue; T.c.forEach((ch, ci) => ch.forEach((t, vi) => { if (t && N(t).includes(n) && out.length < 120) out.push([SHORT[id], SHORT[id] + ' ' + (ci + 1) + ':' + (vi + 1), 'sefer-leer-' + id + '-' + (ci + 1), t]); })); }
    if (hq.length >= 2) { const H = await sira(); if (H) Object.values(H).forEach(m => m.v.forEach(x => { if (x[2].replace(/[^\u05D0-\u05EA]/g, '').includes(hq) && out.length < 160) out.push(['Ben Sirá hebreo', m.n + ' · ' + (x[0] || '') + ':' + (x[1] || ''), 'sefer-leer-SIR-' + (x[0] || 1), x[2]]); })); const Q = await qum(); if (Q) Object.entries(Q).forEach(([ms, m]) => m.frg.forEach(([f, ls]) => ls.forEach(([l, t]) => { if (t.replace(/[^\u05D0-\u05EA]/g, '').includes(hq) && out.length < 200) out.push(['Qumrán', ms + ' ' + f + ', línea ' + l, 'sefarim-ms-' + encodeURIComponent(ms), t]); }))); }
    return out;
  }
  EXT.sefarimSearch = search; EXT.sefarimData = async () => { await data(); return S; }; EXT.sefarimText = text;
  let sfT = null;
  document.addEventListener('input', e => { if (e.target.id !== 'sf-q') return; clearTimeout(sfT); sfT = setTimeout(async () => { const q = e.target.value; const R = await search(q); const el = document.getElementById('sf-res'); if (!el) return; el.innerHTML = q.trim().length < 3 ? '' : R.length ? '<p class="muted">' + R.length + ' resultados</p><div class="rows">' + R.slice(0, 60).map(([t, l, r, x]) => '<a class="row" href="#' + r + '"><span class="t"><b>' + esc(l) + '</b><span>' + esc(t) + ' · ' + (/[\u05D0-\u05EA]/.test(x) ? '<span class="he" lang="he">' + esc(x.slice(0, 80)) + '</span>' : esc(x.slice(0, 110))) + '</span></span></a>').join('') + '</div>' : '<p class="muted">Sin resultados.</p>'; }, 300); });

  /* ---------- Acciones y rutas ---------- */
  Object.assign(EXT.act, {
    'sf-v': el => verseSheet(el.dataset.k), 'sf-chs': () => { const c = document.getElementById('sf-chbar'); if (c) c.hidden = !c.hidden; },
    'sf-he': el => { const b = document.getElementById('sf-hebox'); b.hidden = !b.hidden; el.setAttribute('aria-pressed', !b.hidden); },
    'sf-fav': el => { const s = ST(); const k = el.dataset.k; s.fav = s.fav.includes(k) ? s.fav.filter(x => x !== k) : [k].concat(s.fav); SAVE(s); B.closeSheet && B.closeSheet(); B.toast(s.fav.includes(k) ? 'Guardado en favoritos' : 'Quitado de favoritos'); const p = document.querySelector('[data-k="' + k + '"].sf-v'); if (p) p.classList.toggle('fav', s.fav.includes(k)); },
    'sf-nota': el => { const s = ST(); const v = document.getElementById('sf-nota').value.trim(); if (v) s.notas[el.dataset.k] = v; else delete s.notas[el.dataset.k]; SAVE(s); B.toast('Nota guardada'); },
    'sf-copy': async el => { const [id, cv] = el.dataset.k.split(' '); const [c, v] = cv.split(':').map(Number); const t = B.es(TX[id].c[c - 1][v - 1] || '') + ' (' + SHORT[id] + ' ' + cv + ')'; try { await navigator.clipboard.writeText(t); B.toast('Copiado'); } catch (e) { B.toast('No se pudo copiar'); } },
    'sf-share': async el => { const [id, cv] = el.dataset.k.split(' '); const [c, v] = cv.split(':').map(Number); const t = B.es(TX[id].c[c - 1][v - 1] || '') + ' (' + SHORT[id] + ' ' + cv + ') — Beit Hatzirah'; if (navigator.share) { try { await navigator.share({ text: t }); } catch (e) { } } else { try { await navigator.clipboard.writeText(t); B.toast('Copiado para compartir'); } catch (e) { } } }
  });
  Object.assign(EXT.routes, {
    sefarim: p => p[1] === 'qumran' ? vQumran(p[2]) : p[1] === 'comparar' ? vComparar(p[2]) : p[1] === 'canon' ? vCanon() : p[1] === 'guardados' ? vGuardados() : p[1] === 'ms' ? vMs(decodeURIComponent(p.slice(2).join('-'))) : vHome(),
    sefer: p => p[1] === 'leer' ? vLeer(p[2], +p[3]) : vFicha(p[1])
  });
  ['sefarim', 'sefer'].forEach(r => { EXT.tabs[r] = ''; });
})();
