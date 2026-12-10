/* BEIT HATZIRAH — Recorridos bíblicos: mapas interactivos (versión 2).
   Cartografía propia, sin proveedores externos ni claves:
   · Relieve: NASA Blue Marble (dominio público), entonado para Beit Hatzirah y empaquetado en data/mapa-relieve.bin.
   · Costas, ríos y lagos: Natural Earth (dominio público), en data/mapa-base.json. No se dibujan fronteras modernas.
   · Lugares: identificaciones y coordenadas de OpenBible.info, «Bible Geocoding Data» (CC BY 4.0), con cinco niveles de certeza.
   · Motor: MapLibre GL JS (licencia BSD), incluido en la app (js/maplibre-gl.js).
   Las líneas de los recorridos unen las paradas del texto: salvo las vías romanas documentadas, son reconstrucciones.
   Nunca se calculan tiempos de viaje; las distancias en línea recta solo se dan entre lugares de ubicación segura. */
(function () {
  'use strict';
  const EXT = window.BH_EXT;
  let B = null;
  const prevInit = EXT.init;
  EXT.init = api => { if (prevInit) prevInit(api); B = api; };
  const esc = s => B.esc(s);
  const N = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[֑-ׇ]/g, '');

  /* ---------- datos ---------- */
  let R = null, BYID = {};
  async function data() {
    if (R) return R;
    let d = null;
    try { d = EXT.mundo && EXT.mundo.load ? await EXT.mundo.load('recorridos.json') : null; } catch (e) { d = null; }
    if (!d || d.v !== 2) d = await B.getJSON('recorridos.json');   // un contenido local antiguo no sirve para el mapa nuevo
    R = d; BYID = {}; R.lugares.forEach(l => { BYID[l.id] = l; });
    await atlasData();
    return R;
  }
  // Atlas bíblico: tribus, ciudades de Yehoshúa, regiones, Jerusalén y biblioteca de mapas (data/atlas.json); cronología enlazada
  let AT = null, CRN = null;
  async function atlasData() {
    if (!AT) {
      try { AT = await B.getJSON('atlas.json'); } catch (e) { AT = { lugares: [], tribus: [], refugio: [], leviticas: [], regiones: [], jerusalen: { lugares: [], nota: '' }, mapas: [], cats: [], colecciones: [], fuentes: [] }; }
      try { CRN = await B.getJSON('cronologia.json'); } catch (e) { CRN = { eventos: [], periodos: [] }; }
    }
    AT.lugares.forEach(l => { l.personas = l.personas || []; l.refs = l.refs || []; if (!BYID[l.id]) BYID[l.id] = l; });
    AT.jerusalen.lugares.forEach(l => { l.personas = l.personas || []; l.tipo = 'Jerusalén'; if (!BYID[l.id]) BYID[l.id] = l; });
    return AT;
  }
  const NIV = { A: 'Identificado arqueológicamente', B: 'Ubicación conocida', C: 'Localización tradicional', D: 'Ubicación discutida', E: 'Reconstrucción hipotética', R: 'Región (sin límites precisos)' };
  const NIV_TXT = {
    A: 'El sitio está identificado por inscripciones o por excavaciones que coinciden con las fuentes antiguas.',
    B: 'La ubicación se conoce por la continuidad del nombre y las fuentes antiguas, sin dudas serias.',
    C: 'Ubicación transmitida por la tradición (peregrinos, iglesias, comunidades), sin confirmación independiente.',
    D: 'Hay dos o más candidatos con defensores académicos serios. Se muestra el más citado y las alternativas.',
    E: 'Propuesta minoritaria o reconstrucción sin anclaje firme.',
    R: 'Es una región: el punto solo indica su zona central; sus límites no se conocen con precisión.'
  };
  const TRAMO = { corredor: 'Corredor reconstruido', via: 'Vía romana documentada', mar: 'Travesía por mar', hipotetico: 'Tramo hipotético', sin: 'El texto no indica el camino' };
  const GRUPOS = [
    ['patriarcas', 'Rutas patriarcales', '#D9B46A', r => r.cat === 'patriarcas'],
    ['exodo', 'Éxodo', '#C9764A', r => r.cat === 'exodo'],
    ['conquista', 'Conquista', '#B89A55', r => r.cat === 'conquista'],
    ['reyes', 'Reyes y profetas', '#9DAA72', r => r.cat === 'reyes'],
    ['yahshua', 'Ministerio de Yahshúa', '#F0D9A2', r => ['nacimiento', 'galilea', 'subida', 'samaria', 'jerusalen'].includes(r.id)],
    ['emisarios', 'Viajes de los emisarios', '#7FB2BC', r => ['emisarios', 'shaul-damasco', 'pablo1', 'pablo2', 'pablo3', 'pablo-roma'].includes(r.id)]
  ];
  const colorRuta = r => (GRUPOS.find(g => g[3](r)) || [0, 0, '#D9B46A'])[2];
  const hav = (a, b) => { const R0 = 6371, t = x => x * Math.PI / 180; const dLa = t(b.lat - a.lat), dLo = t(b.lon - a.lon); const h = Math.sin(dLa / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dLo / 2) ** 2; return 2 * R0 * Math.asin(Math.sqrt(h)); };
  const seguro = l => l && (l.nivel === 'A' || l.nivel === 'B');

  /* ---------- motor del mapa (carga diferida) ---------- */
  let mlP = null;
  function loadML() {
    if (window.maplibregl) return Promise.resolve();
    if (mlP) return mlP;
    mlP = new Promise((res, rej) => {
      if (!document.querySelector('link[href="css/maplibre-gl.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/maplibre-gl.css'; document.head.appendChild(l); }
      const s = document.createElement('script'); s.src = 'js/maplibre-gl.js'; s.onload = () => { protocolo(); res(); }; s.onerror = () => { mlP = null; rej(new Error('No se pudo cargar el mapa.')); };
      document.head.appendChild(s);
    });
    return mlP;
  }
  // Paquete de relieve: un solo archivo con todas las teselas (fácil de guardar sin conexión)
  let PK = null, PKp = null; const TCACHE = new Map();
  function pack() {
    if (PK) return Promise.resolve(PK);
    if (!PKp) PKp = fetch('data/mapa-relieve.bin').then(r => { if (!r.ok) throw new Error('relieve'); return r.arrayBuffer(); }).then(buf => {
      const dv = new DataView(buf); const n = dv.getUint32(4, true);
      PK = { buf, idx: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))), off: 8 + n }; return PK;
    }).catch(e => { PKp = null; throw e; });
    return PKp;
  }
  let BLANK = null;
  async function blank() {
    if (BLANK) return BLANK;
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#34505b'; x.fillRect(0, 0, 256, 256);
    BLANK = await new Promise(r => c.toBlob(b => b.arrayBuffer().then(r), 'image/png')); return BLANK;
  }
  async function tile(z, x, y) {
    const P = await pack(); const k = z + '/' + x + '/' + y; const e = P.idx[k];
    if (e) return P.buf.slice(P.off + e[0], P.off + e[0] + e[1]);
    // sin tesela propia: se amplía la del nivel superior disponible (sin inventar detalle)
    for (let d = 1; d <= z; d++) {
      const pz = z - d, px = x >> d, py = y >> d, pe = P.idx[pz + '/' + px + '/' + py];
      if (!pe) continue;
      const key = 'u' + k; if (TCACHE.has(key)) return TCACHE.get(key);
      const bmp = await createImageBitmap(new Blob([P.buf.slice(P.off + pe[0], P.off + pe[0] + pe[1])], { type: 'image/webp' }));
      const s = 256 >> d, sx = (x - (px << d)) * s, sy = (y - (py << d)) * s;
      const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
      g.drawImage(bmp, sx, sy, s, s, 0, 0, 256, 256);
      const out = await new Promise(r => c.toBlob(b => b.arrayBuffer().then(r), 'image/webp', 0.8));
      if (TCACHE.size > 200) TCACHE.clear(); TCACHE.set(key, out); return out;
    }
    return blank();
  }
  function protocolo() {
    maplibregl.addProtocol('bht', async params => { const m = params.url.match(/^bht:\/\/(\d+)\/(\d+)\/(\d+)/); return { data: await tile(+m[1], +m[2], +m[3]) }; });
  }
  let BASE = null;
  const baseGeo = async () => BASE || (BASE = await B.getJSON('mapa-base.json').catch(() => ({ type: 'FeatureCollection', features: [] })));
  const FC = f => ({ type: 'FeatureCollection', features: f || [] });
  const SAT = 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y}/{x}.jpg';

  /* ---------- estado del mapa activo ---------- */
  let MAP = null, MK = [], LBL = [], mode = '', ui = {};
  function destroy() {
    if (anim.raf) cancelAnimationFrame(anim.raf); anim.raf = 0; clearTimeout(anim.t); anim.playing = false;
    if (MAP) { try { MAP.remove(); } catch (e) { } }
    MAP = null; MK = []; LBL = []; document.body.classList.remove('rc2-on');
    window.removeEventListener('resize', fit);
  }
  window.addEventListener('hashchange', () => { if (!/^#(recorridos-(mapa|r-)|atlas-(m-|tribus|lugar|jerusalen))/.test(location.hash)) destroy(); });
  function fit() {
    const w = document.getElementById('rc2'); if (!w) return;
    const h = document.querySelector('#view header.top'); const tb = document.querySelector('.tabbar');
    w.style.top = (h ? Math.max(0, h.getBoundingClientRect().bottom) : 0) + 'px';
    const tr = tb && getComputedStyle(tb).display !== 'none' ? tb.getBoundingClientRect() : null;
    const side = tr && tr.height > innerHeight * .6; // barra lateral (tablet y escritorio)
    w.style.bottom = (tr && !side ? Math.max(0, innerHeight - tr.top) : 0) + 'px';
    w.style.left = (side ? tr.right : 0) + 'px';
    if (MAP) MAP.resize();
  }
  const desk = () => window.innerWidth >= 900;
  function pad() {
    const p = document.getElementById('rc2-panel'); const o = { top: 70, right: 60, bottom: 40, left: 40 };
    if (p && !p.hidden) { if (desk()) o.left = p.offsetWidth + 40; else o.bottom = Math.min(p.offsetHeight, window.innerHeight * 0.5) + 24; }
    return o;
  }

  async function crearMapa(opts) {
    destroy();
    await Promise.all([loadML(), data()]);
    const base = await baseGeo();
    document.body.classList.add('rc2-on'); fit(); window.addEventListener('resize', fit);
    const map = MAP = new maplibregl.Map({
      container: 'rc2-map', attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false,
      minZoom: 3.2, maxZoom: opts.maxZoom || 12.5, maxBounds: [[-14, 13], [62, 48.5]], center: opts.center || [35.25, 31.75], zoom: opts.zoom || 6.4, renderWorldCopies: false, fadeDuration: 150,
      style: {
        version: 8,
        sources: {
          relieve: { type: 'raster', tiles: ['bht://{z}/{x}/{y}'], tileSize: 256, minzoom: 3, maxzoom: 8, bounds: [-12, 15, 60, 47] },
          sat: { type: 'raster', tiles: [SAT], tileSize: 256, minzoom: 3, maxzoom: 16 }, regiones: { type: 'geojson', data: FC() },
          base: { type: 'geojson', data: base },
          tribus: { type: 'geojson', data: FC() }, reinos: { type: 'geojson', data: FC() }, imperio: { type: 'geojson', data: FC() },
          grupos: { type: 'geojson', data: FC() }, ruta: { type: 'geojson', data: FC() }, prog: { type: 'geojson', data: FC() }, alt: { type: 'geojson', data: FC() }
        },
        layers: [
          { id: 'fondo', type: 'background', paint: { 'background-color': '#34505b' } },
          { id: 'relieve', type: 'raster', source: 'relieve', paint: { 'raster-fade-duration': 180, 'raster-contrast': 0.04 } },
          { id: 'sat', type: 'raster', source: 'sat', layout: { visibility: opts.sat ? 'visible' : 'none' }, paint: { 'raster-fade-duration': 220, 'raster-saturation': -0.15, 'raster-contrast': 0.05 } },
          { id: 'regiones', type: 'circle', source: 'regiones', paint: { 'circle-color': ['case', ['==', ['get', 'sel'], 1], '#E4C989', '#C9A55F'], 'circle-opacity': ['case', ['==', ['get', 'sel'], 1], 0.45, 0.26], 'circle-blur': 0.1, 'circle-stroke-width': 1.2, 'circle-stroke-color': 'rgba(255,243,214,.85)', 'circle-radius': ['interpolate', ['exponential', 2], ['zoom'], 3, ['get', 'r3'], 12, ['*', ['get', 'r3'], 512]] } },
          { id: 'lagos', type: 'fill', source: 'base', filter: ['==', ['get', 'c'], 'lago'], paint: { 'fill-color': '#3a5965', 'fill-opacity': 0.9 } },
          { id: 'rios', type: 'line', source: 'base', filter: ['==', ['get', 'c'], 'rio'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#4b7280', 'line-opacity': 0.85, 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 0.5, 7, 1.3, 11, 2.6] } },
          { id: 'costa', type: 'line', source: 'base', filter: ['==', ['get', 'c'], 'costa'], paint: { 'line-color': 'rgba(234,213,160,.55)', 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 0.4, 9, 1.1] } },
          { id: 'imperio', type: 'circle', source: 'imperio', paint: { 'circle-color': '#E4C989', 'circle-opacity': 0.16, 'circle-blur': 0.9, 'circle-radius': ['interpolate', ['exponential', 2], ['zoom'], 3, ['get', 'r3'], 10, ['*', ['get', 'r3'], 128]] } },
          { id: 'tribus', type: 'circle', source: 'tribus', paint: { 'circle-color': ['get', 'col'], 'circle-opacity': 0.30, 'circle-blur': 0.55, 'circle-radius': ['interpolate', ['exponential', 2], ['zoom'], 3, ['get', 'r3'], 12, ['*', ['get', 'r3'], 512]] } },
          { id: 'reinos-f', type: 'line', source: 'reinos', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#7a2e1f', 'line-width': ['interpolate', ['linear'], ['zoom'], 5, 3, 10, 9], 'line-opacity': 0.28, 'line-blur': 3 } },
          { id: 'reinos-l', type: 'line', source: 'reinos', paint: { 'line-color': '#5a1f14', 'line-width': 1.4, 'line-dasharray': [2, 2] } },
          { id: 'grupos-c', type: 'line', source: 'grupos', filter: ['!=', ['get', 't'], 'sin'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': 'rgba(25,20,12,.55)', 'line-width': ['interpolate', ['linear'], ['zoom'], 4, 2.6, 9, 4.6] } },
          { id: 'grupos', type: 'line', source: 'grupos', filter: ['!=', ['get', 't'], 'sin'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'col'], 'line-width': ['interpolate', ['linear'], ['zoom'], 4, 1.3, 9, 2.6], 'line-dasharray': [2.2, 1.6] } },
          { id: 'ruta-base', type: 'line', source: 'ruta', filter: ['!=', ['get', 't'], 'sin'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': 'rgba(246,241,231,.55)', 'line-width': ['interpolate', ['linear'], ['zoom'], 4, 1, 9, 1.8], 'line-dasharray': [1.5, 2] } },
          { id: 'prog-casing', type: 'line', source: 'prog', filter: ['!=', ['get', 't'], 'sin'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': 'rgba(17,12,6,.6)', 'line-width': ['interpolate', ['linear'], ['zoom'], 4, 4.5, 9, 7.5] } },
          { id: 'prog-via', type: 'line', source: 'prog', filter: ['==', ['get', 't'], 'via'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#E4C989', 'line-width': ['interpolate', ['linear'], ['zoom'], 4, 2.6, 9, 4.6] } },
          { id: 'prog-corredor', type: 'line', source: 'prog', filter: ['in', ['get', 't'], ['literal', ['corredor', 'inicio']]], layout: { 'line-cap': 'butt', 'line-join': 'round' }, paint: { 'line-color': '#E4C989', 'line-width': ['interpolate', ['linear'], ['zoom'], 4, 2.6, 9, 4.6], 'line-dasharray': [2.4, 1.1] } },
          { id: 'prog-mar', type: 'line', source: 'prog', filter: ['==', ['get', 't'], 'mar'], layout: { 'line-cap': 'round' }, paint: { 'line-color': '#CFE3E6', 'line-width': ['interpolate', ['linear'], ['zoom'], 4, 2.2, 9, 3.8], 'line-dasharray': [0.2, 1.8] } },
          { id: 'prog-hip', type: 'line', source: 'prog', filter: ['==', ['get', 't'], 'hipotetico'], layout: { 'line-cap': 'butt' }, paint: { 'line-color': '#E4C989', 'line-opacity': 0.6, 'line-width': ['interpolate', ['linear'], ['zoom'], 4, 1.6, 9, 3], 'line-dasharray': [1, 2.2] } },
          { id: 'alt-l', type: 'line', source: 'alt', paint: { 'line-color': '#F6F1E7', 'line-width': 1, 'line-dasharray': [1, 2], 'line-opacity': 0.8 } }
        ]
      }
    });
    map.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: (opts.sat ? 'Imagen satelital: Sentinel-2 cloudless — s2maps.eu, EOX IT Services (datos modificados de Copernicus Sentinel 2020) · ' : '') + 'Relieve: NASA Blue Marble · Costas y ríos: Natural Earth · Lugares: OpenBible.info (CC BY 4.0) · MapLibre' }), 'bottom-right');
    if (opts.sat) { let avis = false; map.on('error', ev => { if (avis || !ev || !ev.sourceId || ev.sourceId !== 'sat') return; avis = true; const w = document.getElementById('rc2'); if (w && !w.querySelector('.at-satoff')) w.insertAdjacentHTML('beforeend', '<p class="at-satoff">' + (navigator.onLine === false ? 'Sin conexión: se muestra el relieve en lugar de la imagen satelital.' : 'La imagen satelital no está disponible ahora; se muestra el relieve.') + '</p>'); }); }
    map.addControl(new maplibregl.ScaleControl({ maxWidth: 90, unit: 'metric' }), 'bottom-left');
    await new Promise(r => map.once('load', r));
    const at = document.querySelector('#rc2 .maplibregl-ctrl-attrib'); if (at) at.classList.remove('maplibregl-compact-show');
    map.on('moveend', () => colisiones());
    map.on('zoom', () => zoomVis());
    return map;
  }

  /* ---------- marcadores y etiquetas ---------- */
  const IMP_FIJA = { jerusalen: 3, babel: 3, ninive: 3, roma: 3, damasco: 3.5, egipto: 3.5, antioquia: 4, efeso: 4, corinto: 4.5, atenas: 4.5, ur: 4, haran: 4.5, shushan: 4.5, sinai: 5, tarshish: 3.5, malta: 5, cesarea: 5.5, yerijo: 6, shejem: 6.2, hevron: 6.2, beersheva: 6.2, kadesh: 5.8, ramses: 5.8, natzrat: 6.5, kfarnajum: 6.6, filipos: 5.5, tesalonica: 5.5, tarso: 5.2, shomron: 6.4, beitlejem: 6.8 };
  const DENSO = new Set(['olivos', 'getsemani', 'golgota', 'betfague', 'beitaniya', 'moria', 'mamre', 'majpela', 'guerizim', 'ebal', 'sukot-y', 'penuel', 'majanayim', 'guibea', 'rama', 'mitzpa', 'anatot', 'givon', 'ai', 'betel', 'emaus', 'korazin', 'betsaida', 'magdala', 'tiberias', 'kursi']);
  function labZ(l) {
    if (IMP_FIJA[l.id]) return IMP_FIJA[l.id];
    if (DENSO.has(l.id)) return 9.4;
    const n = R.rutas.filter(r => r.paradas.includes(l.id)).length;
    if (l.lon < 33 || l.lon > 37) return n >= 2 ? 5 : 5.8;   // fuera de Israel la densidad es menor
    return n >= 3 ? 7 : n >= 2 ? 7.6 : 8.2;
  }
  function markerEl(l, extra) {
    const el = document.createElement('button'); el.type = 'button';
    el.className = 'rc2-mk n' + l.nivel + (extra ? ' ' + extra : ''); el.dataset.id = l.id;
    el.setAttribute('aria-label', l.es + ' — ' + NIV[l.nivel]);
    el.innerHTML = '<i class="rc2-dot"></i><span class="rc2-lb">' + esc(l.es.replace(/ \((?!.*\().*\)$/, '')) + '</span>';
    el.addEventListener('click', ev => { ev.stopPropagation(); if (ui.onPlace) ui.onPlace(l.id); });
    return el;
  }
  function addPlaces(list, opts = {}) {
    MK.forEach(m => m.m.remove()); MK = [];
    list.forEach((l, i) => {
      const el = markerEl(l, opts.cls ? opts.cls(l, i) : '');
      const m = new maplibregl.Marker({ element: el, anchor: 'left', offset: [-7, 0] }).setLngLat([l.lon, l.lat]).addTo(MAP);
      MK.push({ m, el, l, z: opts.allLabels ? 0 : labZ(l), dz: opts.allLabels ? 0 : (DENSO.has(l.id) ? 8.6 : Math.max(2.6, labZ(l) - 1.3)), pri: opts.pri ? opts.pri(l, i) : -labZ(l) });
    });
    zoomVis(); colisiones();
  }
  function addLabels(items) {   // etiquetas de capas (geografía, tribus, reinos, imperios)
    items.forEach(it => {
      const el = document.createElement('div'); el.className = 'rc2-tx ' + it.k; el.innerHTML = esc(it.t) + (it.he ? '<span class="he" lang="he">' + esc(it.he) + '</span>' : '');
      const m = new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat([it.lon, it.lat]).addTo(MAP);
      LBL.push({ m, el, z: it.z || 0, zmax: it.zmax || 99, capa: it.capa });
    });
    zoomVis();
  }
  function quitarCapa(capa) { LBL = LBL.filter(x => { if (x.capa === capa) { x.m.remove(); return false; } return true; }); }
  function zoomVis() {
    if (!MAP) return; const z = MAP.getZoom();
    MK.forEach(x => { x.el.classList.toggle('off', z < x.dz && !x.el.classList.contains('sel') && !x.el.classList.contains('on')); x.el.classList.toggle('nolab', z < x.z && !x.el.classList.contains('sel') && !x.el.classList.contains('on')); });
    LBL.forEach(x => { x.el.classList.toggle('off', z < x.z || z > x.zmax); });
  }
  // Evita que las etiquetas se superpongan: se muestran primero las más importantes
  function colisiones() {
    if (!MAP) return;
    const rect = e => { const r = e.getBoundingClientRect(); return [r.left - 2, r.top - 1, r.right + 2, r.bottom + 1]; };
    const over = (a, b) => !(a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3]);
    const act = MK.filter(x => !x.el.classList.contains('off') && x.el.style.display !== 'none');
    act.forEach(x => x.el.classList.remove('hide', 'hidedot'));
    const rank = x => (x.el.classList.contains('sel') ? 1e6 : 0) + (x.el.classList.contains('on') ? 1e3 : 0) + x.pri;
    act.sort((a, b) => rank(b) - rank(a));
    const placed = [], dots = [];
    for (const x of act) {
      const d = x.el.querySelector('.rc2-dot'); if (!d) continue; const dr = rect(d);
      if (placed.some(b => over(dr, b)) && !x.el.classList.contains('sel') && !x.el.classList.contains('on')) { x.el.classList.add('hidedot'); continue; }
      dots.push(dr);
      if (x.el.classList.contains('nolab')) continue;
      const lb = x.el.querySelector('.rc2-lb'); const lr = rect(lb);
      if (!x.el.classList.contains('sel') && (placed.some(b => over(lr, b)) || dots.slice(0, -1).some(b => over(lr, b)))) { x.el.classList.add('hide'); continue; }
      placed.push(lr, dr);
    }
  }


  /* ---------- capas ---------- */
  const CAPAS = { fisica: true, lugares: true, tribus: false, reinos: false, imperio: '', grupos: [] };
  function capaFisica(on) {
    quitarCapa('fisica'); if (!on) return;
    addLabels(R.capas.fisica.map(f => ({ t: f.t, he: f.he, lat: f.lat, lon: f.lon, k: 'f-' + f.k, z: f.z, zmax: f.k === 'region2' ? 7.5 : 99, capa: 'fisica' })));
  }
  const TCOL = ['#C6A15B', '#9C6B3C', '#7D8A55', '#B07D52', '#8F7A4A', '#A66A4D', '#6F8A7A'];
  function capaTribus(on) {
    quitarCapa('tribus');
    const k = 156543.03392;   // metros por píxel en z0 (ecuador)
    MAP.getSource('tribus').setData(FC(on ? R.capas.tribus.map((t, i) => ({ type: 'Feature', properties: { col: TCOL[i % TCOL.length], r3: t.km * 1000 / (k * Math.cos(t.lat * Math.PI / 180) / 8) }, geometry: { type: 'Point', coordinates: [t.lon, t.lat] } })) : []));
    if (on) addLabels(R.capas.tribus.map(t => ({ t: t.t, lat: t.lat, lon: t.lon, k: 'f-tribu', z: 6.6, capa: 'tribus' })));
  }
  function capaReinos(on) {
    quitarCapa('reinos');
    MAP.getSource('reinos').setData(FC(on ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: R.capas.reinos.frontera } }] : []));
    if (!on) return;
    addLabels(R.capas.reinos.etiquetas.map(e => ({ t: e.t, lat: e.lat, lon: e.lon, k: 'f-reino', z: 6, capa: 'reinos' })));
    addLabels(R.capas.reinos.vecinos.map(e => ({ t: e.t, lat: e.lat, lon: e.lon, k: 'f-vecino', z: 6.6, capa: 'reinos' })));
  }
  function capaImperio(id) {
    quitarCapa('imperio'); const I = R.capas.imperios.find(x => x.id === id);
    MAP.getSource('imperio').setData(FC(I ? [{ type: 'Feature', properties: { r3: 60 }, geometry: { type: 'Point', coordinates: [I.lon, I.lat] } }] : []));
    MK.forEach(x => x.el.classList.toggle('cap', !!I && I.capitales.includes(x.l.id)));
    if (I) addLabels([{ t: I.t, lat: I.lat, lon: I.lon, k: 'f-imperio', z: 0, capa: 'imperio' }]);
  }
  function capaGrupos(ids) {
    const f = [];
    R.rutas.forEach(r => { const g = GRUPOS.find(g => ids.includes(g[0]) && g[3](r)); if (g) segmentos(r).forEach(s => f.push({ type: 'Feature', properties: { t: s.t, col: g[2] }, geometry: { type: 'LineString', coordinates: s.c } })); });
    MAP.getSource('grupos').setData(FC(f));
  }
  function aplicarCapas() {
    capaFisica(CAPAS.fisica); capaTribus(CAPAS.tribus); capaReinos(CAPAS.reinos); capaImperio(CAPAS.imperio); capaGrupos(CAPAS.grupos);
    MK.forEach(x => { x.el.style.display = CAPAS.lugares || x.el.classList.contains('on') ? '' : 'none'; });
    const info = document.getElementById('rc2-capinfo'); if (info) info.innerHTML = capaInfo();
  }
  function capaInfo() {
    const out = [];
    if (CAPAS.tribus) out.push('<p><b>Territorios de las tribus:</b> reconstrucción aproximada a partir de Yehoshúa 13–19. Los atlas unen las localidades identificadas; entre ellas la línea es interpolada, por eso aquí se muestran zonas difusas y no fronteras.</p>');
    if (CAPAS.reinos) out.push('<p><b>Reinos de Israel y Judá:</b> ' + esc(R.capas.reinos.nota) + '</p>');
    const I = R.capas.imperios.find(x => x.id === CAPAS.imperio);
    if (I) out.push('<p><b>' + esc(I.t) + '</b> (' + esc(I.fecha) + '): ' + esc(I.desc) + ' Extensión aproximada; las fronteras antiguas eran zonas de control desigual y no se dibujan.</p>');
    return out.join('');
  }

  /* ---------- geometría de los recorridos ---------- */
  function segmentos(r) {
    const out = [];
    for (let i = 1; i < r.pasos.length; i++) {
      const a = BYID[r.pasos[i - 1].l], b = BYID[r.pasos[i].l], s = r.pasos[i];
      if (!a || !b || a.id === b.id) { out.push({ t: 'sin', c: [[a.lon, a.lat], [b.lon, b.lat]], i }); continue; }
      out.push({ t: s.tr === 'inicio' ? 'corredor' : s.tr, c: [[a.lon, a.lat]].concat(s.w || [], [[b.lon, b.lat]]), i });
    }
    return out;
  }
  const lenOf = c => { let L = 0; for (let i = 1; i < c.length; i++) L += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]); return L; };
  function partial(c, f) {   // los primeros f (0–1) de una línea
    const tot = lenOf(c); let need = tot * f; const out = [c[0]];
    for (let i = 1; i < c.length; i++) {
      const d = Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
      if (need >= d) { out.push(c[i]); need -= d; } else { const t = d ? need / d : 0; out.push([c[i - 1][0] + (c[i][0] - c[i - 1][0]) * t, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * t]); break; }
    }
    return out;
  }
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  /* ---------- reproductor de recorridos ---------- */
  const anim = { r: null, i: 0, playing: false, raf: 0, t: 0, head: null };
  function setProg(upto, frac) {
    const segs = segmentos(anim.r); const f = [];
    segs.forEach(s => { if (s.i < upto) f.push({ type: 'Feature', properties: { t: s.t }, geometry: { type: 'LineString', coordinates: s.c } }); else if (s.i === upto && frac > 0) f.push({ type: 'Feature', properties: { t: s.t }, geometry: { type: 'LineString', coordinates: partial(s.c, frac) } }); });
    MAP.getSource('prog').setData(FC(f));
  }
  function camara(i, dur) {
    const r = anim.r; const pts = [BYID[r.pasos[i].l]];
    if (i > 0) { pts.push(BYID[r.pasos[i - 1].l]); (r.pasos[i].w || []).forEach(w => pts.push({ lon: w[0], lat: w[1] })); }
    const lons = pts.map(p => p.lon), lats = pts.map(p => p.lat);
    const bb = [[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]];
    const span = Math.max(bb[1][0] - bb[0][0], bb[1][1] - bb[0][1]);
    MAP.fitBounds(bb, { padding: pad(), maxZoom: span < 0.15 ? 9.6 : span < 0.6 ? 8.8 : 8, duration: dur, essential: true });
  }
  function irA(i, animar) {
    const r = anim.r; i = Math.max(0, Math.min(r.pasos.length - 1, i));
    if (anim.raf) cancelAnimationFrame(anim.raf); anim.raf = 0; clearTimeout(anim.t);
    anim.i = i; pintarPaso(); marcarParadas();
    history.replaceState(null, '', '#recorridos-r-' + r.id + '-' + i);
    const pr = B.Store.get('rc:prog', {}) || {}; if ((pr[r.id] || 0) < i + 1) { pr[r.id] = i + 1; B.Store.set('rc:prog', pr); }
    const st = r.pasos[i]; const tr = st.tr;
    const to = BYID[st.l];
    if (!animar || i === 0 || tr === 'sin' || r.pasos[i - 1].l === st.l) {
      setProg(i, 1); camara(i, animar ? 1400 : 0); moverCabeza([to.lon, to.lat]); if (anim.playing) programar(); return;
    }
    camara(i, 1300);
    const seg = segmentos(r).find(s => s.i === i); const dur = Math.min(3200, 1100 + lenOf(seg.c) * 220); const t0 = performance.now() + 500;
    const step = now => {
      const f = Math.max(0, Math.min(1, (now - t0) / dur)); const e = ease(f);
      setProg(i, e); const c = partial(seg.c, e); moverCabeza(c[c.length - 1]);
      if (f < 1) anim.raf = requestAnimationFrame(step); else { anim.raf = 0; if (anim.playing) programar(); }
    };
    anim.raf = requestAnimationFrame(step);
  }
  function programar() { clearTimeout(anim.t); anim.t = setTimeout(() => { if (!anim.playing) return; if (anim.i < anim.r.pasos.length - 1) irA(anim.i + 1, true); else { anim.playing = false; botonPlay(); } }, 4200); }
  function moverCabeza(ll) {
    if (!anim.head) { const el = document.createElement('div'); el.className = 'rc2-head'; anim.head = new maplibregl.Marker({ element: el }).setLngLat(ll).addTo(MAP); }
    else anim.head.setLngLat(ll);
  }
  function marcarParadas() {
    const r = anim.r; const ids = r.pasos.map(p => p.l);
    MK.forEach(x => { const k = ids.indexOf(x.l.id); x.el.classList.toggle('sel', x.l.id === r.pasos[anim.i].l); x.el.classList.toggle('done', k >= 0 && ids.slice(0, anim.i + 1).includes(x.l.id)); });
    zoomVis(); setTimeout(colisiones, 60);
  }
  function botonPlay() { const b = document.getElementById('rc2-play'); if (b) { b.innerHTML = anim.playing ? IC.pause : IC.play; b.setAttribute('aria-label', anim.playing ? 'Pausar' : 'Reproducir el recorrido'); } }
  const IC = {
    play: '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>',
    prev: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    first: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 6v12M18 6l-8 6 8 6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    minus: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    capas: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>',
    centro: '<svg viewBox="0 0 24 24" width="20" height="20"><circle cx="12" cy="12" r="3.2" fill="currentColor"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    buscar: '<svg viewBox="0 0 24 24" width="19" height="19"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    cerrar: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    asa: '<span class="rc2-grip" aria-hidden="true"></span>'
  };

  /* ---------- piezas de interfaz ---------- */
  const refBtn = r => '<button class="rc2-ref" data-act="rc2-ref" data-r="' + esc(r) + '">' + esc(B.refLabel(r)) + '</button>';
  const badge = n => '<span class="rc2-badge n' + n + '"><i></i>' + esc(NIV[n]) + '</span>';
  const heTag = l => l.he ? '<span class="he rc2-he" lang="he">' + esc(l.he) + '</span>' + (l.hes === 'delitzsch' ? '<small class="rc2-hes">en el Brit Hadashá hebreo (Delitzsch)</small>' : '') : '';
  function imgHTML(l) {
    if (!l.img) return '';
    if (EXT.recursos) return EXT.recursos.figura(l.img.f, { alt: 'Vista del sitio identificado: ' + (l.ident || l.es), cap: 'Sitio identificado: ' + (l.ident || l.es), credito: l.img.c, ph: l.img.ph, w: 720 });
    const src = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(l.img.f) + '?width=640';
    return '<figure class="rc2-img"><img src="' + esc(src) + '" alt="' + esc('Vista del sitio identificado: ' + (l.ident || l.es)) + '" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest(\'figure\').remove()"><figcaption>Sitio identificado: ' + esc(l.ident || l.es) + ' · Foto: ' + esc(l.img.c || 'Wikimedia Commons') + ' · <a href="' + esc(l.img.u) + '" target="_blank" rel="noopener">Wikimedia Commons (licencia en su página)</a></figcaption></figure>';
  }
  function eventos(l) {
    const out = [];
    R.rutas.forEach(r => r.pasos.forEach((p, i) => { if (p.l === l.id) out.push([r, i, p]); }));
    return out;
  }
  function fichaHTML(l) {
    const ev = eventos(l); const rutas = [...new Set(ev.map(e => e[0]))];
    const mundo = l.k ? '<a class="rc2-link" href="#dic-' + l.k + '">Diccionario</a><a class="rc2-link" href="#concordancia-' + l.k + '">Todas las apariciones</a>' : '';
    return '<article class="rc2-card">' + imgHTML(l) +
      '<header><p class="rc2-kicker">' + esc(l.region || '') + (l.tipo ? ' · ' + esc(l.tipo) : '') + '</p><h2>' + esc(l.es) + '</h2>' + heTag(l) + badge(l.nivel) + '</header>' +
      '<p class="rc2-niv">' + esc(NIV_TXT[l.nivel]) + (l.ident ? ' <b>Sitio:</b> ' + esc(l.ident) + '.' : '') + '</p>' +
      (l.desc ? '<p class="rc2-desc">' + esc(l.desc) + '</p>' : l.auto ? '<p class="rc2-desc">Lugar nombrado en ' + (l.nrefs || l.refs.length) + ' versículo' + ((l.nrefs || l.refs.length) === 1 ? '' : 's') + ' del Tanaj. ' + (l.he ? 'Nombre en español transliterado del hebreo con el criterio de Beit Hatzirah.' : '') + '</p>' : '') +
      atlasExtra(l) +
      (l.alt && l.alt.length ? '<section><h3>Otras ubicaciones propuestas</h3><ul class="rc2-alt">' + l.alt.map((a, i) => '<li><button data-act="rc2-alt" data-id="' + l.id + '" data-i="' + i + '">' + esc(a.n) + '</button> ' + badge(a.nivel) + '<span>' + esc(a.nota) + '</span></li>').join('') + '</ul></section>' : '') +
      (ev.length ? '<section><h3>Acontecimientos bíblicos</h3><ul class="rc2-ev">' + ev.slice(0, 12).map(([r, i, p]) => '<li><p>' + esc(p.ev) + '</p><div>' + refBtn(p.ref) + '<a class="rc2-link" href="#recorridos-r-' + r.id + '-' + i + '">' + esc(r.t) + '</a></div></li>').join('') + '</ul></section>' : '') +
      (l.personas && l.personas.length ? '<section><h3>Personajes</h3><div class="rc2-chips">' + l.personas.map(p => '<button class="rc2-chip" data-act="rc2-persona" data-p="' + esc(p) + '">' + esc(p) + '</button>').join('') + '</div></section>' : '') +
      (l.refs.length ? '<section><h3>Referencias de las Escrituras</h3><div class="rc2-chips">' + l.refs.map(refBtn).join('') + '</div>' + (l.nrefs > l.refs.length ? '<p class="rc2-small">Se muestran ' + l.refs.length + ' de ' + l.nrefs + '.' + (l.k ? ' <a href="#concordancia-' + l.k + '">Ver todas</a>' : '') + '</p>' : '') + '</section>' : '') +
      (rutas.length ? '<section><h3>Recorridos</h3><div class="rc2-chips">' + rutas.map(r => '<a class="rc2-chip" href="#recorridos-r-' + r.id + '">' + esc(r.t) + '</a>').join('') + '</div></section>' : '') +
      '<section class="rc2-tools"><button class="btn solid" data-act="rc2-moreh" data-id="' + l.id + '">Preguntar al Moreh sobre ' + esc(l.es.split(' (')[0]) + '</button><button class="btn" data-act="rc2-medir" data-id="' + l.id + '">Distancia a otro lugar</button>' + mundo + '</section>' +
      cercanos(l) +
      '<p class="rc2-coord">Coordenadas del sitio: ' + l.lat.toFixed(4) + '° N, ' + l.lon.toFixed(4) + '° E · Fuente de la identificación: OpenBible.info (CC BY 4.0).</p></article>';
  }
  function leyenda() {
    return '<div class="rc2-leg"><h3>Certeza de las ubicaciones</h3>' + ['A', 'B', 'C', 'D', 'E', 'R'].map(n => '<p>' + badge(n) + '</p>').join('') +
      '<h3>Tramos de los recorridos</h3><p><i class="rc2-ln corredor"></i>' + esc(TRAMO.corredor) + '</p><p><i class="rc2-ln via"></i>' + esc(TRAMO.via) + '</p><p><i class="rc2-ln mar"></i>' + esc(TRAMO.mar) + '</p><p><i class="rc2-ln hipotetico"></i>' + esc(TRAMO.hipotetico) + '</p>' +
      '<p class="rc2-small">Las líneas unen las paradas que da el texto; salvo las vías romanas, el camino exacto no se conoce. No se dibujan fronteras modernas.</p></div>';
  }
  function panelCapas() {
    const sw = (k, t, on) => '<label class="rc2-sw"><input type="checkbox" data-capa="' + k + '"' + (on ? ' checked' : '') + '><span>' + esc(t) + '</span></label>';
    return '<div class="rc2-pop" id="rc2-capas" hidden><header><b>Capas del mapa</b><button class="rc2-x" data-act="rc2-capas" aria-label="Cerrar">' + IC.cerrar + '</button></header>' +
      '<div class="rc2-pop-b"><h3>Mapa</h3>' + sw('fisica', 'Geografía física (mares, ríos, montes, regiones)', CAPAS.fisica) + sw('lugares', 'Ciudades y lugares bíblicos', CAPAS.lugares) +
      sw('tribus', 'Territorios de las tribus (aproximados)', CAPAS.tribus) + sw('reinos', 'Reinos de Israel y Judá', CAPAS.reinos) +
      '<h3>Imperios históricos</h3><div class="rc2-chips">' + [['', 'Ninguno']].concat(R.capas.imperios.map(i => [i.id, i.t.split(' (')[0]])).map(([id, t]) => '<button class="rc2-chip' + (CAPAS.imperio === id ? ' on' : '') + '" data-act="rc2-imp" data-id="' + id + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<h3>Recorridos en el mapa</h3>' + GRUPOS.map(g => '<label class="rc2-sw"><input type="checkbox" data-grupo="' + g[0] + '"' + (CAPAS.grupos.includes(g[0]) ? ' checked' : '') + '><span><i class="rc2-gc" style="background:' + g[2] + '"></i>' + esc(g[1]) + '</span></label>').join('') +
      '<div id="rc2-capinfo" class="rc2-capinfo">' + capaInfo() + '</div>' + leyenda() + '</div></div>';
  }
  const ctrls = () => '<div class="rc2-ctrl"><button data-act="rc2-zin" aria-label="Acercar">' + IC.plus + '</button><button data-act="rc2-zout" aria-label="Alejar">' + IC.minus + '</button><button data-act="rc2-capas" aria-label="Capas del mapa">' + IC.capas + '</button><button data-act="rc2-home" aria-label="Volver a la vista inicial">' + IC.centro + '</button></div>';
  function openPanel(html, cls) {
    const p = document.getElementById('rc2-panel'); if (!p) return;
    p.className = 'rc2-panel ' + (cls || ''); p.hidden = false; const w = document.getElementById('rc2'); if (w) w.classList.add('pnl');
    p.innerHTML = '<button class="rc2-grab" data-act="rc2-grab" aria-label="Ampliar o reducir el panel">' + IC.asa + '</button><button class="rc2-x" data-act="rc2-cerrar" aria-label="Cerrar">' + IC.cerrar + '</button><div class="rc2-scroll">' + html + '</div>';
    p.querySelector('.rc2-scroll').scrollTop = 0;
  }
  function closePanel() { const p = document.getElementById('rc2-panel'); if (p) { p.hidden = true; p.innerHTML = ''; } const w = document.getElementById('rc2'); if (w) w.classList.remove('pnl'); MK.forEach(x => x.el.classList.remove('sel')); quitarAlt(); zoomVis(); }
  function quitarAlt() { if (ui.altMk) { ui.altMk.forEach(m => m.remove()); ui.altMk = null; } if (MAP && MAP.getSource('alt')) MAP.getSource('alt').setData(FC()); }
  function mostrarAlt(l) {
    quitarAlt(); if (!l.alt || !l.alt.length) return;
    ui.altMk = l.alt.map(a => { const el = document.createElement('div'); el.className = 'rc2-altmk n' + a.nivel; el.innerHTML = '<i></i><span>' + esc(a.n) + '</span>'; return new maplibregl.Marker({ element: el, anchor: 'left', offset: [-6, 0] }).setLngLat([a.lon, a.lat]).addTo(MAP); });
    MAP.getSource('alt').setData(FC(l.alt.map(a => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[l.lon, l.lat], [a.lon, a.lat]] } }))));
  }

  /* ================= VISTAS ================= */
  // Portada del módulo
  async function vHub() {
    destroy(); await data(); const pr = B.Store.get('rc:prog', {}) || {};
    const card = r => { const n = r.pasos.length, p = Math.min(n, pr[r.id] || 0); return '<a class="rc2-rcard" href="#recorridos-r-' + r.id + '"><span class="rc2-rc-c" style="--c:' + colorRuta(r) + '"></span><b>' + esc(r.t) + '</b><span>' + esc(r.desc) + '</span><small>' + n + ' paradas' + (p ? ' · visto ' + p + ' de ' + n : '') + '</small></a>'; };
    B.view().innerHTML = B.top('Recorridos bíblicos', { back: 'menu' }) + '<div class="wrap rc2-hub">' +
      '<a class="rc2-hero" href="#recorridos-mapa"><img src="img/recorridos-portada.webp" alt="" loading="eager"><div><p class="he" lang="he">מַסָּעוֹת</p><h2>Explorar lugares bíblicos</h2><p>Un mapa con relieve, mares y ríos, ' + R.lugares.length + ' lugares con su grado de certeza, capas históricas y ' + R.rutas.length + ' recorridos animados.</p><span class="btn solid">Abrir el mapa</span></div></a>' +
      '<form class="rc2-hsearch" data-act="rc2-hsearch"><span>' + IC.buscar + '</span><input id="rc2-hq" type="search" placeholder="Buscar ciudad, región, personaje, libro, acontecimiento o recorrido" aria-label="Buscar en los recorridos" autocomplete="off"></form><div id="rc2-hres"></div>' +
      R.categorias.map(c => { const rs = R.rutas.filter(r => r.cat === c.id); return rs.length ? '<section class="rc2-cat"><h3><span>' + esc(c.t) + '</span><span class="he" lang="he">' + esc(c.he) + '</span></h3><div class="rc2-grid">' + rs.map(card).join('') + '</div></section>' : ''; }).join('') +
      '<section class="rc2-cat"><h3><span>Practicar</span></h3><div class="rc2-grid"><a class="rc2-rcard" href="#recorridos-ejercicio"><b>Ejercicio: ordenar un recorrido</b><span>Ordena las paradas en el orden del relato.</span></a></div></section>' +
      '<details class="rc2-metodo"><summary>Cómo leer estos mapas y de dónde vienen los datos</summary>' + leyenda() +
      '<p>Las distancias que muestra la app son en línea recta y solo entre lugares de ubicación segura; las distancias y los tiempos de viaje solo se citan cuando los da el propio texto. Las capas de tribus, reinos e imperios son aproximadas.</p>' +
      '<p><b>Fuentes:</b></p><ul>' + R.fuentes.map(f => '<li>' + esc(f) + '</li>').join('') + [...new Set(R.rutas.flatMap(r => r.fuentes))].filter(f => !R.fuentes.includes(f)).map(f => '<li>' + esc(f) + '</li>').join('') + '<li>Fotografías: Wikimedia Commons, con el crédito y la licencia en la página de cada imagen.</li></ul></details></div>';
  }
  // Buscador (portada y mapa)
  function buscar(q) {
    q = N(q).trim(); if (q.length < 2) return [];
    const out = []; const add = (k, t, sub, go, score) => out.push({ k, t, sub, go, score });
    const libro = (B.BOOKS || []).find(b => N(B.bookName(b.c)) === q || N(b.es || '') === q || N(b.tr || '') === q);
    R.lugares.forEach(l => {
      const n = N(l.es), h = N(l.he), id = N(l.ident);
      if (n.includes(q) || (h && h.includes(q)) || id.includes(q)) add('Lugar', l.es, l.region, 'L:' + l.id, n.startsWith(q) ? 3 : 2);
      else if (N(l.region).includes(q)) add('Región', l.es, l.region, 'L:' + l.id, 1.4);
      else if (l.personas.some(p => N(p).includes(q))) add('Personaje', l.es, l.personas.filter(p => N(p).includes(q)).join(', '), 'L:' + l.id, 1.3);
      else if (libro && l.refs.some(r => r.split(' ')[0] === libro.c)) add('Libro', l.es, B.bookName(libro.c), 'L:' + l.id, 1.2);
    });
    R.rutas.forEach(r => {
      if (N(r.t).includes(q) || N(r.desc).includes(q)) add('Recorrido', r.t, r.pasos.length + ' paradas', 'R:' + r.id, 2.5);
      r.pasos.forEach((p, i) => { if (N(p.ev).includes(q)) add('Acontecimiento', p.ev, r.t + ' · ' + B.refLabel(p.ref), 'R:' + r.id + ':' + i, 1.1); });
    });
    const seen = new Set(); return out.sort((a, b) => b.score - a.score).filter(x => { const k = x.go + x.t; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 30);
  }
  const resHTML = res => res.length ? '<div class="rc2-res">' + res.map(x => '<button data-act="rc2-go" data-dest="' + esc(x.go) + '"><small>' + esc(x.k) + '</small><b>' + esc(x.t) + '</b><span>' + esc(x.sub || '') + '</span></button>').join('') + '</div>' : '<p class="rc2-small" style="padding:8px 4px">Sin resultados.</p>';

  // Explorar lugares bíblicos
  let ERA = '';
  async function vMapa(sel) {
    await data();
    B.view().innerHTML = B.top('Explorar lugares bíblicos', { back: 'recorridos' }) +
      '<div id="rc2" class="rc2"><div id="rc2-map" class="rc2-map" role="application" aria-label="Mapa interactivo de lugares bíblicos"></div><div class="rc2-vig"></div>' +
      '<div class="rc2-top"><form class="rc2-search" data-act="rc2-msearch"><span>' + IC.buscar + '</span><input id="rc2-q" type="search" placeholder="Buscar lugar, personaje, libro…" aria-label="Buscar en el mapa" autocomplete="off"></form>' +
      '<div class="rc2-eras">' + [['', 'Todas las épocas']].concat(R.categorias.map(c => [c.id, c.t])).map(([id, t]) => '<button class="rc2-chip' + (ERA === id ? ' on' : '') + '" data-act="rc2-era" data-id="' + id + '">' + esc(t) + '</button>').join('') + '</div><div id="rc2-sres"></div></div>' +
      ctrls() + panelCapas() + '<aside id="rc2-panel" class="rc2-panel" hidden></aside><div class="rc2-load" id="rc2-load">Preparando el mapa…</div></div>';
    let map;
    try { map = await crearMapa(desk() ? { center: [35.3, 31.6], zoom: 6.6 } : { center: [35.2, 31.55], zoom: 6.15 }); }
    catch (e) { const l = document.getElementById('rc2-load'); if (l) l.textContent = 'No se pudo abrir el mapa en este dispositivo. ' + (e.message || ''); return; }
    const ld = document.getElementById('rc2-load'); if (ld) ld.remove();
    ui = { onPlace: id => abrirLugar(id, true), home: () => map.flyTo({ center: [35.25, 31.6], zoom: desk() ? 6.6 : 6.15, padding: pad() }) };
    pintarEra();
    aplicarCapas();
    if (sel && BYID[sel]) abrirLugar(sel, false);
    map.on('click', () => { const s = document.getElementById('rc2-sres'); if (s) s.innerHTML = ''; });
  }
  function pintarEra() {
    const list = R.lugares.filter(l => !ERA || (l.epocas || []).includes(ERA));
    addPlaces(list);
    aplicarCapas();
  }
  function abrirLugar(id, volar) {
    const l = BYID[id]; if (!l || !MAP) return;
    MK.forEach(x => x.el.classList.toggle('sel', x.l.id === id));
    if (!MK.some(x => x.l.id === id)) { ERA = ''; pintarEra(); MK.forEach(x => x.el.classList.toggle('sel', x.l.id === id)); }
    if (mode === 'mapa') history.replaceState(null, '', '#recorridos-mapa-' + id);
    openPanel(fichaHTML(l), 'ficha'); mostrarAlt(l); if (EXT.recursos) EXT.recursos.hidratar(document.getElementById('rc2-panel'));
    const z = Math.max(MAP.getZoom(), l.nivel === 'R' ? 5.5 : DENSO.has(l.id) ? 10 : 7.4);
    MAP.flyTo({ center: [l.lon, l.lat], zoom: volar ? z : z, padding: pad(), duration: volar ? 900 : 0, essential: true });
    zoomVis(); setTimeout(colisiones, volar ? 950 : 50);
  }

  // Reproductor de un recorrido
  async function vRuta(id, step) {
    await data(); const r = R.rutas.find(x => x.id === id); if (!r) return B.go('recorridos');
    anim.r = r; anim.i = Math.max(0, Math.min(r.pasos.length - 1, step || 0)); anim.playing = false; anim.head = null;
    B.view().innerHTML = B.top(esc(r.t), { back: 'recorridos' }) +
      '<div id="rc2" class="rc2 rc2-ruta"><div id="rc2-map" class="rc2-map" role="application" aria-label="Mapa del recorrido"></div><div class="rc2-vig"></div>' +
      ctrls() + panelCapas() + '<aside id="rc2-panel" class="rc2-panel rc2-ruta"></aside><div class="rc2-load" id="rc2-load">Preparando el mapa…</div></div>';
    pintarPaso();
    try { await crearMapa({ center: [BYID[r.pasos[anim.i].l].lon, BYID[r.pasos[anim.i].l].lat], zoom: 6 }); }
    catch (e) { const l = document.getElementById('rc2-load'); if (l) l.textContent = 'No se pudo abrir el mapa en este dispositivo. ' + (e.message || ''); return; }
    const ld = document.getElementById('rc2-load'); if (ld) ld.remove();
    const ids = [...new Set(r.pasos.map(p => p.l))];
    addPlaces(ids.map(i => BYID[i]), { allLabels: true, cls: l => 'on', pri: l => -ids.indexOf(l.id) });
    CAPAS.grupos = []; aplicarCapas();
    MAP.getSource('ruta').setData(FC(segmentos(r).map(s => ({ type: 'Feature', properties: { t: s.t }, geometry: { type: 'LineString', coordinates: s.c } }))));
    ui = { onPlace: pid => { const k = r.pasos.findIndex((p, i) => p.l === pid && i >= anim.i); const k2 = k >= 0 ? k : r.pasos.findIndex(p => p.l === pid); if (k2 >= 0) { anim.playing = false; botonPlay(); irA(k2, false); } }, home: () => verTodo() };
    if (anim.i === 0) { verTodo(0); setTimeout(() => { if (MAP) irA(0, false); }, 50); } else { setProg(anim.i, 0); irA(anim.i, false); }
  }
  function verTodo(dur) {
    const r = anim.r; const pts = r.pasos.map(p => BYID[p.l]).concat(...r.pasos.map(p => (p.w || []).map(w => ({ lon: w[0], lat: w[1] }))));
    MAP.fitBounds([[Math.min(...pts.map(p => p.lon)), Math.min(...pts.map(p => p.lat))], [Math.max(...pts.map(p => p.lon)), Math.max(...pts.map(p => p.lat))]], { padding: pad(), maxZoom: 9, duration: dur == null ? 1000 : dur });
  }
  function pintarPaso() {
    const r = anim.r, i = anim.i, p = r.pasos[i], l = BYID[p.l]; const n = r.pasos.length;
    const prevL = i > 0 ? BYID[r.pasos[i - 1].l] : null;
    const dist = prevL && prevL.id !== l.id && seguro(prevL) && seguro(l) ? Math.round(hav(prevL, l)) : 0;
    const html = '<div class="rc2-player">' +
      '<div class="rc2-steps" role="tablist">' + r.pasos.map((s, k) => '<button class="' + (k === i ? 'cur' : k < i ? 'done' : '') + '" data-act="rc2-paso" data-i="' + k + '" aria-label="Parada ' + (k + 1) + ': ' + esc(BYID[s.l].es) + '"><i></i></button>').join('') + '</div>' +
      '<div class="rc2-pbtns"><button data-act="rc2-first" aria-label="Volver al inicio">' + IC.first + '</button><button data-act="rc2-prev" aria-label="Parada anterior"' + (i === 0 ? ' disabled' : '') + '>' + IC.prev + '</button><button id="rc2-play" class="rc2-playb" data-act="rc2-play" aria-label="' + (anim.playing ? 'Pausar' : 'Reproducir el recorrido') + '">' + (anim.playing ? IC.pause : IC.play) + '</button><button data-act="rc2-next" aria-label="Parada siguiente"' + (i === n - 1 ? ' disabled' : '') + '>' + IC.next + '</button></div></div>' +
      '<article class="rc2-card rc2-stop"><p class="rc2-kicker">Parada ' + (i + 1) + ' de ' + n + (i > 0 && p.tr ? ' · ' + esc(TRAMO[p.tr] || '') : '') + '</p>' +
      '<h2>' + esc(l.es) + '</h2>' + heTag(l) + badge(l.nivel) +
      '<p class="rc2-ev1">' + esc(p.ev) + '</p><div class="rc2-chips">' + refBtn(p.ref) + '<button class="rc2-chip" data-act="rc2-ficha" data-id="' + l.id + '">Ficha del lugar</button></div>' +
      (p.dato ? '<p class="rc2-dato"><b>Dato del texto:</b> ' + esc(p.dato) + '</p>' : '') +
      (dist ? '<p class="rc2-small">Desde ' + esc(prevL.es) + ': unos ' + dist + ' km en línea recta (no es la distancia del camino).</p>' : '') +
      '<details class="rc2-more"' + (i === 0 ? ' open' : '') + '><summary>Sobre este recorrido</summary><p>' + esc(r.desc) + '</p>' + (r.crono ? '<p><b>Cronología:</b> ' + esc(r.crono) + '</p>' : '') + '<p class="rc2-nota">' + esc(r.nota) + '</p>' +
      (r.alternativas ? '<p><b>Otras propuestas:</b></p><ul>' + r.alternativas.map(a => '<li><b>' + esc(a.t) + ':</b> ' + esc(a.d) + '</li>').join('') + '</ul>' : '') +
      '<p><b>Fuentes:</b></p><ul class="rc2-small">' + r.fuentes.map(f => '<li>' + esc(f) + '</li>').join('') + '</ul></details></article>';
    const pnl = document.getElementById('rc2-panel'); if (!pnl) return;
    const keep = pnl.classList.contains('big');
    openPanel(html, 'rc2-ruta' + (keep ? ' big' : ''));
    const cur = pnl.querySelector('.rc2-steps .cur'); if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  /* ---------- versículo en una hoja ---------- */
  async function verso(ref) {
    const m = ref.match(/^([1-3]?[A-Z]{2,3}) (\d+):(\d+)$/); if (!m) return;
    let es = '', he = ''; try { const d = await B.getBookV(m[1]); const c = d.c[+m[2] - 1][+m[3] - 1]; es = B.es(c[0] || ''); he = c[1] && c[1] !== '^' && !B.BY[m[1]].nt ? B.heb(c[1]) : ''; } catch (e) { }
    B.sheet('<h4>' + esc(B.refLabel(ref)) + '</h4>' + (he ? '<p class="he" lang="he" dir="rtl" style="font-size:1.35rem;line-height:1.9">' + esc(he) + '</p>' : '') + '<p>' + esc(es || 'Texto no disponible.') + '</p><p><a class="btn" href="#leer-' + m[1] + '-' + m[2] + '-' + m[3] + '" data-act="close-sheet-nav">Leer el capítulo</a></p>');
  }

  /* ---------- acciones ---------- */
  Object.assign(EXT.act, {
    'rc2-zin': () => MAP && MAP.zoomIn(), 'rc2-zout': () => MAP && MAP.zoomOut(),
    'rc2-home': () => ui.home && ui.home(),
    'rc2-capas': () => { const p = document.getElementById('rc2-capas'); if (p) p.hidden = !p.hidden; },
    'rc2-cerrar': () => { if (mode === 'ruta') { const p = document.getElementById('rc2-panel'); if (p) p.classList.toggle('min'); } else if (mode === 'atlas') { closePanel(); } else { closePanel(); history.replaceState(null, '', '#recorridos-mapa'); } },
    'rc2-grab': () => { const p = document.getElementById('rc2-panel'); if (p) { p.classList.remove('min'); p.classList.toggle('big'); } setTimeout(() => { if (mode === 'ruta' && MAP) camara(anim.i, 400); }, 260); },
    'rc2-ref': el => verso(el.dataset.r),
    'rc2-alt': el => { const l = BYID[el.dataset.id]; const a = l && l.alt[+el.dataset.i]; if (a && MAP) MAP.fitBounds([[Math.min(l.lon, a.lon), Math.min(l.lat, a.lat)], [Math.max(l.lon, a.lon), Math.max(l.lat, a.lat)]], { padding: pad(), maxZoom: 10, duration: 900 }); },
    'rc2-persona': el => { const q = document.getElementById('rc2-q'); if (q) { q.value = el.dataset.p; mostrarBusqueda(el.dataset.p); } else B.go('recorridos-mapa'); },
    'rc2-moreh': el => { const l = BYID[el.dataset.id]; if (!l) return; try { sessionStorage.setItem('bh:moreh-pregunta', '¿Qué sabes del lugar bíblico ' + l.es.split(' (')[0] + '?'); } catch (e) { } B.go('moreh'); },
    'rc2-medir': el => { ui.medir = el.dataset.id; B.toast('Toca otro lugar en el mapa para ver la distancia.'); ui.onPlace = id2 => { const a = BYID[ui.medir], b = BYID[id2]; ui.medir = null; ui.onPlace = id => abrirLugar(id, true); if (!a || !b || a.id === b.id) return abrirLugar(id2, true); const msg = seguro(a) && seguro(b) ? 'Entre ' + a.es + ' y ' + b.es + ' hay unos ' + Math.round(hav(a, b)) + ' km en línea recta. No es la distancia del camino.' : 'No se muestra la distancia: ' + (seguro(a) ? b.es : a.es) + ' no tiene una ubicación segura (' + NIV[(seguro(a) ? b : a).nivel].toLowerCase() + ').'; B.sheet('<h4>Distancia</h4><p>' + esc(msg) + '</p>'); MAP.getSource('alt').setData(FC([{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[a.lon, a.lat], [b.lon, b.lat]] } }])); }; },
    'rc2-era': el => { ERA = el.dataset.id; document.querySelectorAll('.rc2-eras .rc2-chip').forEach(b => b.classList.toggle('on', b.dataset.id === ERA)); closePanel(); pintarEra(); },
    'rc2-imp': el => { CAPAS.imperio = el.dataset.id; document.querySelectorAll('[data-act="rc2-imp"]').forEach(b => b.classList.toggle('on', b.dataset.id === CAPAS.imperio)); aplicarCapas(); const I = R.capas.imperios.find(x => x.id === CAPAS.imperio); if (I && MAP) MAP.flyTo({ center: [I.lon, I.lat], zoom: 4, padding: pad(), duration: 1000 }); },
    'rc2-go': el => { const g = el.dataset.dest; const s = document.getElementById('rc2-sres'); if (s) s.innerHTML = '';
      if (g.startsWith('L:')) { if (mode === 'atlas' && MAP && ui.onPlace) { const q = document.getElementById('rc2-q'); if (q) q.blur(); ui.onPlace(g.slice(2)); } else if (mode === 'mapa' && MAP) { const q = document.getElementById('rc2-q'); if (q) q.blur(); abrirLugar(g.slice(2), true); } else B.go('recorridos-mapa-' + g.slice(2)); }
      else { const [, rid, st] = g.split(':'); B.go('recorridos-r-' + rid + (st ? '-' + st : '')); } },
    'rc2-paso': el => { anim.playing = false; botonPlay(); irA(+el.dataset.i, true); },
    'rc2-prev': () => { anim.playing = false; irA(anim.i - 1, false); },
    'rc2-next': () => { anim.playing = false; irA(anim.i + 1, true); },
    'rc2-first': () => { anim.playing = false; setProg(0, 0); irA(0, false); verTodo(); },
    'rc2-play': () => { anim.playing = !anim.playing; botonPlay(); if (anim.playing) { if (anim.i >= anim.r.pasos.length - 1) { setProg(0, 0); irA(0, false); } else irA(anim.i + 1, true); } else { clearTimeout(anim.t); } },
    'rc2-ficha': el => { const l = BYID[el.dataset.id]; if (!l) return; anim.playing = false; botonPlay(); clearTimeout(anim.t); B.sheet('<div class="rc2-sheetcard">' + fichaHTML(l) + '</div>'); if (EXT.recursos) EXT.recursos.hidratar(document.querySelector('.sheet') || document); }
  });
  function mostrarBusqueda(q) { const s = document.getElementById('rc2-sres'); if (s) s.innerHTML = q && q.trim().length >= 2 ? resHTML(buscar(q)) : ''; }
  let tq = null;
  document.addEventListener('input', e => {
    if (e.target.id === 'rc2-q') { clearTimeout(tq); tq = setTimeout(() => mostrarBusqueda(e.target.value), 180); }
    if (e.target.id === 'rc2-hq') { clearTimeout(tq); tq = setTimeout(async () => { await data(); const s = document.getElementById('rc2-hres'); if (s) s.innerHTML = e.target.value.trim().length >= 2 ? resHTML(buscar(e.target.value)) : ''; }, 180); }
  });
  document.addEventListener('submit', e => { const a = e.target.dataset && e.target.dataset.act; if (a === 'rc2-msearch' || a === 'rc2-hsearch') { e.preventDefault(); const r = document.querySelector('#rc2-sres button, #rc2-hres button'); if (r) r.click(); } });
  document.addEventListener('change', e => {
    const t = e.target; if (!t.closest || !t.closest('#rc2-capas')) return;
    if (t.dataset.capa) { CAPAS[t.dataset.capa] = t.checked; aplicarCapas(); if (t.dataset.capa === 'tribus' && t.checked && MAP) MAP.flyTo({ center: [35.4, 32.1], zoom: Math.max(MAP.getZoom(), desk() ? 7.2 : 6.8), padding: pad(), duration: 900 }); if (t.dataset.capa === 'reinos' && t.checked && MAP) MAP.flyTo({ center: [35.4, 32.0], zoom: desk() ? 7 : 6.6, padding: pad(), duration: 900 }); }
    if (t.dataset.grupo) { CAPAS.grupos = [...document.querySelectorAll('#rc2-capas [data-grupo]')].filter(x => x.checked).map(x => x.dataset.grupo); aplicarCapas(); }
  });

  /* ================= ATLAS BÍBLICO ================= */
  const evDeLugar = l => (CRN ? CRN.eventos : []).filter(e => (e.lugares || []).includes(l.id) || (l.rc && (e.lugares || []).includes(l.rc)));
  function atlasExtra(l) {
    const out = [];
    const tr = AT ? AT.tribus.filter(t => t.ciudades.includes(l.id)) : [];
    if (tr.length) out.push('<section><h3>Heredad tribal</h3><div class="rc2-chips">' + tr.map(t => '<a class="rc2-chip" href="#atlas-tribus-' + t.id + '">' + esc(t.es) + '</a>').join('') + '</div><p class="rc2-small">Ciudad enumerada en ' + tr.map(t => esc(B.refLabel(t.ref).replace(/:\d+$/, ''))).join(' y ') + '.</p></section>');
    const rf = AT ? AT.refugio.find(x => x.l === l.id) : null; if (rf) out.push('<p class="at-tag">Ciudad de refugio (' + esc(B.refLabel(rf.ref)) + ')</p>');
    const lv = AT ? AT.leviticas.find(x => x.lugares.includes(l.id)) : null; if (lv) out.push('<p class="at-tag">Ciudad levítica: ' + esc(lv.t) + ' (Yehoshúa 21)</p>');
    const ev = evDeLugar(l);
    if (ev.length) out.push('<section><h3>En la cronología</h3><ul class="rc2-ev">' + ev.slice(0, 8).map(e => '<li><p><a href="#cronologia-e-' + e.id + '">' + esc(e.t) + '</a></p><div class="rc2-small">' + esc(e.fecha) + '</div></li>').join('') + '</ul></section>');
    return out.join('');
  }
  function cercanos(l) {
    if (!l.lat || l.nivel === 'R') return '';
    const all = Object.values(BYID).filter(x => x.id !== l.id && x.nivel !== 'R' && x.lat && !(x.id || '').startsWith('je-'));
    const near = all.map(x => [x, hav(l, x)]).filter(([x, d]) => d > 0.3 && d < 30).sort((a, b) => a[1] - b[1]).slice(0, 6);
    if (!near.length) return '';
    return '<section><h3>Lugares cercanos</h3><div class="rc2-chips">' + near.map(([x, d]) => '<button class="rc2-chip" data-act="at-lugar" data-id="' + x.id + '">' + esc(x.es.split(' (')[0]) + ' · ' + (d < 10 ? d.toFixed(1) : Math.round(d)) + ' km</button>').join('') + '</div><p class="rc2-small">Distancias en línea recta' + (seguro(l) ? '' : '; la ubicación de este lugar no es segura') + '.</p></section>';
  }
  const TCOL2 = { reuven: '#9C3D2E', gad: '#3F6E8C', 'menashe-e': '#4D7A3A', yehuda: '#B8862B', shimon: '#7A4A8C', binyamin: '#2F7F73', dan: '#A35A2A', efrayim: '#5C8A2E', 'menashe-o': '#4D7A3A', isajar: '#8C6D1F', zevulun: '#2E5E9C', asher: '#8C3A5E', naftali: '#6E7A1F' };
  const r3 = (km, lat) => km * 1000 / (156543.03392 * Math.cos(lat * Math.PI / 180) / 8);
  function capaTribusAtlas(on, sel) {
    quitarCapa('tribus'); if (!MAP) return;
    const f = []; if (on) AT.tribus.filter(t => t.lat).forEach(t => { [t, t.norte].filter(Boolean).forEach(z => f.push({ type: 'Feature', properties: { id: t.id, col: TCOL2[t.id] || '#C6A15B', r3: r3(z.km, z.lat), sel: t.id === sel ? 1 : 0 }, geometry: { type: 'Point', coordinates: [z.lon, z.lat] } })); });
    MAP.getSource('tribus').setData(FC(f));
    MAP.setPaintProperty('tribus', 'circle-opacity', ['case', ['==', ['get', 'sel'], 1], 0.55, sel ? 0.14 : 0.38]);
    MAP.setPaintProperty('tribus', 'circle-blur', 0.12);
    MAP.setPaintProperty('tribus', 'circle-stroke-width', ['case', ['==', ['get', 'sel'], 1], 2.2, 1.1]);
    MAP.setPaintProperty('tribus', 'circle-stroke-color', 'rgba(255,248,230,.9)');
    MAP.setPaintProperty('tribus', 'circle-stroke-opacity', sel ? ['case', ['==', ['get', 'sel'], 1], 1, 0.35] : 0.85);
    MAP.setPaintProperty('tribus', 'circle-radius', ['interpolate', ['exponential', 2], ['zoom'], 3, ['*', ['get', 'r3'], 1.25], 12, ['*', ['get', 'r3'], 640]]);
    if (on) addLabels(AT.tribus.filter(t => t.lat).flatMap(t => [t].concat(t.norte ? [Object.assign({}, t.norte, { es: 'Dan (norte)' })] : [])).map(t => ({ t: t.es.replace('Media tribu de ', '½ '), lat: t.lat, lon: t.lon, k: 'f-tribu', z: 6.2, capa: 'tribus' })));
  }
  function capaRegiones(on, sel) {
    quitarCapa('regiones'); if (!MAP) return;
    MAP.getSource('regiones').setData(FC(on ? AT.regiones.map(g => ({ type: 'Feature', properties: { id: g.id, r3: r3(g.km, g.lat), sel: g.id === sel ? 1 : 0 }, geometry: { type: 'Point', coordinates: [g.lon, g.lat] } })) : []));
    if (on) addLabels(AT.regiones.map(g => ({ t: g.t, he: g.he, lat: g.lat, lon: g.lon, k: 'f-region', z: 5.8, capa: 'regiones' })));
  }
  // marcadores del atlas: se pueden ampliar sin perder los anteriores
  let ATMK = [];
  function atlasPlaces(list, opts) { ATMK = list.filter(Boolean); addPlaces(ATMK, Object.assign({ cls: l => 'on' }, opts || {})); aplicarCapasAtlas(); }
  function aplicarCapasAtlas() {
    const C = ui.capas || {};
    capaFisica(!!C.fisica); capaReinos(!!C.reinos); capaImperio(C.imperio || '');
    capaTribusAtlas(!!C.tribus, ui.selTribu); capaRegiones(!!C.regiones, ui.selRegion);
  }
  function abrirLugarAtlas(id, volar) {
    const l = BYID[id]; if (!l || !MAP) return;
    if (!ATMK.some(x => x.id === id)) atlasPlaces(ATMK.concat([l]), ui.mkOpts);
    MK.forEach(x => x.el.classList.toggle('sel', x.l.id === id));
    openPanel(fichaHTML(l), 'ficha'); mostrarAlt(l);
    if (EXT.recursos) EXT.recursos.hidratar(document.getElementById('rc2-panel'));
    const z = Math.max(MAP.getZoom(), l.nivel === 'R' ? 5.5 : 9);
    MAP.flyTo({ center: [l.lon, l.lat], zoom: volar === false ? MAP.getZoom() : z, padding: pad(), duration: volar === false ? 0 : 900, essential: true });
    zoomVis(); setTimeout(colisiones, 950);
  }
  function rutasEnMapa(ids) {
    const f = []; ids.forEach(id => { const r = R.rutas.find(x => x.id === id); if (r) segmentos(r).forEach(s => f.push({ type: 'Feature', properties: { t: s.t, col: colorRuta(r) }, geometry: { type: 'LineString', coordinates: s.c } })); });
    MAP.getSource('grupos').setData(FC(f));
  }
  const atlasCtrls = () => '<div class="rc2-ctrl"><button data-act="rc2-zin" aria-label="Acercar">' + IC.plus + '</button><button data-act="rc2-zout" aria-label="Alejar">' + IC.minus + '</button><button data-act="at-info" aria-label="Información del mapa">' + B.ic('info', ' width="20" height="20"') + '</button><button data-act="rc2-home" aria-label="Volver a la vista inicial">' + IC.centro + '</button></div>';
  function marco(title, back) {
    return B.top(esc(title), { back: back || 'atlas' }) + '<div id="rc2" class="rc2 at-map"><div id="rc2-map" class="rc2-map" role="application" aria-label="' + esc(title) + '"></div><div class="rc2-vig"></div>' +
      '<div class="rc2-top"><form class="rc2-search" data-act="rc2-msearch"><span>' + IC.buscar + '</span><input id="rc2-q" type="search" placeholder="Buscar lugar, personaje, libro…" aria-label="Buscar en el atlas" autocomplete="off"></form><div id="rc2-sres"></div></div>' +
      atlasCtrls() + '<aside id="rc2-panel" class="rc2-panel" hidden></aside><div class="rc2-load" id="rc2-load">Preparando el mapa…</div></div>';
  }
  async function abrirMarco(opts) {
    try { await crearMapa(opts); } catch (e) { const l = document.getElementById('rc2-load'); if (l) l.textContent = 'No se pudo abrir el mapa en este dispositivo. ' + (e.message || ''); return false; }
    const ld = document.getElementById('rc2-load'); if (ld) ld.remove();
    MAP.on('click', ev => {
      const s = document.getElementById('rc2-sres'); if (s) s.innerHTML = '';
      const hits = MAP.queryRenderedFeatures(ev.point, { layers: ['tribus', 'regiones'] });
      const t = hits.find(h => h.layer.id === 'tribus'), g = hits.find(h => h.layer.id === 'regiones');
      if (t && ui.onTribu) ui.onTribu(t.properties.id); else if (g && ui.onRegion) ui.onRegion(g.properties.id);
    });
    return true;
  }
  const refsChips = rs => rs && rs.length ? '<div class="rc2-chips">' + rs.map(refBtn).join('') + '</div>' : '';
  const evLinks = ids => { const E = (CRN ? CRN.eventos : []).filter(e => ids.includes(e.id)); return E.length ? '<section><h3>En la cronología</h3><div class="rc2-chips">' + E.map(e => '<a class="rc2-chip" href="#cronologia-e-' + e.id + '">' + esc(e.t) + '</a>').join('') + '</div></section>' : ''; };

  // Portada del atlas
  async function vAtlas() {
    destroy(); await data();
    const card = m => '<a class="at-card" href="#atlas-m-' + m.id + '"><b>' + esc(m.t) + '</b><span>' + esc(m.desc) + '</span>' + (m.nota ? '<small>' + esc(m.nota) + '</small>' : '') + '</a>';
    B.view().innerHTML = B.top('Atlas bíblico', { back: 'menu' }) + '<div class="wrap at-hub">' +
      '<a class="at-hero" href="#atlas-m-israel"><img src="img/recorridos-portada.webp" alt="" loading="eager"><div><p class="he" lang="he">אַטְלָס מִקְרָאִי</p><h2>Atlas bíblico interactivo</h2><p>' + (R.lugares.length + AT.lugares.length) + ' lugares con coordenadas y grado de certeza, ' + AT.mapas.length + ' mapas temáticos, las doce tribus con las ciudades de Yehoshúa, recorridos animados, Jerusalén en imagen satelital y mapas históricos con su fuente.</p><span class="btn solid">Abrir el mapa</span></div></a>' +
      '<form class="rc2-hsearch" data-act="rc2-hsearch"><span>' + IC.buscar + '</span><input id="rc2-hq" type="search" placeholder="Buscar ciudad, región, personaje, libro, acontecimiento o recorrido" aria-label="Buscar en el atlas" autocomplete="off"></form><div id="rc2-hres"></div>' +
      '<div class="at-dest"><a href="#atlas-tribus"><b>Las doce tribus</b><span>Territorios, ciudades y bendiciones</span></a><a href="#atlas-jerusalen"><b>Jerusalén</b><span>Imagen satelital y lugares antiguos</span></a><a href="#recorridos"><b>Recorridos animados</b><span>' + R.rutas.length + ' recorridos paso a paso</span></a><a href="#atlas-historicos"><b>Mapas históricos</b><span>Cartografía antigua con su fuente</span></a><a href="#cronologia"><b>Cronología</b><span>Acontecimientos enlazados al mapa</span></a></div>' +
      AT.cats.map(c => { const ms = AT.mapas.filter(m => m.cat === c.id); return ms.length ? '<section class="rc2-cat"><h3><span>' + esc(c.t) + '</span><span class="he" lang="he">' + esc(c.he) + '</span></h3><div class="at-grid">' + ms.map(card).join('') + '</div></section>' : ''; }).join('') +
      '<details class="rc2-metodo"><summary>Fuentes y criterios del atlas</summary>' + leyenda() + '<ul>' + AT.fuentes.map(f => '<li>' + esc(f) + '</li>').join('') + '</ul><p>Los territorios de las tribus y las regiones se muestran como zonas aproximadas, sin fronteras inventadas. Los mapas históricos externos conservan los rótulos de su autor original. <a href="#recursos">Biblioteca de recursos visuales</a>.</p></details></div>';
  }
  // Un mapa de la biblioteca
  async function vAtlasMapa(id) {
    await data(); const m = AT.mapas.find(x => x.id === id); if (!m) return B.go('atlas');
    mode = 'atlas'; B.view().innerHTML = marco(m.t);
    const sat = m.fondo === 'satelite';
    if (!await abrirMarco({ center: m.c, zoom: desk() ? m.z : m.z - 0.5, sat, maxZoom: sat ? 16.5 : 12.5 })) return;
    ui = { capas: m.capas, onPlace: pid => abrirLugarAtlas(pid, true), home: () => MAP.flyTo({ center: m.c, zoom: desk() ? m.z : m.z - 0.5, padding: pad() }), mkOpts: { allLabels: m.capas.jerusalen, cls: l => 'on' } };
    let list = m.lugares.map(x => BYID[x]);
    m.rutas.forEach(rid => { const r = R.rutas.find(x => x.id === rid); if (r) r.paradas.forEach(pid => { if (!list.includes(BYID[pid])) list.push(BYID[pid]); }); });
    if (m.capas.refugio) list = list.concat(AT.refugio.map(x => BYID[x.l]));
    if (m.capas.leviticas) list = list.concat(AT.leviticas.flatMap(f => f.lugares.map(x => BYID[x])));
    if (m.capas.jerusalen) list = list.concat(AT.jerusalen.lugares);
    if (m.capas.regiones) ui.onRegion = gid => panelRegion(gid);
    if (m.capas.tribus) ui.onTribu = tid => B.go('atlas-tribus-' + tid);
    const lev = {}; if (m.capas.leviticas) AT.leviticas.forEach((f, i) => f.lugares.forEach(x => { lev[x] = i; }));
    atlasPlaces([...new Set(list.filter(Boolean))], { allLabels: m.capas.jerusalen, cls: l => 'on' + (lev[l.id] != null ? ' lev' + lev[l.id] : '') + (m.capas.refugio && AT.refugio.some(x => x.l === l.id) ? ' refugio' : '') });
    if (m.rutas.length) rutasEnMapa(m.rutas);
    ui.info = () => panelMapa(m); panelMapa(m);
  }
  function panelMapa(m) {
    const R0 = m.rutas.map(id => R.rutas.find(x => x.id === id)).filter(Boolean);
    let extra = '';
    if (m.capas.refugio) extra += '<section><h3>Las seis ciudades</h3><ul class="at-list">' + AT.refugio.map(x => '<li><button data-act="at-lugar" data-id="' + x.l + '">' + esc(x.es) + '</button> ' + refBtn(x.ref) + ' <span class="rc2-small">(' + (x.lado === 'este' ? 'al este' : 'al oeste') + ' del Yardén)</span></li>').join('') + '</ul></section>';
    if (m.capas.leviticas) extra += AT.leviticas.map((f, i) => '<section><h3><i class="at-dot lev' + i + '"></i>' + esc(f.t) + ' <small>' + esc(B.refLabel(f.ref)) + '</small></h3><div class="rc2-chips">' + f.lugares.map(x => BYID[x]).filter(Boolean).map(l => '<button class="rc2-chip" data-act="at-lugar" data-id="' + l.id + '">' + esc(l.es) + '</button>').join('') + '</div></section>').join('') + '<p class="rc2-small">Lugares identificados por OpenBible.info a partir de Yehoshúa 21; algunas ciudades tienen ubicación discutida y otras no tienen identificación.</p>';
    if (m.capas.jerusalen) extra += '<section><h3>Lugares de Jerusalén</h3><ul class="at-list">' + AT.jerusalen.lugares.map(l => '<li><button data-act="at-lugar" data-id="' + l.id + '">' + esc(l.es) + '</button> ' + badge(l.nivel) + '</li>').join('') + '</ul><p class="rc2-small">' + esc(AT.jerusalen.nota) + ' La imagen es actual: muestra la ciudad de hoy, no una reconstrucción.</p></section>';
    if (m.capas.regiones) extra += '<section><h3>Regiones</h3><div class="rc2-chips">' + AT.regiones.map(g => '<button class="rc2-chip" data-act="at-region" data-id="' + g.id + '">' + esc(g.t) + '</button>').join('') + '</div></section>';
    if (m.capas.tribus) extra += '<section><h3>Tribus</h3><div class="rc2-chips">' + AT.tribus.map(t => '<a class="rc2-chip" href="#atlas-tribus-' + t.id + '">' + esc(t.es) + '</a>').join('') + '</div></section>';
    if (m.capas.imperio) { const I = R.capas.imperios.find(x => x.id === m.capas.imperio); if (I) extra += '<section><h3>' + esc(I.t) + '</h3><p>' + esc(I.desc) + '</p><p class="rc2-small">Extensión aproximada; no se dibujan fronteras.</p></section>'; }
    openPanel('<article class="rc2-card"><header><p class="rc2-kicker">Atlas bíblico · ' + esc((AT.cats.find(c => c.id === m.cat) || {}).t || '') + '</p><h2>' + esc(m.t) + '</h2></header><p class="rc2-desc">' + esc(m.desc) + '</p>' +
      (m.nota ? '<p class="at-nota">' + esc(m.nota) + '</p>' : '') + (m.refs.length ? '<section><h3>Referencias</h3>' + refsChips(m.refs) + '</section>' : '') +
      (R0.length ? '<section><h3>Recorridos</h3><div class="rc2-chips">' + R0.map(r => '<a class="rc2-chip" href="#recorridos-r-' + r.id + '"><i class="rc2-gc" style="background:' + colorRuta(r) + '"></i>' + esc(r.t) + ' · animar</a>').join('') + '</div></section>' : '') +
      extra + evLinks(m.ev) + (m.fondo === 'satelite' ? '<p class="rc2-small">Imagen satelital Sentinel-2 cloudless (EOX, datos de Copernicus). Necesita conexión; sin ella se muestra el relieve.</p>' : '') +
      '<section class="rc2-tools"><button class="btn" data-act="at-moreh-mapa" data-id="' + m.id + '">Preguntar al Moreh</button><a class="btn" href="#atlas">Otros mapas</a></section></article>', 'ficha');
  }
  function panelRegion(gid) {
    const g = AT.regiones.find(x => x.id === gid); if (!g) return; ui.selRegion = gid; aplicarCapasAtlas();
    openPanel('<article class="rc2-card"><header><p class="rc2-kicker">Región · período del Segundo Templo y siglo I</p><h2>' + esc(g.t) + '</h2>' + (g.he ? '<span class="he rc2-he" lang="he">' + esc(g.he) + '</span>' : '') + badge('R') + '</header><p class="rc2-desc">' + esc(g.desc) + '</p><section><h3>Referencias</h3>' + refsChips(g.refs) + '</section><p class="rc2-small">Zona aproximada; los límites de las regiones cambiaron con el tiempo.</p></article>', 'ficha');
    MAP.flyTo({ center: [g.lon, g.lat], zoom: Math.max(MAP.getZoom(), 7.6), padding: pad(), duration: 800 });
  }
  // Las doce tribus
  async function vTribus(tid) {
    await data(); mode = 'atlas';
    if (!MAP || !document.getElementById('rc2') || !document.querySelector('.at-tribus')) {
      B.view().innerHTML = marco('Las doce tribus de Israel').replace('class="rc2 at-map"', 'class="rc2 at-map at-tribus"');
      if (!await abrirMarco({ center: [35.35, 32.0], zoom: desk() ? 7.1 : 6.7 })) return;
    }
    ui = Object.assign(ui, { capas: { fisica: true, tribus: true }, onTribu: id => { history.replaceState(null, '', '#atlas-tribus-' + id); fichaTribu(id); }, onPlace: pid => abrirLugarAtlas(pid, true), home: () => MAP.flyTo({ center: [35.35, 32.0], zoom: desk() ? 7.1 : 6.7, padding: pad() }), info: () => listaTribus() });
    if (tid && AT.tribus.some(t => t.id === tid)) fichaTribu(tid); else { ui.selTribu = null; atlasPlaces([]); listaTribus(); }
  }
  function listaTribus() {
    ui.selTribu = null; aplicarCapasAtlas();
    openPanel('<article class="rc2-card"><header><p class="rc2-kicker">Atlas bíblico · Conquista y asentamiento</p><h2>Las doce tribus</h2><span class="he rc2-he" lang="he">שִׁבְטֵי יִשְׂרָאֵל</span></header>' +
      '<p class="rc2-desc">Toca un territorio en el mapa o elige una tribu. Cada ficha reúne el territorio de Yehoshúa, las ciudades identificadas, la bendición de Yaakov (Bereshit 49) y la de Moshé (Devarim 33).</p>' +
      '<div class="at-tribus-list">' + AT.tribus.map(t => '<a href="#atlas-tribus-' + t.id + '" style="--c:' + (TCOL2[t.id] || '#C6A15B') + '"><b>' + esc(t.es) + '</b><span class="he" lang="he">' + esc(t.he) + '</span><small>' + (t.ciudades.length ? t.ciudades.length + ' lugares' : 'Sin territorio') + '</small></a>').join('') + '</div>' +
      '<p class="at-nota">Zonas aproximadas a partir de Yehoshúa 13–19: el texto da límites y listas de ciudades, pero entre ellas la línea exacta no se conoce, por eso no se dibujan fronteras. Yosef recibe dos porciones (Efráyim y Menashé) y Leví no recibe territorio, de modo que las porciones siguen siendo doce.</p></article>', 'ficha');
  }
  async function fichaTribu(id) {
    const t = AT.tribus.find(x => x.id === id); if (!t) return; ui.selTribu = id;
    const cs = t.ciudades.map(x => BYID[x]).filter(Boolean);
    atlasPlaces(cs, { cls: l => 'on', allLabels: false });
    const verses = async refs => { const out = []; for (const r of refs) { const m = r.match(/^(\w+) (\d+):(\d+)$/); try { const d = await B.getBookV(m[1]); const c = d.c[+m[2] - 1][+m[3] - 1]; out.push('<blockquote class="at-q"><p class="he" lang="he" dir="rtl">' + esc(B.heb(c[1] || '')) + '</p><p>' + esc(B.es(c[0] || '')) + '</p><cite>' + refBtn(r) + '</cite></blockquote>'); } catch (e) { out.push(refBtn(r)); } } return out.join(''); };
    const [vy, vm] = await Promise.all([verses(t.yaakov), verses(t.moshe)]);
    const orden = { A: 0, B: 1, C: 2, D: 3, E: 4, R: 5 };
    openPanel('<article class="rc2-card at-tribu"><header><p class="rc2-kicker"><a href="#atlas-tribus" class="at-back">Las doce tribus</a></p><h2>' + esc(t.es) + '</h2><span class="he rc2-he" lang="he">' + esc(t.he) + '</span>' +
      '<button class="rc2-chip" data-act="at-say" data-h="' + esc(t.he) + '">Escuchar · ' + esc(EXT.translit ? EXT.translit(t.he) : '') + '</button></header>' +
      '<dl class="at-dl"><dt>Ubicación aproximada</dt><dd>' + esc(t.ubic) + '</dd><dt>Territorio</dt><dd>' + esc(t.terr) + ' ' + refBtn(t.ref) + '</dd></dl>' +
      '<section><h3>Bendición de Yaakov</h3>' + vy + '</section>' +
      '<section><h3>Bendición de Moshé</h3>' + (vm || '<p class="rc2-small">Moshé no nombra a esta tribu en su bendición (Devarim 33).</p>') + '</section>' +
      '<section><h3>Datos históricos y geográficos</h3><p>' + esc(t.hist) + '</p></section>' +
      (cs.length ? '<section><h3>Ciudades y lugares (' + cs.length + ')</h3><div class="rc2-chips">' + cs.slice().sort((a, b) => orden[a.nivel] - orden[b.nivel]).map(l => '<button class="rc2-chip n' + l.nivel + '" data-act="at-lugar" data-id="' + l.id + '" title="' + esc(NIV[l.nivel]) + '"><i class="at-cert n' + l.nivel + '"></i>' + esc(l.es) + '</button>').join('') + '</div><p class="rc2-small">Lugares nombrados en ' + esc(B.refLabel(t.ref).replace(/:\d+$/, '')) + ' e identificados por OpenBible.info; el color indica la certeza de la ubicación.</p></section>' : '') +
      (id === 'levi' ? '<section><h3>Ciudades levíticas</h3><p><a class="btn" href="#atlas-m-leviticas">Ver las ciudades levíticas en el mapa</a></p></section>' : '') +
      '<section class="rc2-tools"><button class="btn solid" data-act="at-moreh-tribu" data-id="' + t.id + '">Preguntar al Moreh sobre ' + esc(t.es.replace('Media tribu de ', '')) + '</button><a class="btn" href="#cronologia-e-reparto">Ver en la cronología</a></section></article>', 'ficha');
    if (t.lat) MAP.flyTo({ center: [t.lon, t.lat], zoom: Math.max(desk() ? 7.6 : 7.2, Math.min(MAP.getZoom(), 8.2)), padding: pad(), duration: 800 });
    else if (cs.length) MAP.flyTo({ center: [35.3, 31.9], zoom: 6.6, padding: pad(), duration: 800 });
  }
  // Mapas históricos externos (Wikimedia Commons)
  async function vHistoricos(cid) {
    destroy(); await data();
    B.view().innerHTML = B.top('Mapas históricos', { back: 'atlas' }) + '<div class="wrap at-hist"><div class="reader-head sec-head"><p class="he" lang="he">מַפּוֹת הִיסְטוֹרִיּוֹת</p><h2>Mapas históricos</h2><p class="muted" style="margin:0">Cartografía histórica de Wikimedia Commons (colecciones de bibliotecas, archivos y museos), con autor, fecha, licencia y enlace a la fuente. Son documentos de su época: conservan los rótulos y las ideas geográficas de su autor.</p></div>' +
      '<div class="rc2-chips at-cols">' + AT.colecciones.map(c => '<a class="rc2-chip' + (c.id === cid ? ' on' : '') + '" href="#atlas-historicos-' + c.id + '">' + esc(c.t) + '</a>').join('') + '</div><div id="at-hres">' + (cid ? '<p class="muted">Consultando Wikimedia Commons…</p>' : '<p class="muted">Elige una colección.</p>') + '</div></div>';
    const c = AT.colecciones.find(x => x.id === cid); if (!c) return;
    const box = document.getElementById('at-hres');
    if (!EXT.recursos) { box.innerHTML = '<p>El módulo de recursos no está disponible.</p>'; return; }
    try {
      const L = await EXT.recursos.buscar({ cat: c.cat, q: c.q, rx: c.rx, excluir: AT.col_excluir, min: 1400 });
      if (!document.getElementById('at-hres')) return;
      box.innerHTML = L.length ? '<p class="rc2-small">' + L.length + ' mapas con licencia libre y resolución suficiente.</p><div class="at-hgrid">' + L.map((m, i) => '<button class="at-hmap" data-act="at-hver" data-i="' + i + '"><img src="' + esc(m.url) + '" alt="' + esc(m.titulo) + '" loading="lazy" referrerpolicy="no-referrer"><span><small class="at-orig">Título original</small><b>' + esc(m.titulo) + '</b><small>' + esc([m.autor, m.fecha].filter(Boolean).join(' · ')) + '</small><small>' + esc(m.licencia) + ' · ' + m.w + ' × ' + m.h + ' px</small></span></button>').join('') + '</div>' : '<p>No se encontraron mapas que cumplan las condiciones en esta colección.</p>';
      ui.hist = L;
    } catch (e) {
      box.innerHTML = '<div class="rec-alt"><b>' + (navigator.onLine === false ? 'Sin conexión' : 'No se pudo consultar Wikimedia Commons') + '</b><span>Los mapas históricos se consultan en línea, con sus datos de autor y licencia. ' + (navigator.onLine === false ? 'Vuelve a intentarlo con conexión.' : 'Motivo: ' + esc(EXT.recursos.redMsg(e)) + '.') + '</span><button class="btn" data-act="at-hreint" data-c="' + c.id + '">Reintentar</button></div>';
    }
  }
  function verHistorico(m) {
    let ov = document.getElementById('at-hv'); if (ov) ov.remove();
    document.body.insertAdjacentHTML('beforeend', '<div id="at-hv" class="at-hv" role="dialog" aria-label="' + esc(m.titulo) + '"><div class="at-hv-top"><b>' + esc(m.titulo) + '</b><button class="icon-btn" data-act="at-hcerrar" aria-label="Cerrar">✕</button></div><div class="at-hv-stage" id="at-hv-stage"><img id="at-hv-img" src="' + esc(m.url) + '" alt="' + esc(m.titulo) + '" referrerpolicy="no-referrer" draggable="false"></div>' +
      '<div class="at-hv-bot"><span>' + esc([m.autor, m.fecha].filter(Boolean).join(' · ')) + ' · <a href="' + esc(m.licUrl || m.pagina) + '" target="_blank" rel="noopener">' + esc(m.licencia) + '</a> · <a href="' + esc(m.pagina) + '" target="_blank" rel="noopener">Fuente original</a></span><span><button class="btn" data-act="at-hz" data-d="1">＋</button><button class="btn" data-act="at-hz" data-d="-1">－</button><button class="btn" data-act="rec-guardar" data-f="' + esc(m.t) + '">Guardar</button></span></div></div>');
    const st = document.getElementById('at-hv-stage'), img = document.getElementById('at-hv-img'); const v = { s: 1, x: 0, y: 0 }; ui.hv = v;
    const ap = () => { img.style.transform = 'translate(' + v.x + 'px,' + v.y + 'px) scale(' + v.s + ')'; }; ui.hvAp = ap;
    let pts = new Map(), last = null, d0 = 0, s0 = 1;
    st.addEventListener('pointerdown', e => { st.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; if (pts.size === 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); s0 = v.s; } });
    st.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; v.s = Math.max(1, Math.min(8, s0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / d0)); } else if (last) { v.x += e.clientX - last[0]; v.y += e.clientY - last[1]; last = [e.clientX, e.clientY]; } ap(); });
    const up = e => { pts.delete(e.pointerId); last = pts.size ? [...pts.values()][0] : null; }; st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
    st.addEventListener('wheel', e => { e.preventDefault(); v.s = Math.max(1, Math.min(8, v.s * (e.deltaY < 0 ? 1.15 : 0.87))); ap(); }, { passive: false });
    // versión de mayor resolución cuando la pantalla lo permite
    if (m.full && m.w > 1200 && !/svg/.test(m.mime)) { const hi = new Image(); hi.referrerPolicy = 'no-referrer'; hi.onload = () => { if (document.getElementById('at-hv-img') === img) img.src = hi.src; }; hi.src = m.url.replace(/\/(\d+)px-/, '/2400px-'); }
  }
  Object.assign(EXT.act, {
    'at-lugar': el => { if (MAP && document.getElementById('rc2')) { mode = 'atlas'; abrirLugarAtlas(el.dataset.id, true); } else B.go('atlas-lugar-' + el.dataset.id); },
    'at-info': () => ui.info && ui.info(),
    'at-region': el => panelRegion(el.dataset.id),
    'at-say': el => EXT.sayHe && EXT.sayHe(el.dataset.h, 0.8),
    'at-moreh-tribu': el => { const t = AT.tribus.find(x => x.id === el.dataset.id); try { sessionStorage.setItem('bh:moreh-pregunta', '¿Qué sabes de la tribu de ' + t.es.replace('Media tribu de ', '').replace(/ \(.*\)/, '') + '?'); } catch (e) { } B.go('moreh'); },
    'at-moreh-mapa': el => { const m = AT.mapas.find(x => x.id === el.dataset.id); try { sessionStorage.setItem('bh:moreh-pregunta', 'Investiga: ' + m.t); } catch (e) { } B.go('moreh'); },
    'at-hver': el => { const m = ui.hist && ui.hist[+el.dataset.i]; if (m) verHistorico(m); },
    'at-hcerrar': () => { const o = document.getElementById('at-hv'); if (o) o.remove(); },
    'at-hz': el => { if (!ui.hv) return; ui.hv.s = Math.max(1, Math.min(8, ui.hv.s * (+el.dataset.d > 0 ? 1.4 : 0.7))); if (ui.hv.s === 1) { ui.hv.x = 0; ui.hv.y = 0; } ui.hvAp(); },
    'at-hreint': el => { try { Object.keys(localStorage).filter(k => k.startsWith('bh:rec:q:')).forEach(k => localStorage.removeItem(k)); } catch (e) { } vHistoricos(el.dataset.c); }
  });
  window.addEventListener('hashchange', () => { const o = document.getElementById('at-hv'); if (o) o.remove(); });
  async function atlasRoute(p) {
    const sub = p[1] || ''; const rest = p.slice(2).join('-');
    if (sub === 'm') return vAtlasMapa(rest);
    if (sub === 'tribus') return vTribus(rest);
    if (sub === 'jerusalen') return vAtlasMapa('m-jerusalen-st');
    if (sub === 'historicos') return vHistoricos(rest);
    if (sub === 'lugar') { mode = 'mapa'; return vMapa(rest); }
    mode = 'atlas'; return vAtlas();
  }

  /* ---------- rutas de la app ---------- */
  EXT.recorridos2 = {
    route: async p => {
      if (p[1] === 'r') { mode = 'ruta'; const last = p[p.length - 1]; return /^\d+$/.test(last) && p.length > 3 ? vRuta(p.slice(2, -1).join('-'), +last) : vRuta(p.slice(2).join('-'), 0); }
      if (p[1] === 'mapa') { mode = 'mapa'; return vMapa(p.slice(2).join('-')); }
      mode = 'hub'; return vHub();
    },
    data, buscar, segmentos: r => segmentos(r), NIV, mapa: () => MAP, atlas: atlasRoute, atlasData: async () => { await data(); return { AT, CRN, BYID, R }; }
  };
  Object.assign(EXT.routes, { atlas: atlasRoute }); EXT.tabs.atlas = '';
})();
