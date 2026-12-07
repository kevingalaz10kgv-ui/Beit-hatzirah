/* BEIT HATZIRAH — El mundo de las Escrituras: Mishkán y Beit Hamikdash, genealogías, enciclopedia y recorridos.
   Datos: data/mishkan.json, genealogias.json, enciclopedia.json, recorridos.json. El hebreo de cada nombre y
   palabra proviene del léxico del texto bíblico; las apariciones y la concordancia se calculan del texto.
   Las medidas originales se dan en codos; las conversiones son aproximadas. No se incluyen imágenes sin licencia. */
(function () {
  'use strict';
  const EXT = window.BH_EXT;
  let B = null;
  const prevInit = EXT.init;
  EXT.init = api => { if (prevInit) prevInit(api); B = api; };
  const esc = s => B.esc(s);
  const D = {};
  // contenido corregido localmente (Administración) tiene prioridad sobre el archivo publicado
  async function load(f) { if (!D[f]) { const o = B.Store.get('override:' + f, null); D[f] = o || await B.getJSON(f); } return D[f]; }
  const refA = r => '<a href="#mikra-' + r.replace(' ', '-').replace(':', '-') + '">' + esc(B.refLabel(r)) + '</a>';
  const N = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const tools = (type, route, title, extra) => '<div class="btns" style="margin:12px 0"><button class="btn" data-act="mu-save" data-ty="' + type + '" data-r="' + route + '" data-t="' + esc(title) + '">Guardar en el cuaderno</button><button class="btn" data-act="mu-class" data-r="' + route + '" data-t="' + esc(title) + '">Añadir a una clase</button><button class="btn" data-act="bb-ask" data-q="' + esc(extra || ('¿Qué es ' + title + '?')) + '">Preguntar al Moreh</button></div>';
  const noImg = t => '<div class="arq-img"><span>' + esc(t || 'Imagen pendiente: se incorporará solo con procedencia y licencia verificadas, identificada como fotografía, ilustración o reconstrucción.') + '</span></div>';

  /* ================= MISHKÁN Y BEIT HAMIKDASH ================= */
  async function vMishkan() {
    const M = await load('mishkan.json'); const G = g => M.elementos.filter(e => e.grupo === g);
    B.view().innerHTML = B.top('Mishkán y Beit Hamikdash', { back: 'menu' }) + '<div class="wrap mi"><section class="sf-hero"><h2 class="he" lang="he">מִשְׁכָּן וּבֵית הַמִּקְדָּשׁ</h2><p class="sf-sub">El Tabernáculo y los Templos de Jerusalén</p><p class="sf-lead">Estudio de las descripciones bíblicas: estructura, objetos, medidas, materiales, sacerdocio y servicio. Lo que el texto describe se distingue de las reconstrucciones.</p></section>' +
      '<div class="sf-tools"><a class="pl-tool" href="#mishkan-plano"><b>Plano interactivo del Mishkán</b><small>A escala, según Shemot 25–27</small></a><a class="pl-tool" href="#mishkan-vestiduras"><b>Sacerdocio y vestiduras</b><small>Kohen y Kohen Gadol</small></a><a class="pl-tool" href="#mishkan-templos"><b>Beit Hamikdash</b><small>Primer y Segundo Templo</small></a><a class="pl-tool" href="#mishkan-servicio"><b>Servicio y festividades</b><small>Shabat, moedim y Yom Kipur</small></a></div>' +
      '<div class="group-title"><h3>Objetos y estructura del Mishkán</h3></div><div class="rows">' + G('Mishkán').map(eRow).join('') + '</div></div>';
  }
  const eRow = e => '<a class="row" href="#mishkan-e-' + e.id + '"><span class="t"><b>' + esc(e.es) + '</b><span>' + esc(e.medidas) + '</span></span><span class="he" lang="he">' + esc(e.he) + '</span></a>';
  async function vElemento(id) {
    const M = await load('mishkan.json'); const e = M.elementos.find(x => x.id === id); if (!e) return B.go('mishkan');
    B.view().innerHTML = B.top(esc(e.es), { back: e.grupo === 'Vestiduras' ? 'mishkan-vestiduras' : /Templo/.test(e.grupo) ? 'mishkan-templos' : 'mishkan' }) + '<div class="wrap mi"><section class="sf-hero small"><h2 class="he" lang="he">' + esc(e.he) + '</h2><p class="sf-sub">' + esc(e.es) + '</p><p class="sf-type">' + esc(e.grupo) + '</p></section>' +
      (e.grupo === 'Mishkán' ? '<div class="btns"><a class="btn" href="#mishkan-plano-' + e.id + '">Ver en el plano</a></div>' : noImg('Representación visual pendiente: solo se incorporarán reconstrucciones identificadas como tales y con licencia.')) +
      '<section class="sf-sec"><dl class="sf-dl"><dt>Descripción</dt><dd>' + esc(e.desc) + '</dd><dt>Materiales</dt><dd>' + esc(e.mat) + '</dd><dt>Medidas (texto bíblico)</dt><dd>' + esc(e.medidas) + '</dd><dt>Función</dt><dd>' + esc(e.funcion) + '</dd><dt>Ubicación</dt><dd>' + esc(e.ubic) + '</dd></dl><p class="mk-small">Conversión aproximada: 1 codo ≈ 44,5 a 52,5 cm, según se trate del codo común o del codo largo; el texto no fija su equivalencia.</p></section>' +
      (e.nota ? '<section class="sf-sec"><h3>Reconstrucción e interpretación</h3><p>' + esc(e.nota) + '</p></section>' : '') +
      '<section class="sf-sec"><h3>Referencias</h3><p>' + e.refs.map(refA).join(' · ') + '</p><p><a href="#dic-' + e.k + '">La palabra <span class="he" lang="he">' + esc(e.he) + '</span> en el Laboratorio</a></p></section>' + tools('elemento', 'mishkan-e-' + e.id, e.es) + '</div>';
  }
  // plano a escala (1 unidad = 1 codo) basado en Shemot 26–27; el interior de la tienda es la reconstrucción habitual
  const PLAN = { atrio: [0, 0, 100, 50], tienda: [60, 20, 30, 10], santisimo: [80, 20, 10, 10], arca: [84, 24.25, 2.5, 1.5], mesa: [68, 21.5, 2, 1], menora: [68, 27.5, 1.5, 1.5], 'altar-incienso': [77.5, 24.5, 1, 1], parojet: [79.7, 20, .6, 10], altar: [20, 22.5, 5, 5], lavacro: [40, 24, 2, 2], puerta: [0, 15, 1.2, 20] };
  let PV = null;
  async function vPlano(sel) {
    const M = await load('mishkan.json'); PV = PV || { s: 1, r: 0, x: 0, y: 0 };
    const name = id => (M.elementos.find(e => e.id === id) || {}).es || id;
    const rect = (id, cls) => { const [x, y, w, h] = PLAN[id]; return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" class="mi-' + cls + (sel === id ? ' sel' : '') + '" data-act="mi-pick" data-id="' + id + '"><title>' + esc(name(id)) + '</title></rect>'; };
    const svg = '<svg id="mi-svg" viewBox="-6 -6 112 62" role="img" aria-label="Plano del Mishkán"><g id="mi-g" transform="' + pvT() + '">' +
      rect('atrio', 'atrio') + rect('puerta', 'puerta') + rect('altar', 'obj') + rect('lavacro', 'obj') + '<rect x="60" y="20" width="30" height="10" class="mi-tienda"><title>Lugar Santo y Lugar Santísimo</title></rect>' + rect('santisimo', 'santo') + rect('parojet', 'parojet') + rect('arca', 'oro') + rect('mesa', 'oro') + rect('menora', 'oro') + rect('altar-incienso', 'oro') +
      '<text x="50" y="-1.5" class="mi-lbl">Oeste ←  → Este (entrada a la derecha en el texto: el atrio se abre al oriente)</text><text x="22.5" y="31" class="mi-lbl">Altar</text><text x="41" y="29" class="mi-lbl">Lavacro</text><text x="70" y="32.5" class="mi-lbl">Lugar Santo</text><text x="85" y="32.5" class="mi-lbl">Santísimo</text><text x="3" y="38" class="mi-lbl">Puerta</text></g></svg>';
    B.view().innerHTML = B.top('Plano del Mishkán', { back: 'mishkan' }) + '<div class="wrap mi"><p style="margin-top:12px">Vista desde arriba, a escala (1 cuadro = 1 codo). Toca un objeto para ver su ficha. Atrio de 100 × 50 codos (Shemot 27:18); la tienda de 30 × 10 codos y el Lugar Santísimo de 10 × 10 son la reconstrucción habitual deducida de las tablas (Shemot 26).</p><div class="mi-ctrl"><button class="btn" data-act="mi-z" data-d="1" aria-label="Acercar">＋</button><button class="btn" data-act="mi-z" data-d="-1" aria-label="Alejar">－</button><button class="btn" data-act="mi-rot" aria-label="Girar la vista 90 grados">⟳ Girar</button><button class="btn" data-act="mi-mv" data-x="-10" data-y="0" aria-label="Mover a la izquierda">←</button><button class="btn" data-act="mi-mv" data-x="10" data-y="0" aria-label="Mover a la derecha">→</button><button class="btn" data-act="mi-mv" data-x="0" data-y="-8" aria-label="Mover hacia arriba">↑</button><button class="btn" data-act="mi-mv" data-x="0" data-y="8" aria-label="Mover hacia abajo">↓</button><button class="btn" data-act="mi-reset">Restablecer</button></div><div class="map-wrap mi-wrap">' + svg + '</div><div id="mi-info">' + (sel ? await infoMini(sel) : '<p class="muted">Selecciona un objeto.</p>') + '</div><p class="mk-small">Representación 2D interactiva. No es un modelo 3D: la app todavía no incluye un modelo tridimensional verificado.</p></div>';
  }
  const pvT = () => 'translate(' + (50 + PV.x) + ' ' + (25 + PV.y) + ') rotate(' + PV.r + ') scale(' + PV.s + ') translate(-50 -25)';
  async function infoMini(id) { const M = await load('mishkan.json'); const e = M.elementos.find(x => x.id === id); if (!e) return ''; return '<div class="mk-card"><p><b>' + esc(e.es) + '</b> · <span class="he" lang="he">' + esc(e.he) + '</span></p><p>' + esc(e.medidas) + ' · ' + esc(e.mat) + '</p><p>' + esc(e.funcion) + '</p><p>' + e.refs.slice(0, 2).map(refA).join(' · ') + ' · <a href="#mishkan-e-' + e.id + '">Ficha completa</a></p></div>'; }
  async function vGrupo(g, title, intro) {
    const M = await load('mishkan.json'); const L = M.elementos.filter(e => g.includes(e.grupo));
    B.view().innerHTML = B.top(title, { back: 'mishkan' }) + '<div class="wrap mi"><p style="margin-top:12px">' + intro + '</p><div class="rows">' + L.map(eRow).join('') + '</div></div>';
  }
  function vServicio() {
    const S = [['Servicio diario', 'Ofrenda continua (tamid) de la mañana y de la tarde, encendido de la Menorá y quema del incienso.', ['NUM 28:3', 'EXO 27:20', 'EXO 30:7']], ['Shabat', 'Ofrenda adicional de Shabat y renovación de los panes de la presencia.', ['NUM 28:9', 'LEV 24:8']], ['Pésaj y Matzot', 'Sacrificio de Pésaj y ofrendas de los siete días.', ['EXO 12:6', 'NUM 28:16', 'DEU 16:2']], ['Shavuot', 'Dos panes de las primicias del trigo.', ['LEV 23:17', 'NUM 28:26']], ['Yom Teruá', 'Día de toque de shofar y ofrendas.', ['NUM 29:1']], ['Yom Kipur', 'El Kohen Gadol entra en el Lugar Santísimo una vez al año; los dos machos cabríos.', ['LEV 16:2', 'LEV 16:8', 'LEV 16:34']], ['Sucot', 'Ofrendas durante siete días, decrecientes en número de novillos.', ['NUM 29:12', 'LEV 23:40']]];
    B.view().innerHTML = B.top('Servicio y festividades', { back: 'mishkan' }) + '<div class="wrap mi"><p style="margin-top:12px">Instrucciones del texto bíblico. Las prácticas desarrolladas después (por ejemplo, las ceremonias que describe la Mishná en la época del Segundo Templo) son tradición histórica, no instrucciones explícitas de la Torá.</p>' + S.map(([t, d, r]) => '<section class="sf-sec"><h3>' + t + '</h3><p>' + d + '</p><p>' + r.map(refA).join(' · ') + '</p></section>').join('') + '<div class="btns"><a class="btn" href="#calendario">Calendario de las festividades</a></div></div>';
  }

  /* ================= GENEALOGÍAS ================= */
  let GD = null;
  async function gdata() { if (!GD) { const G = await load('genealogias.json'); const by = {}; G.personas.forEach(p => { by[p.id] = Object.assign({ hijos: [] }, p); }); G.personas.forEach(p => { [p.padre, p.madre].filter(Boolean).forEach(x => { if (by[x] && !by[x].hijos.includes(p.id)) by[x].hijos.push(p.id); }); }); GD = { G, by }; } return GD; }
  async function vGen(p) {
    const { G, by } = await gdata(); const q = p && p[1] === 'buscar' ? decodeURIComponent(p.slice(2).join('-')) : '';
    const hits = q ? G.personas.filter(x => N(x.es).includes(N(q).split(' ')[0])) : [];
    B.view().innerHTML = B.top('Genealogías', { back: 'menu' }) + '<div class="wrap ge"><p class="he cq-he" lang="he">יוּחֲסִין</p><p>Árboles familiares de las Escrituras con los nombres hebreos del texto, las referencias de cada relación y las genealogías paralelas sin armonizar.</p>' +
      '<div class="field">' + B.ic('search') + '<input id="ge-q" type="search" placeholder="Buscar un nombre" value="' + esc(q) + '"></div><div id="ge-res">' + (hits.length ? '<div class="rows">' + hits.map(gRow).join('') + '</div>' : q ? '<p class="muted">No hay una ficha con ese nombre en las genealogías.</p>' : '') + '</div>' +
      '<div class="group-title"><h3>Árboles</h3></div><div class="rows">' + G.grupos.map(g => '<a class="row" href="#genealogias-arbol-' + g.raiz + '"><span class="t"><b>' + esc(g.t) + '</b><span>' + esc(g.ref) + '</span></span><span class="he" lang="he">' + esc(by[g.raiz].he) + '</span></a>').join('') + '</div>' +
      '<div class="group-title"><h3>Genealogías paralelas</h3></div><div class="rows">' + G.comparaciones.map((c, i) => '<a class="row" href="#genealogias-comparar-' + i + '"><span class="t"><b>' + esc(c.t) + '</b><span>' + esc(B.refLabel(c.a)) + ' y ' + esc(B.refLabel(c.b)) + '</span></span></a>').join('') + '</div>' +
      '<div class="group-title"><h3>Las doce tribus</h3></div><div class="ge-tribus">' + by.yaakov.hijos.filter(h => h !== 'dina').map(h => { const x = by[h]; return '<a href="#genealogias-p-' + h + '"><span class="he" lang="he">' + esc(x.he) + '</span><b>' + esc(x.es) + '</b><small>hijo de ' + esc(by[x.madre].es) + '</small></a>'; }).join('') + '</div><p class="mk-small">En las listas de las tribus, Leví no recibe territorio y Yosef se divide en Efráyim y Menashé (Bamidbar 26; Yehoshúa 13–19).</p></div>';
  }
  const gRow = x => '<a class="row" href="#genealogias-p-' + x.id + '"><span class="t"><b>' + esc(x.es) + '</b><span>' + esc(x.refs.map(r => B.refLabel(r)).slice(0, 2).join(', ')) + '</span></span><span class="he" lang="he">' + esc(x.he) + '</span></a>';
  async function vArbol(root) {
    const { by } = await gdata(); const z = B.Store.get('ge:zoom', 1);
    const node = (id, depth, seen) => { const x = by[id]; if (!x || seen.has(id)) return ''; seen.add(id); const kids = x.hijos.filter(k => by[k]); const sp = (x.conyuges || []).map(c => by[c]).filter(Boolean);
      return '<li><div class="ge-n"><a href="#genealogias-p-' + id + '"><span class="he" lang="he">' + esc(x.he) + '</span> <b>' + esc(x.es) + '</b></a>' + (sp.length ? '<small class="ge-sp">⚭ ' + sp.map(s => esc(s.es)).join(', ') + '</small>' : '') + '</div>' + (kids.length ? '<details' + (depth < 2 ? ' open' : '') + '><summary>' + kids.length + ' hijo' + (kids.length > 1 ? 's' : '') + '</summary><ul>' + kids.map(k => node(k, depth + 1, seen)).join('') + '</ul></details>' : '') + '</li>'; };
    B.view().innerHTML = B.top('Árbol genealógico', { back: 'genealogias' }) + '<div class="wrap ge"><p style="margin-top:12px">Desde <b>' + esc(by[root].es) + '</b>. Toca un nombre para ver su ficha; abre o cierra cada rama. La línea une a cada persona con los hijos que el texto le atribuye; ⚭ indica matrimonio.</p><div class="mi-ctrl"><button class="btn" data-act="ge-z" data-d="1">＋</button><button class="btn" data-act="ge-z" data-d="-1">－</button><button class="btn" data-act="ge-all">Abrir todas las ramas</button></div><div class="ge-scroll"><ul class="ge-tree" style="font-size:' + z + 'em">' + node(root, 0, new Set()) + '</ul></div></div>';
  }
  async function vPersona(id) {
    const { by } = await gdata(); const x = by[id]; if (!x) return B.go('genealogias'); let L = null; try { L = await B.getJSON('lexico.json'); } catch (e) { }
    const link = i => by[i] ? '<a href="#genealogias-p-' + i + '">' + esc(by[i].es) + '</a>' : '';
    const sib = x.padre ? (by[x.padre].hijos || []).filter(h => h !== id) : x.madre ? (by[x.madre].hijos || []).filter(h => h !== id) : [];
    const line = []; let c = x; while (c && c.padre && line.length < 80) { line.unshift(c.padre); c = by[c.padre]; }
    const gen = line[0] === 'adam' ? line.length + 1 : null;
    B.view().innerHTML = B.top(esc(x.es), { back: 'genealogias' }) + '<div class="wrap ge"><section class="sf-hero small"><h2 class="he" lang="he">' + esc(x.he) + '</h2><p class="sf-sub">' + esc(x.es) + '</p>' + (gen ? '<p class="sf-type">Generación ' + gen + ' desde Adam según las genealogías del texto</p>' : '') + '</section>' +
      '<section class="sf-sec"><dl class="sf-dl"><dt>Padre</dt><dd>' + (link(x.padre) || '<span class="muted">El texto no lo indica en estas genealogías</span>') + '</dd><dt>Madre</dt><dd>' + (link(x.madre) || '<span class="muted">No indicada</span>') + '</dd><dt>Cónyuges</dt><dd>' + ((x.conyuges || []).map(link).join(', ') || '<span class="muted">No indicados</span>') + '</dd><dt>Hijos</dt><dd>' + (x.hijos.map(link).join(', ') || '<span class="muted">No registrados aquí</span>') + '</dd><dt>Hermanos</dt><dd>' + (sib.map(link).join(', ') || '—') + '</dd></dl>' + (x.nota ? '<p class="muted">' + esc(x.nota) + '</p>' : '') + '</section>' +
      (line.length ? '<section class="sf-sec"><h3>Línea de ascendencia</h3><p class="ge-line">' + line.concat(id).map(i => i === id ? '<b>' + esc(by[i].es) + '</b>' : link(i)).join(' → ') + '</p></section>' : '') +
      '<section class="sf-sec"><h3>Referencias</h3><p>' + x.refs.map(refA).join(' · ') + '</p>' + (L && L[x.k] ? '<p><a href="#dic-' + x.k + '">El nombre <span class="he" lang="he">' + esc(x.he) + '</span> en el diccionario</a> · ' + L[x.k][5] + ' apariciones de este nombre en el Tanaj</p>' : '') + '<p class="mk-small">Los datos de cada ficha son los explícitos en las referencias. Las fechas, edades o lugares que el texto no da no se agregan.</p></section>' +
      '<div class="btns"><a class="btn" href="#genealogias-arbol-' + id + '">Ver su descendencia</a></div>' + tools('persona', 'genealogias-p-' + id, x.es, '¿Quién fue ' + x.es.split(' (')[0] + '?') + '</div>';
  }
  async function vComparar(i) {
    const { G } = await gdata(); const c = G.comparaciones[i]; if (!c) return B.go('genealogias');
    const txt = async r => { const [b, cv] = r.split(' '); const [ch, vs] = cv.split(':'); const [a, z] = vs.split('-').map(Number); const d = await B.getBookV(b); const out = []; for (let v = a; v <= (z || a); v++) { const cell = d.c[+ch - 1][v - 1]; if (cell) out.push('<p><sup>' + v + '</sup> ' + esc(B.es(cell[0] || '')) + '</p>'); } return out.join(''); };
    const [A1, B1] = await Promise.all([txt(c.a), txt(c.b)]);
    B.view().innerHTML = B.top(esc(c.t), { back: 'genealogias' }) + '<div class="wrap ge"><section class="sf-sec"><h3>Comparación</h3><p>' + esc(c.nota) + '</p><p class="mk-small">Las listas se muestran tal como están en el texto, sin modificar nombres ni eliminar diferencias.</p></section><div class="ge-cmp"><section class="sf-sec"><h3>' + esc(B.refLabel(c.a)) + '</h3>' + A1 + '</section><section class="sf-sec"><h3>' + esc(B.refLabel(c.b)) + '</h3>' + B1 + '</section></div></div>';
  }

  /* ================= ENCICLOPEDIA ================= */
  async function vEnc(p) {
    const E = await load('enciclopedia.json'); const cats = [...new Set(E.entradas.map(e => e.cat))]; const cat = p[1] === 'cat' ? decodeURIComponent(p.slice(2).join('-')) : '';
    const L = cat ? E.entradas.filter(e => e.cat === cat) : E.entradas;
    B.view().innerHTML = B.top('Enciclopedia del mundo bíblico', { back: 'menu' }) + '<div class="wrap en"><p style="margin-top:12px">Animales, plantas, alimentos, minerales, vestimentas, objetos, instrumentos, medidas y símbolos, con su palabra hebrea, sus apariciones reales en el texto y las identificaciones discutidas.</p><div class="field">' + B.ic('search') + '<input id="en-q" type="search" placeholder="Buscar: olivo, león, oro, luz…"></div>' +
      '<div class="chips"><a class="chip" href="#enciclopedia" aria-pressed="' + !cat + '">Todas (' + E.entradas.length + ')</a>' + cats.map(c => '<a class="chip" href="#enciclopedia-cat-' + encodeURIComponent(c) + '" aria-pressed="' + (cat === c) + '">' + esc(c) + '</a>').join('') + '</div><div class="rows" id="en-list">' + L.map(enRow).join('') + '</div></div>';
  }
  const enRow = e => '<a class="row" href="#enciclopedia-e-' + e.id + '" data-n="' + esc(N(e.es + ' ' + e.ident + ' ' + e.cat)) + '"><span class="t"><b>' + esc(e.es) + '</b><span>' + esc(e.cat) + '</span></span><span class="he" lang="he">' + esc(e.he) + '</span></a>';
  async function vEntrada(id) {
    const E = await load('enciclopedia.json'); const e = E.entradas.find(x => x.id === id); if (!e) return B.go('enciclopedia'); let L = null, DI = null; try { [L, DI] = await Promise.all([B.getJSON('lexico.json'), B.getJSON('indices/distribucion.json')]); } catch (er) { }
    const txt = await Promise.all(e.refs.map(async r => { const [b, cv] = r.split(' '); const [c, v] = cv.split(':').map(Number); try { const d = await B.getBookV(b); const cell = d.c[c - 1][v - 1]; return '<div class="mk-x">' + refA(r) + (cell[1] && cell[1] !== '^' ? '<p class="he" lang="he" dir="rtl">' + esc(B.heb(cell[1]).replace(/[\u0591-\u05AF]/g, '')) + '</p>' : '') + '<p>' + esc(B.es(cell[0] || '')) + '</p></div>'; } catch (er) { return ''; } }));
    const dist = DI && DI[e.k] ? DI[e.k].slice().sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => esc(B.BOOKS[x[0]].tr) + ' (' + x[1] + ')').join(', ') : '';
    B.view().innerHTML = B.top(esc(e.es), { back: 'enciclopedia' }) + '<div class="wrap en"><section class="sf-hero small"><h2 class="he" lang="he">' + esc(e.he) + '</h2><p class="sf-sub">' + esc(e.es) + '</p><p class="sf-type">' + esc(e.cat) + '</p></section>' + noImg() +
      '<section class="sf-sec"><dl class="sf-dl"><dt>Identificación</dt><dd>' + esc(e.ident) + '</dd><dt>Uso y contexto</dt><dd>' + esc(e.uso) + '</dd>' + (e.simb && e.simb !== '—' ? '<dt>En los textos</dt><dd>' + esc(e.simb) + '</dd>' : '') + '</dl><p class="mk-small">Los sentidos figurados se indican con su pasaje: un mismo elemento puede tener significados distintos según el contexto.</p></section>' +
      '<section class="sf-sec"><h3>Apariciones en las Escrituras</h3>' + (L && L[e.k] ? '<p>La palabra <a href="#dic-' + e.k + '" class="he" lang="he">' + esc(L[e.k][0]) + '</a> aparece <b>' + L[e.k][5] + '</b> veces en el Tanaj' + (dist ? '; sobre todo en ' + dist : '') + '. <a href="#concordancia-' + e.k + '">Ver todas las apariciones</a></p>' : '') + txt.join('') + '</section>' + tools('elemento', 'enciclopedia-e-' + e.id, e.es) + '</div>';
  }
  document.addEventListener('input', e => { if (e.target.id !== 'en-q') return; const q = N(e.target.value); document.querySelectorAll('#en-list .row').forEach(r => { r.hidden = q && !r.dataset.n.includes(q); }); });

  /* ================= RECORRIDOS ================= */
  const hav = (a, b) => { const R = 6371, r = x => x * Math.PI / 180; const dLat = r(b.lat - a.lat), dLon = r(b.lon - a.lon); const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLon / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
  const CERT = { segura: 'Identificación segura', probable: 'Identificación probable', tradicion: 'Identificación tradicional', incierta: 'Ubicación incierta', region: 'Región aproximada' };
  function mapSVG(lugares, ruta, sel) {
    const pts = (ruta ? ruta.paradas.map(id => lugares.find(l => l.id === id)) : lugares).filter(Boolean);
    let [a, b, c, d] = [Math.min(...pts.map(p => p.lat)), Math.max(...pts.map(p => p.lat)), Math.min(...pts.map(p => p.lon)), Math.max(...pts.map(p => p.lon))];
    const pad = Math.max(.6, (b - a) * .15, (d - c) * .1); a -= pad; b += pad; c -= pad; d += pad; const W = 600, H = Math.max(320, Math.min(620, W * (b - a) / (d - c) * 1.15));
    const x = lon => (lon - c) / (d - c) * W, y = lat => H - (lat - a) / (b - a) * H; const path = ps => ps.map((q, i) => (i ? 'L' : 'M') + x(q[1]).toFixed(1) + ' ' + y(q[0]).toFixed(1)).join(' ');
    const LN = (EXT.mapaBase || {}).LINES || {};
    const base = '<rect width="' + W + '" height="' + H + '" class="map-land"/>' + (LN.costa ? '<path d="' + path(LN.costa) + '" class="map-coast"/>' : '') + ['nilo', 'jordan', 'eufrates', 'tigris'].filter(k => LN[k]).map(k => '<path d="' + path(LN[k]) + '" class="map-river"/>').join('');
    const line = ruta ? '<path d="' + path(pts.map(p => [p.lat, p.lon])) + '" class="rc-route"/>' : '';
    const dots = (ruta ? pts.filter((p, i, A) => A.findIndex(q => q.id === p.id) === i) : pts).map(p => '<g class="map-pt' + (sel === p.id ? ' sel' : '') + (p.certeza === 'incierta' ? ' unc' : '') + '" data-act="rc-pt" data-id="' + p.id + '"><circle cx="' + x(p.lon).toFixed(1) + '" cy="' + y(p.lat).toFixed(1) + '" r="' + (sel === p.id ? 7 : 5) + '"/><text x="' + (x(p.lon) + 7).toFixed(1) + '" y="' + (y(p.lat) + 4).toFixed(1) + '">' + esc(p.es.split(' (')[0]) + '</text></g>').join('');
    return '<div class="map-wrap rc-wrap"><svg id="rc-svg" viewBox="0 0 ' + W + ' ' + Math.round(H) + '" role="img" aria-label="Mapa">' + base + line + dots + '</svg></div><p class="mk-small">Mapa esquemático con coordenadas reales aproximadas; costas y ríos simplificados. Los círculos huecos marcan ubicaciones inciertas. No se trazan fronteras modernas.</p>';
  }
  async function vRec(p) {
    const R = await load('recorridos.json'); const pr = B.Store.get('rc:prog', {}) || {};
    B.view().innerHTML = B.top('Recorridos bíblicos', { back: 'menu' }) + '<div class="wrap rc"><p class="he cq-he" lang="he">מַסָּעוֹת</p><p>Rutas de las Escrituras parada por parada, con sus pasajes, distancias aproximadas y la certeza de cada identificación.</p><div class="field">' + B.ic('search') + '<input id="rc-q" type="search" placeholder="Buscar un lugar"></div><div id="rc-res"></div>' +
      '<div class="rows">' + R.rutas.map(r => { const tot = r.paradas.slice(1).reduce((t, id, i) => t + hav(R.lugares.find(l => l.id === r.paradas[i]), R.lugares.find(l => l.id === id)), 0); return '<a class="row" href="#recorridos-r-' + r.id + '"><span class="t"><b>' + esc(r.t) + '</b><span>' + r.paradas.length + ' paradas · unos ' + Math.round(tot / 10) * 10 + ' km en línea recta' + (pr[r.id] ? ' · avance ' + pr[r.id] + '/' + r.paradas.length : '') + '</span></span></a>'; }).join('') + '</div>' +
      '<div class="btns" style="margin:12px 0"><a class="btn" href="#recorridos-mapa">Mapa de todos los lugares</a><a class="btn" href="#recorridos-ejercicio">Ejercicio: ordenar un recorrido</a><a class="btn" href="#mapa-biblico">Mapa con regiones</a></div></div>';
  }
  async function vRuta(id, step) {
    const R = await load('recorridos.json'); const r = R.rutas.find(x => x.id === id); if (!r) return B.go('recorridos'); step = Math.max(0, Math.min(r.paradas.length - 1, step || 0));
    const lg = i => R.lugares.find(l => l.id === r.paradas[i]); const cur = lg(step); const ref = r.refs[cur.id];
    let txt = ''; if (ref) { const [b, cv] = ref.split(' '); const [c, v] = cv.split(':').map(Number); try { txt = B.es((await B.getBookV(b)).c[c - 1][v - 1][0] || ''); } catch (e) { } }
    const pr = B.Store.get('rc:prog', {}) || {}; if ((pr[id] || 0) < step + 1) { pr[id] = step + 1; B.Store.set('rc:prog', pr); }
    const dist = step ? Math.round(hav(lg(step - 1), cur)) : 0;
    B.view().innerHTML = B.top(esc(r.t), { back: 'recorridos' }) + '<div class="wrap rc"><p class="mk-small" style="margin-top:10px">' + esc(r.nota) + '</p>' + mapSVG(R.lugares, r, cur.id) +
      '<div class="rc-prog">' + r.paradas.map((x, i) => '<a href="#recorridos-r-' + id + '-' + i + '" class="' + (i === step ? 'cur' : i < step ? 'done' : '') + '" aria-label="Parada ' + (i + 1) + '"></a>').join('') + '</div>' +
      '<section class="sf-sec"><p class="sf-type">Parada ' + (step + 1) + ' de ' + r.paradas.length + (dist ? ' · unos ' + dist + ' km en línea recta desde la anterior' : '') + '</p><h3>' + esc(cur.es) + (cur.he ? ' · <span class="he" lang="he">' + esc(cur.he) + '</span>' : '') + '</h3><p><em class="mk-tag' + (cur.certeza === 'incierta' ? '' : ' l') + '">' + esc(CERT[cur.certeza] || '') + '</em> ' + esc(cur.nota || '') + '</p>' + (ref ? '<p>' + refA(ref) + ': ' + esc(txt) + '</p>' : '') + '</section>' +
      '<div class="mo-steps">' + (step > 0 ? '<a class="btn" href="#recorridos-r-' + id + '-' + (step - 1) + '">Anterior</a>' : '<span></span>') + (step < r.paradas.length - 1 ? '<a class="btn solid" href="#recorridos-r-' + id + '-' + (step + 1) + '">Siguiente: ' + esc(lg(step + 1).es.split(' (')[0]) + '</a>' : '<a class="btn solid" href="#recorridos">Recorrido completado</a>') + '</div>' + tools('lugar', 'recorridos-r-' + id + '-' + step, cur.es, '¿Qué sabemos de ' + cur.es.split(' (')[0] + '?') + '</div>';
  }
  async function vMapaAll(sel) {
    const R = await load('recorridos.json'); const l = sel && R.lugares.find(x => x.id === sel);
    B.view().innerHTML = B.top('Lugares de los recorridos', { back: 'recorridos' }) + '<div class="wrap rc">' + mapSVG(R.lugares.filter(x => x.lon < 50 && x.lon > 29), null, sel) + '<div id="rc-info">' + (l ? lugarInfo(R, l) : '<p class="muted">Toca un lugar.</p>') + '</div></div>';
  }
  const lugarInfo = (R, l) => '<div class="mk-card"><p><b>' + esc(l.es) + '</b>' + (l.he ? ' · <span class="he" lang="he">' + esc(l.he) + '</span>' : '') + '</p><p><em class="mk-tag">' + esc(CERT[l.certeza] || '') + '</em> ' + esc(l.nota || '') + '</p><p class="mk-small">Coordenadas aproximadas: ' + l.lat.toFixed(2) + '°, ' + l.lon.toFixed(2) + '°</p><p>Aparece en: ' + R.rutas.filter(r => r.paradas.includes(l.id)).map(r => '<a href="#recorridos-r-' + r.id + '-' + r.paradas.indexOf(l.id) + '">' + esc(r.t) + '</a>').join(', ') + (l.k ? ' · <a href="#dic-' + l.k + '">En el diccionario</a>' : '') + '</p></div>';
  let EJ = null;
  async function vEjercicio() {
    const R = await load('recorridos.json'); const r = R.rutas[Math.floor(Math.random() * R.rutas.length)]; const uniq = [...new Set(r.paradas)].slice(0, 5); EJ = { r, ok: uniq, pick: [] };
    const sh = uniq.slice().sort(() => Math.random() - .5);
    B.view().innerHTML = B.top('Ejercicio de recorridos', { back: 'recorridos' }) + '<div class="wrap rc"><p style="margin-top:12px">Ordena las primeras paradas de <b>' + esc(r.t) + '</b> tocándolas en el orden del relato.</p><div class="bm-ops" id="ej-ops">' + sh.map(id => '<button class="ah-op" data-act="ej-pick" data-id="' + id + '">' + esc(R.lugares.find(l => l.id === id).es) + '</button>').join('') + '</div><div id="ej-r"></div></div>';
  }

  /* ================= ADMINISTRACIÓN DE CONTENIDOS ================= */
  const FILES = [['mishkan.json', 'Mishkán y Templo'], ['genealogias.json', 'Genealogías'], ['enciclopedia.json', 'Enciclopedia'], ['recorridos.json', 'Recorridos y lugares'], ['arqueologia.json', 'Arqueología'], ['betmidrash.json', 'Cursos del Bet Midrash']];
  function vAdmin() {
    const log = B.Store.get('contenidos:log', []) || [];
    B.view().innerHTML = B.top('Administración de contenidos', { back: 'ajustes' }) + '<div class="wrap"><div class="notice" style="margin-top:12px">Cada módulo lee su archivo de datos. Puedes exportarlo, corregirlo e importarlo para usar la versión corregida en este dispositivo sin cambiar el código; para que todos la reciban, el archivo debe publicarse con la app.</div>' + FILES.map(([f, t]) => { const o = B.Store.get('override:' + f, null); return '<div class="opt"><span class="t">' + t + '<span>' + f + (o ? ' · usando una versión importada' : ' · versión publicada') + '</span></span><span class="btns"><button class="btn" data-act="ad-exp" data-f="' + f + '">Exportar</button><label class="btn">Importar<input type="file" accept="application/json" data-f="' + f + '" class="ad-imp" hidden></label>' + (o ? '<button class="btn" data-act="ad-rst" data-f="' + f + '">Volver a la publicada</button>' : '') + '</span></div>'; }).join('') + '<h3 class="h-sec" style="margin-top:14px">Registro de cambios</h3>' + (log.length ? '<ul class="bb-list">' + log.slice(0, 30).map(x => '<li>' + new Date(x.t).toLocaleString('es') + ' · ' + esc(x.txt) + '</li>').join('') + '</ul>' : '<p class="muted">Sin cambios.</p>') + '</div>';
  }
  const alog = txt => { const L = B.Store.get('contenidos:log', []) || []; L.unshift({ t: Date.now(), txt }); B.Store.set('contenidos:log', L.slice(0, 100)); };
  document.addEventListener('change', async e => { if (!e.target.classList.contains('ad-imp')) return; const f = e.target.dataset.f; const file = e.target.files[0]; if (!file) return; try { const J = JSON.parse(await file.text()); if (typeof J !== 'object' || !J) throw 0; B.Store.set('override:' + f, J); delete D[f]; GD = null; alog('Importado ' + f); B.toast('Versión importada en este dispositivo'); vAdmin(); } catch (er) { B.toast('El archivo no tiene un formato válido'); } });

  /* ================= Acciones y rutas ================= */
  EXT.mundo = { load, hav, gdata, PLAN };
  Object.assign(EXT.act, {
    'mu-save': el => EXT.cuaderno && EXT.cuaderno.add({ type: el.dataset.ty === 'lugar' ? 'fuente' : 'palabra', title: el.dataset.t, route: el.dataset.r, text: { elemento: 'Elemento', persona: 'Genealogías', lugar: 'Recorridos' }[el.dataset.ty] || '' }),
    'mu-class': el => EXT.betmidrash && EXT.betmidrash.pick({ tipo: 'otro', label: el.dataset.t, route: el.dataset.r }),
    'mi-pick': async el => { const id = el.dataset.id; if (!PLAN[id] || id === 'atrio') return; document.querySelectorAll('#mi-svg .sel').forEach(x => x.classList.remove('sel')); el.classList.add('sel'); document.getElementById('mi-info').innerHTML = await infoMini(id); },
    'mi-z': el => { PV.s = Math.max(.6, Math.min(6, PV.s * (el.dataset.d === '1' ? 1.5 : 1 / 1.5))); document.getElementById('mi-g').setAttribute('transform', pvT()); },
    'mi-rot': () => { PV.r = (PV.r + 90) % 360; document.getElementById('mi-g').setAttribute('transform', pvT()); },
    'mi-mv': el => { PV.x -= +el.dataset.x / PV.s; PV.y -= +el.dataset.y / PV.s; document.getElementById('mi-g').setAttribute('transform', pvT()); },
    'mi-reset': () => { PV = { s: 1, r: 0, x: 0, y: 0 }; document.getElementById('mi-g').setAttribute('transform', pvT()); },
    'ge-z': el => { const z = Math.max(.7, Math.min(1.6, B.Store.get('ge:zoom', 1) + (el.dataset.d === '1' ? .15 : -.15))); B.Store.set('ge:zoom', z); document.querySelector('.ge-tree').style.fontSize = z + 'em'; },
    'ge-all': () => document.querySelectorAll('.ge-tree details').forEach(d => { d.open = true; }),
    'rc-pt': async el => { const R = await load('recorridos.json'); const l = R.lugares.find(x => x.id === el.dataset.id); const box = document.getElementById('rc-info'); document.querySelectorAll('#rc-svg .sel').forEach(x => x.classList.remove('sel')); el.classList.add('sel'); if (box) box.innerHTML = lugarInfo(R, l); else B.go('recorridos-mapa-' + l.id); },
    'ej-pick': async el => { const R = await load('recorridos.json'); EJ.pick.push(el.dataset.id); el.disabled = true; el.textContent = EJ.pick.length + '. ' + el.textContent; if (EJ.pick.length === EJ.ok.length) { const ok = EJ.pick.every((x, i) => x === EJ.ok[i]); const P0 = B.Store.get('rc:ejercicios', { ok: 0, n: 0 }); P0.n++; if (ok) P0.ok++; B.Store.set('rc:ejercicios', P0); document.getElementById('ej-r').innerHTML = '<div class="ah-exp"><p class="' + (ok ? 'ah-ok' : 'ah-no') + '"><b>' + (ok ? '¡Correcto!' : 'El orden del relato es:') + '</b></p><p>' + EJ.ok.map(id => esc(R.lugares.find(l => l.id === id).es) + ' (' + esc(B.refLabel(EJ.r.refs[id] || '')) + ')').join(' → ') + '</p><p class="mk-small">Tu progreso: ' + P0.ok + ' de ' + P0.n + ' ejercicios correctos.</p><a class="btn solid" href="#recorridos-ejercicio" data-act="ej-new">Otro ejercicio</a></div>'; } },
    'ej-new': () => vEjercicio(),
    'ad-exp': async el => { const f = el.dataset.f; const J = B.Store.get('override:' + f, null) || await B.getJSON(f); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(J, null, 1)], { type: 'application/json' })); a.download = f; document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 600); alog('Exportado ' + f); },
    'ad-rst': el => { B.Store.set('override:' + el.dataset.f, null); delete D[el.dataset.f]; GD = null; alog('Restablecido ' + el.dataset.f); vAdmin(); }
  });
  let rcT = null; document.addEventListener('input', e => { if (e.target.id !== 'rc-q') return; clearTimeout(rcT); rcT = setTimeout(async () => { const R = await load('recorridos.json'); const q = N(e.target.value); const el = document.getElementById('rc-res'); if (!el) return; el.innerHTML = q.length < 2 ? '' : '<div class="rows">' + R.lugares.filter(l => N(l.es).includes(q)).map(l => '<a class="row" href="#recorridos-mapa-' + l.id + '"><span class="t"><b>' + esc(l.es) + '</b><span>' + esc(CERT[l.certeza]) + '</span></span>' + (l.he ? '<span class="he" lang="he">' + esc(l.he) + '</span>' : '') + '</a>').join('') + '</div>'; }, 250); });
  let geT = null; document.addEventListener('input', e => { if (e.target.id !== 'ge-q') return; clearTimeout(geT); geT = setTimeout(async () => { const { G } = await gdata(); const q = N(e.target.value); const el = document.getElementById('ge-res'); if (el) el.innerHTML = q.length < 2 ? '' : '<div class="rows">' + G.personas.filter(x => N(x.es).includes(q)).map(gRow).join('') + '</div>'; }, 250); });
  Object.assign(EXT.routes, {
    mishkan: p => p[1] === 'e' ? vElemento(p.slice(2).join('-')) : p[1] === 'plano' ? vPlano(p.slice(2).join('-')) : p[1] === 'vestiduras' ? vGrupo(['Vestiduras'], 'Sacerdocio y vestiduras', 'Los kohanim, descendientes de Aharón, servían en el Mishkán; el Kohen Gadol llevaba ocho vestiduras y los demás sacerdotes cuatro (túnica, faja, tocado y calzones). Instrucciones en Shemot 28 y 39.') : p[1] === 'templos' ? vGrupo(['Primer Templo', 'Segundo Templo'], 'Beit Hamikdash', 'El Primer Templo, construido por Shlomó (Melajim I 6–7), fue destruido en 586 a. e. c.; el Segundo, reconstruido tras el exilio y terminado en 515 a. e. c. (Ezrá 6:15), fue ampliado por Herodes y destruido en el año 70 e. c. Las medidas bíblicas se distinguen de las reconstrucciones basadas en Josefo, la Mishná y la arqueología.') : p[1] === 'servicio' ? vServicio() : vMishkan(),
    genealogias: p => p[1] === 'p' ? vPersona(p.slice(2).join('-')) : p[1] === 'arbol' ? vArbol(p.slice(2).join('-')) : p[1] === 'comparar' ? vComparar(+p[2]) : vGen(p),
    enciclopedia: p => p[1] === 'e' ? vEntrada(p.slice(2).join('-')) : vEnc(p),
    recorridos: p => p[1] !== 'ejercicio' && EXT.recorridos2 ? EXT.recorridos2.route(p) : p[1] === 'r' ? (/^\d+$/.test(p[p.length - 1]) && p.length > 3 ? vRuta(p.slice(2, -1).join('-'), +p[p.length - 1]) : vRuta(p.slice(2).join('-'), 0)) : p[1] === 'mapa' ? vMapaAll(p.slice(2).join('-')) : p[1] === 'ejercicio' ? vEjercicio() : vRec(p),
    'contenidos-admin': vAdmin
  });
  ['mishkan', 'genealogias', 'enciclopedia', 'recorridos', 'contenidos-admin'].forEach(r => { EXT.tabs[r] = ''; });
})();
