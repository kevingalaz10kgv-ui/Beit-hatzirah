/*
 * Beit Hatzirah — sesión del usuario en la app.
 *
 * Se ejecuta antes que el resto de la app: comprueba la sesión con el servidor, trae los datos
 * personales del usuario (favoritos, notas, progreso…) y recién entonces carga los módulos.
 *  - Con servidor de acceso (Cloudflare Pages): sin sesión válida, vuelve a la pantalla de acceso.
 *  - Sin servidor (vista previa o copia local): la app funciona como antes, sin cuentas.
 * Durante el uso: comprueba cada minuto que la sesión siga vigente (si el administrador la cierra o
 * bloquea la cuenta, la app se cierra), cierra la sesión por inactividad y sincroniza los datos.
 */
(() => {
  'use strict';
  const LS = window.localStorage;
  const T_KEY = 'bhsync:t', UID_KEY = 'bhsync:uid', OK_KEY = 'bhauth:ok';
  const OFFLINE_DAYS = 7;
  const EXCL = /^bh:(override:|cache)/;
  let user = null, mode = 'sin-servidor', idleMin = 1440, lastActivity = Date.now(), activeSinceBeat = true, applying = false;
  const dirty = new Set(), removed = new Set();
  const tmap = (() => { try { return JSON.parse(LS.getItem(T_KEY) || '{}'); } catch (e) { return {}; } })();
  const saveT = () => { try { LS.setItem(T_KEY, JSON.stringify(tmap)); } catch (e) { } };

  /* ---------- llamadas al servidor ---------- */
  async function api(path, opts) {
    opts = opts || {};
    const init = { method: opts.method || 'GET', credentials: 'same-origin', headers: { 'X-BH': '1' }, keepalive: !!opts.keepalive };
    if (opts.body !== undefined) { init.headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(opts.body); }
    const r = await fetch('api/' + path, init);
    let j = null; try { j = await r.json(); } catch (e) { }
    if (r.status === 401 && mode === 'servidor' && !opts.noRedirect) salirForzado((j && j.motivo) || 'revocada');
    return Object.assign({ status: r.status, ok: false }, j || { error: 'Respuesta no válida del servidor.' });
  }

  /* ---------- datos locales ---------- */
  const bhKeys = () => { const out = []; for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (k && k.startsWith('bh:') && !EXCL.test(k)) out.push(k); } return out; };
  function wipeLocal() {
    for (const k of bhKeys()) LS.removeItem(k);
    for (const k of Object.keys(tmap)) delete tmap[k]; saveT();
    try { LS.removeItem(UID_KEY); LS.removeItem(OK_KEY); } catch (e) { }
  }
  async function wipeCaches() { try { const ks = await caches.keys(); await Promise.all(ks.filter(k => k.startsWith('bh-')).map(k => caches.delete(k))); } catch (e) { } }
  // Detectar cambios en los datos de la app (todas las claves «bh:») para guardarlos en la cuenta
  const _set = Storage.prototype.setItem, _rem = Storage.prototype.removeItem;
  Storage.prototype.setItem = function (k, v) { _set.call(this, k, v); if (this === LS && !applying && mode === 'servidor' && typeof k === 'string' && k.startsWith('bh:') && !EXCL.test(k)) { tmap[k] = Date.now(); dirty.add(k); removed.delete(k); saveT(); schedulePush(); } };
  Storage.prototype.removeItem = function (k) { _rem.call(this, k); if (this === LS && !applying && mode === 'servidor' && typeof k === 'string' && k.startsWith('bh:') && !EXCL.test(k)) { delete tmap[k]; removed.add(k); dirty.delete(k); saveT(); schedulePush(); } };

  let pushTimer = null;
  const schedulePush = () => { clearTimeout(pushTimer); pushTimer = setTimeout(() => push(), 4000); };
  async function push(keepalive) {
    if (mode !== 'servidor' || (!dirty.size && !removed.size)) return;
    const set = {}; let size = 0;
    for (const k of dirty) { const v = LS.getItem(k); if (v == null || v.length > 400000) continue; set[k.slice(3)] = { v, t: tmap[k] || Date.now() }; size += v.length; }
    const del = [...removed].map(k => k.slice(3));
    const sent = [...dirty], gone = [...removed]; dirty.clear(); removed.clear();
    try {
      const r = await api('datos', { method: 'POST', body: { set, del }, keepalive: keepalive && size < 60000, noRedirect: keepalive });
      if (!r.ok) throw new Error(r.error);
    } catch (e) { sent.forEach(k => dirty.add(k)); gone.forEach(k => removed.add(k)); }
  }
  async function pull(firstOnDevice) {
    const r = await api('datos'); if (!r.ok) return false;
    const items = r.items || {};
    applying = true;
    try {
      for (const [k, it] of Object.entries(items)) {
        const lk = 'bh:' + k; const lt = tmap[lk] || 0;
        if (it.t >= lt || !LS.getItem(lk)) { try { LS.setItem(lk, it.v); tmap[lk] = it.t; } catch (e) { } }
      }
    } finally { applying = false; }
    // datos que solo están en este teléfono (por ejemplo, el primer inicio de sesión): se suben a la cuenta
    for (const lk of bhKeys()) { const k = lk.slice(3); if (!items[k] || (tmap[lk] || 0) > items[k].t) { if (!tmap[lk]) tmap[lk] = firstOnDevice ? Date.now() : 1; dirty.add(lk); } }
    saveT(); if (dirty.size) push();
    lastPull = Date.now(); return true;
  }
  let lastPull = 0;

  /* ---------- salida ---------- */
  let leaving = false;
  async function salirForzado(motivo) {
    if (leaving) return; leaving = true;
    wipeLocal(); await wipeCaches();
    location.replace('/acceso/?motivo=' + encodeURIComponent(motivo || 'revocada'));
  }
  async function logout() {
    await push();
    try { await api('auth/salir', { method: 'POST', noRedirect: true }); } catch (e) { }
    leaving = true; wipeLocal(); await wipeCaches();
    location.replace('/acceso/?motivo=salida');
  }

  /* ---------- presencia, inactividad y revocación ---------- */
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { lastActivity = Date.now(); activeSinceBeat = true; }, { passive: true, capture: true }));
  let lastBeat = Date.now();
  async function beat() {
    if (mode !== 'servidor' || leaving) return; lastBeat = Date.now();
    if (Date.now() - lastActivity > idleMin * 60000) { await push(); try { await api('auth/salir', { method: 'POST', noRedirect: true }); } catch (e) { } return salirForzado('inactividad'); }
    if (document.visibilityState !== 'visible') return;
    try {
      const r = await api('auth/yo?activo=' + (activeSinceBeat ? 1 : 0)); activeSinceBeat = false;
      if (r.ok) { user = r.usuario; idleMin = r.inactividad_min || idleMin; try { LS.setItem(OK_KEY, String(Date.now())); } catch (e) { } if (user.cambiar_clave) location.replace('/acceso/?cambiar=1'); }
    } catch (e) { /* sin conexión: se vuelve a intentar */ }
  }
  document.addEventListener('visibilitychange', () => {
    if (mode !== 'servidor') return;
    if (document.visibilityState === 'hidden') push(true);
    else { beat(); if (Date.now() - lastPull > 5 * 60000) pull(false); }
  });
  window.addEventListener('pagehide', () => push(true));
  // al cambiar de sección también se comprueba la sesión (como máximo cada 15 segundos)
  window.addEventListener('hashchange', () => { if (mode === 'servidor' && Date.now() - lastBeat > 15000) beat(); });

  /* ---------- módulos permitidos ---------- */
  const MODULOS = {
    biblia: { n: 'Biblia y lectura', r: ['biblia', 'libro', 'leer', 'buscar', 'buscar-todo', 'interlineal', 'mikra', 'lab', 'laboratorio', 'comparar', 'imagen'] },
    parashiot: { n: 'Parashiot', r: ['parashiot', 'parasha', 'lectura', 'haftara', 'psem', 'parasha-hebreo', 'vocabparasha'] },
    moreh: { n: 'Moreh', r: ['moreh', 'investigar', 'shiur', 'moreh-ensena', 'moreh-evaluacion', 'moreh-guardadas', 'moreh-memoria', 'estudiemos', 'estado-moreh', 'informe-moreh', 'aprende'] },
    diccionario: { n: 'Diccionario, raíces y verbos', r: ['raices', 'dic', 'diccionario', 'dices', 'dicexpr', 'dicletras', 'dicnombres', 'dicraices', 'dictemas', 'lema', 'raiz', 'concordancia', 'propios', 'fundamentales', 'analizador', 'pealim', 'binyanim', 'mis-palabras', 'vocab', 'vocab-temas', 'vocabulario'] },
    academia: { n: 'Academia y evaluaciones', r: ['academia', 'academia-panel', 'programa', 'intro-hebreo', 'letras-hebreas', 'letra', 'escritura', 'lectura-voz', 'lecturavoz', 'biblioteca-vocab', 'vocabcat', 'repaso-palabras', 'desafio-diario', 'diario', 'moreh-clase', 'morehclase', 'examenes', 'examen', 'certificado', 'academia-admin', 'leccion2', 'entrena', 'juego2', 'aprender', 'leccion', 'prueba', 'prueba-academia', 'prueba-nivel', 'pruebas', 'nivel-hebreo', 'perfil-hebreo', 'raices-academia', 'repaso', 'repaso-errores', 'flashcards', 'juego', 'juegos', 'contrarreloj', 'desafio-dia', 'desafios-tora', 'escucha', 'explora', 'explora-tora', 'logros', 'camino', 'clase', 'bm', 'betmidrash', 'ev', 'evaluaciones', 'ruta'] },
    audio: { n: 'Audio libro', r: ['audio'] },
    tefilot: { n: 'Tefilot y Tehilim', r: ['tefilot', 'orar', 'tehilim'] },
    besora: { n: 'Besorá', r: ['besora'] },
    calendario: { n: 'Calendario y moedim', r: ['calendario', 'luaj', 'mensaje'] },
    estudios: { n: 'Estudios y biblioteca', r: ['estudios', 'estudio', 'biblioteca', 'bib', 'bibcat', 'fuentes', 'enciclopedia', 'arq', 'arqueologia', 'mishkan', 'genealogias', 'recorridos', 'mapa', 'mapa-biblico', 'historia-biblica', 'personajes-biblicos', 'sefarim', 'sefer', 'cuaderno', 'atlas', 'cronologia', 'recursos'] },
    gematria: { n: 'Gematría', r: ['gematria'] },
    versiculo: { n: 'Versículo del día', r: ['versiculo', 'versiculo-historial'] }
  };
  const ADMIN_ROUTES = ['biblioteca-admin', 'contenidos-admin', 'versiculo-admin'];
  const routeKey = h => { h = String(h || '').replace(/^#/, ''); const ext = window.BH_EXT || {}; if (ext.routes && ext.routes[h]) return h; return h.split('-')[0]; };
  function allowed(h) {
    if (mode !== 'servidor' || !user) return true;
    const full = String(h || '').replace(/^#/, ''); const r = routeKey(full);
    if (/^usuario/.test(full)) return user.rol !== 'usuario';
    if (ADMIN_ROUTES.includes(full) || ADMIN_ROUTES.includes(r)) return user.rol !== 'usuario';
    if (!Array.isArray(user.modulos)) return true;
    for (const [k, m] of Object.entries(MODULOS)) if (m.r.includes(r) || m.r.includes(full.split('-').slice(0, 2).join('-'))) return user.modulos.includes(k);
    return true;
  }

  /* ---------- arranque ---------- */
  function loadApp() {
    const list = [...document.querySelectorAll('script[type="bh/app"]')];
    for (const s of list) { const n = document.createElement('script'); n.src = s.getAttribute('src') || s.dataset.src; n.async = false; document.body.appendChild(n); }
  }
  async function start() {
    let r = null;
    try {
      const res = await fetch('api/auth/yo?activo=1', { credentials: 'same-origin', headers: { 'X-BH': '1' }, cache: 'no-store' });
      const ct = res.headers.get('Content-Type') || '';
      if (ct.includes('application/json')) r = Object.assign({ status: res.status }, await res.json());
      else r = { status: res.status, sinServidor: true };
    } catch (e) { r = { status: 0 }; }

    if (r.sinServidor || r.status === 404) { mode = 'sin-servidor'; return loadApp(); }
    if (r.status === 0) {
      // sin conexión: se permite usar lo guardado si la sesión se comprobó hace poco
      const ok = +(LS.getItem(OK_KEY) || 0);
      if (!ok || Date.now() - ok < OFFLINE_DAYS * 86400000) { mode = ok ? 'sin-conexion' : 'sin-servidor'; return loadApp(); }
      return salirForzado('revocada');
    }
    mode = 'servidor';
    if (r.status === 401 || r.status === 403) return salirForzado(r.motivo || 'revocada');
    if (!r.ok) { document.body.insertAdjacentHTML('beforeend', '<p style="padding:24px;text-align:center">No se pudo comprobar tu sesión. Cierra y vuelve a abrir la app.</p>'); return; }
    user = r.usuario; idleMin = r.inactividad_min || idleMin;
    if (user.cambiar_clave) return location.replace('/acceso/?cambiar=1');
    const prevUid = LS.getItem(UID_KEY);
    if (prevUid && prevUid !== String(user.id)) wipeLocal();      // otra cuenta usó este teléfono: sus datos no se mezclan
    const first = !prevUid;
    try { LS.setItem(UID_KEY, String(user.id)); LS.setItem(OK_KEY, String(Date.now())); } catch (e) { }
    try { await pull(first); } catch (e) { }
    loadApp();
    setInterval(beat, 60000);
  }

  window.BH_CUENTA = {
    get user() { return user; }, get mode() { return mode; }, api, logout, allowed, MODULOS,
    sync: () => push(), refresh: () => pull(false), check: () => beat()
  };
  start();
})();
