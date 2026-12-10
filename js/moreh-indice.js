/* BEIT HATZIRAH — Índice único de conocimiento del Moreh.
   Reúne en un solo índice los contenidos de todos los módulos y los busca por relevancia (no por el orden de
   reglas). Se construye automáticamente desde los archivos de datos: lo que se agregue a un módulo entra solo.
   - Normaliza español (sin tildes), hebreo (sin nikud, letras finales unificadas) y transliteraciones.
   - Puntúa con ponderación tipo IDF: títulos y nombres pesan más que el texto; las coincidencias exactas,
     mucho más; amplía la consulta con sinónimos (Pascua → Pésaj, Mesías → Mashíaj…). */
(function () {
  'use strict';
  const EXT = window.BH_EXT;
  let B = null;
  const prevInit = EXT.init;
  EXT.init = api => { if (prevInit) prevInit(api); B = api; };
  const FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  const heb = s => (s || '').replace(/[^\u05D0-\u05EA ]/g, '').replace(/[ךםןףץ]/g, c => FIN[c]).trim();
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u0591-\u05C7]/g, '').replace(/[^a-z0-9\u05D0-\u05EA ]+/g, ' ').replace(/[ךםןףץ]/g, c => FIN[c]).replace(/\s+/g, ' ').trim();
  const loose = s => norm(s).replace(/ch|kh/g, 'j').replace(/[h'ʼ]/g, '').replace(/(.)\1/g, '$1');
  const STOP = new Set('que es son el la los las un una de del en y o a al por para con como cual cuales donde cuando quien quienes significa significado realmente palabra hebrea hebreo explicame explica dime sobre acerca habla tiene hay me mi su sus lo le se su esta este estas estos ese esa eso cuantos cuantas porque por que cual era fue ser estar moreh puedes podrias quiero saber ensename'.split(' '));
  const SYN = { pascua: 'pesaj', pentecostes: 'shavuot', tabernaculos: 'sukot', cabanas: 'sukot', expiacion: 'kipur', perdon: 'kipur', trompetas: 'teruah', mesias: 'mashiaj', cristo: 'mashiaj', jesus: 'yahshua', dios: 'elohim', sabado: 'shabat', misericordia: 'jesed', ley: 'tora', torah: 'tora', alianza: 'berit', pacto: 'berit', arrepentimiento: 'teshuva', redencion: 'gueula', santidad: 'kedusha', justicia: 'tzedaka', sabiduria: 'jojma', espiritu: 'ruaj', alma: 'nefesh', paz: 'shalom', fe: 'emunah', emuna: 'emunah', verdad: 'emet', reino: 'maljut', oracion: 'tefila', gloria: 'kavod', luz: 'or', vida: 'jayim', tabernaculo: 'mishkan', santuario: 'mishkan', genesis: 'bereshit', exodo: 'shemot', levitico: 'vayikra', numeros: 'bamidbar', deuteronomio: 'devarim', salmos: 'tehilim', salmo: 'tehilim', isaias: 'yeshayahu', jeremias: 'yirmeyahu', ezequiel: 'yejezkel', hanuka: 'januka', hanukkah: 'januka', chanuka: 'januka', abraham: 'avraham', isaac: 'yitzjak', jacob: 'yaakov', jose: 'yosef', moises: 'moshe', noe: 'noaj', eva: 'java', adan: 'adam' };
  const tok = s => norm(s).split(' ').filter(w => w && !STOP.has(w));
  let IDX = null, BUILDING = null;
  async function build() {
    if (IDX) return IDX; if (BUILDING) return BUILDING;
    BUILDING = (async () => {
      const g = n => B.getJSON(n).catch(() => null);
      const [BIB, BS, PAR, TF, MSG, VDD, EST, DIC, AP, LX] = await Promise.all(['biblioteca.json', 'besora.json', 'parashiot.json', 'tefilot.json', 'mensajes.json', 'versiculo.json', 'estudios.json', 'diccionario.json', 'aprender.json', 'lexico.json'].map(g));
      const docs = []; const add = (type, id, title, aliases, text, route, data, w) => docs.push({ type, id, title, aliases: (aliases || []).filter(Boolean), text: text || '', route, data, w: w || 1 });
      (BIB ? BIB.registros.concat((B.Store.get('biblioteca:local', []) || [])) : []).forEach(r => add('bib', r.id, r.t.replace(/\s*\([^)]*[\u05D0-\u05EA][^)]*\)/, ''), [r.tr, r.he && heb(r.he), r.cat !== 'semantica' && !r.he ? (r.t.match(/[\u05D0-\u05EA][\u05B0-\u05C7\u05D0-\u05EA]*/) || [])[0] : null], [r.directa, r.sencillo].concat(r.profundo || []).join(' '), 'bib-' + r.id, r, 1.1));
      if (BS) {
        BS.temas.forEach(t => add('tema', t.id, t.t, [], [t.b, t.d].join(' '), 'besora-tema-' + t.id, t, 1.2));
        BS.faq.forEach((f, i) => add('faq', 'faq' + i, f.q, [], [f.b, f.d, f.obj].join(' '), 'besora-faq-' + i, f, 1.2));
        BS.profecias.forEach((p, i) => add('prof', 'prof' + i, p.t, [p.tema], [p.ctx, p.rel].join(' '), 'besora-profecias', p, 1));
        if (BS.aleftav) add('aleftav', 'aleftav', 'El misterio del Alef-Tav (אֵת)', ['alef tav', 'את'], JSON.stringify(BS.aleftav).slice(0, 2000), 'besora-aleftav', BS.aleftav, 1);
      }
      (PAR || []).forEach(p => add('par', String(p.n), 'Parashá ' + p.tr, [p.tr, heb(p.he), p.sig], [p.res, (p.temas || []).join(' '), (p.per || []).join(' ')].join(' '), 'parasha-' + p.n, p, 1.2));
      (TF ? TF.tefilot : []).forEach(t => add('tef', t.id, t.es, [heb(t.he)], [t.explic, (t.tags || []).join(' '), t.momento].join(' '), 'tefilot-t-' + t.id, t, 1.1));
      (MSG || []).forEach((m, i) => add('msg', 'msg' + i, m.titulo, [], m.reflexion, 'mensaje', m, 0.8));
      (VDD ? VDD.entradas : []).forEach(e => add('vdd', e.id, e.refLabel + ' — ' + e.tema, [], [e.contexto, e.reflexion].join(' '), 'versiculo-hoy', e, 0.7));
      (EST ? (EST.publicaciones || []).concat(EST.estudios || []) : []).forEach((e, i) => add('est', 'est' + i, e.titulo || e.t || '', [], JSON.stringify(e).slice(0, 1500), 'estudios', e, 1));
      if (DIC) { (DIC.nombres || []).forEach((x, i) => add('nombre', 'n' + i, x.tr + ' — ' + x.sig, [heb(x.he), x.tr], x.exp, 'dicnombres', x, 1.2)); (DIC.idiom || []).forEach((x, i) => add('idiom', 'i' + i, x.tr + ' — ' + x.es, [heb(x.he), x.tr], x.es, 'dicexpr', x, 1)); }
      (AP ? AP.worlds : []).forEach(w => w.units.forEach(u => add('unidad', u.id, u.name, [], u.intro || '', 'leccion-' + u.id + '-l', u, 0.6)));
      // Sefarim Jitzonim: fichas, paralelos y capítulos con texto
      const SF = await g('sefarim.json'); const SHORT = { '1MA': '1 Macabeos', '2MA': '2 Macabeos', SIR: 'Ben Sirá', TOB: 'Tobías', JDT: 'Judit', BAR: 'Baruc' };
      if (SF) {
        SF.libros.forEach(b => add('sefer', b.id, b.es, [SHORT[b.id], b.he && heb(b.he), b.alt.split(/[,;]/)[0]], [b.tipo, b.resumen, b.contexto, b.religioso, b.temas.join(' '), b.personajes.join(' '), b.lugares.join(' '), b.tora, b.tanaj, b.brit, b.manuscritos].join(' '), 'sefer-' + b.id, b, 1.3));
        SF.cmp.forEach((c, i) => add('sefcmp', 'sc' + i, SHORT[c.libro] + ' ' + c.ref + ' y ' + c.refs.map(r => B.refLabel(r)).join(', '), [], c.exp + ' ' + c.tipo, 'sefarim-comparar-' + c.libro, Object.assign({ short: SHORT[c.libro] }, c), 1.1));
        for (const id of ['1MA', '2MA', 'SIR', 'TOB', 'JDT', 'BAR']) { const T = await g('sefarim/' + id + '.json'); if (T) T.c.forEach((ch, i) => add('sefch', id + '-' + (i + 1), SHORT[id] + ' ' + (i + 1), [SHORT[id] + ' ' + (i + 1)], ch.slice(0, 12).join(' '), 'sefer-leer-' + id + '-' + (i + 1), { id, c: i + 1, short: SHORT[id], vs: ch }, 0.9)); }
      }
      // Arqueología e historia y Bet Midrash
      const AQ = await g('arqueologia.json');
      if (AQ) {
        AQ.hallazgos.forEach(h => add('hallazgo', h.id, h.t, [], [h.desc, h.relacion, h.importancia, h.lugar, h.periodo, h.debate, h.material].join(' '), 'arq-h-' + h.id, h, 1.25));
        AQ.manuscritos.forEach(m => add('manuscrito', m.id, m.t, [], [m.desc, m.importancia, m.procedencia, m.datacion].join(' '), 'arq-m-' + m.id, m, 1.25));
        AQ.personajes.forEach(p => add('personaje', 'p-' + p.t, p.t + ' en las fuentes históricas', [], [p.fuentes, p.periodo].join(' '), 'arqueologia-personajes', p, 0.85));
      }
      const BM = await g('betmidrash.json');
      if (BM) BM.cursos.forEach(c => add('curso', c.id, 'Curso: ' + c.t, [c.t], [c.desc, c.obj.join(' '), c.cat, c.nivel].join(' '), 'bm-curso-' + c.id, c, 0.9));
      // Mishkán, genealogías, enciclopedia y recorridos
      const MI = await g('mishkan.json'); if (MI) MI.elementos.forEach(e => add('mishkan', e.id, e.es, [e.he && heb(e.he), e.es.split(/ \(| \//)[0]], [e.desc, e.mat, e.medidas, e.funcion, e.ubic, e.nota, e.grupo].join(' '), 'mishkan-e-' + e.id, e, 1.2));
      if (MI) add('mishkan', 'vestiduras', 'Vestiduras sacerdotales', ['vestiduras', 'vestiduras del kohen gadol', 'vestiduras sacerdotales'], 'kohen gadol sacerdote vestiduras efod pectoral manto túnica mitra faja placa calzones', 'mishkan-vestiduras', { es: 'Vestiduras sacerdotales', he: 'בִּגְדֵי־קֹדֶשׁ', grupo: 'Vestiduras', desc: 'El Kohen Gadol vestía ocho prendas: efod, pectoral (jóshen), manto (meil), túnica (kutónet), mitra (mitznéfet), faja (avnet), placa frontal (tzitz) y calzones de lino. Los demás sacerdotes vestían cuatro: túnica, faja, tocado y calzones.', mat: 'Oro, lino fino, lana azul, púrpura y carmesí, piedras preciosas', medidas: 'El texto solo da medidas para el pectoral (un palmo por un palmo, doblado)', funcion: 'Vestiduras «para honra y esplendor» (Shemot 28:2) durante el servicio.', ubic: 'Servicio en el Mishkán y el Templo', nota: '', refs: ['EXO 28:2', 'EXO 28:4', 'EXO 28:40', 'EXO 28:42'] }, 1.3);
      const GE = await g('genealogias.json'); if (GE) { const kids = {}; GE.personas.forEach(p => [p.padre, p.madre].filter(Boolean).forEach(x => (kids[x] = kids[x] || []).push(p.es))); GE.personas.forEach(p => add('persona', p.id, p.es, [p.es.split(' (')[0], p.he && heb(p.he)], ['genealogía familia padre hijos', p.nota, (kids[p.id] || []).join(' ')].join(' '), 'genealogias-p-' + p.id, Object.assign({ hijos: kids[p.id] || [], by: GE.personas }, p), 0.95)); }
      const EN = await g('enciclopedia.json'); if (EN) EN.entradas.forEach(e => add('elemento', e.id, e.es, [e.he && heb(e.he), e.es.split(/[ ,(]/)[0]], [e.cat, e.ident, e.uso, e.simb].join(' '), 'enciclopedia-e-' + e.id, e, 1.1));
      const RC = await g('recorridos.json'); if (RC) { RC.lugares.forEach(l => add('lugar', l.id, l.es, [l.es.split(' (')[0], l.he && heb(l.he)], [l.nota, 'lugar ubicación'].join(' '), 'recorridos-mapa-' + l.id, l, 0.9)); RC.rutas.forEach(r => add('ruta', r.id, r.t, [], [r.nota, 'recorrido viaje ruta', r.paradas.map(id => (RC.lugares.find(l => l.id === id) || {}).es).join(' ')].join(' '), 'recorridos-r-' + r.id, Object.assign({ lugares: RC.lugares }, r), 1.15)); }
      // Cronología, Atlas, Laboratorio de raíces y museo del Mishkán (versión 0.32)
      const CR = await g('cronologia.json');
      if (CR) {
        CR.periodos.forEach(p => add('periodo', p.id, p.t, [p.he && heb(p.he), p.t], [p.fecha, p.poder, p.culto, p.rasgos, p.fuentes].join(' '), 'cronologia-p-' + p.id, p, 1.05));
        CR.eventos.forEach(e => add('evento', e.id, e.t, [e.he && heb(e.he), e.t], [e.fecha, e.desc, e.pol, e.rel, (e.personas || []).join(' '), e.fuentes].join(' '), 'cronologia-e-' + e.id, e, 1.15));
      }
      const AT = await g('atlas.json');
      if (AT) {
        AT.tribus.forEach(t => add('tribu', t.id, 'Tribu de ' + t.es.replace('Media tribu de ', ''), [t.es, heb(t.he), 'tribu de ' + t.es], [t.ubic, t.terr, t.hist].join(' '), 'atlas-tribus-' + t.id, Object.assign({ refs: [t.ref].concat(t.yaakov, t.moshe), desc: t.terr }, t), 1.15));
        AT.regiones.forEach(r => add('region', r.id, r.t, [r.t, r.he && heb(r.he)], r.desc, 'atlas-m-m-judea', r, 1));
        AT.mapas.forEach(m => add('mapa', m.id, 'Mapa: ' + m.t, [m.t], [m.desc, m.nota].join(' '), 'atlas-m-' + m.id, m, 0.8));
        AT.lugares.forEach(l => add('lugar', l.id, l.es, [l.es, l.he && heb(l.he)], 'lugar ubicación ' + (l.ident || ''), 'atlas-lugar-' + l.id, l, 0.6));
      }
      const RL = await g('raices-lab.json');
      if (RL) RL.raices.forEach(r => add('raiz', r.c || heb(r.r), 'Raíz ' + r.rd, [heb(r.r), r.rd, r.rd.replace(/־/g, '')], [r.sig, r.campo, r.nota, r.pal.map(w => heb(w.he) + ' ' + w.gl).join(' ')].join(' '), 'raices-r-' + heb(r.r), Object.assign({ desc: r.sig, refs: r.vs.map(v => v.ref) }, r), 1.2));
      const MU = await g('mishkan-museo.json');
      if (MU) MU.objetos.forEach(o => add('museo', o.id, o.es, [o.he && heb(o.he), o.es.split(' (')[0]], [o.desc, o.funcion, o.mat, o.medidas, o.ctx].join(' '), 'mishkan-obj-' + o.id, o, 1.1));
      Object.entries(LX || {}).forEach(([k, L]) => add('lex', k, (BH_glosa(L)), [heb(L[0]), L[1], EXT.translit ? EXT.translit(L[0]) : ''], '', 'dic-' + k, { k, L }, L[3] ? 0.75 : 0.45));
      // índices invertidos
      const post = new Map(), alias = new Map(), df = new Map();
      docs.forEach((d, i) => {
        const tt = new Set(tok(d.title)), xt = new Set(tok(d.text)); d._t = tt; d._x = xt; d._title = norm(d.title);
        new Set([...tt, ...xt]).forEach(w => { df.set(w, (df.get(w) || 0) + 1); if (!post.has(w)) post.set(w, []); post.get(w).push(i); });
        d.aliases.forEach(a => { [norm(a), loose(a), heb(a)].filter(x => x && x.length > 1).forEach(x => { if (!alias.has(x)) alias.set(x, []); alias.get(x).push(i); }); });
      });
      IDX = { docs, post, alias, df, N: docs.length }; return IDX;
    })();
    return BUILDING;
  }
  // devuelve los contenidos más relevantes de toda la app para una pregunta
  const LEAD = /^(que es|que son|que era|que eran|que fue|que significa|que significan|que dice|que ensena|quien es|quien fue|quienes son|cual es|cuales son|explicame|explica|hablame de|dime que es|como es|como se dice)\s+/;
  async function search(q, opt) {
    opt = opt || {}; const I = await build(); const n = norm(q); const words = tok(q).filter(w => !/^\d+$/.test(w));
    const exp = words.concat(words.map(w => SYN[w]).filter(Boolean)); const core = exp.join(' ');
    const qcore = n.replace(LEAD, '').replace(/^(la tefila|la oracion|la bendicion|el verbo|la palabra|la parasha|el estudio)\s+/, '').trim();
    const sc = new Map(); const bump = (i, v) => sc.set(i, (sc.get(i) || 0) + v);
    const idf = w => Math.log(1 + I.N / (1 + (I.df.get(w) || 0)));
    exp.forEach(w => { (I.post.get(w) || []).forEach(i => { const d = I.docs[i]; bump(i, idf(w) * (d._t.has(w) ? 3 : 1)); }); });
    const grams = new Set(); exp.forEach((w, i) => { grams.add(w); if (exp[i + 1]) grams.add(w + ' ' + exp[i + 1]); if (exp[i + 2]) grams.add(w + ' ' + exp[i + 1] + ' ' + exp[i + 2]); }); grams.add(core); grams.add(qcore);
    const hebq = (q.match(/[\u05D0-\u05EA][\u05B0-\u05C7\u05D0-\u05EA\u05BE]*/g) || []).map(heb);
    hebq.forEach(h => { grams.add(h); ['ו', 'ה', 'ב', 'ל', 'מ', 'כ', 'ש'].forEach(p => { if (h.length > 2 && h.startsWith(p)) grams.add(h.slice(1)); }); });
    const aliasHit = new Map();
    grams.forEach(gm => { [gm, loose(gm)].forEach(x => (I.alias.get(x) || []).forEach(i => { const isHe = hebq.includes(x); const synx = words.length <= 2 && words.some(w => SYN[w] && (x === SYN[w] || x === loose(SYN[w]))); const exact = x === qcore || x === loose(qcore) || x === core || isHe || synx; const v = (isHe ? 30 : exact ? 16 : 7) * (1 + (x.split(' ').length - 1) * .4); if (v > (aliasHit.get(i) || 0)) aliasHit.set(i, v); })); });
    aliasHit.forEach((v, i) => bump(i, v));
    const qt = new Set(words.concat(hebq));
    const res = [...sc.entries()].map(([i, s]) => {
      const d = I.docs[i]; let v = s; let phrase = false;
      if (d._title === qcore) { v += 30; phrase = true; } else if (d._title.length > 3 && (d._title.startsWith(qcore + ' ') || (qcore.length > 4 && d._title.includes(qcore) && qcore.length / d._title.length > .45))) { v += 11; phrase = true; } else if (d._title.length > 6 && n.includes(d._title)) { v += 12; phrase = true; }
      // cobertura: qué parte de la pregunta explica este contenido
      const own = new Set([...d._t, ...d._x, ...d.aliases.flatMap(a => [norm(a), ...norm(a).split(' '), heb(a)])]); const cov = qt.size ? [...qt].filter(w => own.has(w) || own.has(SYN[w])).length / qt.size : 1;
      const freq = d.type === 'lex' ? Math.log10((d.data.L[5] || 0) + 1) * 1.5 : 0;
      return { d, s: (v + freq) * d.w * (.45 + cov * .75), phrase, cov };
    });
    res.sort((a, b) => b.s - a.s); return res.slice(0, opt.limit || 8);
  }
  // ¿hay un contenido claramente más pertinente que el resto? (se prefiere un contenido con título coincidente a una palabra suelta del léxico)
  function strong(R) {
    if (!R.length) return null; let [a, b] = R;
    if (a.d.type === 'lex') { const alt = R.find(r => r.d.type !== 'lex' && r.phrase && r.s >= a.s * .6); if (alt) return alt; }
    if (a.s >= 12 && (!b || a.s >= b.s * 1.2 || a.phrase && !b.phrase)) return a; if (a.s >= 24) return a; return null;
  }
  EXT.kb = { search, strong, build, norm, heb, stats: async () => { const I = await build(); const c = {}; I.docs.forEach(d => { c[d.type] = (c[d.type] || 0) + 1; }); return { total: I.N, porTipo: c }; } };
})();
