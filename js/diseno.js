/* BEIT HATZIRAH — Capa de diseño 0.30: iconografía unificada y microinteracciones.
   Sustituye los emojis que funcionan como iconos (en botones, tarjetas y mosaicos) por iconos de línea
   de la misma familia visual que la navegación. No cambia textos, rutas ni funciones. */
(function () {
  'use strict';
  const EXT = window.BH_EXT;
  const P = {
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    games: '<rect x="2.5" y="7" width="19" height="11" rx="4"/><path d="M7 11v3M5.5 12.5h3M15 11.5h.01M17.5 13.5h.01"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    ret: '<path d="M4 12a8 8 0 1 0 2.3-5.7"/><path d="M4 4v4.5h4.5"/>',
    spark: '<path d="M12 3.5 13.8 10 20.5 12l-6.7 2L12 20.5 10.2 14 3.5 12l6.7-2Z"/>',
    pen: '<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/><path d="M14.5 5.5l3 3"/>',
    speaker: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    cap: '<path d="M2.5 9 12 4.5 21.5 9 12 13.5Z"/><path d="M6.5 11v5c1.5 1.6 3.5 2.5 5.5 2.5s4-.9 5.5-2.5v-5"/><path d="M21.5 9v5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
    book: '<path d="M12 6.5C10 5 7 4.5 3 5v14c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5Z"/><path d="M12 6.5v14"/>',
    books: '<path d="M4 4h4v16H4zM10 4h4v16h-4z"/><path d="m16 5 3.6-1 2.4 15.4-3.6 1Z"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    tool: '<path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3Z"/><path d="M14.5 6.5 17 4l3 3-2.5 2.5"/>',
    gift: '<rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M2.5 9h19v-3h-19ZM12 6v14"/><path d="M12 6c-1.5-3-5-3-5-1s3 1 5 1c2 0 5 1 5-1s-3.5-2-5 1"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    ear: '<path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-5.5 1.6"/><path d="M10 9.5a2 2 0 0 1 4 0"/>',
    timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V10M9.5 2.5h5M18.5 6.5l1.5-1.5"/>',
    fire: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.3 2.3-5.1 3.6-7.6.4 1.6 1.1 2.6 2.1 3.2C11.5 7 12.6 4.6 14.6 3c-.2 2.8 1 4.6 2.3 6.3 1 1.3 1.6 2.9 1.6 4.9C18.5 18.1 15.9 21 12 21Z"/>',
    temple: '<path d="M3 9.5 12 4l9 5.5"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 20.5h18"/>',
    scroll: '<rect x="3" y="3" width="4" height="18" rx="2"/><rect x="17" y="3" width="4" height="18" rx="2"/><path d="M7 6h10M7 18h10M10 10h4M10 14h4"/>',
    slow: '<path d="M3 17h15a3 3 0 0 0 3-3v-1"/><path d="M5 17a6 6 0 0 1 12 0"/><circle cx="20" cy="10.5" r="1.8"/>',
    play: '<path d="M7 4.5v15l12-7.5Z"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 13h11l1-13M9 7V4h6v3"/>',
    candle: '<path d="M9 10h6v11H9Z"/><path d="M12 10V7"/><path d="M12 2.5c1.5 1.6 1.5 3 0 4.5-1.5-1.5-1.5-2.9 0-4.5Z"/>',
    chat: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A1.5 1.5 0 0 1 4 14.5Z"/>',
    brain: '<path d="M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 2.5V4.5ZM15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 2.5V4.5Z"/>',
    pin: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
    map: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6Z"/><path d="M9 4v14M15 6v14"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z"/>',
    pray: '<path d="M12 21V11M12 11c0-4 2-7.5 4-8.5.5 3-1 6-1 8.5M12 11c0-4-2-7.5-4-8.5-.5 3 1 6 1 8.5"/><path d="M8 13.5 5 18l3 3M16 13.5l3 4.5-3 3"/>',
    star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.8Z"/>',
    note: '<path d="M6 3.5h9l4 4V20a.5.5 0 0 1-.5.5h-12A.5.5 0 0 1 6 20Z"/><path d="M14.5 3.5V8H19M9 12h6M9 15.5h6"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0Z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M8.5 20.5h7M10 17h4"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.5 3.5 5.5 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.5-3.5-8.5s1-6 3.5-8.5Z"/>',
    down: '<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>',
    share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
    shuffle: '<path d="M3 7h3.5c4 0 6 10 10 10H21M3 17h3.5c1.6 0 2.8-1.4 3.8-3.2M14 7.8c.9-.5 1.6-.8 2.5-.8H21M18 4l3 3-3 3M18 14l3 3-3 3"/>',
    hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>'
  };
  const svg = (n, cls) => '<svg class="bh-i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + '</svg>';
  EXT.icon = svg;
  // emoji → icono (solo cuando el emoji hace de icono al comienzo de un botón, chip o mosaico)
  const MAP = { '📊': 'chart', '🎮': 'games', '☀': 'sun', '↻': 'ret', '✦': 'spark', '✍': 'pen', '🔊': 'speaker', '🎓': 'cap', '⚙': 'gear', '📘': 'book', '📚': 'books', '🎯': 'target', '🛠': 'tool', '📖': 'book', '🎁': 'gift', '🔍': 'search', '🔎': 'search', '👂': 'ear', '⏱': 'timer', '🔥': 'fire', '🏛': 'temple', '📜': 'scroll', '🐢': 'slow', '▶': 'play', '■': 'stop', '🎙': 'mic', '🗑': 'trash', '🕯': 'candle', '💬': 'chat', '🧠': 'brain', '📍': 'pin', '🗺': 'map', '🖼': 'image', '📅': 'calendar', '🗓': 'calendar', '💡': 'bulb', '🙏': 'pray', '⭐': 'star', '📝': 'note', '🔗': 'link', '🏆': 'trophy', '🏅': 'trophy', '🔒': 'lock', '🌐': 'globe', '⬇': 'down', '📤': 'share', '📋': 'copy', '🔀': 'shuffle', '⏳': 'hourglass', '🔁': 'ret', '🔂': 'ret', '🎧': 'speaker', '📣': 'speaker' };
  const KEYS = Object.keys(MAP).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const RX = new RegExp('^(\\s*)(' + KEYS.join('|') + ')\\uFE0F?\\s*');
  const HOST = 'button,a.btn,a.chip,.chip,.ah-gi,.ah-i,.mod-ic,.ac2-home-new a>span,.ac2-retos a>span,.ac2-items a>span,.ah-sec>.ah-i,.ah-big-card small,.tf-cat,.au-btn,.ah-say,.vdd-tools a,.vdd-tools button';
  const SKIP = '.he,[lang="he"],.ac2-mc,.ac2-bingo,.ac2-ladder,.mo-fig,.mo-av,textarea,input,select,.ah-tile';
  function fix(root) {
    if (!root || root.nodeType !== 1) return;
    const hosts = root.matches && root.matches(HOST) ? [root] : [];
    root.querySelectorAll && root.querySelectorAll(HOST).forEach(h => hosts.push(h));
    for (const h of hosts) {
      if (h.closest(SKIP) || h.dataset.bhIc) continue;
      const tn = [...h.childNodes].find(n => n.nodeType === 3 && n.nodeValue.trim());
      if (!tn) continue;
      const m = tn.nodeValue.match(RX); if (!m) continue;
      const name = MAP[m[2]]; if (!name) continue;
      const rest = tn.nodeValue.slice(m[0].length);
      const wrap = document.createElement('span'); wrap.className = 'bh-ic-swap'; wrap.innerHTML = svg(name);
      h.insertBefore(wrap.firstChild, tn);
      if (rest) { tn.nodeValue = (h.matches('.ah-gi,.ah-i,.mod-ic') ? '' : ' ') + rest; } else tn.remove();
      h.dataset.bhIc = '1';
    }
  }
  let pend = new Set(), raf = 0;
  // encabezados sencillos de módulo (título hebreo + introducción) → misma presentación que los demás módulos
  function intro() {
    const w = document.querySelector('#view > .wrap'); if (!w) return;
    const h = w.firstElementChild; if (!h || h.tagName !== 'P' || !h.matches('.cq-he,.ah-he-title') || h.parentElement.classList.contains('bh-intro')) return;
    const box = document.createElement('header'); box.className = 'bh-intro';
    w.insertBefore(box, h); box.appendChild(h);
    const n = box.nextElementSibling; if (n && n.tagName === 'P' && !n.classList.contains('he') && n.textContent.length > 30) box.appendChild(n);
  }
  const flush = () => { raf = 0; pend.forEach(fix); pend.clear(); intro(); };
  const mo = new MutationObserver(list => { for (const r of list) r.addedNodes.forEach(n => { if (n.nodeType === 1) pend.add(n); else if (n.nodeType === 3 && n.parentElement && n.parentElement.dataset) { delete n.parentElement.dataset.bhIc; pend.add(n.parentElement); } }); if (pend.size && !raf) raf = requestAnimationFrame(flush); });
  function start() { mo.observe(document.body, { childList: true, subtree: true }); fix(document.body); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);

  /* indicador de carga en formularios mientras se procesa el envío */
  document.addEventListener('submit', e => {
    const f = e.target; const b = f && f.querySelector && f.querySelector('button[type=submit],button:not([type])'); if (!b || !b.classList.contains('btn')) return;
    b.classList.add('is-loading'); const done = () => { b.classList.remove('is-loading'); ob.disconnect(); };
    const ob = new MutationObserver(done); setTimeout(() => ob.observe(document.getElementById('view') || document.body, { childList: true, subtree: true }), 50); setTimeout(done, 1500);
  }, true);
  /* confirmación visual al pulsar botones que guardan o añaden */
  document.addEventListener('click', e => {
    const b = e.target.closest('.btn,.chip,.icon-btn'); if (!b) return;
    const t = (b.textContent || '').toLowerCase();
    if (/guardar|añadir|agregar|marcar|repasar|\+ /.test(t)) { b.classList.remove('is-done'); void b.offsetWidth; b.classList.add('is-done'); }
  }, true);
})();
