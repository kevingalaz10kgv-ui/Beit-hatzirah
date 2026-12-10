/* BEIT HATZIRAH — מֶחְקָר אַרְכֵאוֹלוֹגִי וְהִיסְטוֹרִי · Arqueología e historia del mundo bíblico.
   Hallazgos, manuscritos y personajes (data/arqueologia.json) junto con los sitios y períodos de la biblioteca,
   la línea de tiempo y el mapa de la academia. Cada relación con las Escrituras se clasifica por tipo de
   evidencia y se indica qué demuestra y qué no. No se reproducen textos en idiomas excluidos de la app. */
(function () {
  'use strict';
  const EXT = window.BH_EXT;
  let B = null;
  const prevInit = EXT.init;
  EXT.init = api => { if (prevInit) prevInit(api); B = api; };
  const esc = s => B.esc(s);
  let A = null;
  async function data() { if (!A) A = await B.getJSON('arqueologia.json'); if (EXT.biblioteca) await EXT.biblioteca.data(); return A; }
  const EV = { directa: ['Evidencia directa', 'El hallazgo menciona expresamente a la persona, el pueblo o el hecho.'], contexto: ['Contexto histórico compatible', 'El hallazgo encaja con la situación que describe el texto, pero no menciona sus detalles.'], indirecta: ['Evidencia indirecta', 'El hallazgo informa sobre algo relacionado, no sobre el hecho mismo.'], debatida: ['Identificación debatida', 'La relación es probable, pero los investigadores la discuten.'], hipotesis: ['Hipótesis', 'Propuesta sin confirmación suficiente.'], tematica: ['Relación temática', 'Ilustra la vida o el ambiente de la época; no se refiere a personas o hechos concretos del texto.'] };
  const CAT = { independiente: 'Documentado por fuentes independientes', indirecta: 'Mencionado indirectamente', biblica: 'Conocido principalmente por el texto bíblico', debatida: 'Historicidad o identificación debatida' };
  const refA = r => '<a href="#mikra-' + r.replace(' ', '-').replace(':', '-') + '">' + esc(B.refLabel(r)) + '</a>';
  const sitios = () => EXT.biblioteca.all().filter(r => r.cat === 'arqueologia' && /^sitio-/.test(r.id));
  const periodos = () => EXT.biblioteca.all().filter(r => r.cat === 'historia' && /^h-/.test(r.id));
  const N = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  async function vHome() {
    await data();
    B.view().innerHTML = B.top('Arqueología e historia', { back: 'menu' }) + '<div class="wrap arq">' +
      '<section class="sf-hero"><img src="' + B.LOGO + '" alt="" class="sf-logo"><h2 class="he" lang="he">מֶחְקָר אַרְכֵאוֹלוֹגִי וְהִיסְטוֹרִי</h2><p class="sf-sub">Arqueología e historia del mundo bíblico</p><p class="sf-lead">La arqueología no «prueba» ni «refuta» la Biblia en bloque: aporta testimonios concretos, cada uno con su alcance. Aquí cada relación indica qué demuestra un hallazgo y qué no.</p></section>' +
      '<div class="field">' + B.ic('search') + '<input id="arq-q" type="search" placeholder="Buscar: lugar, período, personaje, objeto, manuscrito o referencia" autocomplete="off"></div><div id="arq-res"></div>' +
      '<div class="sf-tools arq-tools">' + [['arqueologia-hallazgos', 'Hallazgos', A.hallazgos.length + ' objetos e inscripciones'], ['arqueologia-manuscritos', 'Manuscritos', A.manuscritos.length + ' manuscritos y colecciones'], ['arqueologia-sitios', 'Lugares arqueológicos', sitios().length + ' sitios'], ['arqueologia-personajes', 'Personajes históricos', A.personajes.length + ' con sus fuentes'], ['arqueologia-evidencia', 'Evidencia y Biblia', 'Qué demuestra cada hallazgo'], ['arqueologia-periodos', 'Historia política y social', periodos().length + ' períodos'], ['historia-biblica', 'Cronología', 'Línea de tiempo interactiva'], ['mapa-biblico', 'Mapa', 'Lugares con niveles de acercamiento']].map(([r, t, s]) => '<a class="pl-tool" href="#' + r + '"><b>' + t + '</b><small>' + s + '</small></a>').join('') + '</div>' +
      '<div class="group-title"><h3>Hallazgos destacados</h3></div><div class="rows">' + ['tel-dan', 'ketef-hinom', 'senaquerib', 'pilato'].map(id => A.hallazgos.find(h => h.id === id)).map(hRow).join('') + '</div>' +
      '<p class="sf-note">Imágenes: cada ficha muestra, cuando hay conexión, una fotografía del objeto de Wikimedia Commons con su autor y su licencia (los objetos con texto en arameo no llevan foto). Solo se usan imágenes con procedencia y licencia conocidas, identificadas como fotografía, reconstrucción o ilustración.</p></div>';
  }
  const hRow = h => '<a class="row" href="#arq-h-' + h.id + '"><span class="t"><b>' + esc(h.t) + '</b><span>' + esc(h.datacion) + ' · ' + esc(EV[h.evidencia][0]) + '</span></span></a>';
  const mRow = m => '<a class="row" href="#arq-m-' + m.id + '"><span class="t"><b>' + esc(m.t) + '</b><span>' + esc(m.datacion) + ' · ' + esc(m.institucion) + '</span></span></a>';
  async function vList(kind) {
    await data(); let body = '', title = '';
    if (kind === 'hallazgos') { title = 'Hallazgos'; const per = [...new Set(A.hallazgos.map(h => h.periodo))]; body = per.map(p => '<h3 class="h-sec" style="margin-top:14px">' + esc(p) + '</h3><div class="rows">' + A.hallazgos.filter(h => h.periodo === p).map(hRow).join('') + '</div>').join(''); }
    if (kind === 'manuscritos') { title = 'Manuscritos'; body = '<p style="margin-top:12px">Testimonios de la transmisión del texto hebreo. La app muestra fichas en español y hebreo; no reproduce imágenes ni reconstrucciones como si fueran originales.</p><div class="rows">' + A.manuscritos.map(mRow).join('') + '</div><p class="mk-small">Ver también: <a href="#sefarim-qumran">fragmentos hebreos de Qumrán en Sefarim Jitzonim</a> · <a href="#bibcat-critica">crítica textual</a> · <a href="#bibcat-masoretico">texto masorético</a>.</p>'; }
    if (kind === 'sitios') { title = 'Lugares arqueológicos'; body = '<p style="margin-top:12px">Cada ficha indica los períodos, las excavaciones y los pasajes relacionados. Cuando la identificación de un lugar bíblico se discute, la ficha lo señala.</p><div class="rows">' + sitios().map(r => '<a class="row" href="#bib-' + r.id + '"><span class="t"><b>' + esc(r.t) + '</b><span>' + esc((r.directa || '').slice(0, 100)) + '</span></span>' + (r.he ? '<span class="he" lang="he">' + esc(r.he) + '</span>' : '') + '</a>').join('') + '</div><div class="btns" style="margin:12px 0"><a class="btn" href="#mapa-biblico">Ver en el mapa</a></div>'; }
    if (kind === 'periodos') { title = 'Historia política y social'; body = '<p style="margin-top:12px">Períodos desde los patriarcas hasta el dominio romano. Las fechas son aproximadas; cuando hay cronologías distintas, cada ficha las presenta.</p><div class="rows">' + periodos().map(r => '<a class="row" href="#bib-' + r.id + '"><span class="t"><b>' + esc(r.t) + '</b><span>' + esc(r.cron || '') + '</span></span></a>').join('') + '</div><div class="btns" style="margin:12px 0"><a class="btn" href="#historia-biblica">Línea de tiempo</a></div>'; }
    if (kind === 'personajes') { title = 'Personajes históricos'; body = '<p style="margin-top:12px">Se distingue entre personajes documentados por fuentes independientes, mencionados indirectamente, conocidos principalmente por el texto bíblico o cuya identificación se discute.</p>' + Object.entries(CAT).map(([k, l]) => { const L = A.personajes.filter(p => p.cat === k); return L.length ? '<h3 class="h-sec" style="margin-top:14px">' + l + '</h3>' + L.map(p => '<div class="sf-sec"><h3>' + esc(p.t) + '</h3><p class="muted">' + esc(p.periodo) + '</p><p><b>Fuentes extrabíblicas:</b> ' + esc(p.fuentes) + '</p><p><b>Fuentes bíblicas:</b> ' + p.refs.map(refA).join(', ') + '</p>' + (p.hallazgos.length ? '<p><b>Hallazgos:</b> ' + p.hallazgos.map(id => { const h = A.hallazgos.find(x => x.id === id); return '<a href="#arq-h-' + id + '">' + esc(h.t) + '</a>'; }).join(', ') + '</p>' : '') + '</div>').join('') : ''; }).join(''); }
    if (kind === 'evidencia') { title = 'Evidencia y Biblia'; body = '<p style="margin-top:12px">Cada relación entre un hallazgo y las Escrituras se clasifica según lo que realmente muestra.</p>' + Object.entries(EV).map(([k, [l, d]]) => { const L = A.hallazgos.filter(h => h.evidencia === k); return L.length ? '<section class="sf-sec"><h3>' + l + '</h3><p class="muted">' + d + '</p>' + L.map(h => '<p><a href="#arq-h-' + h.id + '"><b>' + esc(h.t) + '</b></a>: ' + esc(h.relacion) + ' ' + h.refs.map(refA).join(', ') + '</p>').join('') + '</section>' : ''; }).join(''); }
    B.view().innerHTML = B.top(title, { back: 'arqueologia' }) + '<div class="wrap arq">' + body + '</div>';
  }
  // fotografía real del objeto (Wikimedia Commons), con autor y licencia; los objetos con texto en arameo no llevan foto
  async function fotoObjeto(id) {
    if (!EXT.recursos) return; const wrap = document.querySelector('#view .wrap.arq'); if (!wrap) return;
    const box = wrap.querySelector('.arq-img'); if (!box) return;
    if (['tel-dan', 'caifas'].includes(id)) { box.innerHTML = '<span>Sin fotografía: el texto visible de este objeto está en arameo, y Beit Hatzirah no reproduce textos en ese idioma.</span>'; return; }
    box.innerHTML = '<span>Buscando una fotografía del objeto en Wikimedia Commons…</span>';
    const html = await EXT.recursos.hallazgoFig(id); if (!box.isConnected) return;
    if (html) { box.classList.add('arq-img-ok'); box.innerHTML = html; } else box.innerHTML = '<span>Todavía no hay una fotografía con procedencia y licencia verificadas para este objeto.</span>';
  }
  async function vHallazgo(id) {
    await data(); const h = A.hallazgos.find(x => x.id === id); if (!h) return B.go('arqueologia-hallazgos');
    const ev = EV[h.evidencia]; const rows = [['Lugar del hallazgo', h.lugar], ['Fecha del hallazgo (moderna)', h.hallazgo], ['Datación del objeto', h.datacion], ['Período', h.periodo], ['Material', h.material], ['Investigadores o institución', h.equipo], ['Ubicación actual', h.ubicacion]];
    const pers = A.personajes.filter(p => p.hallazgos.includes(id));
    B.view().innerHTML = B.top(esc(h.t), { back: 'arqueologia-hallazgos' }) + '<div class="wrap arq"><section class="sf-hero small"><p class="sf-sub">' + esc(h.t) + '</p><p class="sf-type">' + esc(h.datacion) + '</p><em class="sf-st ' + (h.evidencia === 'directa' ? 'ok' : h.evidencia === 'debatida' || h.evidencia === 'hipotesis' ? 'pend' : 'part') + '">' + esc(ev[0]) + '</em></section>' +
      '<div class="arq-img"><span>Imagen pendiente: se incorporará solo con procedencia y licencia verificadas.</span></div>' +
      '<section class="sf-sec"><h3>Ficha</h3><dl class="sf-dl">' + rows.map(([l, v]) => '<dt>' + l + '</dt><dd>' + esc(v) + '</dd>').join('') + '</dl></section>' +
      '<section class="sf-sec"><h3>Descripción y contexto</h3><p>' + esc(h.desc) + '</p><p><b>Importancia histórica:</b> ' + esc(h.importancia) + '</p></section>' +
      '<section class="sf-sec"><h3>Relación con las Escrituras</h3><p><b>' + esc(ev[0]) + '.</b> ' + esc(ev[1]) + '</p><p>' + esc(h.relacion) + '</p><p>' + h.refs.map(refA).join(' · ') + '</p></section>' +
      (h.debate && h.debate !== '—' ? '<section class="sf-sec"><h3>Debates académicos</h3><p>' + esc(h.debate) + '</p></section>' : '') +
      (pers.length ? '<section class="sf-sec"><h3>Personajes relacionados</h3><p>' + pers.map(p => esc(p.t)).join(', ') + ' · <a href="#arqueologia-personajes">ver fichas</a></p></section>' : '') +
      '<section class="sf-sec"><h3>Fuentes</h3><p>' + esc(h.fuente) + '</p></section>' +
      '<div class="btns"><button class="btn" data-act="arq-save" data-r="arq-h-' + id + '" data-t="' + esc(h.t) + '">Guardar en el cuaderno</button><button class="btn" data-act="bb-ask" data-q="' + esc('¿Qué es ' + h.t + '?') + '">Preguntar al Moreh</button><button class="btn" data-act="arq-class" data-r="arq-h-' + id + '" data-t="' + esc(h.t) + '">Añadir a una clase</button></div></div>';
    fotoObjeto(id);
  }
  async function vManuscrito(id) {
    await data(); const m = A.manuscritos.find(x => x.id === id); if (!m) return B.go('arqueologia-manuscritos');
    B.view().innerHTML = B.top(esc(m.t), { back: 'arqueologia-manuscritos' }) + '<div class="wrap arq"><section class="sf-hero small"><p class="sf-sub">' + esc(m.t) + '</p><p class="sf-type">' + esc(m.datacion) + '</p></section>' +
      '<div class="arq-img"><span>Fotografía pendiente: solo se incorporarán fotografías autorizadas por la institución custodia.</span></div>' +
      '<section class="sf-sec"><dl class="sf-dl"><dt>Datación</dt><dd>' + esc(m.datacion) + '</dd><dt>Procedencia</dt><dd>' + esc(m.procedencia) + '</dd><dt>Lugar de conservación</dt><dd>' + esc(m.conservacion) + '</dd><dt>Institución custodia</dt><dd>' + esc(m.institucion) + '</dd><dt>Estado</dt><dd>' + esc(m.estado) + '</dd></dl></section>' +
      '<section class="sf-sec"><h3>Descripción</h3><p>' + esc(m.desc) + '</p><p><b>Importancia textual:</b> ' + esc(m.importancia) + '</p><p>Pasajes: ' + m.refs.map(refA).join(' · ') + '</p></section>' +
      '<div class="btns"><button class="btn" data-act="arq-save" data-r="arq-m-' + id + '" data-t="' + esc(m.t) + '">Guardar en el cuaderno</button><button class="btn" data-act="bb-ask" data-q="' + esc('¿Qué es el ' + m.t + '?') + '">Preguntar al Moreh</button></div></div>';
    fotoObjeto(id);
  }
  // buscador
  async function search(q) {
    await data(); const n = N(q.trim()); if (n.length < 2) return [];
    const R = [];
    A.hallazgos.forEach(h => { if (N([h.t, h.lugar, h.periodo, h.desc, h.material, h.relacion, h.refs.join(' ')].join(' ')).includes(n)) R.push(['Hallazgo', h.t, 'arq-h-' + h.id, h.datacion]); });
    A.manuscritos.forEach(m => { if (N([m.t, m.procedencia, m.desc, m.importancia, m.refs.join(' ')].join(' ')).includes(n)) R.push(['Manuscrito', m.t, 'arq-m-' + m.id, m.datacion]); });
    A.personajes.forEach(p => { if (N([p.t, p.periodo, p.fuentes].join(' ')).includes(n)) R.push(['Personaje', p.t, 'arqueologia-personajes', p.periodo]); });
    sitios().concat(periodos()).forEach(r => { if (N([r.t, r.directa, r.sencillo, r.cron].join(' ')).includes(n)) R.push([r.cat === 'historia' ? 'Período' : 'Lugar', r.t, 'bib-' + r.id, r.cron || (r.directa || '').slice(0, 80)]); });
    return R;
  }
  EXT.arqueologia = { data, search };
  let aT = null; document.addEventListener('input', e => { if (e.target.id !== 'arq-q') return; clearTimeout(aT); aT = setTimeout(async () => { const R = await search(e.target.value); const el = document.getElementById('arq-res'); if (!el) return; el.innerHTML = e.target.value.trim().length < 2 ? '' : R.length ? '<div class="rows">' + R.slice(0, 40).map(([t, l, r, s]) => '<a class="row" href="#' + r + '"><span class="t"><b>' + esc(l) + '</b><span>' + esc(t) + ' · ' + esc(s || '') + '</span></span></a>').join('') + '</div>' : '<p class="muted">Sin resultados.</p>'; }, 300); });
  Object.assign(EXT.act, {
    'arq-save': el => EXT.cuaderno && EXT.cuaderno.add({ type: 'hallazgo', title: el.dataset.t, route: el.dataset.r, text: 'Arqueología' }),
    'arq-class': el => EXT.betmidrash && EXT.betmidrash.pick({ tipo: 'otro', label: el.dataset.t, route: el.dataset.r })
  });
  Object.assign(EXT.routes, { arqueologia: p => p[1] ? vList(p[1]) : vHome(), arq: p => p[1] === 'h' ? vHallazgo(p.slice(2).join('-')) : vManuscrito(p.slice(2).join('-')) });
  ['arqueologia', 'arq'].forEach(r => { EXT.tabs[r] = ''; });
})();
