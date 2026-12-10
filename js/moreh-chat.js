/* BEIT HATZIRAH — Conversación con el Moreh.
   Motor de consulta sobre el contenido real de la app (recuperación + composición):
   1) recibe la pregunta, 2) identifica tema y módulo, 3) busca en Biblia, diccionario, raíces, parashiot,
   moedim, Besorá, tefilot, gematría y curso, 4) recupera textos y referencias, 5) compone la respuesta
   distinguiendo texto bíblico, traducción, análisis lingüístico, contexto, interpretación y enseñanza de la app,
   6) muestra las fuentes y 7) permite abrirlas. No usa un modelo de lenguaje: no inventa nada. */
(function () {
  'use strict';
  const EXT = window.BH_EXT;
  let B = null;
  const prevInit = EXT.init;
  EXT.init = api => { if (prevInit) prevInit(api); B = api; };
  const esc = s => B.esc(s);
  const rootStr = r => ((r || '').match(/[\u05D0-\u05EA][\u05C1\u05C2]?/g) || []).join('־');
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:«»"()]/g, ' ').replace(/\s+/g, ' ').trim();
  const loose = s => norm(s).replace(/ch|kh/g, 'j').replace(/[yh'ʼ]/g, '').replace(/(.)\1/g, '$1');
  const plain = h => (h || '').replace(/[^\u05D0-\u05EA]/g, '').replace(/[ךםןףץ]/g, c => ({ 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' })[c]);
  const noTe = h => (h || '').replace(/[\u0591-\u05AF\u05BD\u05C0]/g, '');
  const M = () => EXT.moreh;

  /* ---------- Bases de contenido ---------- */
  let D = null;
  async function data() {
    if (D) return D; const g = n => B.getJSON(n).catch(() => null);
    const [LX, RA, LEM, PAR, MO, BS, TF, DIC, H2E, PI, AP] = await Promise.all(['lexico.json', 'raices.json', 'lemas.json', 'parashiot.json', 'moedim.json', 'besora.json', 'tefilot.json', 'diccionario.json', 'h2e.json', 'pealim/indice.json', 'aprender.json'].map(g));
    D = { LX, RA, LEM: LEM || {}, PAR, MO, BS, TF, DIC, H2E: H2E || {}, PI: PI || [], AP }; return D;
  }
  const TYPES = { texto: 'Texto bíblico', trad: 'Traducción', ling: 'Análisis lingüístico', ctx: 'Contexto', interp: 'Interpretación', ense: 'Enseñanza de Beit Hatzirah', dato: 'Dato de Beit Hatzirah' };
  const blk = (type, html) => ({ type, html });
  const refLink = r => '<a class="ref-chip" href="#' + B.refRoute(r) + '">' + esc(B.refLabel(r)) + '</a>';
  async function verse(r) {
    const m = r.match(/^(\w+) (\d+):(\d+)/); if (!m || !B.BY[m[1]]) return null;
    const d = await B.getBookV(m[1]); const cell = (d.c[+m[2] - 1] || [])[+m[3] - 1]; if (!cell) return null;
    return { he: cell[1] && cell[1] !== '^' ? noTe(B.heb(cell[1])) : '', es: B.es(cell[0] || ''), nt: B.BY[m[1]].nt };
  }
  async function verseBlock(r, withHe) {
    const v = await verse(r); if (!v) return '';
    return (withHe && v.he ? '<p class="he mc-he" lang="he" dir="rtl">' + esc(v.he) + '</p>' : '') + '<p class="mc-v">' + esc(v.es) + ' ' + refLink(r) + '</p>';
  }
  const rng = x => x.b + ' ' + x.s + (x.e && x.e !== x.s ? '-' + (x.e.split(':')[0] === x.s.split(':')[0] ? x.e.split(':')[1] : x.e) : '');
  const rngLabel = x => B.bookName(x.b) + ' ' + x.s + '–' + x.e;
  const trOf = k => { const v = D.PI.find(x => x.id === k); return v ? v.tr : (EXT.translit ? EXT.translit(D.LX[k][0]) : D.LX[k][1]); };
  const pron = k => EXT.translit ? EXT.translit(D.LX[k][0]) : trOf(k);
  const gl = k => BH_glosa(D.LX[k]);

  /* ---------- Reconocimiento de entidades ---------- */
  function findRef(q) {
    const m = q.match(/([1-3]?\s?[A-Za-zÁÉÍÓÚáéíóúñÑ]+)\s+(\d{1,3})(?::(\d{1,3}))?/g); if (!m) return null;
    for (const s of m) {
      const p = s.match(/([1-3]?\s?[A-Za-zÁÉÍÓÚáéíóúñÑ]+)\s+(\d{1,3})(?::(\d{1,3}))?/); const name = norm(p[1]).replace(/\s/g, '');
      const b = B.BOOKS.find(x => [x.tr, x.es].concat(x.al || []).some(a => norm(a).replace(/\s/g, '') === name)); if (!b) continue;
      const c = +p[2], v = p[3] ? +p[3] : null; if (c > b.ch) continue; return { b: b.c, c, v };
    }
    return null;
  }
  function findWords(q, onlyEs) {
    const out = []; const L = D.LX;
    const he = (q.match(/[\u05D0-\u05EA][\u05B0-\u05C7\u05D0-\u05EA]*/g) || []).map(plain);
    he.forEach(h => { const ks = Object.keys(L).filter(k => plain(L[k][0]) === h).sort((a, b) => L[b][5] - L[a][5]); if (ks[0]) out.push(ks[0]); else { for (const pre of ['ו', 'ה', 'ב', 'ל', 'מ', 'כ', 'ש']) if (h.startsWith(pre)) { const k2 = Object.keys(L).find(k => plain(L[k][0]) === h.slice(1)); if (k2) { out.push(k2); break; } } } });
    if (out.length) return out;
    const words = norm(q).split(' ').filter(w => w.length > 2 && !STOP.has(w));
    for (const w of words) {
      const lw = loose(w); let best = null, bs = 0;
      for (const k in L) {
        const r = L[k]; if (/^n-pr/.test(r[2]) && !/^[A-Z]/.test(w)) { if (loose(r[1]) !== lw) continue; }
        let sc = 0; if (r[3] && norm(r[3]).split(/[ ,;()]+/).includes(w)) sc = onlyEs ? 7 : 7; else if (!onlyEs && (loose(r[1]) === lw || loose(trOf(k)) === lw)) sc = 6;
        if (sc) { sc += Math.log10(r[5] + 1) / 2 + (r[3] ? 1 : 0); if (sc > bs) { bs = sc; best = k; } }
      }
      if (best && !out.includes(best)) out.push(best);
    }
    return out;
  }
  const STOP = new Set('que cual cuales como donde cuando quien significa significado palabra raiz raices pronuncia pronunciar aparece aparecen primera vez veces diferencia entre esta este estas estos para sobre acerca dice habla hablan explicame explica dime quiero saber puedes podrias moreh tanaj biblia torah tora hebreo hebrea version versiculo versiculos capitulo parasha parashat semana cuantas otros otras relacion tiene tienen hay existen existe mas sencilla sencillo forma manera simple enseñame ensename ayudame estudiar estudiemos juntos letras letra concepto tema temas encontramos encuentro referencias cruzadas contexto valor numerico gematria hazme preguntas vez primer primero aparecio usa usan dice decir significan'.split(' '));
  function findParasha(q) { const nn = norm(q).split(' '); const ex = D.PAR.find(p => norm(p.tr).split(' ').every(w => nn.includes(w))); if (ex) return ex; const n = loose(q); return D.PAR.find(p => n.split(' ').includes(loose(p.tr)) || n.includes(loose(p.tr)) && loose(p.tr).length > 4) || null; }
  function findMoed(q) { const n = loose(q); return D.MO.find(m => n.includes(loose(m.tr)) || (m.id && n.includes(loose(m.id)))) || null; }
  function findTefila(q) {
    const n = norm(q); const qs = new Set(n.split(' ').filter(w => w.length > 2 && !['del', 'las', 'los', 'una', 'que', 'como'].includes(w))); let best = null, bs = 0;
    const food = /pan|comida|comer|alimento|fruta|vino|bebida/.test(n);
    (D.TF ? D.TF.tefilot : []).forEach(t => { let sc = n.includes(norm(t.es)) ? 5 : 0; const main = new Set(norm(t.es + ' ' + t.tags.join(' ')).split(' ')); const more = new Set(norm(t.momento + ' ' + t.explic).split(' ')); qs.forEach(w => { if (STOP.has(w)) return; if (main.has(w)) sc += 2; else if (more.has(w)) sc += 1; }); if (food && t.cat === 'alimentos') sc += 0.5; if (sc > bs) { bs = sc; best = t; } });
    return bs >= 2 ? best : null;
  }
  function findTopics(q) { const ws = norm(q).split(' ').filter(w => w.length > 3 && !STOP.has(w)); if (!ws.length || !D.BS) return []; return D.BS.temas.map(t => [t, ws.filter(w => norm(t.t + ' ' + t.b).includes(w)).length]).filter(x => x[1] >= Math.min(2, ws.length)).sort((a, b) => b[1] - a[1]).map(x => x[0]).slice(0, 3); }

  /* ---------- Respuestas ---------- */
  const CAT = p => { p = p || ''; if (/n-pr/.test(p)) return 'nombre propio'; const m = { v: 'verbo', 'n-m': 'sustantivo masculino', 'n-f': 'sustantivo femenino', n: 'sustantivo', a: 'adjetivo', 'a-m': 'adjetivo', 'a-f': 'adjetivo', adv: 'adverbio', prep: 'preposición', conj: 'conjunción', prt: 'partícula', inj: 'interjección', pron: 'pronombre', d: 'demostrativo', p: 'pronombre', r: 'relativo', i: 'interrogativo' }; return m[p.split(' ')[0]] || ''; };
  let DIST = null;
  async function countOf(k) { try { if (!DIST) DIST = await B.getJSON('indices/distribucion.json'); const t = (DIST[k] || []).reduce((s, x) => s + x[1], 0); return t || D.LX[k][5]; } catch (e) { return D.LX[k][5]; } }
  /* Prefijo inseparable visible en una palabra frente a su lema (בְּ, לְ, כְּ, וְ, הַ, מִ) */
  const PREF = { 'ב': 'la preposición בְּ («en, con»)', 'ל': 'la preposición לְ («a, para»)', 'כ': 'la preposición כְּ («como»)', 'ו': 'la conjunción וְ («y»)', 'ה': 'el artículo הַ («el, la»)', 'מ': 'la preposición מִ («de, desde»)' };
  function partes(he, k) { const cs = s => (s || '').replace(/[^\u05D0-\u05EA]/g, ''); const w = cs(he), l = cs(D.LX[k][0]); if (w.length === l.length + 1 && w.slice(1) === l && PREF[w[0]]) return '<p><b class="he" lang="he">' + esc(he) + '</b> está formada por ' + PREF[w[0]] + ' y la palabra <b class="he" lang="he">' + esc(D.LX[k][0]) + '</b>.</p>'; return ''; }
  let ETIM = null; async function etim(k) { if (!ETIM) { try { ETIM = (await B.getJSON('etimologias.json')).items || {}; } catch (e) { ETIM = {}; } } return ETIM[k] || null; }
  /* Apariciones de la forma exacta (sin prefijos ni sufijos) según el índice de formas del texto */
  async function exactCount(k) { try { const he = D.LX[k][0]; const sh = await B.getJSON('formas/' + he.charCodeAt(0).toString(16) + '.json'); const e = (sh[he] || []).filter(x => String(x[0]).split('/').pop() === k); return e.length ? e.reduce((s, x) => s + x[2], 0) : null; } catch (e) { return null; } }
  function gemTxt(he) { if (!EXT.gematria) return ''; const g = EXT.gematria(he); if (!g || !g.rows || !g.rows.length) return ''; return 'Gematría (valor estándar de cada letra): ' + g.rows.map(r => '<span class="he" lang="he">' + r.ch + '</span> ' + r.std).join(' + ') + ' = <b>' + g.std + '</b>.'; }
  async function aMeaning(k, extra) {
    const L = D.LX[k]; const v1 = L[6] ? await verseBlock(L[6], true) : ''; const G = BH_glosaInfo(L); const isName = /n-pr/.test(L[2] || '');
    const fam = (!isName && L[7] && D.RA[L[7]] || []).filter(x => x !== k && D.LX[x] && D.LX[x][3]).slice(0, 4);
    const gt = gemTxt(L[0]); const n = await countOf(k); const nx = await exactCount(k); const cat = CAT(L[2]); const et = isName ? await etim(k) : null;
    const sig = G.name && !isName ? 'es un <b>gentilicio</b>: indica pertenencia a un pueblo, familia o lugar' : G.t ? (isName ? '<b>' + esc(G.t) + '</b>' : 'significa <b>' + esc(G.t) + '</b>') : 'todavía no tiene un significado en español verificado en el diccionario de Beit Hatzirah';
    const raiz = L[7] ? (isName || G.name ? '<p>El léxico Brown-Driver-Briggs lo clasifica junto a <b class="he" lang="he">' + esc(rootStr(L[7])) + '</b>, pero en los nombres propios esa clasificación no equivale a una raíz verbal y la etimología suele ser discutida.</p>' : '<p>Raíz, según el léxico Brown-Driver-Briggs: <b class="he" lang="he">' + esc(rootStr(L[7])) + '</b>. La raíz agrupa palabras emparentadas; el significado de cada una se establece por su uso en el texto.</p>') : '';
    return { expr: 'explicativo', title: L[0] + ' — ' + (isName && G.t ? G.t.split(':')[0] : trOf(k)), blocks: (extra || []).concat([
      blk('ling', (isName ? '<p><b class="he" lang="he">' + esc(L[0]) + '</b> se pronuncia <b>' + esc(pron(k)) + '</b>. Es un nombre propio' + (G.t.split(': ').slice(1).join(': ') ? ' (' + esc(G.t.split(': ').slice(1).join(': ')) + ')' : '') + '.</p>' : '<p><b class="he" lang="he">' + esc(L[0]) + '</b> se pronuncia <b>' + esc(pron(k)) + '</b>' + (cat ? ' (' + cat + ')' : '') + ' y ' + sig + '.</p>') + raiz + '<p>Aparece <b>' + n.toLocaleString('es') + '</b> ' + (n === 1 ? 'vez' : 'veces') + ' en el Tanaj, contando todas sus formas (con prefijos, sufijos y conjugaciones).' + (nx != null && nx !== n ? ' La forma exacta <span class="he" lang="he">' + esc(L[0]) + '</span>, sin prefijos ni sufijos, aparece ' + nx.toLocaleString('es') + ' ' + (nx === 1 ? 'vez' : 'veces') + '.' : '') + '</p><p class="mc-small">Corpus: texto masorético del Códice de Leningrado (edición Westminster), con el análisis morfológico de Open Scriptures; las cifras se calculan en la app a partir de ese análisis.</p>' + (gt ? '<p>' + gt + '</p>' : '')),
      isName ? blk(et && et.tipo === 'tradicion' ? 'interp' : 'ling', et ? '<p><b>' + (et.tipo === 'relato' ? 'Explicación del nombre en el propio relato' : 'Interpretación tradicional (no demostrada)') + ':</b> ' + esc(et.txt).replace(/([\u0590-\u05FF][\u0590-\u05FF\u05BE־]*)/g, '<span class="he" lang="he">$1</span>') + ' (' + refLink(et.ref) + ').</p>' + (et.tipo === 'relato' ? '<p class="mc-small">Es un juego de palabras del relato; no equivale necesariamente a una etimología lingüística.</p>' : '') : '<p>El diccionario de Beit Hatzirah no registra una explicación verificada del significado de este nombre. Las explicaciones que dan algunas obras suelen ser tradicionales o hipotéticas, por lo que no se presentan como hechos.</p>') : null,
      L[6] ? blk('texto', '<p>Primera aparición:</p>' + v1 + (G.pend ? '<p class="mc-small">La traducción española del versículo muestra cómo se entiende la palabra en este contexto.</p>' : '')) : null,
      fam.length ? blk('ling', '<p>Palabras de la misma raíz: ' + fam.map(x => '<a href="#dic-' + x + '"><span class="he" lang="he">' + esc(D.LX[x][0]) + '</span> «' + esc(D.LX[x][3]) + '»</a>').join(', ') + '.</p>') : null].filter(Boolean)),
      sources: [['Ficha en el diccionario', 'dic-' + k], ['Todas sus apariciones', 'concordancia-' + k]].concat(L[7] && !isName ? [['Su raíz', 'raiz-' + encodeURIComponent(plain(L[7]))]] : []),
      say: 'La palabra ' + pron(k) + (G.t ? (isName ? ': ' + G.t : ' significa ' + G.t) : ''), hePron: L[0], follow: (isName ? [] : [['¿Cuál es su raíz?', 'raíz de ' + L[0]]]).concat([['¿Dónde aparece?', 'dónde aparece ' + L[0]], ['Hazme preguntas', 'hazme preguntas']]), ctx: { word: k } };
  }
  async function aRoot(k) {
    const L = D.LX[k]; if (!L[7]) return { expr: 'comprensivo', blocks: [blk('dato', '<p>El índice de raíces (Brown-Driver-Briggs) que usa Beit Hatzirah no registra una raíz para <span class="he" lang="he">' + esc(L[0]) + '</span>. Puede ser un nombre propio, una palabra primitiva o una palabra de origen extranjero.</p>')], sources: [['Ficha en el diccionario', 'dic-' + k]], ctx: { word: k } };
    const fall = (D.RA[L[7]] || []).filter(x => x !== k); const fam = fall.filter(x => D.LX[x][3]).concat(fall.filter(x => !D.LX[x][3])).slice(0, 8);
    return { expr: 'entusiasmado', title: 'Raíz ' + rootStr(L[7]), blocks: [blk('ling', '<p>La raíz de <b class="he" lang="he">' + esc(L[0]) + '</b> es <b class="he" lang="he">' + esc(rootStr(L[7])) + '</b>, según el índice Brown-Driver-Briggs. De ella nacen ' + (D.RA[L[7]] || []).length + ' palabras en el Tanaj:</p><ul>' + fam.map(x => '<li><a href="#dic-' + x + '"><span class="he" lang="he">' + esc(D.LX[x][0]) + '</span></a> — ' + esc(gl(x)) + '</li>').join('') + '</ul>')],
      sources: [['Familia completa de la raíz', 'raiz-' + encodeURIComponent(plain(L[7]))], ['Ficha de la palabra', 'dic-' + k]], say: 'La raíz es ' + L[7].split('').join(', ') + '.', follow: [['¿Qué significa?', 'qué significa ' + L[0]], ['¿Cómo se pronuncia?', 'cómo se pronuncia ' + L[0]]], ctx: { word: k } };
  }
  async function aPron(k) { const L = D.LX[k]; return { expr: 'entusiasmado', blocks: [blk('ling', '<p><b class="he" lang="he">' + esc(L[0]) + '</b> se pronuncia <b>' + esc(pron(k)) + '</b> (transliteración de Beit Hatzirah: ו = v, ח y כ = j). Toca «Escuchar en hebreo» para oírla con la voz del teléfono.</p>')], sources: [['Ficha en el diccionario', 'dic-' + k]], hePron: L[0], ctx: { word: k } }; }
  async function aFirst(k, enTora) {
    const L = D.LX[k]; const cat = CAT(L[2]); const fam = L[7] && !/n-pr/.test(L[2] || '') ? (D.RA[L[7]] || []).filter(x => x !== k && D.LX[x] && D.LX[x][6]) : [];
    const ord = r => { const [b, cv] = r.split(' '); const [c1, v1] = cv.split(':').map(Number); return B.BOOKS.findIndex(x => x.c === b) * 1e6 + c1 * 1e3 + v1; };
    const earlier = fam.filter(x => ord(D.LX[x][6]) < ord(L[6])).sort((a, b) => ord(D.LX[a][6]) - ord(D.LX[b][6]))[0];
    return { expr: 'sorprendido', blocks: [blk('ling', '<p><b class="he" lang="he">' + esc(L[0]) + '</b>' + (cat ? ' (' + cat + ')' : '') + ' aparece por primera vez en ' + refLink(L[6]) + ', según el análisis morfológico del texto hebreo.</p>' + (enTora && B.BOOKS.findIndex(x => x.c === L[6].split(' ')[0]) > 4 ? '<p>No aparece en la Torá (Bereshit a Devarim): su primera aparición está en ' + esc(B.refLabel ? B.refLabel(L[6]) : L[6]) + '.</p>' : '') + (earlier ? '<p>Otra palabra de la misma raíz aparece antes: <b class="he" lang="he">' + esc(D.LX[earlier][0]) + '</b> (' + esc(CAT(D.LX[earlier][2])) + (D.LX[earlier][3] ? ', «' + esc(D.LX[earlier][3]) + '»' : '') + ') en ' + refLink(D.LX[earlier][6]) + '. El análisis cuenta cada palabra de la raíz por separado.</p>' : '')), blk('texto', await verseBlock(L[6], true))], sources: [['Abrir el versículo', B.refRoute(L[6])], ['Ficha en el diccionario', 'dic-' + k], ['Todas sus apariciones', 'concordancia-' + k]], refsAll: [L[6]].concat(earlier ? [D.LX[earlier][6]] : []), ctx: { word: k, ref: L[6] } }; }
  async function aOcc(k) {
    const L = D.LX[k]; const refs = (D.LEM[k] || []).slice(0, 5); let h = ''; const n = await countOf(k);
    for (const r of refs) h += await verseBlock(r, false);
    return { expr: 'explicativo', blocks: [blk('dato', '<p><b class="he" lang="he">' + esc(L[0]) + '</b> aparece ' + n.toLocaleString('es') + ' ' + (n === 1 ? 'vez' : 'veces') + ' en el Tanaj, contando todas sus formas (con prefijos, sufijos y conjugaciones), según el análisis morfológico del texto masorético.' + (refs.length ? ' Algunos pasajes:' : ' La concordancia muestra todos los versículos.') + '</p>'), refs.length ? blk('trad', h) : null].filter(Boolean), sources: [['Concordancia completa', 'concordancia-' + k]], ctx: { word: k } };
  }
  async function aDiff(k1, k2) {
    const row = k => { const L = D.LX[k]; return '<td><b class="he" lang="he">' + esc(L[0]) + '</b><br>' + esc(pron(k)) + '</td><td>' + esc(gl(k)) + '</td><td>' + (L[7] ? '<span class="he" lang="he">' + esc(L[7]) + '</span>' : '—') + '</td><td>' + L[5] + '</td>'; };
    return { expr: 'serio', blocks: [blk('ling', '<div class="mc-tbl"><table><tr><th>Palabra</th><th>Significado</th><th>Raíz</th><th>Veces</th></tr><tr>' + row(k1) + '</tr><tr>' + row(k2) + '</tr></table></div><p>' + (D.LX[k1][7] && D.LX[k1][7] === D.LX[k2][7] ? 'Comparten la misma raíz, así que están emparentadas en su sentido básico.' : 'Tienen raíces distintas.') + ' Compara sus usos en la concordancia de cada una.</p>')], sources: [['Ficha de ' + D.LX[k1][0], 'dic-' + k1], ['Ficha de ' + D.LX[k2][0], 'dic-' + k2]] };
  }
  function parashaOf(b, c) { return D.PAR.find(p => p.lec.b === b && +p.lec.s.split(':')[0] <= c && c <= +p.lec.e.split(':')[0]); }
  async function aParasha(p, mode) {
    const per = (p.per || []).join(', '), tem = (p.temas || []).join('; ');
    if (mode === 'rel') {
      let xr = []; try { const X = await B.getJSON('xref/' + p.lec.b + '.json'); xr = (X[p.lec.s] || []).slice(0, 4); } catch (e) { }
      let h = ''; for (const r of xr) h += await verseBlock(r, false);
      return { expr: 'reflexivo', title: p.tr + ': pasajes relacionados', blocks: [blk('ctx', '<p>La haftará que la tradición lee con ' + esc(p.tr) + ' es ' + p.haft.map(x => refLink(rng(x))).join(', ') + (p.seph && p.seph.length && rng(p.seph[0]) !== rng(p.haft[0]) ? ' (sefaradí: ' + p.seph.map(x => refLink(rng(x))).join(', ') + ')' : '') + '. Se eligió por su relación temática con la porción.</p>'), xr.length ? blk('trad', '<p>Referencias cruzadas del primer versículo (' + refLink(p.lec.b + ' ' + p.lec.s) + '):</p>' + h) : null].filter(Boolean),
        sources: [['Estudio de la parashá', 'parasha-' + p.n]], follow: [['Estudiemos juntos ' + p.tr, 'quiero estudiar la parashá ' + p.tr]], ctx: { parasha: p.n } };
    }
    return { expr: 'reflexivo', title: 'Parashá ' + p.tr + ' (' + p.he + ')', blocks: [
      blk('ling', '<p><b class="he" lang="he">' + esc(p.he) + '</b> (' + esc(p.tr) + ') significa «' + esc(p.sig) + '».</p>'),
      blk('dato', '<p>Lectura: ' + refLink(rng(p.lec)) + '. Haftará: ' + p.haft.map(x => refLink(rng(x))).join(', ') + '.</p>'),
      blk('ense', '<p>' + esc(p.res) + '</p>' + (tem ? '<p><b>Temas:</b> ' + esc(tem) + '.</p>' : '') + (per ? '<p><b>Personajes:</b> ' + esc(per) + '.</p>' : ''))],
      sources: [['Estudio de la parashá', 'parasha-' + p.n], ['Leer la porción', 'lectura-' + p.n], ['Hebreo de la parashá', 'vocabparasha-' + p.n]], say: 'La parashá ' + p.tr + ' significa ' + p.sig + '. ' + p.res,
      follow: [['Estudiemos juntos', 'quiero estudiar la parashá ' + p.tr], ['Pasajes relacionados', 'qué relación tiene la parashá ' + p.tr + ' con otros pasajes'], ['Hazme preguntas', 'hazme preguntas sobre la parashá ' + p.tr]], ctx: { parasha: p.n } };
  }
  async function aChapter(r) {
    const p = parashaOf(r.b, r.c); const n = (await B.getBookV(r.b)).c[r.c - 1].length; const first = r.b + ' ' + r.c + ':1';
    let xr = []; try { const X = await B.getJSON('xref/' + r.b + '.json'); xr = (X[r.c + ':1'] || []).slice(0, 3); } catch (e) { }
    return { expr: 'reflexivo', title: 'Contexto de ' + B.bookName(r.b) + ' ' + r.c, blocks: [
      blk('dato', '<p>' + esc(B.bookName(r.b)) + ' ' + r.c + ' tiene ' + n + ' versículos.' + (p ? ' Forma parte de la parashá <a href="#parasha-' + p.n + '">' + esc(p.tr) + '</a> («' + esc(p.sig) + '»), que se lee en ' + refLink(rng(p.lec)) + '.' : '') + '</p>'),
      blk('texto', '<p>Comienza así:</p>' + await verseBlock(first, true)),
      p ? blk('ense', '<p>Resumen de la porción en Beit Hatzirah: ' + esc(p.res) + '</p>') : null,
      xr.length ? blk('ctx', '<p>Pasajes que se relacionan con su comienzo: ' + xr.map(refLink).join(', ') + ' (referencias cruzadas de OpenBible.info).</p>') : null].filter(Boolean),
      sources: [['Leer el capítulo', 'leer-' + r.b + '-' + r.c]].concat(p ? [['Estudio de la parashá', 'parasha-' + p.n]] : []), ctx: { ref: first, parasha: p && p.n } };
  }
  async function aVerse(r, mode) {
    const ref = r.b + ' ' + r.c + ':' + r.v; const v = await verse(ref); if (!v) return null;
    let xr = []; try { const X = await B.getJSON('xref/' + r.b + '.json'); xr = X[r.c + ':' + r.v] || []; } catch (e) { }
    if (mode === 'xref') { let h = ''; for (const x of xr.slice(0, 6)) h += await verseBlock(x, false); return { expr: 'explicativo', title: 'Referencias cruzadas de ' + B.refLabel(ref), blocks: [xr.length ? blk('trad', h) : blk('dato', '<p>No hay referencias cruzadas registradas para este versículo.</p>'), blk('dato', '<p class="mc-small">Fuente: OpenBible.info (CC BY). Son conexiones sugeridas para el estudio, no interpretaciones.</p>')], sources: [['Abrir el versículo', B.refRoute(ref)]], ctx: { ref } }; }
    const p = !v.nt ? parashaOf(r.b, r.c) : null;
    return { expr: 'explicativo', title: B.refLabel(ref), blocks: [v.he ? blk('texto', '<p class="he mc-he" lang="he" dir="rtl">' + esc(v.he) + '</p>' + (v.nt ? '<p class="mc-small">Traducción hebrea de Delitzsch (no es el texto original griego).</p>' : '')) : null, blk('trad', '<p class="mc-v">' + esc(v.es) + '</p>'), p ? blk('dato', '<p>Pertenece a la parashá <a href="#parasha-' + p.n + '">' + esc(p.tr) + '</a>.</p>') : null, xr.length ? blk('ctx', '<p>Referencias cruzadas: ' + xr.slice(0, 5).map(refLink).join(', ') + '.</p>') : null].filter(Boolean),
      sources: [['Abrir el versículo', B.refRoute(ref)], ['Crear una imagen', 'imagen-' + r.b + '-' + r.c + '-' + r.v]], say: v.es, follow: [['Leer palabra por palabra', 'ayúdame a leer este versículo'], ['Referencias cruzadas', 'referencias cruzadas de ' + B.refLabel(ref)]], ctx: { ref } };
  }
  async function aGem(word) {
    const g = EXT.gematria(word); if (!g.rows.length) return null;
    const eq = Object.keys(D.LX).filter(k => D.LX[k][3] && plain(D.LX[k][0]) !== plain(word) && EXT.gematria(D.LX[k][0]).std === g.std).slice(0, 5);
    return { expr: 'sorprendido', title: 'Gematría de ' + word, blocks: [blk('dato', '<p>' + g.rows.map(r => '<span class="he" lang="he">' + r.ch + '</span> = ' + r.std).join(' + ') + ' = <b>' + g.std + '</b> (Mispar Hejrejí). Gadol: ' + g.gadol + ' · Katán: ' + g.katan + ' · Sidurí: ' + g.siduri + '.</p>' + (eq.length ? '<p>Palabras del Tanaj con el mismo valor: ' + eq.map(k => '<a href="#dic-' + k + '"><span class="he" lang="he">' + esc(D.LX[k][0]) + '</span> «' + esc(D.LX[k][3]) + '»</a>').join(', ') + '.</p>' : '')), blk('interp', '<p>La gematría es una herramienta tradicional de estudio: las coincidencias invitan a reflexionar, pero no prueban una doctrina.</p>')], sources: [['Abrir la calculadora', 'gematria']] };
  }
  async function aMashiaj() {
    const P = D.BS.profecias; const T = { explicito: 'cumplimiento explícito', mesianica: 'interpretación mesiánica', tipologia: 'tipología', parcial: 'cumplimiento parcial', futuro: 'expectativa futura' };
    const pick = ['Linaje', 'Lugar de nacimiento', 'Sufrimiento', 'Exaltación', 'Su Reino futuro'].map(t => P.find(p => p.tema === t)).filter(Boolean);
    const con = D.BS.raices.find(r => r.tr === 'Mashíaj');
    return { expr: 'reflexivo', title: 'El Mashíaj en el Tanaj', blocks: [
      con ? blk('ling', '<p><b class="he" lang="he">מָשִׁיחַ</b> (Mashíaj) significa «' + esc(con.es) + '»; raíz ' + esc(con.raiz) + '. Primera aparición: ' + refLink(con.primera) + '.</p>') : null,
      blk('texto', '<p>Algunos pasajes del Tanaj que Beit Hatzirah estudia como profecías del Mashíaj:</p><ul>' + pick.map(p => '<li><b>' + esc(p.t) + '</b> — ' + refLink(p.ta) + ' <span class="mc-tag">' + esc(T[p.tipo]) + '</span></li>').join('') + '</ul>'),
      blk('interp', '<p>Cada profecía lleva un indicador que distingue lo que el texto afirma de lo que es interpretación. La tradición judía y la lectura mesiánica entienden varios de estos pasajes de manera distinta; Besorá presenta ambas con honestidad.</p>')].filter(Boolean),
      sources: [['Las 28 profecías del Mashíaj', 'besora-profecias'], ['Isaías 53 en Besorá', 'besora-tema-j-isaias53'], ['Mashíaj en el diccionario', 'dic-4899']], follow: [['¿Qué significa Isaías 53?', 'explícame el siervo sufriente de Isaías 53'], ['¿Quién es el Hijo del Hombre?', 'quién es el personaje de Daniel 7']] };
  }
  async function aTopic(t) {
    return { expr: 'reflexivo', title: t.t, blocks: [blk('ense', '<p>' + esc(t.b) + '</p>'), blk('interp', t.pos.map(p => '<p><b>' + esc(p.q) + ':</b> ' + esc(p.e) + '</p>').join('')), blk('texto', '<p>Textos: ' + t.refs.map(refLink).join(', ') + '</p>')], sources: [['Estudio completo en Besorá', 'besora-tema-' + t.id]], say: t.b, follow: [['Más sencillo', 'explícamelo más sencillo'], ['¿Qué referencias lo respaldan?', 'qué referencias bíblicas respaldan esta enseñanza']], ctx: { topic: t.id }, short: t.b };
  }
  async function aMoed(m) {
    const f = D.BS && D.BS.fiestas[m.id];
    return { expr: 'reflexivo', title: m.tr + ' (' + m.he + ')', blocks: [blk('ling', '<p><b class="he" lang="he">' + esc(m.he) + '</b>: «' + esc(m.sig) + '». Fecha: ' + esc(m.fecha) + '.</p>'), blk('texto', '<p>Mandato en la Torá: ' + m.refs.map(r => refLink(r.replace(/^(\w+ \d+)$/, '$1:1'))).join(', ') + '.</p>'), blk('ense', '<p>' + esc(m.explicacion) + ' ' + esc(m.ensenanza) + '</p>'), f ? blk('interp', '<p>Lectura mesiánica: ' + esc(f.rel) + '</p>') : null].filter(Boolean), sources: [['Calendario bíblico', 'calendario'], ['Las fiestas en Besorá', 'besora-fiestas']] };
  }
  async function aTefila(t) {
    const p = t.partes[0];
    return { expr: 'sonriente', title: t.es + ' — ' + t.he, blocks: [blk(t.estado === 'biblico' ? 'texto' : 'dato', (p.he ? '<p class="he mc-he" lang="he" dir="rtl">' + esc(p.he) + '</p>' : '') + (p.tr ? '<p><i>' + esc(p.tr) + '</i></p>' : '') + '<p>' + esc(p.es || '') + (t.partes.length > 1 ? ' …' : '') + '</p>'), blk('dato', '<p>' + esc(t.explic) + ' Cuándo: ' + esc(t.momento) + '. Fuente: ' + esc(t.fuente) + '.</p>')], sources: [['Abrir la tefilá completa', 'tefilot-t-' + t.id]], hePron: p.he };
  }
  async function aConcept(term) {
    const ks = findWords(term, true).slice(0, 2); const tops = findTopics(term);
    if (!ks.length && !tops.length) return null; const blocks = [];
    for (const k of ks) { const refs = (D.LEM[k] || [D.LX[k][6]]).filter(Boolean).slice(0, 4); let h = ''; for (const r of refs) h += await verseBlock(r, false); blocks.push(blk('ling', '<p>En hebreo, «' + esc(term) + '» se relaciona con <a href="#dic-' + k + '"><b class="he" lang="he">' + esc(D.LX[k][0]) + '</b></a> (' + esc(pron(k)) + ', «' + esc(gl(k)) + '»), que aparece ' + D.LX[k][5] + ' veces.</p>')); if (h) blocks.push(blk('trad', h)); }
    if (tops.length) blocks.push(blk('ense', '<p>Estudios de Beit Hatzirah sobre el tema: ' + tops.map(t => '<a href="#besora-tema-' + t.id + '">' + esc(t.t) + '</a>').join('; ') + '.</p>'));
    return { expr: 'explicativo', title: 'Sobre «' + term + '» en las Escrituras', blocks, sources: ks.map(k => ['Concordancia de ' + D.LX[k][0], 'concordancia-' + k]), ctx: { word: ks[0] } };
  }

  /* ---------- Biblioteca central ---------- */
  const CATT = { conceptos: 'ling', gramatica: 'ling', teologia: 'ense', personajes: 'ense', culto: 'ense', historia: 'hist', arqueologia: 'hist', geografia: 'hist', cultura: 'hist' };
  TYPES.hist = 'Investigación histórica'; TYPES.trad2 = 'Tradición interpretativa'; TYPES.ext = 'Conocimiento general (fuente externa)';
  const LSTOP = new Set('los las del de la el y en un una que con por siete antiguo antigua biblico biblica biblicos hebreo hebrea israel mundo letra vocal signo'.split(' '));
  async function libFind(q) {
    if (!EXT.biblioteca) return null; await EXT.biblioteca.data(); const n = norm(q); const qt = new Set(n.split(' ')); const RS = EXT.biblioteca.all();
    let best = null, bs = 0;
    for (const r of RS) {
      let sc = 0;
      const rhe = r.he || (r.t.match(/[\u05D0-\u05EA][\u05B0-\u05C7\u05D0-\u05EA]*/) || [])[0]; if (rhe && plain(q).length > 1 && plain(rhe).length > 1 && plain(q) === plain(rhe)) sc = 22; else if (rhe && plain(q).length > 1 && plain(rhe) && plain(q).includes(plain(rhe)) && plain(rhe).length > 2) sc = 20;
      const tr = r.tr ? norm(r.tr) : ''; const trHit = tr && tr.split(/[ /]+/).find(x => x.length > 2 && qt.has(x)); if (trHit) sc = Math.max(sc, 6 + trHit.length / 2);
      const toks = norm(r.t.replace(/\s*\([^)]*[\u05D0-\u05EA][^)]*\)/, '')).split(' ').filter(x => x.length > 2 && !LSTOP.has(x));
      const hit = toks.filter(x => qt.has(x) || qt.has(x.replace(/s$/, '')) || [...qt].some(y => y.length > 5 && (y.startsWith(x) || x.startsWith(y))));
      const when = /cuando|fecha|siglo|cronolog|epoca|ano /.test(n) && r.cron;
      if (toks.length && hit.length && (hit.length / toks.length >= .5 || hit.some(x => x.length >= 7) || when)) sc = Math.max(sc, hit.reduce((a, x) => a + x.length, 0) / toks.length + hit.length * 3 + (when ? 8 : 0));
      if (sc > bs) { bs = sc; best = r; }
    }
    return bs >= 5 ? best : null;
  }
  async function aRecord(r, level) {
    const t = CATT[r.cat] || 'ense'; let refs = ''; for (const x of r.refs.slice(0, level === 'deep' ? 6 : 3)) refs += await verseBlock(x, false);
    const words = (r.palabras || []).filter(k => D.LX[k]);
    const dir0 = (r.directa || '').replace(/[.\s]+$/, ''); const dup = r.sencillo && dir0 && r.sencillo.startsWith(dir0);
    const blocks = [blk(t, (dup ? '' : '<p>' + esc(r.directa) + '</p>') + (r.sencillo && r.sencillo !== r.directa ? '<p>' + esc(r.sencillo) + '</p>' : ''))];
    if (r.ejemplo) blocks.push(blk('ling', '<p class="he mc-he" lang="he" dir="rtl">' + esc(r.ejemplo[0]) + '</p><p><i>' + esc(r.ejemplo[1]) + '</i> — «' + esc(r.ejemplo[2]) + '»</p>'));
    if ((level === 'deep' || ['historia', 'arqueologia', 'fiestas', 'tora', 'verbos'].includes(r.cat)) && (r.profundo || []).length) blocks.push(blk(r.cat === 'conceptos' ? 'texto' : t, r.profundo.map(x => '<p>' + esc(x) + '</p>').join('')));
    if (words.length) blocks.push(blk('ling', '<p>Palabras hebreas: ' + words.map(k => '<a href="#dic-' + k + '"><span class="he" lang="he">' + esc(D.LX[k][0]) + '</span> «' + esc(gl(k)) + '»</a>').join(', ') + '.</p>'));
    if (refs) blocks.push(blk('trad', refs));
    if (r.interp) blocks.push(blk('trad2', '<p>' + esc(r.interp) + '</p>'));
    return { expr: r.cat === 'conceptos' ? 'reflexivo' : 'explicativo', title: r.t, blocks, sources: [['Abrir en la Biblioteca del Moreh', 'bib-' + r.id]].concat((r.parashot || []).slice(0, 1).map(n => ['Parashá ' + (D.PAR.find(x => +x.n === +n) || {}).tr, 'parasha-' + n])),
      say: r.directa + ' ' + (r.sencillo || ''), short: r.sencillo || r.directa, deep: r.id, refsAll: r.refs, words, ctx: { rec: r.id, word: words[0] || CH.ctx.word }, follow: [['Profundiza más', 'profundiza más'], ['Muéstrame las referencias', 'muéstrame las referencias'], ['Hazme preguntas', 'hazme preguntas']] };
  }
  async function aEsHe(w) {
    const E = EXT.biblioteca && (await EXT.biblioteca.data()).eshe || {}; const n = norm(w); const cur = E[n] || E[n.replace(/s$/, '')] || (n === 'fe' ? E.emunah : null);
    const auto = Object.keys(D.LX).filter(k => D.LX[k][3] && norm(D.LX[k][3]).split(/[ ,;()]+/).includes(n) && !(cur || []).some(x => x[0] === k)).sort((a, b) => D.LX[b][5] - D.LX[a][5]).slice(0, 5);
    if (!cur && !auto.length) return null;
    return { expr: 'entusiasmado', title: '«' + w + '» en hebreo', blocks: [blk('ling', (cur ? '<p>En hebreo bíblico hay ' + (cur.length > 1 ? 'varios equivalentes, según el contexto' : 'un equivalente principal') + ':</p><ul>' + cur.map(([k, m]) => '<li><a href="#dic-' + k + '"><b class="he" lang="he">' + esc(D.LX[k][0]) + '</b></a> (' + esc(pron(k)) + ') — ' + esc(m) + '</li>').join('') + '</ul>' : '') + (auto.length ? '<p>' + (cur ? 'Otras palabras' : 'Palabras') + ' con ese significado: ' + auto.map(k => '<a href="#dic-' + k + '"><span class="he" lang="he">' + esc(D.LX[k][0]) + '</span> «' + esc(D.LX[k][3]) + '»</a>').join(', ') + '.</p>' : ''))],
      sources: [['Diccionario español-hebreo', 'dices']], ctx: { word: (cur ? cur[0][0] : auto[0]) }, hePron: D.LX[cur ? cur[0][0] : auto[0]][0] };
  }
  async function aVerb(k) {
    const v = D.PI.find(x => x.id === k); if (!v) return null; const cls = EXT.verbClass ? EXT.verbClass(v.r) : [];
    const BIN = { q: 'Qal', N: 'Nifal', p: 'Piel', P: 'Pual', h: 'Hifil', H: 'Hofal', t: 'Hitpael' };
    return { expr: 'explicativo', title: 'El verbo ' + v.he, blocks: [blk('ling', '<p><b class="he" lang="he">' + esc(v.he) + '</b> (' + esc(v.tr) + '): <b>' + esc(v.es || gl(k)) + '</b>. Raíz <span class="he" lang="he">' + esc(v.r) + '</span>; aparece ' + v.n + ' veces en el Tanaj (todas sus formas conjugadas, según el análisis morfológico del texto). Binyanim documentados en el Tanaj: ' + (v.st || '').split('').map(c => BIN[c]).filter(Boolean).join(', ') + '.</p>' + (cls.length ? '<p>Clase: ' + cls.map(c => '<b>' + esc(c[0]) + '</b> — ' + esc(c[1])).join(' ') + '</p>' : '<p>Es un verbo regular (fuerte).</p>'))],
      sources: [['Tablas de conjugación en PEALIM', 'pealim-' + k], ['Los siete binyanim', 'bib-g-binyanim']], ctx: { word: k }, hePron: v.he, follow: [['¿Qué son los binyanim?', '¿qué son los binyanim?'], ['Conexiones', 'muéstrame las conexiones de ' + v.he]] };
  }
  async function aConnections(k) {
    const c = await EXT.biblioteca.connections(k);
    return { expr: 'sorprendido', title: 'Conexiones de ' + D.LX[k][0], blocks: [blk('ling', '<p>Así se conecta esta palabra con los módulos de Beit Hatzirah (palabra → raíz → verbo → conjugación → gramática → apariciones → parashá → estudio):</p>' + EXT.biblioteca.mapHTML(k, c))], sources: [['Estudio completo de la palabra', 'estudio-palabra-' + k]], ctx: { word: k } };
  }
  /* Conocimiento general: solo con un servidor de IA configurado (opcional); si no, se dice con honestidad */
  async function aGeneral(q) {
    const url = (B.Store.get('moreh', {}) || {}).ia; const context = [];
    if (url) {
      try {
        const lib = await libFind(q); if (lib) context.push({ fuente: 'Biblioteca de Beit Hatzirah', titulo: lib.t, texto: lib.directa + ' ' + (lib.sencillo || '') });
        const ws = findWords(q, true).slice(0, 2); ws.forEach(k => context.push({ fuente: 'Diccionario de Beit Hatzirah', titulo: D.LX[k][0], texto: gl(k) + '; raíz ' + (D.LX[k][7] || '—') + '; primera aparición ' + (D.LX[k][6] || '—') }));
        const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pregunta: q, contexto: context }) });
        if (!r.ok) throw new Error('HTTP ' + r.status); const d = await r.json();
        return { expr: 'explicativo', blocks: [blk('ext', '<p>' + esc(d.respuesta || '').replace(/\n\n/g, '</p><p>') + '</p>' + '<p class="mc-small">Respuesta generada por el servidor de IA configurado' + (context.length ? ', con ' + context.length + ' datos de la biblioteca interna como contexto' : '') + '. Verifica la información importante.</p>')], sources: [] };
      } catch (e) { return { expr: 'comprensivo', blocks: [blk('dato', '<p>No pude comunicarme con el servidor de IA configurado. Revisa tu conexión o la dirección del servidor en Configuración.</p>')] }; }
    }
    return { expr: 'comprensivo', blocks: [blk('dato', '<p>Esa pregunta es de conocimiento general y no está en la biblioteca de Beit Hatzirah, así que no tengo una respuesta respaldada. No la voy a inventar.</p><p class="mc-small">Puedo responder preguntas generales si la administración configura el servidor de IA del Moreh (Configuración → El Moreh). Mientras tanto, puedo ayudarte con las Escrituras, el hebreo, las parashiot, las fiestas, la historia y la arqueología bíblica de la biblioteca.</p>')], sources: [['Biblioteca del Moreh', 'biblioteca']] };
  }

  async function aAnalyze(tok) {
    if (!EXT.analizar) return null; const R = await EXT.analizar(tok); if (R.error) return { expr: 'comprensivo', blocks: [blk('dato', '<p>' + esc(R.error) + '</p>')] }; if (!R.forms.length) return null;
    const F = R.forms[0]; const a = F.an[0]; const L = D.LX[a.lemma]; const verb = a.segs.find(x => x.kind === 'verbo'); const obj = a.segs.find(x => x.obj);
    const blocks = [blk('ling', '<p class="he mc-he" lang="he" dir="rtl">' + esc(F.form) + '</p><p>' + a.segs.map(x => '<b>' + esc(x.txt) + '</b>').join(' + ') + '.</p>' + (L ? '<p>Viene del lema <a href="#dic-' + a.lemma + '"><b class="he" lang="he">' + esc(L[0]) + '</b></a> «' + esc(gl(a.lemma)) + '»' + (L[7] ? ', raíz <b class="he" lang="he">' + esc(rootStr(L[7])) + '</b>' : '') + '.</p>' : '') +
      (verb ? '<p><b>' + esc(verb.binyan) + ', ' + esc(verb.forma) + '</b>: ' + esc(verb.formaInfo) + '. ' + (verb.persona ? 'Realiza la acción: <b>' + esc(verb.persona) + '</b>. ' : '') + (obj ? 'Se dirige: <b>' + esc(obj.obj) + '</b>.' : '') + '</p>' : '') + '<p>Esta forma aparece ' + a.n + (a.n === 1 ? ' vez' : ' veces') + '.</p>')];
    if (F.an.length > 1) blocks.push(blk('ling', '<p>Otros análisis posibles de la misma forma: ' + F.an.slice(1).map(x => esc(x.segs.map(y => y.txt).join(' + ')) + ' (' + x.n + ')').join('; ') + '.</p>'));
    blocks.push(blk('texto', '<p>Primera aparición:</p>' + await verseBlock(a.ref, true)));
    return { expr: 'sorprendido', title: 'Análisis de ' + F.form, blocks, sources: [['Analizador de formas', 'analizador-' + encodeURIComponent(F.form)]].concat(L ? [['Ficha del lema', 'dic-' + a.lemma]] : []).concat(D.PI.some(v => v.id === a.lemma) ? [['Conjugaciones', 'pealim-' + a.lemma]] : []), ctx: { word: L ? a.lemma : CH.ctx.word, ref: a.ref }, hePron: F.form };
  }

  /* ---------- Versículo palabra por palabra, capítulo, paradigma, variantes ---------- */
  async function aWordByWord(r) {
    const ref = r.b + ' ' + r.c + ':' + (r.v || 1); const { C } = await EXT.chapterAnalysis(r.b, r.c); const V = C.verses.find(x => x.v === (r.v || 1)); if (!V) return null;
    const rows = V.words.map(w => { const k = (w[1].split('/').map(x => x.replace(/[^\d]/g, '')).filter(Boolean).pop() || ''); const L = D.LX[k]; const segs = EXT.decodeMorph ? EXT.decodeMorph(w[2]) : []; const f = w[0].replace(/\//g, ''); return '<tr><td class="he" lang="he">' + esc(f) + '</td><td>' + esc(EXT.translit ? EXT.translit(f) : '') + '</td><td>' + (L ? '<a href="#dic-' + k + '">' + esc(BH_glosa(L)) + '</a>' : '—') + '</td><td>' + esc(segs.map(x => x.txt).join(' + ')) + '</td></tr>'; }).join('');
    return { expr: 'explicativo', title: B.refLabel(ref) + ' palabra por palabra', blocks: [blk('texto', '<p class="he mc-he" lang="he" dir="rtl">' + esc(V.heT.replace(/[\u0591-\u05AF]/g, '')) + '</p>'), blk('ling', '<div class="mc-tbl"><table><tr><th>Hebreo</th><th>Transliteración</th><th>Significado</th><th>Análisis</th></tr>' + rows + '</table></div>'), blk('trad', '<p>' + esc(V.es) + '</p>')], sources: [['Análisis interlineal del capítulo', 'interlineal-' + r.b + '-' + r.c + '-' + (r.v || 1)]], ctx: { ref } };
  }
  async function aChapterStudy(r) {
    const { C, S } = await EXT.chapterAnalysis(r.b, r.c); const top = Object.entries(S.lem).filter(([k]) => D.LX[k] && D.LX[k][3] && !/^(prep|conj|prt|d|art)/.test(D.LX[k][2])).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const ch = await aChapter(r);
    return { expr: 'reflexivo', title: 'Estudio de ' + B.bookName(r.b) + ' ' + r.c, blocks: [blk('ling', '<p><b>Vocabulario:</b> ' + S.words + ' palabras y ' + Object.keys(S.lem).length + ' lemas distintos. Más frecuentes: ' + top.map(([k, n]) => '<span class="he" lang="he">' + esc(D.LX[k][0]) + '</span> «' + esc(D.LX[k][3]) + '» (' + n + ')').join(', ') + '.</p><p><b>Verbos por binyán:</b> ' + Object.entries(S.bin).sort((a, b) => b[1] - a[1]).map(([k, n]) => esc(k) + ' ' + n).join(', ') + '.</p>' + (S.reps.length ? '<p><b>Estructura (repeticiones):</b> ' + S.reps.slice(0, 3).map(([g, vs]) => '<span class="he" lang="he">' + esc(g) + '</span> en los v. ' + [...new Set(vs)].join(', ')).join('; ') + '. Las fórmulas que se repiten suelen marcar la estructura literaria del capítulo.</p>' : '') + (S.hapax.length ? '<p><b>Hápax:</b> ' + S.hapax.length + ' palabras que solo aparecen aquí en todo el Tanaj.</p>' : ''))].concat(ch.blocks), sources: [['Análisis palabra por palabra', 'interlineal-' + r.b + '-' + r.c]].concat(ch.sources), ctx: ch.ctx };
  }
  async function aParadigm(tok) {
    const c = plain(tok); const vs = D.PI.filter(v => plain(v.r) === c || plain(v.he) === c); if (!vs.length) return null; const v = vs[0];
    const SH = await B.getJSON('pealim/p' + (+v.id % 8) + '.json'); const F = (SH[v.id] || {}).f || {}; const BN = { q: 'Qal', N: 'Nifal', p: 'Piel', P: 'Pual', h: 'Hifil', H: 'Hofal', t: 'Hitpael' };
    const by = {}; Object.entries(F).forEach(([code, l]) => { (by[code[0]] = by[code[0]] || []).push([code, l]); });
    const cls = EXT.verbClass ? EXT.verbClass(v.r) : [];
    return { expr: 'explicativo', title: 'Paradigma de ' + v.he, blocks: [blk('ling', '<p><b class="he" lang="he">' + esc(v.he) + '</b> «' + esc(v.es || gl(v.id)) + '», raíz ' + esc(v.r) + '. ' + (cls.length ? 'Clase: ' + cls.map(x => x[0]).join(', ') + '. ' + esc(cls[0][1]) : 'Verbo regular.') + '</p>'),
      blk('texto', '<p><b>Formas documentadas en el Tanaj</b> (no generadas):</p>' + Object.entries(by).map(([b, l]) => '<p><b>' + (BN[b] || b) + ':</b> ' + l.sort((x, y) => y[1].reduce((s, z) => s + z[1], 0) - x[1].reduce((s, z) => s + z[1], 0)).slice(0, 6).map(([code, lst]) => '<span class="he" lang="he">' + esc(lst[0][0]) + '</span> (' + esc(((EXT.decodeMorph('HV' + code)[0] || {}).txt || '').replace(/^Verbo \S+, /, '')) + ')').join(', ') + '.</p>').join('')),
      blk('ling', cls.length ? '<p>Como es un verbo débil, el laboratorio muestra solo sus formas documentadas y no genera un paradigma por reglas, para no inventar formas.</p>' : '<p>En el laboratorio puedes ver el paradigma regular completo, generado por reglas y marcado como tal.</p>')],
      sources: [['Laboratorio de conjugación', 'laboratorio-' + c], ['Tablas de PEALIM', 'pealim-' + v.id]], ctx: { word: v.id } };
  }
  async function aVariants(q) {
    const ref = findRef(q); const RS = (await EXT.biblioteca.data(), EXT.biblioteca.all()).filter(r => r.cat === 'critica');
    const hit = ref ? RS.filter(r => r.refs.some(x => x.startsWith(ref.b + ' ' + ref.c + ':'))) : RS;
    if (ref && !hit.length) return { expr: 'comprensivo', blocks: [blk('dato', '<p>La biblioteca de Beit Hatzirah no registra variantes textuales para ' + esc(B.bookName(ref.b) + ' ' + ref.c + (ref.v ? ':' + ref.v : '')) + '. Eso no significa que no existan: el aparato crítico completo de la Biblia Hebraica no está integrado por derechos de autor.</p>')], sources: [['Crítica textual en la biblioteca', 'bibcat-critica']] };
    return { expr: 'reflexivo', title: 'Variantes textuales', blocks: hit.slice(0, 3).map(r => blk('trad2', '<p><b>' + esc(r.t) + ':</b> ' + esc(r.sencillo) + '</p>')).concat([blk('dato', '<p class="mc-small">Las variantes se presentan con su testimonio y grado de certeza; ninguna reconstrucción se presenta como el texto original indiscutible.</p>')]), sources: [['Crítica textual', 'bibcat-critica']] };
  }

  /* ---------- Respuesta a partir del índice único ---------- */
  const KBT = { evento: 'Cronología · acontecimiento', periodo: 'Cronología · período', tribu: 'Atlas · tribus', region: 'Atlas · regiones', mapa: 'Atlas · mapas', raiz: 'Laboratorio de raíces', museo: 'Museo del Mishkán', mishkan: 'Mishkán y Beit Hamikdash', persona: 'Genealogías', elemento: 'Enciclopedia del mundo bíblico', lugar: 'Recorridos · lugares', ruta: 'Recorridos bíblicos', hallazgo: 'Arqueología · hallazgos', manuscrito: 'Arqueología · manuscritos', personaje: 'Arqueología · personajes', curso: 'Bet Midrash', sefer: 'Sefarim Jitzonim', sefcmp: 'Sefarim Jitzonim · paralelos', sefch: 'Sefarim Jitzonim · lector', bib: 'Biblioteca del Moreh', tema: 'Besorá', faq: 'Besorá · preguntas difíciles', prof: 'Besorá · profecías', aleftav: 'Besorá', par: 'Parashiot', tef: 'Tefilot', msg: 'Mensaje diario', vdd: 'Versículo del día', est: 'Estudios', nombre: 'Nombres divinos', idiom: 'Expresiones', unidad: 'Curso de hebreo', lex: 'Diccionario' };
  async function answerDoc(d, q, n) {
    const x = d.data; const R = l => (l || []).map(refLink).join(', ');
    switch (d.type) {
      case 'bib': return aRecord(x, /profund|detall|complet/.test(n) ? 'deep' : '');
      case 'tema': return aTopic(x);
      case 'faq': return { expr: 'reflexivo', title: x.q, blocks: [blk('ense', '<p>' + esc(x.b) + '</p>' + (x.d ? '<p>' + esc(x.d) + '</p>' : '')), blk('texto', '<p>En el Tanaj: ' + R(x.rt) + '.</p>' + ((x.ra || []).length ? '<p>En el Brit Hadashá: ' + R(x.ra) + '.</p>' : '')), (x.con || []).length ? blk('ling', '<p>' + x.con.map(esc).join('<br>') + '</p>') : null, x.obj ? blk('interp', '<p><b>Objeción frecuente:</b> ' + esc(x.obj) + '</p><p><b>Cómo responder:</b> ' + esc(x.resp || '') + '</p>') : null].filter(Boolean), sources: [['Abrir en Besorá', d.route]], refsAll: (x.rt || []).concat(x.ra || []), short: x.b };
      case 'prof': { const T = { explicito: 'cumplimiento explícito', mesianica: 'interpretación mesiánica', tipologia: 'tipología', parcial: 'cumplimiento parcial', futuro: 'expectativa futura' }; return { expr: 'reflexivo', title: x.t, blocks: [blk('texto', '<p>Tanaj: ' + refLink(x.ta) + '</p>' + await verseBlock(x.ta, true)), blk('trad', '<p>Brit Hadashá: ' + refLink(x.ap) + '</p>' + await verseBlock(x.ap, false)), blk('ctx', '<p>' + esc(x.ctx) + '</p>'), blk('interp', '<p>' + esc(x.rel) + '</p><p class="mc-small">Indicador: ' + esc(T[x.tipo] || x.tipo) + '.</p>')], sources: [['Las profecías del Mashíaj', 'besora-profecias']], refsAll: [x.ta, x.ap] }; }
      case 'par': { const r = await aParasha(x, /relacion|otros pasajes|relaciona|haftar/.test(n) ? 'rel' : ''); if (/significa/.test(n)) { const wk = findWords(x.he).filter(k => D.LX[k][3]).slice(0, 1); if (wk.length) { const w = await aMeaning(wk[0]); r.blocks.push(blk('ling', partes(x.he, wk[0]) + '<p>Como palabra: ' + w.blocks[0].html.replace(/<\/?p>/g, '') + '</p>')); } } return r; }
      case 'tef': return aTefila(x);
      case 'msg': case 'vdd': return { expr: 'reflexivo', title: x.titulo || (x.refLabel + ' — ' + x.tema), blocks: [blk('texto', await verseBlock(x.ref, true)), x.contexto ? blk('ctx', '<p>' + esc(x.contexto) + '</p>') : null, blk('ense', '<p>' + esc(x.reflexion) + '</p>')].filter(Boolean), sources: [[KBT[d.type], d.route], ['Abrir el versículo', B.refRoute(x.ref)]] };
      case 'nombre': return { expr: 'reflexivo', title: x.tr + ' (' + x.he + ')', blocks: [blk('ling', '<p><b class="he" lang="he">' + esc(x.he) + '</b> — ' + esc(x.tr) + ': «' + esc(x.sig) + '».</p>'), blk('ense', '<p>' + esc(x.exp) + '</p>')], sources: [['Nombres divinos', 'dicnombres']] };
      case 'idiom': return { expr: 'entusiasmado', title: x.tr, blocks: [blk('ling', '<p><b class="he" lang="he">' + esc(x.he) + '</b> (' + esc(x.tr) + '): ' + esc(x.es) + '.</p>'), x.ref ? blk('texto', await verseBlock(x.ref, true)) : null].filter(Boolean), sources: [['Expresiones idiomáticas', 'dicexpr']] };
      case 'unidad': return { expr: 'entusiasmado', title: 'Unidad: ' + x.name, blocks: [blk('dato', '<p>En el curso «Yo aprendo hebreo con la Torá», la unidad <b>' + esc(x.name) + '</b>: ' + esc(x.intro || '') + '</p>')], sources: [['Abrir la lección', d.route]] };
      case 'est': return { expr: 'reflexivo', title: d.title, blocks: [blk('ense', '<p>' + esc((x.resumen || x.intro || x.desc || '').toString().slice(0, 600)) + '</p>')], sources: [['Abrir los estudios', 'estudios']] };
      case 'aleftav': return { expr: 'sorprendido', title: d.title, blocks: [blk('ling', '<p>אֵת es el marcador del complemento directo determinado (función gramatical). Aparece 10.979 veces en el Tanaj según el análisis morfológico.</p>'), blk('interp', '<p>La lectura simbólica de אֵת como «Alef-Tav» (primera y última letra) es una interpretación; Besorá la presenta separada de la gramática.</p>')], sources: [['El misterio del Alef-Tav en Besorá', d.route]] };
      case 'lex': return aMeaning(x.k);
      case 'sefer': { const S = EXT.sefarimData ? await EXT.sefarimData() : null; const cm = S ? S.cmp.filter(c => c.libro === x.id) : []; const T = ['judío', 'católico', 'protestante', 'ortodoxo', 'etíope'];
        const wantCal = /calendario/.test(n), wantRel = /relacion|genesis|bereshit|tora|tanaj|compar/.test(n), wantMs = /manuscrit|qumran|fragment/.test(n);
        const blocks = [blk('dato', '<p><b>' + esc(x.es) + '</b> (<span class="he" lang="he">' + esc(x.he) + '</span>) · ' + esc(x.tipo) + '.</p><p>' + esc(x.fecha.replace(/\.$/, '')) + '. Idioma original: ' + esc(x.idioma) + '. Se conserva en: ' + esc(x.conserva) + '</p>'), blk('ense', '<p>' + esc(x.resumen) + '</p>')];
        if (wantRel || !wantMs) blocks.push(blk('texto', '<p><b>Relación con la Torá:</b> ' + esc(x.tora) + '</p><p><b>Con el Tanaj:</b> ' + esc(x.tanaj) + '</p><p><b>Con la Brit Hadashá:</b> ' + esc(x.brit) + '</p>'));
        if (cm.length && (wantRel || /vigilante|nefilim|januka|dedicacion/.test(n))) blocks.push(blk('trad2', '<p>Paralelos documentados:</p>' + cm.map(c => '<p><b>' + esc(x.es.split(' /')[0]) + ' ' + esc(c.ref) + '</b> ↔ ' + c.refs.map(refLink).join(', ') + ' — <i>' + esc(c.tipo) + '</i>. ' + esc(c.exp) + '</p>').join('')));
        if (wantCal || /calendario|364/.test(x.religioso + x.temas.join(' ')) && wantCal) blocks.push(blk('ctx', '<p><b>Calendario:</b> ' + esc(x.religioso) + ' ' + '</p>'));
        blocks.push(blk(wantMs ? 'ling' : 'ctx', '<p><b>Manuscritos:</b> ' + esc(x.manuscritos) + '</p>'));
        blocks.push(blk('interp', '<p><b>Reconocimiento:</b> ' + x.canon.map((c, i) => T[i] + ': ' + esc(c)).join(' · ') + '.</p><p class="mc-small">Autoría: ' + esc(x.autor) + '</p>'));
        return { expr: 'reflexivo', title: x.es, blocks, sources: [['Ficha del libro', 'sefer-' + x.id]].concat(x.texto !== 'pendiente' ? [['Leer el libro', 'sefer-leer-' + x.id + '-1']] : []).concat(cm.length ? [['Comparar con la Biblia', 'sefarim-comparar-' + x.id]] : []), refsAll: cm.flatMap(c => c.refs) }; }
      case 'sefcmp': { const T = EXT.sefarimText ? await EXT.sefarimText(x.libro) : null; const [cc, vv] = x.ref.split(':').map(Number); const st = T && T.c[cc - 1] && T.c[cc - 1][vv - 1];
        return { expr: 'reflexivo', title: d.title, blocks: [st ? blk('trad', '<p><b>' + esc(x.short) + ' ' + esc(x.ref) + ':</b> «' + esc(B.es(st)) + '»</p>') : blk('dato', '<p>' + esc(x.short) + ' ' + esc(x.ref) + ' (texto pendiente en la biblioteca).</p>'), blk('texto', await verseBlock(x.refs[0], true)), blk('interp', '<p><b>' + esc(x.tipo) + ':</b> ' + esc(x.exp) + '</p><p class="mc-small">Una semejanza no demuestra por sí misma dependencia literaria.</p>')], sources: [['Todos los paralelos', d.route]] }; }
      case 'hallazgo': { const EVT = { directa: 'Evidencia directa: el hallazgo menciona expresamente a la persona, el pueblo o el hecho.', contexto: 'Contexto histórico compatible: encaja con la situación del texto, pero no menciona sus detalles.', indirecta: 'Evidencia indirecta: informa sobre algo relacionado, no sobre el hecho mismo.', debatida: 'Identificación debatida: la relación es probable, pero se discute.', tematica: 'Relación temática: ilustra la vida de la época; no se refiere a personas o hechos concretos.' };
        return { expr: 'reflexivo', title: x.t, blocks: [blk('dato', '<p><b>' + esc(x.t) + '</b> · ' + esc(x.datacion) + '. Hallado en ' + esc(x.lugar) + ' (' + esc(x.hallazgo) + '). ' + esc(x.material) + '. Hoy en: ' + esc(x.ubicacion) + '.</p>'), blk('ctx', '<p>' + esc(x.desc) + '</p><p>' + esc(x.importancia) + '</p>'), blk('interp', '<p><b>Relación con las Escrituras.</b> ' + esc(EVT[x.evidencia] || '') + ' ' + esc(x.relacion) + '</p><p>' + x.refs.map(refLink).join(', ') + '</p>' + (x.debate && x.debate !== '—' ? '<p><b>Debate:</b> ' + esc(x.debate) + '</p>' : '')), blk('ling', '<p class="mc-small">Fuente: ' + esc(x.fuente) + '</p>')], sources: [['Ficha del hallazgo', d.route], ['Evidencia y Biblia', 'arqueologia-evidencia']], refsAll: x.refs }; }
      case 'manuscrito': return { expr: 'reflexivo', title: x.t, blocks: [blk('dato', '<p><b>' + esc(x.t) + '</b> · ' + esc(x.datacion) + '. Procedencia: ' + esc(x.procedencia) + '. Se conserva en: ' + esc(x.conservacion) + '. Estado: ' + esc(x.estado) + '.</p>'), blk('ctx', '<p>' + esc(x.desc) + '</p><p><b>Importancia textual:</b> ' + esc(x.importancia) + '</p>')], sources: [['Ficha del manuscrito', d.route], ['Todos los manuscritos', 'arqueologia-manuscritos']], refsAll: x.refs };
      case 'personaje': { const CT = { independiente: 'Documentado por fuentes independientes de la Biblia.', indirecta: 'Mencionado indirectamente en fuentes externas.', biblica: 'Conocido principalmente por el texto bíblico.', debatida: 'Su historicidad o identificación se discute.' };
        return { expr: 'reflexivo', title: x.t, blocks: [blk('dato', '<p><b>' + esc(x.t) + '</b> · ' + esc(x.periodo.replace(/\.$/, '')) + '.</p><p>' + esc(CT[x.cat]) + '</p>'), blk('ctx', '<p><b>Fuentes extrabíblicas:</b> ' + esc(x.fuentes) + '</p><p><b>Fuentes bíblicas:</b> ' + x.refs.map(refLink).join(', ') + '</p>')], sources: [['Personajes históricos', 'arqueologia-personajes']] }; }
      case 'curso': return { expr: 'entusiasmado', title: x.t, blocks: [blk('dato', '<p><b>' + esc(x.t) + '</b> (<span class="he" lang="he">' + esc(x.he) + '</span>) · ' + esc(x.nivel) + ' · ' + esc(x.cat) + '.</p><p>' + esc(x.desc) + '</p>'), blk('ense', '<p>Objetivos:</p><ul>' + x.obj.map(o => '<li>' + esc(o) + '</li>').join('') + '</ul><p>' + x.mods.length + ' módulos, ' + x.mods.reduce((t, m) => t + m[1].length, 0) + ' lecciones y una evaluación con certificado interno.</p>')], sources: [['Abrir el curso', d.route], ['Bet Midrash', 'betmidrash']] };
      case 'mishkan': return { expr: 'explicativo', title: x.es, blocks: [blk('dato', '<p><b>' + esc(x.es) + '</b> (<span class="he" lang="he">' + esc(x.he) + '</span>) · ' + esc(x.grupo) + '.</p><p>' + esc(x.desc) + '</p>'), blk('ctx', '<p>' + [['Materiales', x.mat], ['Medidas en el texto', x.medidas], ['Función', x.funcion], ['Ubicación', x.ubic]].filter(p => p[1] && String(p[1]).trim() !== '—').map(p => '<b>' + p[0] + ':</b> ' + esc(String(p[1]).replace(/\.$/, '')) + '.').join(' ') + '</p>' + (/codo/.test(x.medidas || '') ? '<p class="mc-small">1 codo ≈ 44,5 a 52,5 cm (aproximado).</p>' : ''))].concat(x.nota ? [blk('interp', '<p><b>Reconstrucción:</b> ' + esc(x.nota) + '</p>')] : []), sources: [['Ficha', d.route], ['Plano del Mishkán', 'mishkan-plano']], refsAll: x.refs };
      case 'persona': { const nm = id => { const p = (x.by || []).find(q => q.id === id); return p ? p.es : ''; }; return { expr: 'explicativo', title: x.es, blocks: [blk('dato', '<p><b>' + esc(x.es) + '</b> (<span class="he" lang="he">' + esc(x.he) + '</span>).</p><p>' + (x.padre ? 'Padre: ' + esc(nm(x.padre)) + '. ' : '') + (x.madre ? 'Madre: ' + esc(nm(x.madre)) + '. ' : '') + ((x.conyuges || []).length ? 'Cónyuges: ' + x.conyuges.map(nm).map(esc).join(', ') + '. ' : '') + '</p>' + (x.hijos.length ? '<p><b>Hijos que registra el texto:</b> ' + x.hijos.map(esc).join(', ') + '.</p>' : '')), blk('texto', '<p>' + x.refs.map(refLink).join(', ') + '</p>' + (x.nota ? '<p>' + esc(x.nota) + '</p>' : ''))], sources: [['Ficha genealógica', d.route], ['Árbol', 'genealogias-arbol-' + x.id]], refsAll: x.refs }; }
      case 'elemento': return { expr: 'explicativo', title: x.es, blocks: [blk('dato', '<p><b>' + esc(x.es) + '</b> (<span class="he" lang="he">' + esc(x.he) + '</span>) · ' + esc(x.cat) + '.</p><p><b>Identificación:</b> ' + esc(x.ident) + '</p>'), blk('ctx', '<p>' + esc(x.uso) + '</p>' + (x.simb && x.simb !== '—' ? '<p><b>En los textos:</b> ' + esc(x.simb) + '</p>' : '')), blk('texto', '<p>' + x.refs.map(refLink).join(', ') + ' · <a href="#concordancia-' + x.k + '">todas las apariciones</a></p>')], sources: [['Enciclopedia', d.route]], refsAll: x.refs };
      case 'lugar': { const NV = { A: 'Identificado arqueológicamente', B: 'Ubicación conocida', C: 'Localización tradicional', D: 'Ubicación discutida', E: 'Reconstrucción hipotética', R: 'Región sin límites precisos' }; const nv = x.nivel ? NV[x.nivel] : ({ segura: 'Identificación segura', probable: 'Identificación probable', tradicion: 'Identificación tradicional', incierta: 'Ubicación incierta', region: 'Región aproximada' }[x.certeza] || ''); return { expr: 'explicativo', title: x.es, blocks: [blk('dato', '<p><b>' + esc(x.es) + '</b>' + (x.he ? ' (<span class="he" lang="he">' + esc(x.he) + '</span>)' : '') + '.</p><p><b>' + esc(nv) + '.</b>' + (x.ident ? ' Sitio: ' + esc(x.ident) + '.' : '') + '</p><p>' + esc(x.desc || x.nota || '') + '</p>' + ((x.alt || []).length ? '<p><b>Otras ubicaciones propuestas:</b> ' + x.alt.map(a => esc(a.n) + ' (' + esc(NV[a.nivel] || '').toLowerCase() + ')').join('; ') + '.</p>' : '') + ((x.personas || []).length ? '<p><b>Personajes:</b> ' + x.personas.map(esc).join(', ') + '.</p>' : '')), blk('texto', '<p>' + (x.refs || []).map(refLink).join(', ') + '</p><p class="mc-small">Identificación: OpenBible.info (CC BY 4.0). Coordenadas del sitio: ' + x.lat.toFixed(2) + '°, ' + x.lon.toFixed(2) + '°.</p>')], sources: [['Ficha en el mapa', d.route], ['Recorridos bíblicos', 'recorridos']], refsAll: x.refs || [] }; }
      case 'ruta': { const st = x.paradas.map(id => x.lugares.find(l => l.id === id)).filter(Boolean); return { expr: 'explicativo', title: x.t, blocks: [blk('dato', '<p><b>' + esc(x.t) + '</b>: ' + st.map(l => esc(l.es.split(' (')[0]) + (['D', 'E'].includes(l.nivel) || l.certeza === 'incierta' ? ' (ubicación discutida)' : '')).join(' → ') + '.</p>'), blk('texto', '<p>' + Object.values(x.refs).map(refLink).join(', ') + '</p>'), blk('interp', '<p>' + esc(x.nota) + '</p>')], sources: [['Recorrido paso a paso', d.route]], refsAll: Object.values(x.refs) }; }
      case 'evento': { const CT = { texto: 'Cronología del texto, sin fecha absoluta segura', debatida: 'Fecha debatida', aprox: 'Fecha aproximada', segura: 'Fecha firme por fuentes externas', tradicion: 'Tradición posterior' };
        return { expr: 'explicativo', title: x.t, blocks: [blk('dato', '<p><b>' + esc(x.t) + '</b>' + (x.he ? ' (<span class="he" lang="he">' + esc(x.he) + '</span>)' : '') + ' · ' + esc(x.fecha) + '. <i>' + esc(CT[x.cert] || '') + '.</i></p><p>' + esc(x.desc) + '</p>'), x.pol || x.rel ? blk('ctx', (x.pol ? '<p><b>Contexto político:</b> ' + esc(x.pol) + '</p>' : '') + (x.rel ? '<p><b>Contexto religioso:</b> ' + esc(x.rel) + '</p>' : '')) : null, (x.refs || []).length ? blk('texto', '<p>' + x.refs.map(refLink).join(', ') + '</p>') : null, x.fuentes ? blk('dato', '<p><b>Fuentes:</b> ' + esc(x.fuentes) + '</p>') : null].filter(Boolean),
          sources: [['Ficha en la cronología', d.route], ['Investigar el tema', 'investigar-' + encodeURIComponent(x.t)]].concat((x.lugares || []).length ? [['Ver en el Atlas', 'atlas-lugar-' + x.lugares[0]]] : []), refsAll: x.refs }; }
      case 'periodo': return { expr: 'explicativo', title: x.t, blocks: [blk('dato', '<p><b>' + esc(x.t) + '</b> (<span class="he" lang="he">' + esc(x.he) + '</span>) · ' + esc(x.fecha) + '.</p><p>' + esc(x.rasgos) + '</p><p><b>Poder dominante:</b> ' + esc(x.poder) + '. <b>Centro del culto:</b> ' + esc(x.culto) + '.</p>'), blk('dato', '<p><b>Fuentes:</b> ' + esc(x.fuentes) + '</p>')], sources: [['Período en la cronología', d.route]] };
      case 'tribu': return { expr: 'explicativo', title: d.title, blocks: [blk('dato', '<p><b>' + esc(x.es) + '</b> (<span class="he" lang="he">' + esc(x.he) + '</span>). ' + esc(x.ubic) + '</p><p>' + esc(x.terr) + '</p>'), blk('ctx', '<p>' + esc(x.hist) + '</p>'), blk('texto', '<p>Territorio: ' + refLink(x.ref) + ' · Bendición de Yaakov: ' + x.yaakov.map(refLink).join(', ') + (x.moshe.length ? ' · Bendición de Moshé: ' + x.moshe.map(refLink).join(', ') : ' · Moshé no la nombra en Devarim 33') + '</p>')].concat(x.ciudades && x.ciudades.length ? [blk('dato', '<p>' + x.ciudades.length + ' ciudades identificadas en el Atlas.</p>')] : []), sources: [['Ficha de la tribu en el Atlas', d.route]], refsAll: [x.ref].concat(x.yaakov, x.moshe) };
      case 'region': return { expr: 'explicativo', title: x.t, blocks: [blk('dato', '<p><b>' + esc(x.t) + '</b>' + (x.he ? ' (<span class="he" lang="he">' + esc(x.he) + '</span>)' : '') + ': ' + esc(x.desc) + '</p>'), blk('texto', '<p>' + x.refs.map(refLink).join(', ') + '</p>')], sources: [['Regiones en el Atlas', d.route]], refsAll: x.refs };
      case 'mapa': return { expr: 'explicativo', title: x.t, blocks: [blk('dato', '<p><b>' + esc(x.t) + ':</b> ' + esc(x.desc) + '</p>' + (x.nota ? '<p class="mc-small">' + esc(x.nota) + '</p>' : ''))], sources: [['Abrir el mapa', d.route]] };
      case 'raiz': return { expr: 'entusiasmado', title: d.title, blocks: [blk('ling', '<p>La raíz <b class="he" lang="he">' + esc(x.rd) + '</b> significa «' + esc(x.sig) + '» (campo semántico: ' + esc(x.campo) + ').</p><p>Palabras bíblicas de la familia: ' + x.pal.map(w => '<a href="#raices-w-' + w.k + '"><span class="he" lang="he">' + esc(w.he) + '</span></a> «' + esc(w.gl) + '»').join(', ') + '.</p>' + (x.post.length ? '<p class="mc-small">Del hebreo posterior (no aparecen en el Tanaj): ' + x.post.map(w => '<span class="he" lang="he">' + esc(w.he) + '</span>').join(', ') + '.</p>' : '') + (x.nota ? '<p class="mc-small">' + esc(x.nota) + '</p>' : ''))], sources: [['Ficha en el Laboratorio de raíces', d.route], ['Practicar esta raíz', 'raices-ejercicios-' + (x.c || '')]] };
      case 'museo': return { expr: 'explicativo', title: x.es, blocks: [blk('dato', '<p><b>' + esc(x.es) + '</b> (<span class="he" lang="he">' + esc(x.he) + '</span>): ' + esc(x.desc) + '</p>' + (x.funcion ? '<p><b>Función:</b> ' + esc(x.funcion) + '</p>' : '')), (x.refs || []).length ? blk('texto', '<p>' + x.refs.slice(0, 6).map(refLink).join(', ') + '</p>') : null].filter(Boolean), sources: [['Ficha en el museo del Mishkán', d.route]], refsAll: x.refs };
      case 'sefch': { const vs = x.vs.map((t, i) => [i + 1, t]).filter(v => v[1]); return { expr: 'explicativo', title: x.short + ' ' + x.c, blocks: [blk('trad', vs.slice(0, 4).map(([i, t]) => '<p><sup>' + i + '</sup> ' + esc(B.es(t)) + '</p>').join('') + '<p class="mc-small">' + vs.length + ' versículos. Texto: Santa Biblia libre para el mundo (dominio público).</p>')], sources: [['Leer el capítulo completo', d.route], ['Ficha del libro', 'sefer-' + x.id]] }; }
    }
    return null;
  }
  function related(R, top) { return R.filter(r => r !== top && r.s >= 6 && r.d.type !== 'lex').slice(0, 3).map(r => [r.d.title.slice(0, 60), r.d.type === 'bib' ? 'explícame ' + r.d.title : r.d.title]); }
  function partial(R) {
    const H = R.filter(r => r.s >= 5).slice(0, 6); if (!H.length) return null;
    return { expr: 'pensativo', title: 'Lo más cercano en Beit Hatzirah', blocks: [blk('dato', '<p>No encontré una respuesta exacta a esa pregunta, pero estos contenidos de Beit Hatzirah están relacionados:</p><div class="rows">' + H.map(r => '<a class="row" href="#' + r.d.route + '"><span class="t"><b>' + esc(r.d.title) + '</b><span>' + esc(KBT[r.d.type] || '') + '</span></span></a>').join('') + '</div><p class="mc-small">Puedes abrir cualquiera o reformular la pregunta.</p>')], follow: H.filter(r => r.d.type !== 'lex').slice(0, 3).map(r => [r.d.title.slice(0, 50), r.d.type === 'bib' ? 'explícame ' + r.d.title : r.d.title]) };
  }

  function vGuardadas() {
    const F = B.Store.get('moreh:fav', []) || [];
    B.view().innerHTML = B.top('Respuestas guardadas', { back: 'moreh' }) + '<div class="wrap mc-saved">' + (F.length ? F.map((x, i) => '<article class="mc-msg m"><div class="mc-b">' + (x.q ? '<p class="mc-q">' + esc(x.q) + '</p>' : '') + fixTxt('<i></i>' + x.html.replace(/<div class="mc-tools">[\s\S]*?<\/div>/, '')).slice(7) + '<div class="mc-tools"><button class="mc-tool" data-act="mc-unfav" data-i="' + i + '">Quitar</button></div></div></article>').join('') : '<div class="empty"><p>Todavía no guardaste respuestas. En la conversación, toca «☆ Guardar» debajo de una respuesta.</p></div>') + '</div>';
  }

  /* ---------- Preguntas para comprobar lo aprendido ---------- */
  async function parashaWords(p) {
    const MO = await B.getJSON('morph/' + p.lec.b + '.json'); const cnt = {};
    const key = s => s.split(':').map(Number); const a = key(p.lec.hs), z = key(p.lec.he);
    for (const cv of Object.keys(MO)) { const k = key(cv); if ((k[0] > a[0] || (k[0] === a[0] && k[1] >= a[1])) && (k[0] < z[0] || (k[0] === z[0] && k[1] <= z[1]))) MO[cv].forEach(w => w[1].split('/').filter(x => /^\d/.test(x)).forEach(x => { const l = x.replace(/\D/g, '').split(' ')[0]; const L = D.LX[l]; if (L && L[3] && !/^(n-pr|prep|conj|prt|d|art|inj|r|i|p)/.test(L[2])) cnt[l] = (cnt[l] || 0) + 1; })); }
    return Object.entries(cnt).sort((x, y) => y[1] - x[1]).slice(0, 10).map(x => x[0]);
  }
  async function makeQuiz(src) {
    let pool = []; let title = '';
    if (src && src.parasha) { const p = D.PAR.find(x => +x.n === +src.parasha); pool = await parashaWords(p); title = 'Palabras de la parashá ' + p.tr; }
    if (pool.length < 4) { const s = B.Store.get('learn', {}) || {}; const items = D.AP.worlds.flatMap(w => w.units.flatMap(u => u.items)); const seen = Object.keys(s.srs || {}); pool = items.filter(it => seen.includes(it.id) && it.es && it.he && !/^l-/.test(it.id)).map(it => 'it:' + it.id); title = 'Palabras que estás aprendiendo'; }
    if (pool.length < 4) { pool = Object.keys(D.LX).filter(k => D.LX[k][3] && !/^n-pr/.test(D.LX[k][2])).sort((a, b) => D.LX[b][5] - D.LX[a][5]).slice(0, 40); title = 'Palabras frecuentes del Tanaj'; }
    const items = D.AP.worlds.flatMap(w => w.units.flatMap(u => u.items));
    const info = id => { if (id.startsWith('it:')) { const it = items.find(x => x.id === id.slice(3)); return { he: it.he, es: it.es, tr: it.tr || '' }; } const L = D.LX[id]; return { he: L[0], es: L[3], tr: pron(id), k: id }; };
    const sh = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    return { title, qs: sh(pool).slice(0, 5).map(id => { const c = info(id); const opts = sh([c.es].concat(sh(pool.filter(x => x !== id)).slice(0, 3).map(x => info(x).es))); return { he: c.he, tr: c.tr, ok: c.es, opts, k: c.k }; }), i: 0, score: 0 };
  }
  function quizMsg(Q) {
    const q = Q.qs[Q.i]; return { expr: 'atento', title: Q.title + ' · ' + (Q.i + 1) + ' de ' + Q.qs.length, blocks: [blk('dato', '<p>¿Qué significa <b class="he mc-q" lang="he">' + esc(q.he) + '</b>' + (q.tr ? ' (' + esc(q.tr) + ')' : '') + '?</p><div class="mc-opts">' + q.opts.map((o, j) => '<button class="btn" data-act="mc-quiz" data-j="' + j + '">' + esc(o) + '</button>').join('') + '</div>')], hePron: q.he };
  }

  /* ---------- Interpretar la pregunta ---------- */

  /* ---------- Reglas permanentes del Moreh Gabriel ben Eliyah ----------
     1. El Nombre se presenta siempre como YAH (o יה en la convención hebrea de Beit Hatzirah). El Moreh nunca usa
        las formas tradicionales de las traducciones ni las siglas latinas del tetragrámaton: ni en respuestas breves
        o extensas, análisis, etimologías, traducciones, estudios, ejemplos, comparaciones, referencias ni citas.
        Si una fuente (diccionario, traducción, dato histórico) trae una de esas formas, se adapta a YAH al presentarla;
        no se le atribuye a la fuente nada que no diga y no se inventan significados. El hebreo no se modifica.
     2. Sin inglés, sin valores técnicos, sin referencias inexistentes; se distingue texto, interpretación e hipótesis.
     La regla 1 la aplica validar() a cada respuesta (título, bloques, sugerencias) y, además, el control global js/nombre.js. */
  const REGLAS_MOREH = ['nombre-yah', 'sin-ingles', 'sin-valores-tecnicos', 'referencias-verificadas'];
  const NOMBRE = () => window.BH_NOMBRE || { tiene: () => false, limpiar: s => s, registrar() { } };
  /* ---------- Revisión de cada respuesta antes de mostrarla ---------- */
  const EN_RX = /\b(the|of|and|from|with|which|who|whose|this|that|their|his|her|its|father|daughter|king|lord|people|city|place|name|be|by|or|an|to|in|for|is|are|was|were|it)\b/gi;
  async function validar(a) {
    const issues = []; if (!a) return a; a.blocks = (a.blocks || []).filter(Boolean);
    // Regla 1 (el Nombre): antes de cualquier otra revisión
    const NB = NOMBRE(); let nn = 0;
    const fx = v => { if (typeof v === 'string' && NB.tiene(v)) { nn += NB.contar ? NB.contar(v) : 1; return NB.limpiar(v); } return v; };
    a.title = fx(a.title); a.blocks.forEach(b => { b.html = fx(b.html); });
    if (a.follow) a.follow = a.follow.map(f => Array.isArray(f) ? f.map(fx) : fx(f));
    if (nn) { issues.push('forma tradicional del Nombre adaptada a YAH (' + nn + ')'); NB.registrar('Moreh: respuesta generada', nn, a.title || ''); }
    const seen = new Set(); a.blocks = a.blocks.filter(b => { const k = (b.html || '').replace(/\s+/g, ' '); if (seen.has(k)) { issues.push('bloque repetido'); return false; } seen.add(k); return true; });
    const box = document.createElement('div');
    for (const b of a.blocks) {
      if (/«[^«»<]*«[^«»<]*»[^«»<]*»/.test(b.html || '')) { b.html = b.html.replace(/«([^«»<]*)«([^«»<]*)»([^«»<]*)»/g, '«$1“$2”$3»'); issues.push('comillas anidadas corregidas'); }
      box.innerHTML = b.html || ''; let changed = false;
      const ps = [...box.querySelectorAll(':scope > p')]; for (let i = 1; i < ps.length; i++) { const a0 = ps[i - 1].textContent.replace(/[.\s]+$/, '').trim(), a1 = ps[i].textContent.trim(); if (a0.length > 12 && a1.startsWith(a0)) { ps[i - 1].remove(); issues.push('párrafo repetido'); changed = true; } }
      const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
      nodes.forEach(t => { let v = t.nodeValue;
        if (/undefined|NaN|\[object Object\]|\uFFFD/.test(v)) { v = v.replace(/undefined|NaN|\[object Object\]|\uFFFD/g, ''); issues.push('valor técnico eliminado'); }
        const en = (v.replace(/[\u0590-\u05FF]+/g, ' ').match(EN_RX) || []); const enSet = new Set(en.map(x => x.toLowerCase())); const latin = (v.match(/[A-Za-zÁÉÍÓÚáéíóúñÑ]+/g) || []).length;
        if (enSet.size >= 2 && latin && en.length / latin > .2 && !t.parentElement.closest('.he,[lang=he]')) { v = '[texto sin traducción verificada omitido]'; issues.push('inglés detectado'); }
        v = v.replace(/\b([1-3]?[A-Z]{2,3}) (\d+):(\d+)(?:-(\d+))?\b/g, (m0, bk, ch, v1, v2) => B.BY[bk] ? B.bookName(bk) + ' ' + ch + ':' + v1 + (v2 ? '–' + v2 : '') : m0);
        if (v !== t.nodeValue) { t.nodeValue = v; changed = true; } });
      // enlaces a pasajes: deben existir
      for (const el of [...box.querySelectorAll('a[href^="#leer-"],a[href^="#mikra-"]')]) { const m = el.getAttribute('href').match(/^#(?:leer|mikra)-([1-3]?[A-Z]{2,3})-(\d+)(?:-(\d+))?/); if (!m) continue; let ok = !!B.BY[m[1]]; if (ok) { try { const d = await B.getBookV(m[1]); const ch = d.c[+m[2] - 1]; ok = !!ch && (!m[3] || +m[3] <= ch.length); } catch (e) { ok = false; } } if (!ok) { el.replaceWith(document.createTextNode(el.textContent)); issues.push('referencia inexistente quitada: ' + m[0]); changed = true; } }
      if (changed) b.html = box.innerHTML;
    }
    if (a.refsAll) { const ok = []; for (const r of a.refsAll) { const m = (r || '').match(/^([1-3]?[A-Z]{2,3}) (\d+):(\d+)/); if (!m || !B.BY[m[1]]) { issues.push('referencia inexistente: ' + r); continue; } try { const d = await B.getBookV(m[1]); if (d.c[+m[2] - 1] && +m[3] <= d.c[+m[2] - 1].length) ok.push(r); else issues.push('referencia inexistente: ' + r); } catch (e) { ok.push(r); } } a.refsAll = ok; }
    if (!a.blocks.length) { a.blocks = [blk('dato', '<p>No encontré información verificada para responder esta pregunta con el contenido de Beit Hatzirah. Prefiero decírtelo antes que darte un dato inseguro. Puedes buscarla en la <a href="#buscar-todo">búsqueda global</a> o formularla de otra manera.</p>')]; issues.push('respuesta vacía'); }
    if (a.follow) { const fs = new Set(); const fk = s => s.toLowerCase().replace(/\buna\s+/, '').replace(/s\b/g, '').trim(); a.follow = a.follow.map(f => Array.isArray(f) ? f : [String(f), String(f)]).filter(f => f[0] && !fs.has(fk(f[0])) && fs.add(fk(f[0]))); }
    a.check = { ok: !issues.length, issues }; return a;
  }
  /* ---------- Modos de trabajo y memoria de estudio (con permiso) ---------- */
  const MODES = [['ensenanza', 'Enseñanza'], ['investigador', 'Investigador'], ['hebreo', 'Hebreo'], ['estudio', 'Preparar un estudio'], ['preguntas', 'Preguntas'], ['comparacion', 'Comparación'], ['docente', 'Docente']];
  const mode = () => (B.Store.get('moreh', {}) || {}).modo || 'ensenanza';
  const MEM = () => Object.assign({ on: false, temas: [], pendientes: [] }, B.Store.get('moreh:memoria', {}) || {});
  async function respond(q) {
    // Si la pregunta trae una forma tradicional del Nombre, el Moreh responde sobre YAH y lo indica una sola vez
    let notaNombre = null; if (NOMBRE().tiene(q)) { q = NOMBRE().limpiar(q); notaNombre = blk('dato', '<p>En Beit Hatzirah el Nombre se presenta como <b>YAH</b>; respondo con esa convención.</p>'); }
    const r = await respondNombre(q);
    if (r && r.blocks && !r.check) await validar(r);   // toda respuesta pasa por la revisión (también las directas)
    if (r && r.blocks && notaNombre) r.blocks.unshift(notaNombre); return r;
  }
  async function respondNombre(q) {
    const m = mode(); let q2 = q; const n0 = norm(q);
    // Pregunta sobre un lugar de los recorridos (botón «Preguntar al Moreh» de la ficha del mapa)
    // Pregunta desde una ficha del museo del Mishkán («Sobre el Mishkán, <elemento>: <pregunta>»)
    const mq = String(q).match(/^\s*sobre el mishk[aá]n,\s*(.+?):\s*(.+)$/i);
    if (mq && EXT.mishkanMuseo) { const r = await EXT.mishkanMuseo.responderMoreh(mq[1], mq[2]); if (r) return { expr: 'explicativo', title: r.title, blocks: r.blocks.map(([t, h]) => blk(t, h)), sources: [['Ficha en el museo del Mishkán', r.route], ['Explorar el Mishkán', 'mishkan-explorar']], refsAll: r.refs }; }
    // «Investiga: …» (botones de la cronología, del Atlas y de la investigación) y shiurim
    const iq = String(q).match(/^\s*(?:investiga(?:r)?(?:\s+sobre)?|profundiza(?:\s+en)?)\s*:?\s+(.+)$/i);
    if (iq && EXT.investigar) return EXT.investigar.responderMoreh(iq[1].trim().replace(/[?¿]/g, ''));
    const sq = n0.match(/(?:prepara(?:me)?|arma(?:me)?|crea(?:me)?|haz(?:me)?) (?:un |una )?(?:shiur|clase|estudio) (?:de )?(30|60|90) minutos (?:sobre|de|para) (.+?)\??$/) || (n0.match(/(?:prepara(?:me)?|crea(?:me)?) (?:un )?(?:estudio|shiur) para shabat(?: sobre (.+?))?\??$/) ? [0, '60', (n0.match(/sobre (.+?)\??$/) || [0, 'la parasha de esta semana'])[1], 1] : null);
    if (sq && EXT.investigar) { const sh = !!sq[3] || /shabat/.test(n0); B.Store.set('moreh:shiur', { min: +sq[1], nivel: /avanzad/.test(n0) ? 'avanzado' : 'principiante', shabat: sh }); return { expr: 'entusiasmado', title: 'Shiur de ' + sq[1] + ' minutos', blocks: [blk('dato', '<p>Preparé un shiur de <b>' + sq[1] + ' minutos</b> sobre «' + esc(sq[2]) + '»' + (sh ? ' para Shabat' : '') + ', con los pasajes, el hebreo, el contexto, las interpretaciones y un cuestionario con corrección. Ábrelo, revísalo y guárdalo en tu cuaderno.</p>')], sources: [['Abrir el shiur', 'shiur-' + encodeURIComponent(sq[2])], ['Investigación completa del tema', 'investigar-' + encodeURIComponent(sq[2])]] }; }
    const lm = n0.match(/lugar biblico (.+?)\??$/);
    if (lm && EXT.mundo) { const RC = await EXT.mundo.load('recorridos.json'); const t = lm[1].trim(); const l = RC.lugares.find(x => norm(x.es) === t) || RC.lugares.find(x => norm(x.es.split(' (')[0]) === t) || RC.lugares.find(x => norm(x.es).startsWith(t));
      if (l) return answerDoc({ type: 'lugar', data: l, route: 'recorridos-mapa-' + l.id, title: l.es }, q, n0); }
    if (m === 'hebreo' && !/significa|raiz|conjug|analiza|binyan|forma|palabra/.test(n0) && n0.split(' ').length <= 3) q2 = 'Analiza la palabra ' + q;
    if (m === 'comparacion' && !/diferencia|compar|distingu/.test(n0) && /\by\b/.test(n0)) q2 = 'Diferencia entre ' + q.replace(/^\s*(entre)\s+/i, '');
    const am = n0.match(/(?:donde|en que pasajes|en que libros) (?:aparece|aparecen|se menciona|se mencionan) (?:el |la |los |las )?(.+?)(?: en (?:las escrituras|la biblia|el tanaj|la tora))?\??$/);
    if (am && EXT.mundo) { const E = await EXT.mundo.load('enciclopedia.json'); const t = am[1].trim(); const e = E.entradas.find(x => norm(x.es).split(/[ ,(]/)[0] === t.split(' ')[0] || norm(x.es) === t); if (e) q2 = '¿Qué es ' + e.es + '?'; }
    const dm = n0.match(/distancia (?:aproximada )?(?:hay |existe )?entre (.+?) y (.+?)\??$/);
    if (dm && EXT.mundo) { const R = await EXT.mundo.load('recorridos.json'); const ALI = { belen: 'beit lejem', hebron: 'jevron', jerico: 'yerijo', siquem: 'shejem', betel: 'bet-el', beerseba: 'beer-sheva', samaria: 'shomron', gabaon: 'givon', silo: 'shilo', engadi: 'en-guedi', sarepta: 'tzarfat', jezreel: 'yizreel', nebo: 'nevo', 'cades barnea': 'kadesh-barnea', cades: 'kadesh', haran: 'jaran', sinai: 'sinai', carmelo: 'carmel', siclag: 'tziklag', ur: 'ur de los caldeos', moria: 'moria', horeb: 'horev' };
      const f = s => { s = s.trim().replace(/^(el|la|los|las|monte|ciudad de) /, ''); s = ALI[s] || s; return R.lugares.find(l => norm(l.es).includes(s)) || R.lugares.find(l => norm(l.es).replace(/-/g, ' ').includes(s.replace(/-/g, ' '))); }; const A = f(dm[1]), Z = f(dm[2]);
      const seg = l => ['A', 'B'].includes(l.nivel) || (!l.nivel && l.certeza === 'segura');
      if (A && Z && !(seg(A) && seg(Z))) { const u = seg(A) ? Z : A; return { expr: 'reflexivo', title: A.es + ' – ' + Z.es, blocks: [blk('dato', '<p>No doy una distancia entre <b>' + esc(A.es) + '</b> y <b>' + esc(Z.es) + '</b>: la ubicación de <b>' + esc(u.es) + '</b> no es segura (' + esc(({ C: 'localización tradicional', D: 'ubicación discutida', E: 'reconstrucción hipotética', R: 'es una región sin límites precisos' })[u.nivel] || 'ubicación incierta') + '), y una cifra daría una falsa precisión.</p>')], sources: [['Ficha en el mapa', 'recorridos-mapa-' + u.id]] }; }
      if (A && Z) { const km = Math.round(EXT.mundo.hav(A, Z)); return { expr: 'explicativo', title: A.es + ' – ' + Z.es, blocks: [blk('dato', '<p>Entre <b>' + esc(A.es) + '</b> y <b>' + esc(Z.es) + '</b> hay unos <b>' + km + ' km en línea recta</b> (cálculo con coordenadas aproximadas; el camino real era más largo).</p>' + ([A, Z].some(l => l.certeza === 'incierta') ? '<p>Una de las ubicaciones es incierta: la distancia es solo orientativa.</p>' : ''))], sources: [['Mapa de lugares', 'recorridos-mapa-' + A.id]] }; } }
    const a = await respondCore(q2); if (!a || !a.blocks) return a;
    const plain = h => (h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (m === 'investigador' && EXT.kb) { const R = (await EXT.kb.search(q, { limit: 8 })).filter(r => r.s > 3); if (R.length) a.blocks.push(blk('ling', '<p><b>Fuentes consultadas en la biblioteca de Beit Hatzirah</b> (por relevancia):</p><ul>' + R.map(r => '<li><a href="#' + r.d.route + '">' + esc(r.d.title) + '</a> · ' + esc(KBT[r.d.type] || r.d.type) + '</li>').join('') + '</ul><p class="mc-small">Solo se citan contenidos de la app; lo que no figura en ellos no se afirma.</p>')); }
    if (m === 'estudio' && EXT.cuaderno) { const d = EXT.cuaderno.saveDoc({ id: 'd' + Date.now().toString(36), t: Date.now(), title: 'Estudio: ' + (a.title || q), origen: 'Preparado por el Moreh con la biblioteca de Beit Hatzirah; revísalo y complétalo.', sections: [['Objetivo', 'Comprender ' + (a.title || q) + '.'], ['Introducción', plain(a.blocks[0] && a.blocks[0].html)]].concat(a.blocks.slice(1).map((b, i) => ['Desarrollo ' + (i + 1), plain(b.html)])).concat([['Pasajes', (a.refsAll || []).join(', ')], ['Preguntas de reflexión', '¿Qué aprendiste de este tema?\n¿Qué pasaje lo ilumina mejor?\n¿Qué te gustaría investigar a continuación?'], ['Conclusión', ''], ['Fuentes', (a.sources || []).map(s => s[0]).join('\n') + '\nBiblioteca del Moreh, Beit Hatzirah.']]) }); a.blocks.push(blk('ense', '<p>📄 Preparé un estudio con esta respuesta en tu cuaderno. <a href="#estudio-doc-' + d.id + '">Abrir y editar el estudio</a></p>')); }
    if (m === 'docente' && EXT.betmidrash) { const c = await EXT.betmidrash.draftFromMoreh(a.title || q); if (c) { EXT.betmidrash.storeClass(c, 'Borrador del Moreh'); a.blocks.push(blk('ense', '<p>🎓 Preparé el borrador de una clase sobre este tema en el Bet Midrash. <a href="#bm-editar-' + c.id + '">Revisarlo y editarlo</a></p>')); } }
    if (m === 'ensenanza' && a.blocks.length > 1) a.follow = (a.follow || []).concat([['Hazme una pregunta', 'hazme una pregunta']]).slice(0, 4);
    await validar(a);
    const M0 = MEM(); if (M0.on) { const t = a.title || q; M0.temas = [{ t, r: a.sources && a.sources[0] ? a.sources[0][1] : '', ts: Date.now() }].concat(M0.temas.filter(x => x.t !== t)).slice(0, 60); if (!a.kbSource && /no (tengo|encontr)/i.test(plain(a.blocks.map(b => b.html).join(' ')))) M0.pendientes = [{ q, ts: Date.now() }].concat(M0.pendientes).slice(0, 30); B.Store.set('moreh:memoria', M0); }
    return a;
  }
  function vMemoria() {
    const M0 = MEM(); const S = EXT.learnApi ? EXT.learnApi.get() : null;
    B.view().innerHTML = B.top('Mi memoria de estudio', { back: 'moreh' }) + '<div class="wrap"><p style="margin-top:12px">Si lo autorizas, el Moreh recuerda los temas que estudias y las preguntas que quedaron sin respuesta, para retomar donde lo dejaste. Se guarda solo en este dispositivo y puedes borrarlo cuando quieras.</p>' +
      '<div class="opt"><span class="t">Recordar mi progreso de estudio</span><button class="btn' + (M0.on ? ' solid' : '') + '" data-act="mem-toggle">' + (M0.on ? 'Activado' : 'Activar') + '</button></div>' +
      (S ? '<h3 class="h-sec" style="margin-top:14px">Tu aprendizaje</h3><p>Nivel ' + EXT.learnApi.levelOf(S.xp || 0) + ' · ' + Object.keys(S.units || {}).length + ' lecciones del curso · ' + Object.values(S.srs || {}).filter(r => r.b >= 2).length + ' palabras aprendidas.</p>' : '') +
      '<h3 class="h-sec" style="margin-top:14px">Temas estudiados con el Moreh</h3>' + (M0.temas.length ? '<div class="rows">' + M0.temas.slice(0, 30).map(x => '<a class="row" href="#' + (x.r || 'moreh') + '"><span class="t"><b>' + esc(x.t) + '</b><span>' + new Date(x.ts).toLocaleDateString('es') + '</span></span></a>').join('') + '</div>' : '<p class="muted">' + (M0.on ? 'Todavía no hay temas registrados.' : 'La memoria está desactivada: no se registra nada.') + '</p>') +
      (M0.pendientes.length ? '<h3 class="h-sec" style="margin-top:14px">Preguntas pendientes</h3><ul class="bb-list">' + M0.pendientes.map(x => '<li>' + esc(x.q) + '</li>').join('') + '</ul>' : '') +
      '<div class="btns" style="margin:16px 0"><button class="btn" data-act="mem-clear">Borrar mi memoria de estudio</button></div></div>';
  }
  async function respondCore(q) {
    if (EXT.biblioteca && EXT.biblioteca.data) { try { await EXT.biblioteca.data(); } catch (e) { } }
    await data(); const n = norm(q); const C = CH.ctx;
    const ctxWord = () => C.word || null;
    // clases completas («Estudiemos juntos» por temas)
    const CLS = [[/hebreo desde cero|empezar (con el )?hebreo|aprender hebreo desde/, 'hebreo'], [/(todos )?los binyanim|los siete binyanim/, 'binyanim'], [/aprender a conjugar|conjugar verbos|como se conjuga/, 'conjugar'], [/estudiar (el libro de )?bereshit|el libro de bereshit|estudiar genesis/, 'bereshit'], [/historia del antiguo israel|historia de israel/, 'historia'], [/contexto historico de los profetas|historia de los profetas/, 'profetas'], [/los cinco libros|libros de la tora/, 'tora'], [/(las )?fiestas biblicas|todas las fiestas/, 'fiestas'], [/arqueologia biblica/, 'arqueologia'], [/gramatica (hebrea )?intermedia|aprender gramatica/, 'gramatica']];
    if (/ensename|ensenarme|quiero (aprender|estudiar|comprender)|estudiemos|clase|curso|desarrollemos/.test(n)) for (const [rx, id] of CLS) if (rx.test(n)) return { expr: 'entusiasmado', blocks: [blk('dato', '<p>¡Estudiemos juntos! Preparé una clase con lecciones ordenadas y preguntas al final para comprobar lo aprendido.</p>')], sources: [['Comenzar la clase', 'clase-' + id]], go: 'clase-' + id };
    // análisis de una forma hebrea
    const heTok = (q.match(/[\u05D0-\u05EA][\u05B0-\u05C7\u05D0-\u05EA\u05BE]*/g) || []).sort((a, b) => b.length - a.length)[0];
    if (heTok && /analiza|que forma|de que (raiz|verbo|palabra) (viene|proviene)|que binyan|quien realiza|forma verbal|morfolog/.test(n)) { const r = await aAnalyze(heTok); if (r) return r; }
    // pruebas avanzadas: palabra por palabra, capítulo, paradigma, variantes, salmo, comparación semántica
    const rf = findRef(q);
    if (rf && /palabra por palabra|interlineal/.test(n)) { const r = await aWordByWord(rf); if (r) return r; }
    if (rf && !rf.v && /(analiza|estudia|estudiemos|analisis de)( el)? capitulo/.test(n)) return aChapterStudy(rf);
    const sm = n.match(/salmo (\d+)/); if (sm && /analiza|estudia|analisis|paralelismo|estructura/.test(n)) { const ps = +sm[1]; const rec = ps === 1 && EXT.biblioteca.rec('p-salmo1'); const st = await aChapterStudy({ b: 'PSA', c: ps }); if (rec) { const r0 = await aRecord(rec, 'deep'); st.blocks = r0.blocks.concat(st.blocks.slice(0, 1)); } st.blocks.push(blk('ling', '<p>En el análisis interlineal, cada versículo del salmo se muestra en sus dos miembros (divididos por el acento atnaj) para observar el paralelismo.</p>')); st.sources = [['Ver el salmo con sus paralelismos', 'interlineal-PSA-' + ps]].concat(st.sources); return st; }
    if (/paradigma|conjuga(cion|r)? (de|el verbo)|tabla de conjugacion/.test(n) && heTok) { const r = await aParadigm(heTok); if (r) return r; }
    if (/variante|manuscrito|critica textual|qumran/.test(n)) return aVariants(q);
    const dif = n.match(/diferencia (?:hay |contextual )?entre (.+?) y (.+)/); if (dif && EXT.biblioteca) { const ka = findWords(dif[1])[0], kb = findWords(dif[2])[0]; const rec = ka && kb && EXT.biblioteca.all().find(r => r.pair && r.pair.includes(ka) && r.pair.includes(kb)); if (rec) { const r = await aRecord(rec, 'deep'); const t = await aDiff(ka, kb); r.blocks = r.blocks.concat(t.blocks); return r; } }
    // libros de la Torá
    const SEFQ = /macabeo|ben sira|sirac|eclesiastico|tobit|tobias|judit|baruc|sefarim/.test(n);
    const bk = !SEFQ && /capitulos|el libro de|libro|cuantos versiculos/.test(n) && B.BOOKS.find(b => ['GEN', 'EXO', 'LEV', 'NUM', 'DEU'].includes(b.c) && [b.tr, b.es].some(x => n.includes(norm(x))));
    if (bk && EXT.biblioteca) { const r = EXT.biblioteca.rec('libro-' + bk.c.toLowerCase()); if (r) return aRecord(r, 'deep'); }
    // niveles de respuesta sobre lo anterior
    if (/^(profundiza|ampl[ií]a|desarrolla mas|mas profundo|explica(me)? mas)/.test(n) && CH.last) { const L = CH.last; if (L.deep) { const r = EXT.biblioteca.rec(L.deep); if (r) return aRecord(r, 'deep'); } if (C.word) return Object.assign(await aConnections(C.word), { intro: 'Profundicemos en la palabra y sus conexiones:' }); if (C.parasha) return { expr: 'entusiasmado', blocks: [blk('dato', '<p>Para profundizar, estudiemos la parashá paso a paso.</p>')], sources: [['Estudiemos juntos', 'estudiemos-' + C.parasha]] }; }
    if (/muestrame las referencias|que referencias|dame las referencias|citas biblicas/.test(n) && CH.last && (CH.last.refsAll || C.ref)) { const refs = CH.last.refsAll || [C.ref]; let h = ''; for (const r of refs.slice(0, 8)) h += await verseBlock(r, false); return { expr: 'explicativo', title: 'Referencias', blocks: [blk('trad', h)], sources: CH.last.sources }; }
    if (/ensename el hebreo|las palabras hebreas|palabras en hebreo/.test(n) && CH.last && (CH.last.words || C.word)) { const ws = (CH.last.words && CH.last.words.length ? CH.last.words : [C.word]); return { expr: 'entusiasmado', blocks: [blk('ling', ws.map(k => '<p><a href="#dic-' + k + '"><b class="he" lang="he">' + esc(D.LX[k][0]) + '</b></a> — ' + esc(pron(k)) + ': «' + esc(gl(k)) + '»' + (D.LX[k][7] ? ', raíz ' + esc(rootStr(D.LX[k][7])) : '') + '.</p>').join(''))], hePron: D.LX[ws[0]][0], ctx: { word: ws[0] } }; }
    if (/(desarrolla|hazme|prepara(me)?) (un )?estudio completo|estudio completo/.test(n)) { if (C.rec) return { expr: 'entusiasmado', blocks: [blk('dato', '<p>Abro el estudio completo en la Biblioteca del Moreh.</p>')], sources: [['Abrir el estudio', 'bib-' + C.rec]], go: 'bib-' + C.rec }; const wk = findWords(q)[0] || C.word; if (wk) return { expr: 'entusiasmado', blocks: [blk('dato', '<p>Preparé un estudio completo de <b class="he" lang="he">' + esc(D.LX[wk][0]) + '</b> en diez pasos.</p>')], sources: [['Abrir el estudio', 'estudio-palabra-' + wk]], go: 'estudio-palabra-' + wk }; if (C.parasha) return { expr: 'entusiasmado', blocks: [blk('dato', '<p>Estudiemos la parashá paso a paso.</p>')], go: 'estudiemos-' + C.parasha, sources: [['Estudiemos juntos', 'estudiemos-' + C.parasha]] }; }
    if (/(de que|sobre que) (estabamos hablando|hablabamos)|retomemos|retomar (la |el )?(conversacion|tema)|donde nos quedamos/.test(n)) { const s = B.Store.get('moreh:ctx', null); if (!s) return { expr: 'comprensivo', blocks: [blk('dato', '<p>No tengo guardado un tema anterior.</p>')] }; Object.assign(C, s); const label = s.word ? 'la palabra ' + D.LX[s.word][0] : s.parasha ? 'la parashá ' + (D.PAR.find(x => +x.n === +s.parasha) || {}).tr : s.ref ? B.refLabel(s.ref) : s.rec ? (EXT.biblioteca.rec(s.rec) || {}).t : 'un tema'; return { expr: 'sonriente', blocks: [blk('dato', '<p>Estábamos estudiando ' + esc(label) + '. ¿Seguimos? Puedes pedirme «profundiza más», «muéstrame las referencias» o «hazme preguntas».</p>')], follow: [['Profundiza más', 'profundiza más'], ['Hazme preguntas', 'hazme preguntas']] }; }
    // acciones de agente: abrir, buscar, llevar a…
    const go = n.match(/^(abre|abrir|abreme|llevame a|llevame|muestrame|ir a|ve a|busca|buscame|encuentra|localiza)\s+(.*)$/);
    if (go && !/referencias|conexiones|hebreo/.test(n)) {
      const what = go[2]; const MOD = { diccionario: 'diccionario', tefilot: 'tefilot', gematria: 'gematria', audio: 'audio', 'audio libro': 'audio', besora: 'besora', biblioteca: 'biblioteca', calendario: 'calendario', parashiot: 'parashiot', biblia: 'biblia', pealim: 'pealim', curso: 'aprender', 'mi camino': 'camino' };
      for (const m in MOD) if (norm(what).replace(/^(el|la|los|las) /, '') === m) return { expr: 'sonriente', blocks: [blk('dato', '<p>Te llevo a ' + esc(m) + '.</p>')], go: MOD[m] };
      const ref = findRef(what); if (ref) return { expr: 'sonriente', blocks: [blk('dato', '<p>Abro ' + esc(B.bookName(ref.b) + ' ' + ref.c + (ref.v ? ':' + ref.v : '')) + '.</p>')], go: 'leer-' + ref.b + '-' + ref.c + (ref.v ? '-' + ref.v : ''), ctx: { ref: ref.b + ' ' + ref.c + ':' + (ref.v || 1) } };
      const p = findParasha(what); if (p && /parash/.test(n)) return { expr: 'sonriente', blocks: [blk('dato', '<p>Abro la parashá ' + esc(p.tr) + '.</p>')], go: 'parasha-' + p.n, ctx: { parasha: p.n } };
      const t = findTefila(what + ' bendicion oracion'); if (t && /tefil|oracion|bendic/.test(n)) return { expr: 'sonriente', blocks: [blk('dato', '<p>Abro ' + esc(t.es) + '.</p>')], go: 'tefilot-t-' + t.id };
      const r = await libFind(what); if (r) return { expr: 'sonriente', blocks: [blk('dato', '<p>Abro «' + esc(r.t) + '» en la biblioteca.</p>')], go: 'bib-' + r.id, ctx: { rec: r.id } };
      const w = findWords(what)[0]; if (w) { if (/raiz/.test(n) && D.LX[w][7]) return { expr: 'sonriente', blocks: [blk('dato', '<p>Abro la raíz ' + esc(rootStr(D.LX[w][7])) + '.</p>')], go: 'raiz-' + encodeURIComponent(plain(D.LX[w][7])), ctx: { word: w } }; if (/verbo|conjug/.test(n) && D.PI.some(v => v.id === w)) return { expr: 'sonriente', blocks: [blk('dato', '<p>Abro las conjugaciones.</p>')], go: 'pealim-' + w, ctx: { word: w } }; return { expr: 'sonriente', blocks: [blk('dato', '<p>Abro la ficha de <b class="he" lang="he">' + esc(D.LX[w][0]) + '</b>.</p>')], go: 'dic-' + w, ctx: { word: w } }; }
    }
    const qe = n.match(/quiero estudiar (?:el significado de )?(?:la palabra )?(.+)$/); if (qe && !/parash/.test(n)) { const wk = findWords(qe[1])[0]; if (wk) { const a0 = await aMeaning(wk); a0.intro = 'Estudiemos la palabra juntos. Aquí está lo esencial; abro también el estudio completo en diez pasos.'; a0.go = 'estudio-palabra-' + wk; a0.sources = [['Estudio completo', 'estudio-palabra-' + wk]].concat(a0.sources); return a0; } }
    if (/recomiendame una leccion|que leccion|siguiente leccion|que estudio hoy|que me recomiendas estudiar/.test(n)) { const nx = EXT.nextLesson ? await EXT.nextLesson() : null; const w = await thisWeek(); return { expr: 'entusiasmado', blocks: [blk('dato', (nx ? '<p>En el curso de hebreo te recomiendo continuar con «' + esc(nx.name) + '» (' + esc(nx.world) + ').</p>' : '') + '<p>Y para la Torá, la parashá de esta semana es ' + esc(w.tr) + '.</p>')], sources: (nx ? [['Continuar el curso', 'leccion-' + nx.id + '-l']] : []).concat([['Estudiemos juntos ' + w.tr, 'estudiemos-' + w.n]]) }; }
    // acciones que modifican datos del usuario: siempre con confirmación
    if (/(guarda|guardar|agrega|agregar|anade)( esta| la)? palabra|a mis palabras/.test(n)) { const wk = findWords(q.replace(/guarda|palabra|mis palabras/gi, ''))[0] || C.word; if (!wk) return { expr: 'comprensivo', blocks: [blk('dato', '<p>¿Qué palabra quieres guardar? Abre primero su ficha o escríbela.</p>')] }; return { expr: 'atento', blocks: [blk('dato', '<p>¿Agrego <b class="he" lang="he">' + esc(D.LX[wk][0]) + '</b> («' + esc(gl(wk)) + '») a tus palabras para repasar?</p><div class="btns"><button class="btn solid" data-act="mc-confirm" data-do="save" data-k="' + wk + '">Sí, guardarla</button><button class="btn" data-act="mc-confirm" data-do="no">No</button></div>')] }; }
    if (/marca(r)?( la parasha)? como estudiada/.test(n) && C.parasha) { const p = D.PAR.find(x => +x.n === +C.parasha); return { expr: 'atento', blocks: [blk('dato', '<p>¿Marco la parashá ' + esc(p.tr) + ' como estudiada en tu progreso?</p><div class="btns"><button class="btn solid" data-act="mc-confirm" data-do="studied" data-n="' + p.n + '">Sí, marcarla</button><button class="btn" data-act="mc-confirm" data-do="no">No</button></div>')] }; }
    // conexiones, español-hebreo y verbos
    if (/conexion|relaciones de|como se conecta/.test(n)) { const wk = findWords(q.replace(/conexion(es)?/gi, ''))[0] || C.word; if (wk) return aConnections(wk); }
    const sh = n.match(/como se dice (.+?) en hebreo|(?:^|\s)(.+?) en hebreo$|traduce (.+?) al hebreo/); if (sh) { const r = await aEsHe((sh[1] || sh[2] || sh[3]).replace(/^(el|la|los|las|un|una) /, '')); if (r) return r; }
    if (/(el )?verbo|conjuga/.test(n)) { const hv = (q.match(/[\u05D0-\u05EA][\u05B0-\u05C7\u05D0-\u05EA]*/) || [])[0]; const pv = hv && D.PI.find(v => plain(v.he) === plain(hv)); if (pv) return aVerb(pv.id); const wk = findWords(q.replace(/verbo|conjuga\w*/gi, ''))[0] || C.word; if (wk && D.PI.some(v => v.id === wk)) return aVerb(wk); }
    if (/hazme preguntas|ponme a prueba|evaluame|examiname|comprobar si aprendi|preguntame/.test(n)) { const p = findParasha(q); CH.quiz = await makeQuiz(p ? { parasha: p.n } : C.parasha ? { parasha: C.parasha } : null); return Object.assign(quizMsg(CH.quiz), { intro: 'Muy bien. Te haré ' + CH.quiz.qs.length + ' preguntas.' }); }
    if (/por que .*(equivocad|incorrect|mal|error)|explicame (mi )?error/.test(n)) {
      const w = CH.lastWrong; if (!w) return { expr: 'comprensivo', blocks: [blk('dato', '<p>Todavía no tengo una respuesta tuya equivocada para explicar. Pídeme «hazme preguntas» y te explico cada error.</p>')] };
      return { expr: 'comprensivo', blocks: [blk('ling', '<p>Elegiste «' + esc(w.chosen) + '», pero <b class="he" lang="he">' + esc(w.he) + '</b>' + (w.tr ? ' (' + esc(w.tr) + ')' : '') + ' significa «' + esc(w.ok) + '».' + (w.k && D.LX[w.k][7] ? ' Su raíz es ' + esc(rootStr(D.LX[w.k][7])) + ': recordarla ayuda a distinguirla.' : '') + ' Es un error frecuente: con la repetición se fija.</p>')], sources: w.k ? [['Ficha de la palabra', 'dic-' + w.k]] : [] };
    }
    if (/mas sencill|mas simple|resumen|resumelo|en pocas palabras/.test(n)) { const L = CH.last; if (L && L.short) return { expr: 'sonriente', blocks: [blk('ense', '<p>' + esc(L.short) + '</p>')], sources: L.sources }; if (L) { const first = L.blocks && L.blocks[0]; return { expr: 'sonriente', blocks: [first || blk('dato', '<p>No tengo una versión más breve.</p>')], sources: L.sources }; } }
    if (/estudi(ar|emos)|desarroll/.test(n) && /parash/.test(n)) { const p = findParasha(q) || (C.parasha && D.PAR.find(x => +x.n === +C.parasha)) || await thisWeek(); return { expr: 'entusiasmado', blocks: [blk('dato', '<p>¡Estudiemos juntos la parashá ' + esc(p.tr) + '! Te guiaré en 8 pasos: presentación, estructura, pasajes, palabras hebreas, enseñanzas, referencias, preguntas y profundización.</p>')], sources: [['Comenzar «Estudiemos juntos»', 'estudiemos-' + p.n]], go: 'estudiemos-' + p.n }; }
    if (/ensena(me)? (las )?letras|alfabeto|alef ?bet/.test(n)) return { expr: 'entusiasmado', blocks: [blk('dato', '<p>El alef-bet tiene 22 letras, todas consonantes; las vocales se indican con el nikud. Te las presento una por una, con su sonido, su valor y un ejemplo de la Torá.</p>')], sources: [['Aprende con el Moreh: el alfabeto', 'aprende-alfabeto'], ['Curso «Yo aprendo hebreo»', 'aprender']] };
    if (/ayudame a (leer|estudiar)|palabra por palabra/.test(n)) { if (/palabra/.test(n) && ctxWord() && !/versiculo|leer/.test(n)) return aMeaning(ctxWord()); return { expr: 'entusiasmado', blocks: [blk('dato', '<p>Leamos juntos el versículo palabra por palabra: el texto, la transliteración, el significado y los prefijos de cada palabra.</p>')], sources: [['Comenzar la lectura', 'aprende-leer']] }; }
    if (/mashiaj|mesias/.test(n) && /tanaj|profec|dice|anuncia|antiguo/.test(n)) return aMashiaj();
    // índice único: el contenido más pertinente de toda la app
    if (EXT.kb) {
      const R = await EXT.kb.search(q); CH._kb = R; const top = EXT.kb.strong(R);
      const wordIntent = /raiz|pronunci|primera vez|primera aparicion|aparece|cuantas veces|conexion|gematr|verbo|conjug|diferencia|paradigma|analiza|palabra por palabra/.test(n) || (/signific/.test(n) && /[\u05D0-\u05EA]/.test(q) && findWords(q).slice(0, 1).some(k => (q.match(/[\u05D0-\u05EA\u0591-\u05C7]+/g) || []).some(t => t.replace(/[^\u05D0-\u05EA]/g, '') === D.LX[k][0].replace(/[^\u05D0-\u05EA]/g, ''))));
      const refOnly = findRef(q) && !/^(como|por que|que significa|que relacion)/.test(n) && n.replace(/(explicame|explica|que dice|analiza|contexto de|el contexto de|cual es|capitulo|versiculo|referencias cruzadas( de| para)?)/g, '').replace(/[a-z]+ \d+( \d+)?/, '').trim().split(' ').filter(w => w && !STOP.has(w)).length <= 1;
      const when = /cuando|fecha|siglo|cronolog|epoca/.test(n) && R.find(r => r.d.data && r.d.data.cron && r.s >= (R[0] ? R[0].s * .4 : 0));
      const pick = when || top;
      const defer = (wordIntent && !(pick && pick.phrase)) || /en hebreo|al hebreo|se dice/.test(n) || (/bendic|oracion|tefil|rezar|bracha/.test(n) && pick && pick.d.type !== 'tef');
      if (pick && !refOnly && !defer && !(pick.d.type === 'lex' && /[\u05D0-\u05EA]/.test(q))) { const top = pick; const a = await answerDoc(top.d, q, n); if (a) { a.kbSource = KBT[top.d.type]; const rl = related(R, top); if (rl.length) a.follow = (a.follow || []).concat(rl).slice(0, 4); return a; } }
    }
    // parashá
    const par = findParasha(q);
    if (/parash/.test(n) || (par && /significa|que es|que ensena|ensena/.test(n) && !findRef(q))) {
      const p = par || (/esta semana|semanal|de hoy|actual/.test(n) || !C.parasha ? await thisWeek() : D.PAR.find(x => +x.n === +C.parasha));
      if (p) { const r = await aParasha(p, /relacion|otros pasajes|relaciona|haftar/.test(n) ? 'rel' : ''); if (par && /significa/.test(n)) { const wk = findWords(p.he).filter(k => D.LX[k][3]).slice(0, 1); if (wk.length) { const w = await aMeaning(wk[0]); r.blocks.push(blk('ling', partes(p.he, wk[0]) + '<p>Como palabra: ' + w.blocks[0].html.replace(/<\/?p>/g, '') + '</p>')); r.sources = r.sources.concat(w.sources.slice(0, 1)); } } return r; }
    }
    // referencias bíblicas
    const ref = findRef(q) || (/este versiculo|este pasuq/.test(n) && C.ref ? parseRef(C.ref) : null);
    if (ref) { if (/referencias cruzadas|relacionad|otros versiculos/.test(n) && ref.v) return aVerse(ref, 'xref'); if (!ref.v || /contexto/.test(n)) return aChapter(ref); return aVerse(ref); }
    // gematría
    if (/gematr|valor numerico|cuanto vale/.test(n)) { const h = (q.match(/[\u05D0-\u05EA][\u05B0-\u05C7\u05D0-\u05EA]*/) || [])[0] || (ctxWord() && D.LX[ctxWord()][0]); if (h) return aGem(h); return { expr: 'atento', blocks: [blk('dato', '<p>Escribe una palabra hebrea, por ejemplo: «¿cuál es la gematría de שלום?».</p>')], sources: [['Abrir la calculadora', 'gematria'], ['Aprende la gematría con el Moreh', 'aprende-gematria']] }; }
    // diferencia entre dos palabras
    const dm = n.match(/diferencia (?:hay )?entre (.+?) y (.+)/); if (dm) { const a = findWords(dm[1])[0], b = findWords(dm[2])[0]; if (a && b && a !== b) return aDiff(a, b); }
    // fiestas
    const moed = findMoed(q); if (moed) { const r = EXT.biblioteca && EXT.biblioteca.rec('moed-' + moed.id); return r ? aRecord(r, 'deep') : aMoed(moed); }
    // tefilot
    if (/bendic|oracion|tefil|rezar|bracha|beraja|shema|kidush|havdal|birkat|motzi|mode ani|modeh|netilat|kadish|alein|adon olam|salmo/.test(n)) { const t = findTefila(q); if (t) return aTefila(t); }
    // conceptos («¿dónde encontramos…?», «¿qué versículos hablan sobre…?»)
    const cm = n.match(/(?:sobre|acerca de|habla de|hablan de|concepto de|tema de|encontramos el concepto de|encontramos)\s+(?:el |la |los |las )?(.+)$/);
    if (cm && /donde|versiculos|que dice|pasajes|encontramos|concepto/.test(n)) { const r = await aConcept(cm[1]); if (r) return r; }
    // enseñanzas (Besorá) y «este estudio»
    if (/este estudio|esta ensenanza|este tema/.test(n) && C.topic) { const t = D.BS.temas.find(x => x.id === C.topic); if (/referencias|respald|textos/.test(n)) return { expr: 'explicativo', blocks: [blk('texto', '<p>Textos que respaldan «' + esc(t.t) + '»: ' + t.refs.map(refLink).join(', ') + '.</p>'), blk('interp', t.pos.map(p => '<p><b>' + esc(p.q) + ':</b> ' + p.refs.map(refLink).join(', ') + '</p>').join(''))], sources: [['Estudio completo', 'besora-tema-' + t.id]] }; return aTopic(t); }
    if (/referencias .*respald|que textos respaldan/.test(n) && C.topic) { const t = D.BS.temas.find(x => x.id === C.topic); return { expr: 'explicativo', blocks: [blk('texto', '<p>' + t.refs.map(refLink).join(', ') + '</p>')], sources: [['Estudio completo', 'besora-tema-' + t.id]] }; }
    // biblioteca central (conceptos, temas, mundo bíblico, gramática)
    if (!/[\u05D0-\u05EA]/.test(q) || /que es|explica/.test(n)) { const r = await libFind(q); if (r && (/que es|que son|que era|que eran|que paso|que se encontro|cuando|donde|explica|que significa|que fue|quien|como|cual|habla|cuentame|historia/.test(n) || norm(r.t).length > 5)) return aRecord(r, /profund|detall|completo/.test(n) ? 'deep' : ''); }
    // palabras
    const hasHe = /[\u05D0-\u05EA]/.test(q); const followUp = /^(y )?(cual es )?(su|esta|la) |^(como se pronuncia|donde aparece|cuantas veces)|su raiz|esta palabra/.test(n);
    const words = (followUp && !hasHe && ctxWord()) ? [] : findWords(q);
    if (hasHe && !words.length && heTok) { const r = await aAnalyze(heTok); if (r) return r; } const wk = words[0] || (/esta palabra|la palabra|su raiz|se pronuncia|aparece|raiz/.test(n) ? ctxWord() : null);
    if (wk) { if (/raiz|shoresh/.test(n)) return aRoot(wk); if (/pronunci|se dice|se lee/.test(n)) return aPron(wk); if (/primera vez|primera aparicion|primer lugar/.test(n)) return aFirst(wk, /\btora\b|pentateuco|jumash/.test(n)); if (/donde (mas )?aparece|cuantas veces|apariciones|donde se encuentra/.test(n)) return aOcc(wk); return aMeaning(wk); }
    const tops = findTopics(q); if (tops.length) return aTopic(tops[0]);
    if (ctxWord() && /raiz|pronuncia|aparece/.test(n)) return aRoot(ctxWord());
    const P0 = CH._kb ? partial(CH._kb) : null; const top0 = CH._kb && CH._kb[0];
    if (!/[\u05D0-\u05EA]/.test(q) && !findWords(q, true).length && !findTopics(q).length && !(top0 && top0.s >= 9)) return aGeneral(q);
    if (P0) return P0;
    return { expr: 'comprensivo', blocks: [blk('dato', '<p>No encontré información suficiente en Beit Hatzirah para responder eso. Puedo ayudarte con palabras hebreas (significado, raíz, pronunciación, apariciones), versículos y capítulos, parashiot, fiestas, tefilot, gematría, profecías y los estudios de Besorá. Prueba con otras palabras o usa la búsqueda global.</p>')], sources: [['Búsqueda global', 'buscar-todo']], follow: [['¿Qué significa shalom?', '¿qué significa shalom?'], ['Parashá de esta semana', '¿qué enseña la parashá de esta semana?'], ['Hazme preguntas', 'hazme preguntas']] };
  }
  async function thisWeek() { const w = await B.weekInfo(); return w && w.list && w.list[0] ? D.PAR.find(x => +x.n === +w.list[0].n) : D.PAR[0]; }
  function parseRef(r) { const m = r.match(/^(\w+) (\d+):(\d+)/); return m ? { b: m[1], c: +m[2], v: +m[3] } : null; }

  /* ---------- Vista de la conversación ---------- */
  const CH = { ctx: {}, last: null, quiz: null, lastWrong: null, from: '' };
  const fixTxt = h => (h || '').replace(/>([^<]*)</g, (m, t) => '>' + (B && B.emunah ? B.emunah(t) : t) + '<');
  const hist = () => B.Store.get('moreh:chat', []) || [];
  const saveHist = h => B.Store.set('moreh:chat', h.slice(-40));
  function ctxFrom(h) {
    const c = {}; let m;
    if ((m = h.match(/^#dic-(\d+)/))) c.word = m[1];
    if ((m = h.match(/^#leer-(\w+)-(\d+)-(\d+)/))) c.ref = m[1] + ' ' + m[2] + ':' + m[3]; else if ((m = h.match(/^#leer-(\w+)-(\d+)/))) c.ref = m[1] + ' ' + m[2] + ':1';
    if ((m = h.match(/^#(?:parasha|lectura|vocabparasha|estudiemos)-(\d+)/))) c.parasha = +m[1];
    if ((m = h.match(/^#besora-tema-(.+)/))) c.topic = m[1];
    return c;
  }
  function render(a) {
    return (a.kbSource ? '<p class="mc-from">📚 Consultado en: ' + esc(a.kbSource) + '</p>' : '') + (a.intro ? '<p>' + esc(a.intro) + '</p>' : '') + (a.title ? '<h4 class="mc-title">' + esc(a.title) + '</h4>' : '') +
      a.blocks.map(b => '<div class="mc-blk t-' + b.type + '"><span class="mc-type">' + TYPES[b.type] + '</span>' + b.html + '</div>').join('') +
      ((a.sources || []).length ? '<div class="mc-src"><span>Ver fuente en Beit Hatzirah:</span>' + a.sources.map(([l, r]) => '<a class="btn" href="#' + r + '">' + esc(l) + '</a>').join('') + '</div>' : '') +
      '<div class="mc-tools">' + (a.say || a.blocks.length ? '<button class="mc-tool" data-act="mc-say">🔊 Escuchar</button>' : '') + (a.hePron ? '<button class="mc-tool" data-act="mc-sayhe" data-h="' + esc(a.hePron) + '">🔊 En hebreo</button>' : '') + (a.blocks.length ? '<button class="mc-tool" data-act="mc-copy">Copiar</button><button class="mc-tool" data-act="mc-fav">☆ Guardar</button><button class="mc-tool" data-act="mc-share">Compartir</button><button class="mc-tool" data-act="mc-ask" data-q="profundiza más">Profundizar</button>' : '') + '</div>' +
      ((a.follow || []).length ? '<div class="mc-follow">' + a.follow.map(([l, qq]) => '<button class="chip" data-act="mc-ask" data-q="' + esc(qq) + '">' + esc(l) + '</button>').join('') + '</div>' : '');
  }
  function linkHebrew(root) {
    const W = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const nodes = []; let n;
    while ((n = W.nextNode())) { if (/[\u05D0-\u05EA]/.test(n.textContent) && !n.parentElement.closest('a,button,textarea,.mc-tools,.mc-follow,th')) nodes.push(n); }
    nodes.forEach(t => { const f = document.createDocumentFragment(); t.textContent.split(/([\u05D0-\u05EA][\u0591-\u05C7\u05D0-\u05EA\u05F3\u05F4]*)/).forEach((part, i) => { if (i % 2) { const a = document.createElement('a'); a.className = 'mc-hw'; a.href = '#analizador-' + encodeURIComponent(part.replace(/[\u0591-\u05AF\u05BD\u05C0]/g, '')); a.textContent = part; a.title = 'Ver análisis y diccionario'; f.appendChild(a); } else if (part) f.appendChild(document.createTextNode(part)); }); t.replaceWith(f); });
  }
  EXT.morehLinkHebrew = linkHebrew;
  function chip(l, a) {
    if (a === 'tour') return '<button class="chip" data-act="mo-tourstart">' + esc(l) + '</button>';
    if (a.startsWith('go:')) return '<a class="chip" href="#' + a.slice(3) + '">' + esc(l) + '</a>';
    if (a.startsWith('aprende:')) return '<a class="chip" href="#aprende-' + a.slice(8) + '">' + esc(l) + '</a>';
    if (a.startsWith('gem:')) return '<button class="chip" data-act="mc-ask" data-q="¿cuál es la gematría de ' + esc(a.slice(4)) + '?">' + esc(l) + '</button>';
    return '<button class="chip" data-act="mc-ask" data-q="' + esc(a.replace(/^ask:/, '')) + '">' + esc(l) + '</button>';
  }
  const bubble = (who, html) => '<div class="mc-msg ' + who + '">' + (who === 'm' ? M().avatar(36, '', 'sonriente', false) : '') + '<div class="mc-b">' + (who === 'm' ? fixTxt('<i></i>' + html).slice(7) : html) + '</div></div>';
  async function vChat() {
    await data(); const prev = CH.from; CH.ctx = Object.assign({}, ctxFrom(prev)); const c = M().ctxOf(prev); const sug = M().CTX[c].q;
    const H = hist();
    B.view().innerHTML = B.top('Conversar con el Moreh', { back: prev ? prev.slice(1) : 'inicio', right: '<button class="icon-btn" data-act="mc-clear" aria-label="Borrar la conversación">🗑️</button>' }) +
      '<div class="wrap mc"><div class="mc-head">' + M().fig('idle', '', 'sonriente', { wasp: 'hover' }) + '<div class="mc-intro"><b>Moreh Gabriel ben Eliyah</b><span>Respondo con el contenido de Beit Hatzirah: Biblia, diccionario, raíces, parashiot, fiestas, tefilot, gematría, Besorá y el curso. Te muestro siempre las fuentes.</span></div></div>' +
      '<div class="mc-quick"><a class="chip" href="#aprende-alfabeto">Aprende con el Moreh</a><button class="chip" data-act="mc-ask" data-q="quiero estudiar la parashá de esta semana">Estudiemos juntos</button><button class="chip" data-act="mc-ask" data-q="hazme preguntas">Hazme preguntas</button><button class="chip" data-act="mo-tourstart">Recorrido guiado</button><a class="chip" href="#camino">Mi camino</a><button class="chip" data-act="mo-hide">Ocultar al Moreh</button></div>' +
      '<div class="mc-log" id="mc-log" aria-live="polite">' + (H.length ? H.map(m => bubble(m.w, m.h)).join('') : bubble('m', '<p>' + esc(M().msgFor(c)) + '</p>')) + '</div>' +
      '<div class="mc-sug">' + sug.concat([['¿Qué significa Bereshit?', 'ask:¿qué significa Bereshit?'], ['¿Qué dice el Tanaj sobre el Mashíaj?', 'ask:¿qué dice el Tanaj sobre el Mashíaj?'], ['Contexto de Génesis 1', 'ask:¿cuál es el contexto de Génesis 1?']]).slice(0, 6).map(([l, a]) => chip(l, a)).join('') + '</div>' +
      (MEM().on && MEM().temas[0] ? '<div class="mc-lvl"><span>Retomar:</span><a class="chip" href="#' + (MEM().temas[0].r || 'moreh') + '">' + esc(MEM().temas[0].t) + '</a></div>' : '') +
      '<div class="mc-lvl mc-modes"><span>Modo:</span>' + MODES.map(([k, l]) => '<button class="chip" data-act="mc-mode" data-m="' + k + '" aria-pressed="' + (mode() === k) + '">' + l + '</button>').join('') + '<a class="chip" href="#moreh-memoria">🧠 Memoria</a></div>' +
      '<div class="mc-lvl"><a class="chip" href="#moreh-guardadas">★ Guardadas</a><span>Nivel:</span>' + ['principiante', 'intermedio', 'avanzado'].map(l => '<button class="chip" data-act="mc-lvl" data-l="' + l + '" aria-pressed="' + (((B.Store.get('moreh', {}) || {}).nivel || 'intermedio') === l) + '">' + l[0].toUpperCase() + l.slice(1) + '</button>').join('') + '</div>' +
      '<form class="mc-form" onsubmit="return false"><input id="mc-q" type="text" placeholder="Pregúntale al Moreh…" aria-label="Tu pregunta" autocomplete="off"><button class="btn solid" data-act="mc-send">Enviar</button></form></div>';
    const log = document.getElementById('mc-log'); log.scrollTop = log.scrollHeight;
    const inp = document.getElementById('mc-q'); const head = document.querySelector('.mc-head');
    inp.addEventListener('focus', () => M().expr(head, 'atento')); inp.addEventListener('input', () => M().expr(head, 'atento'));
    // pregunta enviada desde otro módulo (p. ej. «Preguntar al Moreh» en la ficha de un lugar)
    let pq = null; try { pq = sessionStorage.getItem('bh:moreh-pregunta'); if (pq) sessionStorage.removeItem('bh:moreh-pregunta'); } catch (e) { }
    if (pq) setTimeout(() => ask(pq), 300);
  }
  async function ask(q) {
    q = (q || '').trim(); if (!q) return; q = NOMBRE().limpiar(q); const log = document.getElementById('mc-log'); const head = document.querySelector('.mc-head'); if (!log) return;
    const H = hist(); const uh = '<p>' + esc(q) + '</p>'; H.push({ w: 'u', h: uh }); log.insertAdjacentHTML('beforeend', bubble('u', uh));
    log.insertAdjacentHTML('beforeend', '<div class="mc-msg m mc-think">' + M().avatar(36, '', 'pensativo', false) + '<div class="mc-b"><p class="mc-thinking">Consultando la biblioteca de Beit Hatzirah…</p></div></div>'); log.scrollTop = log.scrollHeight;
    M().expr(head, 'pensativo'); head.classList.add('w-attn');
    let a; try { a = await respond(q); } catch (e) { a = { expr: 'comprensivo', blocks: [blk('dato', '<p>No pude consultar esa información en este momento.</p>')] }; }
    const lvl = (B.Store.get('moreh', {}) || {}).nivel || 'intermedio';
    try {
      if (lvl === 'avanzado' && a.deep && !a._deep) { const r = EXT.biblioteca.rec(a.deep); if (r) { a = Object.assign(await aRecord(r, 'deep'), { _deep: true }); } }
      if (lvl === 'avanzado' && a.ctx && a.ctx.word && !a.deep && EXT.biblioteca && a.blocks.length && !/conexiones/i.test(a.title || '')) { const c = await EXT.biblioteca.connections(a.ctx.word); a.blocks.push(blk('ling', '<p>Conexiones de la palabra:</p>' + EXT.biblioteca.mapHTML(a.ctx.word, c))); }
      if (lvl === 'principiante' && a.blocks.length > 2) { a.blocks = a.blocks.slice(0, 2); a.follow = [['Explícame más', 'profundiza más']].concat(a.follow || []).slice(0, 3); }
    } catch (e) { }
    await new Promise(r => setTimeout(r, 450));
    log.querySelector('.mc-think') && log.querySelector('.mc-think').remove();
    if (a.ctx) { Object.assign(CH.ctx, a.ctx); B.Store.set('moreh:ctx', CH.ctx); } CH.last = a;
    const html = render(a); H.push({ w: 'm', h: html }); saveHist(H);
    log.insertAdjacentHTML('beforeend', bubble('m', html)); const last = log.lastElementChild; try { linkHebrew(last.querySelector('.mc-b')); } catch (e) { } M().expr(last, a.expr || 'sonriente');
    M().expr(head, a.expr || 'sonriente'); head.classList.remove('w-attn'); M().talk(head, true); setTimeout(() => M().talk(head, false), Math.min(3500, 900 + (a.say || '').length * 30));
    last.scrollIntoView({ block: 'start', behavior: 'smooth' });
    if (a.go) setTimeout(() => B.go(a.go), 1600);
  }
  function speakES(text, el) {
    const S = window.speechSynthesis; if (!S) return B.toast('Este navegador no permite la lectura en voz alta');
    const vs = S.getVoices().filter(v => /^es/i.test(v.lang)); if (!vs.length) return B.toast('No hay una voz en español instalada en este dispositivo');
    S.cancel(); const u = new SpeechSynthesisUtterance(B.es(text).replace(/[\u0590-\u05FF]+/g, '')); const pref = (B.Store.get('audio', {}) || {}).vEs; u.voice = vs.find(v => v.name === pref) || vs[0]; u.lang = u.voice.lang; u.rate = 0.97;
    const head = document.querySelector('.mc-head');
    u.onstart = () => M().talk(head, true); u.onboundary = () => { M().talk(head, true); }; u.onend = u.onerror = () => M().talk(head, false);
    S.speak(u);
  }

  /* ---------- Estudiemos juntos ---------- */
  let ST = null;
  async function vEstudiemos(p) {
    await data(); const n = +p[1]; const par = D.PAR.find(x => +x.n === n) || await thisWeek();
    if (!ST || ST.n !== par.n) { B.view().innerHTML = B.top('Estudiemos juntos', { back: 'parasha-' + par.n }) + '<div class="loading">El Moreh prepara el estudio…</div>'; ST = { n: par.n, i: 0, steps: await buildStudy(par), ans: {} }; }
    renderStudy(par);
  }
  async function buildStudy(p) {
    const S = []; const bk = B.bookName(p.lec.b);
    S.push({ t: '1. Presentación', expr: 'sonriente', pose: 'welcome', html: '<p class="he mc-big" lang="he">' + esc(p.he) + '</p><p>La parashá <b>' + esc(p.tr) + '</b> («' + esc(p.sig) + '») es la porción ' + p.n + ' de 54. Está en ' + esc(bk) + ' y se lee en ' + refLink(rng(p.lec)) + '.</p>' });
    S.push({ t: '2. Estructura', expr: 'explicativo', pose: 'explain', html: '<p>La lectura se divide en ' + p.aliyot.length + ' aliyot (las partes en que se llama a leer la Torá):</p><ol>' + p.aliyot.map(a => '<li>' + refLink(rng(a)) + '</li>').join('') + '</ol>' });
    let pas = ''; for (const a of p.aliyot.filter((_, i) => i % 3 === 0).slice(0, 3)) pas += await verseBlock(a.b + ' ' + a.s, true);
    S.push({ t: '3. Pasajes principales', expr: 'reflexivo', pose: 'teach', type: 'texto', html: '<p>Así comienzan algunas aliyot:</p>' + pas });
    const ws = await parashaWords(p); ST_WORDS = ws;
    S.push({ t: '4. Palabras hebreas importantes', expr: 'entusiasmado', pose: 'point', type: 'ling', html: '<p>Las palabras con significado más frecuentes en esta porción (según el análisis del texto hebreo):</p><div class="rows">' + ws.slice(0, 8).map(k => '<a class="row" href="#dic-' + k + '"><span class="t"><b>' + esc(D.LX[k][3]) + '</b><span>' + esc(pron(k)) + '</span></span><span class="he" lang="he">' + esc(D.LX[k][0]) + '</span></a>').join('') + '</div>' });
    const rel = (D.BS ? D.BS.temas : []).filter(t => t.refs.some(r => r.startsWith(p.lec.b + ' ') && (() => { const c = +r.split(' ')[1].split(':')[0]; return c >= +p.lec.s.split(':')[0] && c <= +p.lec.e.split(':')[0]; })()));
    S.push({ t: '5. Enseñanzas disponibles', expr: 'reflexivo', pose: 'reflect', type: 'ense', html: '<p>' + esc(p.res) + '</p>' + (p.temas && p.temas.length ? '<p><b>Temas:</b> ' + esc(p.temas.join('; ')) + '.</p>' : '') + (p.per && p.per.length ? '<p><b>Personajes:</b> ' + esc(p.per.join(', ')) + '.</p>' : '') + (rel.length ? '<p><b>En Besorá:</b> ' + rel.map(t => '<a href="#besora-tema-' + t.id + '">' + esc(t.t) + '</a>').join('; ') + '.</p>' : '') });
    let xr = []; try { const X = await B.getJSON('xref/' + p.lec.b + '.json'); xr = (X[p.lec.s] || []).slice(0, 3); } catch (e) { }
    let xh = ''; for (const r of xr) xh += await verseBlock(r, false);
    S.push({ t: '6. Referencias relacionadas', expr: 'explicativo', pose: 'point', type: 'ctx', html: '<p>Haftará: ' + p.haft.map(x => refLink(rng(x))).join(', ') + '.</p>' + (xh ? '<p>Pasajes relacionados con su primer versículo:</p>' + xh : '') });
    const others = D.PAR.filter(x => x.n !== p.n); const sh = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const qs = [{ q: '¿Qué significa el nombre «' + p.tr + '»?', ok: p.sig, opts: sh([p.sig].concat(sh(others).slice(0, 3).map(x => x.sig))) }];
    if (p.per && p.per.length) { const notIn = sh(others.flatMap(x => x.per || []).filter(x => !p.per.includes(x))); qs.push({ q: '¿Cuál de estos personajes aparece en esta parashá?', ok: p.per[0], opts: sh([p.per[0]].concat([...new Set(notIn)].slice(0, 3))) }); }
    if (ws.length >= 4) { const k = ws[0]; qs.push({ q: '¿Qué significa ' + D.LX[k][0] + '?', ok: D.LX[k][3], opts: sh([D.LX[k][3]].concat(ws.slice(1, 4).map(x => D.LX[x][3]))) }); }
    S.push({ t: '7. Preguntas', expr: 'atento', pose: 'idle', quiz: qs });
    S.push({ t: '8. Profundizar', expr: 'celebracion', pose: 'celebrate', html: '<p>¡Kol hakavod! (Muy bien hecho.) Puedes profundizar en cualquier punto:</p><div class="btns"><a class="btn" href="#parasha-' + p.n + '">Estudio de la parashá</a><a class="btn" href="#lectura-' + p.n + '">Leer la porción</a><a class="btn" href="#vocabparasha-' + p.n + '">Hebreo de la parashá</a><button class="btn solid" data-act="st-done" data-n="' + p.n + '">Marcar como estudiada</button></div>' });
    return S;
  }
  let ST_WORDS = [];
  function renderStudy(p) {
    const s = ST.steps[ST.i]; const n = ST.steps.length;
    const quiz = s.quiz ? s.quiz.map((q, qi) => '<div class="st-q"><p><b>' + esc(q.q) + '</b></p><div class="mc-opts">' + q.opts.map((o, j) => { const st = ST.ans[qi]; const cls = st === undefined ? '' : o === q.ok ? ' ok' : st === j ? ' bad' : ''; return '<button class="btn' + cls + '" data-act="st-ans" data-q="' + qi + '" data-j="' + j + '"' + (st !== undefined ? ' disabled' : '') + '>' + esc(o) + '</button>'; }).join('') + '</div>' + (ST.ans[qi] !== undefined ? '<p class="st-fb">' + (q.opts[ST.ans[qi]] === q.ok ? '¡Correcto!' : 'La respuesta correcta es «' + esc(q.ok) + '».') + '</p>' : '') + '</div>').join('') : '';
    B.view().innerHTML = B.top('Estudiemos juntos', { back: 'parasha-' + p.n }) + '<div class="wrap mo-learnv">' +
      '<div class="mo-stage">' + M().fig(s.pose, '', s.expr, { nowasp: s.type === 'ling' || !!s.quiz }) + '<div class="mo-board">' + (s.type === 'ling' || s.quiz ? M().WASP('land', 'mo-letter-wasp') : '') + '<small>' + esc(p.tr) + ' · ' + esc(s.t) + ' (' + (ST.i + 1) + ' de ' + n + ')</small>' + (s.type ? '<span class="mc-type t-' + s.type + '">' + TYPES[s.type] + '</span>' : '') + (s.html || '') + quiz + '</div></div>' +
      '<div class="mo-steps"><button class="btn" data-act="st-step" data-d="-1"' + (ST.i ? '' : ' disabled') + '>Anterior</button><div class="mo-dots">' + ST.steps.map((_, k) => '<i' + (k === ST.i ? ' class="on"' : '') + '></i>').join('') + '</div><button class="btn solid" data-act="st-step" data-d="1"' + (ST.i < n - 1 ? '' : ' disabled') + '>Siguiente</button></div>' +
      '<p class="mo-note">Estudio preparado con el contenido de Beit Hatzirah: datos de la parashá, texto hebreo del Códice de Leningrado, análisis morfológico y referencias cruzadas.</p></div>';
    const st = document.querySelector('.mo-stage'); M().talk(st, true); setTimeout(() => M().talk(st, false), 2200);
  }

  /* ---------- Acciones ---------- */
  Object.assign(EXT.act, {
    'mc-send': () => { const i = document.getElementById('mc-q'); if (i && i.value.trim()) { const q = i.value; i.value = ''; ask(q); } },
    'mc-ask': el => { if (el.dataset.go) return B.go(el.dataset.go); ask(el.dataset.q); },
    'mc-say': el => { const b = el.closest('.mc-b'); if (b) speakES(b.innerText.replace(/Ver fuente en Beit Hatzirah:[\s\S]*/, '').replace(/(Texto bíblico|Traducción|Análisis lingüístico|Contexto|Interpretación|Enseñanza de Beit Hatzirah|Dato de Beit Hatzirah)\n/g, '')); },
    'mc-sayhe': el => { if (EXT.speak) EXT.speak(el.dataset.h); },
    'mc-mode': el => { const p = B.Store.get('moreh', {}) || {}; p.modo = el.dataset.m; B.Store.set('moreh', p); document.querySelectorAll('[data-act=mc-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === p.modo)); B.toast({ ensenanza: 'Modo enseñanza: explicaciones didácticas y preguntas', investigador: 'Modo investigador: análisis profundo con las fuentes consultadas', hebreo: 'Modo hebreo: palabras, raíces y formas', estudio: 'Modo estudio: cada respuesta se guarda como estudio editable', preguntas: 'Modo preguntas y respuestas', comparacion: 'Modo comparación: escribe dos términos con «y»', docente: 'Modo docente: preparo borradores de clases en el Bet Midrash' }[p.modo]); },
    'mem-toggle': () => { const M0 = MEM(); M0.on = !M0.on; B.Store.set('moreh:memoria', M0); B.toast(M0.on ? 'Memoria de estudio activada' : 'Memoria de estudio desactivada'); vMemoria(); },
    'mem-clear': () => { if (!confirm('¿Borrar los temas y preguntas que recordaba el Moreh?')) return; const M0 = MEM(); B.Store.set('moreh:memoria', { on: M0.on, temas: [], pendientes: [] }); B.toast('Memoria borrada'); vMemoria(); },
    'mc-lvl': el => { const p = B.Store.get('moreh', {}) || {}; p.nivel = el.dataset.l; B.Store.set('moreh', p); document.querySelectorAll('[data-act=mc-lvl]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === p.nivel)); B.toast('Nivel ' + p.nivel + ': adaptaré la profundidad de mis respuestas'); },
    'mc-unfav': el => { const F = B.Store.get('moreh:fav', []) || []; F.splice(+el.dataset.i, 1); B.Store.set('moreh:fav', F); vGuardadas(); },
    'mc-copy': async el => { const m = el.closest('.mc-b'); const t = m ? m.innerText.replace(/\n?(🔊 Escuchar|🔊 En hebreo|Copiar|☆ Guardar|★ Guardada|Compartir|Profundizar)\n?/g, '\n').trim() : ''; try { await navigator.clipboard.writeText(t + '\n\n— Moreh Gabriel ben Eliyah · Beit Hatzirah'); B.toast('Respuesta copiada'); } catch (e) { B.toast('No se pudo copiar en este navegador'); } },
    'mc-fav': el => { const m = el.closest('.mc-msg'); const prev = m && m.previousElementSibling; const q = prev && prev.classList.contains('u') ? prev.innerText.trim() : ''; const F = B.Store.get('moreh:fav', []) || []; const html = m.querySelector('.mc-b').innerHTML; F.unshift({ q, html, t: Date.now() }); B.Store.set('moreh:fav', F.slice(0, 100)); el.textContent = '★ Guardada'; el.disabled = true; B.toast('Guardada en «Respuestas guardadas» del Moreh'); },
    'mc-share': async el => { const m = el.closest('.mc-b'); const t = (m ? m.innerText.replace(/\n?(🔊 Escuchar|🔊 En hebreo|Copiar|☆ Guardar|★ Guardada|Compartir|Profundizar)\n?/g, '\n').trim() : '').slice(0, 3500) + '\n\n— Moreh Gabriel ben Eliyah · Beit Hatzirah'; if (navigator.share) { try { await navigator.share({ title: 'Estudio con el Moreh', text: t }); } catch (e) { } } else { try { await navigator.clipboard.writeText(t); B.toast('Copiado para compartir'); } catch (e) { } } },
    'mc-confirm': el => {
      const d = el.dataset.do; el.parentNode.querySelectorAll('button').forEach(b => b.disabled = true);
      if (d === 'save') { const L = D.LX[el.dataset.k]; if (EXT.saveWord) EXT.saveWord({ id: 'lx-' + el.dataset.k, he: L[0], tr: pron(el.dataset.k), es: BH_glosa(L) }); B.toast('Palabra guardada en tus palabras para repasar'); }
      else if (d === 'studied') { const s = B.Store.get('studied', {}) || {}; s[el.dataset.n] = Date.now(); B.Store.set('studied', s); B.toast('Parashá marcada como estudiada'); }
      else B.toast('De acuerdo, no hice ningún cambio');
    },
    'mc-clear': () => { saveHist([]); CH.last = null; vChat(); },
    'mc-quiz': el => {
      const Q = CH.quiz; if (!Q) return; const q = Q.qs[Q.i]; const chosen = q.opts[+el.dataset.j]; const ok = chosen === q.ok; const head = document.querySelector('.mc-head');
      el.parentNode.querySelectorAll('button').forEach(b => { b.disabled = true; if (b.textContent === q.ok) b.classList.add('ok'); }); if (!ok) el.classList.add('bad');
      if (ok) { Q.score++; M().expr(head, 'celebracion'); head.classList.add('w-party'); setTimeout(() => head.classList.remove('w-party'), 1400); }
      else { CH.lastWrong = { he: q.he, tr: q.tr, ok: q.ok, chosen, k: q.k }; M().expr(head, 'comprensivo'); }
      const log = document.getElementById('mc-log'); const fb = ok ? '<p>¡Correcto! <b class="he" lang="he">' + esc(q.he) + '</b> significa «' + esc(q.ok) + '».</p>' : '<p>No exactamente. <b class="he" lang="he">' + esc(q.he) + '</b> significa «' + esc(q.ok) + '», no «' + esc(chosen) + '».</p><div class="mc-follow"><button class="chip" data-act="mc-ask" data-q="explícame por qué mi respuesta está equivocada">¿Por qué?</button></div>';
      Q.i++; const next = Q.i < Q.qs.length ? quizMsg(Q) : { expr: Q.score >= Q.qs.length - 1 ? 'celebracion' : 'comprensivo', blocks: [blk('dato', '<p>Resultado: ' + Q.score + ' de ' + Q.qs.length + '. ' + (Q.score >= Q.qs.length - 1 ? '¡Kol hakavod! (Muy bien hecho.)' : 'Repasa estas palabras y vuelve a intentarlo.') + '</p>')], follow: [['Otra ronda', 'hazme preguntas']] };
      const html = fb + render(next); const H = hist(); H.push({ w: 'm', h: html }); saveHist(H);
      log.insertAdjacentHTML('beforeend', bubble('m', html)); log.lastElementChild.scrollIntoView({ block: 'start', behavior: 'smooth' });
      if (Q.i >= Q.qs.length && Q.score >= Q.qs.length - 1 && M().celebrate) M().celebrate('Respondiste ' + Q.score + ' de ' + Q.qs.length + ' correctamente. ¡Kol hakavod! (Muy bien hecho.)');
    },
    'st-step': el => { ST.i = Math.max(0, Math.min(ST.steps.length - 1, ST.i + +el.dataset.d)); renderStudy(D.PAR.find(x => x.n === ST.n)); window.scrollTo({ top: 0, behavior: 'smooth' }); },
    'st-ans': el => { const qi = +el.dataset.q, j = +el.dataset.j; ST.ans[qi] = j; const q = ST.steps[ST.i].quiz[qi]; renderStudy(D.PAR.find(x => x.n === ST.n)); const st = document.querySelector('.mo-stage'); if (q.opts[j] === q.ok) { M().expr(st, 'celebracion'); st.classList.add('w-party'); } else M().expr(st, 'comprensivo'); },
    'st-done': el => { const s = B.Store.get('studied', {}) || {}; s[el.dataset.n] = Date.now(); B.Store.set('studied', s); M().celebrate('Parashá estudiada. ¡Kol hakavod! (Muy bien hecho.)'); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'mc-q') { e.preventDefault(); const q = e.target.value; e.target.value = ''; ask(q); } });
  Object.assign(EXT.routes, { moreh: vChat, estudiemos: vEstudiemos, 'moreh-guardadas': vGuardadas, 'moreh-memoria': vMemoria }); EXT.tabs['moreh-guardadas'] = ''; EXT.tabs['moreh-memoria'] = '';
  EXT.tabs.moreh = ''; EXT.tabs.estudiemos = '';
  EXT.morehChat = { respond: q => respond(q), validar };
  const prevLeave = EXT.leave;
  EXT.leave = () => { if (prevLeave) prevLeave(); if (!/^#moreh$/.test(location.hash)) CH.from = location.hash; if (window.speechSynthesis && !/^#moreh/.test(location.hash)) speechSynthesis.cancel(); };
})();
