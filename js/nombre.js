/* Beit Hatzirah — Regla permanente del Nombre (versión 1).
 *
 * En ninguna parte de la aplicación se muestran las formas tradicionales del Nombre de las traducciones
 * (las de la familia «J-h-v-h» en todas sus grafías, las de la familia «Y-h-w-h» y las siglas del
 * tetragrámaton en letras latinas). En la presentación de Beit Hatzirah el Nombre es YAH.
 *
 * Las fuentes ya fueron corregidas en su origen (Biblias, léxico, estudios). Este control es la red de
 * seguridad para todo lo que se genera en pantalla: revisa el texto antes de que se vea, lo adapta a YAH,
 * registra el incidente (con su origen) y avisa al servidor para que el administrador lo revise.
 * El hebreo nunca se modifica: la regla solo actúa sobre letras latinas.
 */
(function () {
  'use strict';
  /*<núcleo> (el servidor usa exactamente este mismo bloque: herramientas/acceso/construir.py lo copia en _worker.js) */
  const LT = 'A-Za-zÀ-ÖØ-öø-ÿĀ-ſ';
  const SEP = '[-.·\\u00AD\\u200B-\\u200D]?';                      // guiones, puntos o caracteres invisibles entre letras
  const sp = s => s.split('').join(SEP);
  const J = '[JjYyIi]', E = '[eEéÉèÈêÊēĒëË]', H = '[hH]', O = '[oOóÓòÒôÔōŌöÖ]', V = '[vVwWbB]', A = '[aAáÁàÀâÂāĀäÄiIíÍ]';
  const W = '[wWvV]', EE = '[eEéÉèÈêÊēĒ]';
  // familia «J-h-v-h»: todas sus grafías (con J, Y o I; con o sin acento, con o sin h final, con u en lugar de v)
  const F1 = J + SEP + '(?:' + E + SEP + '(?:' + H + SEP + ')?|' + H + SEP + ')' + O + SEP + '(?:' + V + '|[uU])' + SEP + A + '(?:' + SEP + H + ')?';
  // familia «Y-h-w-h»: todas sus grafías (con v o w, con o sin h intermedia o final, con o sin acento)
  // (sin «h» solo con mayúscula inicial: la transliteración en minúscula de יָבֵא no se toca)
  const F2 = '(?:[YyJjIi]' + SEP + '[aAáÁ]' + SEP + H + SEP + W + SEP + EE + '(?:' + SEP + H + ')?|[YJI]' + SEP + '[aAáÁ]' + SEP + W + SEP + EE + '(?:' + SEP + H + ')?)';
  // siglas del tetragrámaton en letras latinas (con o sin puntos o espacios)
  const F3 = '[YyJjIi]\\.?\\s?[hH]\\.?\\s?[wWvV]\\.?\\s?[hH]\\.?';
  const NOMBRE = '(?:' + F1 + '|' + F2 + '|' + F3 + ')';
  const B0 = '(^|[^' + LT + 'ʼ])', B1 = '(?![' + LT + '])';
  const RX = new RegExp(B0 + NOMBRE + B1, 'g');
  const RX_TEST = new RegExp(B0 + NOMBRE + B1);
  const RX_SENOR = new RegExp(B0 + '(?:(el|del|al|El|Del|Al) )?(?:[Ss]eñor|SEÑOR|ʼ?Adonay|ʼ?Adonai) ' + NOMBRE + B1, 'g');
  const RX_TZ = new RegExp(B0 + NOMBRE + ' de (?:los [eE]jércitos|las huestes)' + B1, 'g');
  const RX_ART = new RegExp(B0 + '(el|del|al) ' + NOMBRE + B1, 'g');
  const art = a => /^del$/i.test(a || '') ? (a[0] === 'D' ? 'De ' : 'de ') : /^al$/i.test(a || '') ? (a[0] === 'A' ? 'A ' : 'a ') : (a ? '' : '');
  const tiene = s => typeof s === 'string' && s.length > 2 && RX_TEST.test(s);
  function limpiar(s) {
    if (!tiene(s)) return s;
    return s.replace(RX_SENOR, (m, p, a) => p + art(a) + 'Adonay YAH').replace(RX_TZ, (m, p) => p + 'YAH Tzevaot')
      .replace(RX_ART, (m, p, a) => p + art(a) + 'YAH').replace(RX, (m, p) => p + 'YAH');
  }
  const contar = s => tiene(s) ? (s.match(RX) || []).length : 0;
  /*</núcleo>*/
  // En el service worker (avisos del versículo del día) solo se usa la función de adaptación
  if (typeof document === 'undefined') { self.BH_NOMBRE = { version: 1, limpiar, tiene, contar }; return; }

  /* ---------- registro de incidentes ---------- */
  const KEY = 'bhn:incidentes'; let cola = []; const vistos = new Set(); let off = false;
  const leer = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
  function registrar(origen, n, muestra, soloLocal) {
    try {
      const ruta = (location.hash || '#inicio').slice(1, 80); const k = ruta + '|' + origen;
      if (vistos.has(k)) return; vistos.add(k);
      const it = { t: Date.now(), ruta, origen: String(origen).slice(0, 120), n: n || 1, muestra: String(muestra || '').replace(/\s+/g, ' ').slice(0, 140) };
      const L = leer(); L.unshift(it); localStorage.setItem(KEY, JSON.stringify(L.slice(0, 200)));
      if (!soloLocal) { cola.push(it); setTimeout(enviar, 4000); }
    } catch (e) { }
  }
  let enviando = false;
  function enviar() {
    if (enviando || !cola.length || !window.fetch) return; enviando = true; const lote = cola.splice(0, 20);
    fetch('api/nombre/incidente', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-BH': '1' }, body: JSON.stringify({ incidentes: lote }) })
      .catch(() => { }).finally(() => { enviando = false; if (cola.length) setTimeout(enviar, 30000); });
  }
  const ctx = (s, i) => limpiar(s).slice(Math.max(0, (i || 0) - 50), (i || 0) + 80);
  function origenDe(node) {
    let el = node && node.nodeType === 1 ? node : node && node.parentElement; const parts = [];
    while (el && el !== document.body && parts.length < 3) {
      const c = el.id ? '#' + el.id : (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : el.tagName.toLowerCase());
      parts.unshift(c); el = el.parentElement;
    }
    return 'pantalla ' + parts.join(' › ');
  }

  /* ---------- control de pantalla (antes de que el texto se vea) ---------- */
  const ATTRS = ['title', 'aria-label', 'placeholder', 'alt', 'data-t', 'data-h', 'data-text', 'content', 'value', 'label'];
  function limpiarTexto(n) { const v = n.nodeValue; if (tiene(v)) { const c = contar(v); n.nodeValue = limpiar(v); registrar(origenDe(n), c, ctx(v, v.search(RX))); } }
  function limpiarAttrs(el) {
    for (const a of ATTRS) { const v = el.getAttribute && el.getAttribute(a); if (tiene(v)) { el.setAttribute(a, limpiar(v)); registrar(origenDe(el) + ' [' + a + ']', contar(v), ctx(v, v.search(RX))); } }
    if ((el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(password|hidden)$/i.test(el.type))) && el !== document.activeElement && tiene(el.value)) { const v = el.value; el.value = limpiar(v); registrar(origenDe(el) + ' [campo]', contar(v), ctx(v, v.search(RX))); }
  }
  function revisar(root) {
    if (off || !root) return;
    if (root.nodeType === 3) { limpiarTexto(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    const el = root.nodeType === 9 ? root.documentElement : root;
    if (!el) return;
    const txt = el.textContent || '';
    if (tiene(txt)) { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) limpiarTexto(n); }
    if (el.nodeType === 1) { limpiarAttrs(el); if (el.querySelectorAll) el.querySelectorAll('[title],[aria-label],[placeholder],[alt],[data-t],[data-h],[data-text],input,textarea,option,meta[content]').forEach(limpiarAttrs); }
  }
  const mo = new MutationObserver(list => {
    if (off) return;
    for (const m of list) {
      if (m.type === 'characterData') limpiarTexto(m.target);
      else if (m.type === 'attributes') limpiarAttrs(m.target);
      else m.addedNodes.forEach(revisar);
    }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  document.addEventListener('focusout', e => { const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') && !/^(password|hidden)$/i.test(t.type) && tiene(t.value)) { const v = t.value; t.value = limpiar(v); registrar('texto escrito por el usuario [' + (t.name || t.id || t.tagName.toLowerCase()) + ']', contar(v), ctx(v, v.search(RX)), true); } }, true);
  document.addEventListener('DOMContentLoaded', () => revisar(document));

  /* ---------- salidas fuera de la pantalla: copiar, compartir, voz, imágenes, archivos, avisos ---------- */
  const envolver = (obj, name, fn) => { try { const orig = obj && obj[name]; if (typeof orig !== 'function') return; obj[name] = function () { return fn.call(this, orig, arguments); }; } catch (e) { } };
  const lim = (v, origen) => { if (tiene(v)) { registrar(origen, contar(v), ctx(v, v.search(RX))); return limpiar(v); } return v; };
  if (window.Clipboard) envolver(Clipboard.prototype, 'writeText', function (o, a) { return o.call(this, lim(a[0], 'texto copiado')); });
  if (window.Navigator) envolver(Navigator.prototype, 'share', function (o, a) { const d = Object.assign({}, a[0] || {}); ['title', 'text'].forEach(k => { d[k] = lim(d[k], 'texto compartido'); }); return o.call(this, d); });
  if (window.SpeechSynthesis) envolver(SpeechSynthesis.prototype, 'speak', function (o, a) { const u = a[0]; if (u && tiene(u.text)) u.text = lim(u.text, 'lectura en voz alta'); return o.call(this, u); });
  if (window.CanvasRenderingContext2D) ['fillText', 'strokeText', 'measureText'].forEach(f => envolver(CanvasRenderingContext2D.prototype, f, function (o, a) { const b = Array.from(a); b[0] = f === 'measureText' ? limpiar(b[0]) : lim(b[0], 'imagen generada'); return o.apply(this, b); }));
  if (window.ServiceWorkerRegistration) envolver(ServiceWorkerRegistration.prototype, 'showNotification', function (o, a) { const opt = Object.assign({}, a[1] || {}); opt.body = lim(opt.body, 'notificación'); return o.call(this, lim(a[0], 'notificación'), opt); });
  ['alert', 'confirm', 'prompt'].forEach(f => envolver(window, f, function (o, a) { const b = Array.from(a); b[0] = lim(b[0], 'ventana emergente'); return o.apply(window, b); }));
  if (window.Blob) {
    const OB = window.Blob;
    const NB = function (parts, opt) { const ty = (opt && opt.type) || ''; if (Array.isArray(parts) && (!ty || /^(text\/|application\/(json|xml))/.test(ty))) parts = parts.map(p => typeof p === 'string' ? lim(p, 'archivo descargado') : p); return new OB(parts, opt); };
    NB.prototype = OB.prototype; try { window.Blob = NB; } catch (e) { }
  }
  try {
    const d = Object.getOwnPropertyDescriptor(Document.prototype, 'title');
    if (d && d.set) Object.defineProperty(document, 'title', { configurable: true, get() { return d.get.call(document); }, set(v) { d.set.call(document, lim(v, 'título de la página')); } });
  } catch (e) { }

  /* ---------- contenidos guardados: se corrigen en su origen (y se sincronizan ya corregidos) ---------- */
  function migrar() {
    let n = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i); if (!k || !/^bh[:a-z]/.test(k) || k === KEY) continue;
        const v = localStorage.getItem(k); if (tiene(v)) { const c = contar(v); localStorage.setItem(k, limpiar(v)); n += c; registrar('dato guardado (' + k.replace(/^bh:/, '') + ')', c, ctx(v, v.search(RX))); }
      }
    } catch (e) { }
    return n;
  }
  window.addEventListener('load', () => setTimeout(migrar, 6000));

  window.BH_NOMBRE = {
    version: 1, limpiar, tiene, contar, migrar, revisar, registrar, incidentes: leer,
    borrarIncidentes: () => { try { localStorage.removeItem(KEY); } catch (e) { } vistos.clear(); },
    /* solo para pruebas internas: suspende el control de pantalla */
    _pausa: v => { off = !!v; },
    regla: 'El Nombre se presenta como YAH. Nunca se muestran las formas tradicionales de las traducciones ni las siglas latinas del tetragrámaton. El hebreo no se modifica.'
  };
})();
