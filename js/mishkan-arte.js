/* BEIT HATZIRAH — Museo del Mishkán: reconstrucciones visuales originales (versión 0.31).
   Todo se dibuja con código a partir de las medidas del texto bíblico (1 unidad = 1 codo).
   Lo que la Torá no describe (forma de los cuernos, del kiyor, figura de los querubines, techo de la tienda,
   grosor de las tablas…) son decisiones de representación y se indican así en cada ficha. */
(function () {
  'use strict';
  const EXT = window.BH_EXT;
  const R = n => Math.round(n * 10) / 10;

  /* ---------- materiales: degradados y texturas comunes ---------- */
  const DEFS = '<defs>' +
    '<linearGradient id="mk-oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FCE7A8"/><stop offset=".35" stop-color="#E2B95A"/><stop offset=".7" stop-color="#B98A2E"/><stop offset="1" stop-color="#8A6419"/></linearGradient>' +
    '<linearGradient id="mk-oro-v" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9C7323"/><stop offset=".3" stop-color="#F3D58A"/><stop offset=".55" stop-color="#D9AE4E"/><stop offset="1" stop-color="#8A6419"/></linearGradient>' +
    '<linearGradient id="mk-bronce" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E0A06A"/><stop offset=".5" stop-color="#A9662F"/><stop offset="1" stop-color="#6E3E1A"/></linearGradient>' +
    '<linearGradient id="mk-bronce-v" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6E3E1A"/><stop offset=".35" stop-color="#D99A62"/><stop offset=".6" stop-color="#A9662F"/><stop offset="1" stop-color="#5E3416"/></linearGradient>' +
    '<linearGradient id="mk-plata" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4F4F2"/><stop offset=".5" stop-color="#B9BDC1"/><stop offset="1" stop-color="#7D8287"/></linearGradient>' +
    '<linearGradient id="mk-madera" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A5A33"/><stop offset=".5" stop-color="#B07A4A"/><stop offset="1" stop-color="#7A4C29"/></linearGradient>' +
    '<linearGradient id="mk-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4D9A8"/><stop offset=".55" stop-color="#F7E8CC"/><stop offset="1" stop-color="#EAD3A6"/></linearGradient>' +
    '<linearGradient id="mk-arena" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E7CB98"/><stop offset="1" stop-color="#C9A26A"/></linearGradient>' +
    '<radialGradient id="mk-sol" cx=".82" cy=".18" r=".5"><stop offset="0" stop-color="#FFF6DD" stop-opacity=".95"/><stop offset=".25" stop-color="#FFE7B0" stop-opacity=".45"/><stop offset="1" stop-color="#FFE7B0" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="mk-luz" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#FFE9B5" stop-opacity=".55"/><stop offset="1" stop-color="#FFE9B5" stop-opacity="0"/></radialGradient>' +
    '<pattern id="mk-lino" width="1.2" height="5" patternUnits="userSpaceOnUse"><rect width="1.2" height="5" fill="#F3EEE2"/><rect width=".35" height="5" fill="#E2DACA"/></pattern>' +
    '<pattern id="mk-bordado" width="4" height="5" patternUnits="userSpaceOnUse"><rect width="4" height="5" fill="#F3EEE2"/><rect width="1" height="5" fill="#3E4F8C"/><rect x="1" width="1" height="5" fill="#6B2E62"/><rect x="2" width="1" height="5" fill="#A3262A"/></pattern>' +
    '<pattern id="mk-tela" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#3B4B86"/><path d="M0 3h6M3 0v6" stroke="#6B2E62" stroke-width=".6"/><circle cx="3" cy="3" r="1" fill="#A3262A"/></pattern>' +
    '<pattern id="mk-cabra" width="4" height="10" patternUnits="userSpaceOnUse"><rect width="4" height="10" fill="#4B3A2D"/><rect width=".25" height="10" fill="#3a2c21"/></pattern><pattern id="mk-cabra2" width="4" height="10" patternUnits="userSpaceOnUse"><rect width="4" height="10" fill="#3A2C21"/><rect width=".25" height="10" fill="#2c2119"/></pattern>' +
    '<filter id="mk-sombra" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.5" flood-color="#3a2410" flood-opacity=".28"/></filter>' +
    '<filter id="mk-brillo"><feGaussianBlur stdDeviation="2.2"/></filter>' +
    '</defs>';
  const MAT = {  // [cara superior, cara +x, cara +y]
    oro: ['#F6DC8E', '#D8AB4B', '#A97E2B'], bronce: ['#D99A62', '#A9662F', '#7A4520'], plata: ['#F2F2F0', '#C3C7CB', '#8F959A'],
    madera: ['#C38E5C', '#9C6A3E', '#77502D'], lino: ['#FBF8F0', '#ECE6D8', '#D7CFBE'], bordado: ['#F3EEE2', 'url(#mk-bordado)', 'url(#mk-bordado)'],
    lino2: ['#FBF8F0', 'url(#mk-lino)', 'url(#mk-lino)'], cabra: ['#5A4636', 'url(#mk-cabra)', 'url(#mk-cabra2)'], tajash: ['#5C5248', '#4B423A', '#3B342D'], carnero: ['#9E3B2E', '#842F25', '#6B251D'],
    tela: ['#3B4B86', 'url(#mk-tela)', 'url(#mk-tela)'], piedra: ['#E9DCC2', '#D3C3A3', '#B8A684'], cedro: ['#C9935E', '#A87345', '#875833'], oscuro: ['#3a3128', '#2c251e', '#221c17'], agua: ['#9CC7D6', '#6FA4B8', '#4E8296']
  };

  /* ---------- motor isométrico (modelo en codos) ---------- */
  function iso(model, o) {
    o = o || {}; const a = (o.angle || 0) % 4, S = o.scale || 4, cx = o.cx || 50, cy = o.cy || 25;
    const rot = (x, y) => { const dx = x - cx, dy = y - cy; return a === 0 ? [dx, dy] : a === 1 ? [dy, -dx] : a === 2 ? [-dx, -dy] : [-dy, dx]; };
    const P = (x, y, z) => { const [u, v] = rot(x, y); return [(u - v) * .866 * S, (u + v) * .5 * S - z * S]; };
    const pts = arr => arr.map(p => R(p[0]) + ',' + R(p[1])).join(' ');
    const items = [];
    for (const m of model) {
      if (o.hide && o.hide(m)) continue;
      if (m.t === 'box') {
        const { x, y, z = 0, w, d, h } = m;
        const c = [[x, y], [x + w, y], [x + w, y + d], [x, y + d]].map(([p, q]) => rot(p, q));
        const depth = c.reduce((s, [u, v]) => s + u + v, 0) / 4 + (z + h / 2) * .02 + (m.dz || 0);
        items.push({ m, depth, draw: () => {
          const corners = [[x, y], [x + w, y], [x + w, y + d], [x, y + d]];
          const top = corners.map(([p, q]) => P(p, q, z + h)); const mt = MAT[m.mat] || MAT.madera;
          // caras verticales visibles: las que miran hacia el espectador (+u y +v tras la rotación)
          let s = ''; const ru = corners.map(([p, q]) => rot(p, q));
          for (let i = 0; i < 4; i++) {
            const j = (i + 1) % 4; const [u1, v1] = ru[i], [u2, v2] = ru[j]; const nu = v2 - v1, nv = -(u2 - u1); // normal exterior (antihorario)
            const vis = (nu + nv) > 0.0001; if (!vis) continue;
            const face = [P(...corners[i], z), P(...corners[j], z), P(...corners[j], z + h), P(...corners[i], z + h)];
            s += '<polygon points="' + pts(face) + '" fill="' + (Math.abs(nu) > Math.abs(nv) ? mt[1] : mt[2]) + '"/>';
          }
          s += '<polygon points="' + pts(top) + '" fill="' + mt[0] + '"/>';
          return s;
        } });
      } else if (m.t === 'cyl') {
        const { x, y, z = 0, r, h } = m; const [u, v] = rot(x, y);
        items.push({ m, depth: u + v + (z + h / 2) * .02 + (m.dz || 0), draw: () => {
          const [bx, by] = P(x, y, z), [tx, ty] = P(x, y, z + h); const rx = r * S * 1.22, ry = r * S * .7; const mt = MAT[m.mat] || MAT.bronce;
          return '<path d="M' + R(bx - rx) + ',' + R(by) + ' L' + R(tx - rx) + ',' + R(ty) + ' A' + R(rx) + ',' + R(ry) + ' 0 0 0 ' + R(tx + rx) + ',' + R(ty) + ' L' + R(bx + rx) + ',' + R(by) + ' A' + R(rx) + ',' + R(ry) + ' 0 0 1 ' + R(bx - rx) + ',' + R(by) + 'Z" fill="' + (m.grad || mt[1]) + '"/><ellipse cx="' + R(tx) + '" cy="' + R(ty) + '" rx="' + R(rx) + '" ry="' + R(ry) + '" fill="' + mt[0] + '"/>' + (m.water ? '<ellipse cx="' + R(tx) + '" cy="' + R(ty + .4) + '" rx="' + R(rx * .8) + '" ry="' + R(ry * .75) + '" fill="#8DBFD2"/>' : '');
        } });
      }
    }
    items.sort((p, q) => p.depth - q.depth);
    // agrupado por elemento seleccionable
    let out = '', cur = null, buf = '';
    const flush = () => { if (!buf) return; out += cur ? '<g class="mk-sel" data-id="' + cur + '" tabindex="0" role="button" aria-label="' + (o.names && o.names[cur] ? o.names[cur] : cur) + '">' + buf + '</g>' : '<g>' + buf + '</g>'; buf = ''; };
    for (const it of items) { const id = it.m.id || null; if (id !== cur) { flush(); cur = id; } buf += it.draw(); }
    flush();
    let shadows = '';
    if (o.shadow) { const hull = P2 => { P2 = P2.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]); const cr = (O, A, B2) => (A[0] - O[0]) * (B2[1] - O[1]) - (A[1] - O[1]) * (B2[0] - O[0]); const lo = [], up = []; for (const p of P2) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of P2.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
      for (const m of model) { if (m.t !== 'box' || (m.h || 0) < .8 || (m.z || 0) > .1 || (o.hide && o.hide(m))) continue; const sx = m.h * .55, sy = m.h * .3; const c = [[m.x, m.y], [m.x + m.w, m.y], [m.x + m.w, m.y + m.d], [m.x, m.y + m.d]]; const pp = c.map(([p, q]) => P(p, q, 0)).concat(c.map(([p, q]) => P(p + sx, q + sy, 0))); shadows += '<polygon points="' + pts(hull(pp)) + '" fill="#5a3a18" opacity=".16"/>'; } }
    const ground = o.ground ? (() => { const g = o.ground; const c = [[g[0], g[1]], [g[0] + g[2], g[1]], [g[0] + g[2], g[1] + g[3]], [g[0], g[1] + g[3]]].map(([p, q]) => P(p, q, 0)); return '<polygon points="' + pts(c) + '" fill="url(#mk-arena)" opacity=".9"/>'; })() : '';
    // límites para el viewBox
    const all = []; model.forEach(m => { if (o.hide && o.hide(m)) return; const xs = m.t === 'box' ? [[m.x, m.y], [m.x + m.w, m.y], [m.x + m.w, m.y + m.d], [m.x, m.y + m.d]] : [[m.x - m.r, m.y - m.r], [m.x + m.r, m.y + m.r]]; xs.forEach(([p, q]) => { all.push(P(p, q, m.z || 0)); all.push(P(p, q, (m.z || 0) + (m.h || 0))); }); });
    if (o.ground) { const g = o.ground; [[g[0], g[1]], [g[0] + g[2], g[1]], [g[0] + g[2], g[1] + g[3]], [g[0], g[1] + g[3]]].forEach(([p, q]) => all.push(P(p, q, 0))); }
    const xs = all.map(p => p[0]), ys = all.map(p => p[1]); const pad = o.pad == null ? 12 : o.pad;
    const vb = [Math.min(...xs) - pad, Math.min(...ys) - pad * 2.2, Math.max(...xs) - Math.min(...xs) + pad * 2, Math.max(...ys) - Math.min(...ys) + pad * 3.2].map(R);
    return { body: ground + shadows + out, vb, P };
  }

  /* ---------- modelo del Mishkán (codos; x = oriente → occidente, y = norte → sur) ---------- */
  function modelMishkan(o) {
    o = o || {}; const M = [];
    const B = (id, x, y, z, w, d, h, mat, extra) => M.push(Object.assign({ t: 'box', id, x, y, z, w, d, h, mat }, extra || {}));
    const Cy = (id, x, y, z, r, h, mat, extra) => M.push(Object.assign({ t: 'cyl', id, x, y, z, r, h, mat }, extra || {}));
    const T = .18; // grosor de cortina (representación)
    // cortinas del atrio: norte, sur, occidente, oriente (dos tramos de 15) y la puerta de 20 codos
    if (!o.noCourt) {
      B('hejatzer', 0, -T, 0, 100, T, 5, 'lino2', { dz: -.5 }); B('hejatzer', 0, 50, 0, 100, T, 5, 'lino2');
      B('hejatzer', 100, 0, 0, T, 50, 5, 'lino2', { dz: -.5 }); B('hejatzer', -T, 0, 0, T, 15, 5, 'lino2'); B('hejatzer', -T, 35, 0, T, 15, 5, 'lino2');
      B('puerta', -T * 2, 15, 0, T, 20, 5, 'bordado');
      // columnas (60): cada 5 codos en el perímetro; basas de bronce y capiteles de plata
      const posts = []; for (let i = 0; i <= 20; i++) { posts.push([i * 5, 0]); posts.push([i * 5, 50]); } for (let j = 1; j < 10; j++) { posts.push([100, j * 5]); posts.push([0, j * 5]); }
      posts.forEach(([x, y]) => { B('columnas-atrio', x - .2, y - .2, 0, .4, .4, .5, 'bronce', { dz: y === 50 || x === 0 ? .3 : -.6 }); B('columnas-atrio', x - .14, y - .14, .5, .28, .28, 4.5, 'madera', { dz: y === 50 || x === 0 ? .3 : -.6 }); B('columnas-atrio', x - .18, y - .18, 5, .36, .36, .3, 'plata', { dz: y === 50 || x === 0 ? .31 : -.59 }); });
    }
    // altar y kiyor
    B('mizbeaj-haola', 20, 22.5, 0, 5, 5, 3, 'bronce'); [[20, 22.5], [24.4, 22.5], [20, 26.9], [24.4, 26.9]].forEach(([x, y]) => B('mizbeaj-haola', x, y, 3, .6, .6, .5, 'bronce'));
    B('mizbeaj-haola', 19.6, 22.1, 1.3, 5.8, 5.8, .25, 'bronce', { dz: -.01 });
    Cy('kiyor', 41, 25, 0, .5, 1.2, 'bronce'); Cy('kiyor', 41, 25, 1.2, 1.1, .9, 'bronce', { water: true });
    // tienda: tablas, cubiertas y entrada
    const open = o.corte;
    if (!open) {
      B('cubiertas', 60, 20, 0, 30, 10, 10.4, 'cabra'); B('cubiertas', 60, 19.6, 10.4, 30.4, 10.8, .25, 'tajash');
      B('masaj', 59.8, 20.3, 0, .2, 9.4, 10, 'bordado', { dz: .2 });
      for (let i = 0; i < 5; i++) B('masaj', 59.5, 20.6 + i * 2.2, 0, .4, .4, 10, 'oro', { dz: .3 });
    } else {
      // corte: sin techo; se dibujan solo las dos paredes más alejadas del espectador según el ángulo de la vista
      const a = o.angle == null ? 2 : o.angle % 4; const near = [['S', 'O'], ['S', 'E'], ['N', 'E'], ['N', 'O']][a];
      const wall = { N: () => { B('tablas', 60, 20, .6, 30, .5, 9.4, 'oro', { dz: -.6 }); for (let i = 0; i < 20; i++) B('adanim', 60 + i * 1.5 + .1, 19.8, 0, 1.3, .9, .6, 'plata', { dz: -.6 }); [2.2, 5, 7.8].forEach(z => B('berijim', 60, 20.5, z, 30, .2, .3, 'oro', { dz: -.55 })); },
        S: () => { B('tablas', 60, 29.5, .6, 30, .5, 9.4, 'oro'); for (let i = 0; i < 20; i++) B('adanim', 60 + i * 1.5 + .1, 29.3, 0, 1.3, .9, .6, 'plata', { dz: .6 }); [2.2, 5, 7.8].forEach(z => B('berijim', 60, 29.3, z, 30, .2, .3, 'oro', { dz: -.1 })); },
        O: () => { B('tablas', 89.5, 20, .6, .5, 10, 9.4, 'oro', { dz: -.4 }); for (let i = 0; i < 8; i++) B('adanim', 89.3, 20 + i * 1.25 + .05, 0, .9, 1.1, .6, 'plata', { dz: -.3 }); },
        E: () => { B('masaj', 59.8, 20.3, 0, .2, 9.4, 10, 'bordado'); for (let i = 0; i < 5; i++) B('masaj', 59.5, 20.6 + i * 2.2, 0, .35, .35, 10, 'oro', { dz: .3 }); } };
      ['N', 'S', 'O', 'E'].filter(k => !near.includes(k)).forEach(k => wall[k]());
      if (near.includes('E')) for (let i = 0; i < 5; i++) B('masaj', 59.5, 20.6 + i * 2.2, 0, .35, .35, 10, 'oro', { dz: .3 });
      B('parojet', 79.8, 20, 0, .2, 10, 10, 'tela'); for (let i = 0; i < 4; i++) B('parojet', 79.6, 20.6 + i * 2.6, 0, .35, .35, 10, 'oro', { dz: .1 });
    }
    // objetos del interior (visibles en el corte)
    if (open) {
      B('shuljan', 70, 21.5, 0, 2, 1, 1.5, 'oro'); B('shuljan', 70.3, 21.65, 1.5, .6, .7, .7, 'lino'); B('shuljan', 71.1, 21.65, 1.5, .6, .7, .7, 'lino');
      B('menora', 70.6, 27.4, 0, .9, .9, .6, 'oro'); B('menora', 70.95, 27.75, .6, .2, .2, 2.4, 'oro'); B('menora', 70.1, 27.75, 2.2, 1.9, .2, .25, 'oro');
      B('mizbeaj-haketoret', 78, 24.5, 0, 1, 1, 2, 'oro');
      B('aron', 84, 24.25, 0, 2.5, 1.5, 1.5, 'oro'); B('kaporet', 84, 24.25, 1.5, 2.5, 1.5, .15, 'oro'); B('keruvim', 84.1, 24.4, 1.65, .5, 1.2, .9, 'oro'); B('keruvim', 85.9, 24.4, 1.65, .5, 1.2, .9, 'oro');
    }
    return M;
  }
  const NAMES = { hejatzer: 'Atrio', puerta: 'Puerta del atrio', 'columnas-atrio': 'Columnas del atrio', 'mizbeaj-haola': 'Altar de los holocaustos', kiyor: 'Kiyor', cubiertas: 'Cortinas y cubiertas', masaj: 'Cortina de la entrada', tablas: 'Tablas', berijim: 'Barras', adanim: 'Basas', parojet: 'Velo', shuljan: 'Mesa', menora: 'Menorá', 'mizbeaj-haketoret': 'Altar del incienso', aron: 'Arca', kaporet: 'Kaporet', keruvim: 'Querubines' };

  function svgWrap(r, cls, label, extra) {
    return '<svg class="mk-svg ' + (cls || '') + '" viewBox="' + r.vb.join(' ') + '" role="img" aria-label="' + label + '" preserveAspectRatio="xMidYMid meet">' + DEFS + (extra || '') + r.body + '</svg>';
  }
  // vista exterior o de corte en perspectiva isométrica, con cielo y desierto
  function escena(o) {
    o = o || {}; const ang = o.angle == null ? 2 : o.angle; const r = iso(modelMishkan(Object.assign({ noCourt: !!o.corte }, o)).filter(m => !o.corte || !['mizbeaj-haola', 'kiyor'].includes(m.id)), { angle: ang, scale: 4, ground: o.corte ? [54, 14, 42, 22] : [-6, -6, 112, 62], names: NAMES, pad: o.corte ? 4 : 6, shadow: !o.corte });
    const [x, y, w, h] = r.vb;
    const sky = o.corte ? '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#F3E7D2"/>' :
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#mk-cielo)"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#mk-sol)"/>' +
      '<path d="M' + x + ' ' + R(y + h * .42) + ' Q ' + R(x + w * .2) + ' ' + R(y + h * .3) + ' ' + R(x + w * .38) + ' ' + R(y + h * .4) + ' T ' + R(x + w * .75) + ' ' + R(y + h * .36) + ' T ' + R(x + w) + ' ' + R(y + h * .4) + ' V ' + R(y + h) + ' H ' + x + 'Z" fill="#E3C796" opacity=".7"/>' +
      '<path d="M' + x + ' ' + R(y + h * .5) + ' Q ' + R(x + w * .3) + ' ' + R(y + h * .42) + ' ' + R(x + w * .55) + ' ' + R(y + h * .5) + ' T ' + R(x + w) + ' ' + R(y + h * .47) + ' V ' + R(y + h) + ' H ' + x + 'Z" fill="#D9B77F" opacity=".8"/>';
    return svgWrap(r, 'mk-escena', o.corte ? 'Corte del Ohel Moed' : 'Reconstrucción del Mishkán en el desierto', sky);
  }

  /* ---------- vista superior (plano) y frontal ---------- */
  function planoMishkan(o) {
    o = o || {}; const L = o.labels !== false, HE = o.he, MED = o.med;
    const t = (x, y, s, cls) => L ? '<text x="' + x + '" y="' + y + '" class="mk-lbl ' + (cls || '') + '">' + s + '</text>' : '';
    const hb = (x, y, s) => HE ? '<text x="' + x + '" y="' + y + '" class="mk-lbl he" direction="rtl">' + s + '</text>' : '';
    const sel = (id, s) => '<g class="mk-sel" data-id="' + id + '" tabindex="0" role="button" aria-label="' + (NAMES[id] || id) + '">' + s + '</g>';
    let s = '<rect x="-8" y="-10" width="116" height="70" fill="#F5EAD3"/>';
    s += sel('hejatzer', '<rect x="0" y="0" width="100" height="50" fill="#EADBBE" stroke="#B9A27A" stroke-width=".5"/>');
    for (let i = 0; i <= 20; i++) { s += '<circle cx="' + i * 5 + '" cy="0" r=".45" fill="#8C5A2E"/><circle cx="' + i * 5 + '" cy="50" r=".45" fill="#8C5A2E"/>'; }
    for (let j = 1; j < 10; j++) { s += '<circle cx="100" cy="' + j * 5 + '" r=".45" fill="#8C5A2E"/><circle cx="0" cy="' + j * 5 + '" r=".45" fill="#8C5A2E"/>'; }
    s += sel('puerta', '<rect x="-.8" y="15" width="1.6" height="20" fill="url(#mk-bordado)" stroke="#6B2E62" stroke-width=".2"/>');
    s += sel('mizbeaj-haola', '<rect x="20" y="22.5" width="5" height="5" fill="url(#mk-bronce)" stroke="#5E3416" stroke-width=".25"/>');
    s += sel('kiyor', '<circle cx="41" cy="25" r="1.2" fill="url(#mk-bronce)" stroke="#5E3416" stroke-width=".25"/>');
    s += sel('ohel-moed', '<rect x="60" y="20" width="30" height="10" fill="#F7EBC9" stroke="#A97E2B" stroke-width=".6"/>');
    s += sel('parojet', '<rect x="79.6" y="20" width=".6" height="10" fill="url(#mk-tela)"/>');
    s += sel('masaj', '<rect x="59.6" y="20" width=".6" height="10" fill="url(#mk-bordado)"/>');
    s += sel('shuljan', '<rect x="70" y="21.5" width="2" height="1" fill="url(#mk-oro)"/>') + sel('menora', '<circle cx="71" cy="28" r=".8" fill="url(#mk-oro)"/>') + sel('mizbeaj-haketoret', '<rect x="78" y="24.5" width="1" height="1" fill="url(#mk-oro)"/>') + sel('aron', '<rect x="84" y="24.25" width="2.5" height="1.5" fill="url(#mk-oro)"/>');
    s += t(22.5, 31, 'Altar') + t(41, 28.6, 'Kiyor') + t(70, 33.5, 'Lugar Santo') + t(85, 33.5, 'Santísimo') + t(5, 26, 'Puerta', 'mk-l-v') + t(71, 20.8, 'Mesa', 'mk-sm') + t(71, 26.6, 'Menorá', 'mk-sm') + t(85.2, 23.7, 'Arca', 'mk-sm') + t(78.5, 27, 'Incienso', 'mk-sm') + t(50, 46, 'Atrio (Hejatzer)');
    s += hb(22.5, 20.5, 'מִזְבֵּחַ') + hb(41, 22.2, 'כִּיּוֹר') + hb(70, 37, 'הַקֹּדֶשׁ') + hb(85, 37, 'קֹדֶשׁ הַקֳּדָשִׁים') + hb(50, 42, 'הֶחָצֵר') + hb(71, 30.7, 'מְנוֹרָה');
    if (MED) s += '<g class="mk-med"><path d="M0 54h100M0 52.5v3M100 52.5v3"/><text x="50" y="57.5">100 codos</text><path d="M104 0v50M102.5 0h3M102.5 50h3"/><text x="106.5" y="25" transform="rotate(90 106.5 25)">50 codos</text><path d="M60 16.5h30M60 15v3M90 15v3"/><text x="75" y="15">30 codos (reconstrucción)</text><path d="M93 20v10"/><text x="96" y="26" class="mk-sm">10</text><text x="22.5" y="35" class="mk-sm">5 × 5</text><text x="0" y="-4" class="mk-sm" text-anchor="start">Puerta: 20 codos</text></g>';
    s += '<g class="mk-rosa"><text x="-4" y="-5">E</text><text x="104" y="-5">O</text></g>';
    return '<svg class="mk-svg mk-plano" viewBox="-10 -12 122 74" role="img" aria-label="Plano del Mishkán">' + DEFS + s + '</svg>';
  }
  function frontal() {  // fachada oriental de la tienda vista desde el atrio
    let s = '<rect x="0" y="0" width="100" height="62" fill="url(#mk-cielo)"/><rect x="0" y="48" width="100" height="14" fill="url(#mk-arena)"/>';
    s += '<g class="mk-sel" data-id="cubiertas" role="button" tabindex="0" aria-label="Cubiertas"><path d="M18 18h64l3 30H15Z" fill="#3B2E25"/><path d="M16 16h68v3H16Z" fill="#5C5248"/></g>';
    s += '<g class="mk-sel" data-id="masaj" role="button" tabindex="0" aria-label="Cortina de la entrada"><rect x="22" y="19" width="56" height="29" fill="url(#mk-bordado)" opacity=".95"/>';
    for (let i = 0; i < 5; i++) s += '<rect x="' + (22 + i * 13.5) + '" y="18" width="2" height="30.5" fill="url(#mk-oro-v)"/><rect x="' + (21.6 + i * 13.5) + '" y="48" width="2.8" height="1.6" fill="url(#mk-bronce)"/>';
    s += '</g><g class="mk-sel" data-id="hejatzer" role="button" tabindex="0" aria-label="Atrio"><rect x="0" y="40" width="9" height="9" fill="url(#mk-lino)"/><rect x="91" y="40" width="9" height="9" fill="url(#mk-lino)"/></g>';
    s += '<text x="50" y="58" class="mk-lbl">Fachada oriental del Ohel Moed: cinco columnas con la cortina bordada (Shemot 26:36-37)</text>';
    return '<svg class="mk-svg" viewBox="0 0 100 62" role="img" aria-label="Vista frontal">' + DEFS + s + '</svg>';
  }

  /* ---------- interior del Lugar Santo (perspectiva central, mirando al occidente) ---------- */
  function interior() {
    const W = 200, H = 130;
    let s = '<rect width="' + W + '" height="' + H + '" fill="#1d150d"/>';
    // techo de cortinas con querubines (tela), paredes doradas, suelo
    s += '<polygon points="0,0 200,0 150,32 50,32" fill="url(#mk-tela)" opacity=".9"/><polygon points="0,130 200,130 150,98 50,98" fill="#6b5333"/>';
    s += '<g class="mk-sel" data-id="tablas" role="button" tabindex="0" aria-label="Tablas recubiertas de oro"><polygon points="0,0 50,32 50,98 0,130" fill="url(#mk-oro-v)"/><polygon points="200,0 150,32 150,98 200,130" fill="url(#mk-oro-v)"/>';
    for (let i = 1; i < 8; i++) { const x = 50 * i / 8, k = x / 50; s += '<line x1="' + R(x) + '" y1="' + R(32 * k) + '" x2="' + R(x) + '" y2="' + R(130 - 32 * k) + '" stroke="#8a6419" stroke-width=".6" opacity=".55"/><line x1="' + R(200 - x) + '" y1="' + R(32 * k) + '" x2="' + R(200 - x) + '" y2="' + R(130 - 32 * k) + '" stroke="#8a6419" stroke-width=".6" opacity=".55"/>'; }
    s += '</g>';
    s += '<g class="mk-sel" data-id="parojet" role="button" tabindex="0" aria-label="El velo"><rect x="50" y="32" width="100" height="66" fill="url(#mk-tela)"/><rect x="50" y="32" width="100" height="66" fill="#000" opacity=".12"/>' +
      [62, 88, 112, 138].map(x => '<rect x="' + (x - 1.4) + '" y="32" width="2.8" height="66" fill="url(#mk-oro-v)"/>').join('') + '</g>';
    s += '<rect width="200" height="130" fill="url(#mk-luz)"/>';
    // altar del incienso (centro), menorá (izquierda = sur), mesa (derecha = norte)
    s += '<g class="mk-sel" data-id="mizbeaj-haketoret" role="button" tabindex="0" aria-label="Altar del incienso" filter="url(#mk-sombra)"><rect x="92" y="74" width="16" height="26" fill="url(#mk-oro-v)"/><rect x="90.5" y="72" width="19" height="3" fill="#E8C76F"/>' +
      [91, 106.5].map(x => '<rect x="' + x + '" y="69" width="2.5" height="3.2" fill="#F1D27E"/>').join('') + '<path d="M100 66 q-3 -6 0 -10 q3 -4 0 -9" stroke="#E9DCC6" stroke-width="1" fill="none" opacity=".6"/></g>';
    s += '<g class="mk-sel" data-id="menora" role="button" tabindex="0" aria-label="Menorá" filter="url(#mk-sombra)" transform="translate(28 50) scale(.42)">' + menoraPath() + '</g>';
    s += '<g class="mk-sel" data-id="shuljan" role="button" tabindex="0" aria-label="Mesa de los panes" filter="url(#mk-sombra)"><polygon points="140,86 176,86 182,92 146,92" fill="#F1D27E"/><rect x="146" y="92" width="36" height="4" fill="url(#mk-oro-v)"/><rect x="147" y="96" width="2.5" height="17" fill="url(#mk-oro-v)"/><rect x="178" y="96" width="2.5" height="17" fill="url(#mk-oro-v)"/>' +
      [0, 1].map(k => [0, 1, 2, 3, 4, 5].map(i => '<ellipse cx="' + (152 + k * 18) + '" cy="' + (89 - i * 2.4) + '" rx="6.5" ry="1.6" fill="#E9CFA0" stroke="#B9935E" stroke-width=".4"/>').join('')).join('') + '</g>';
    s += '<text x="100" y="125" class="mk-lbl mk-lbl-c">Menorá al sur · mesa al norte · altar del incienso ante el velo</text>';
    return '<svg class="mk-svg mk-interior" viewBox="0 0 200 130" role="img" aria-label="Interior del Lugar Santo">' + DEFS + s + '</svg>';
  }
  function santisimo() {  // sobrio: el Arca con la kaporet; los querubines solo como alas
    let s = '<rect width="200" height="130" fill="#120d08"/><polygon points="0,0 200,0 160,26 40,26" fill="url(#mk-tela)" opacity=".55"/><polygon points="0,130 200,130 160,104 40,104" fill="#4a3a26"/>';
    s += '<polygon points="0,0 40,26 40,104 0,130" fill="url(#mk-oro-v)" opacity=".55"/><polygon points="200,0 160,26 160,104 200,130" fill="url(#mk-oro-v)" opacity=".55"/><rect x="40" y="26" width="120" height="78" fill="#2a2016"/>';
    s += '<ellipse cx="100" cy="70" rx="70" ry="45" fill="url(#mk-luz)"/>';
    s += '<g class="mk-sel" data-id="aron" role="button" tabindex="0" aria-label="Arca del Pacto" filter="url(#mk-sombra)" transform="translate(48 30) scale(.52)">' + arcaPath() + '</g>';
    s += '<text x="100" y="125" class="mk-lbl mk-lbl-c" fill="#E9DCC6">La Torá no describe la figura de los querubines: solo se dibujan sus alas</text>';
    return '<svg class="mk-svg mk-santisimo" viewBox="0 0 200 130" role="img" aria-label="Lugar Santísimo">' + DEFS + s + '</svg>';
  }

  /* ---------- dibujos de detalle (vista frontal) ---------- */
  function menoraPath() {
    // tallo y seis brazos curvos; en cada brazo tres copas con botón y flor; cuatro en el tallo (Shemot 25:31-35)
    const cx = 100, base = 190, top = 40; let s = '';
    const copa = (x, y) => '<path d="M' + (x - 3.2) + ' ' + (y - 4) + ' q3.2 7 6.4 0 z" fill="url(#mk-oro)"/><circle cx="' + x + '" cy="' + (y + 1.6) + '" r="2" fill="#E8C76F"/><path d="M' + (x - 2.6) + ' ' + (y + 3.6) + ' q2.6 -3 5.2 0" stroke="#B98A2E" stroke-width=".8" fill="none"/>';
    for (let i = 1; i <= 3; i++) {
      const rad = 18 * i, y0 = 120;
      const d = 'M' + (cx - rad) + ' ' + top + ' L' + (cx - rad) + ' ' + (y0 - rad * .25) + ' Q' + (cx - rad) + ' ' + (y0 + rad * .55) + ' ' + cx + ' ' + (y0 + rad * .55);
      const d2 = 'M' + (cx + rad) + ' ' + top + ' L' + (cx + rad) + ' ' + (y0 - rad * .25) + ' Q' + (cx + rad) + ' ' + (y0 + rad * .55) + ' ' + cx + ' ' + (y0 + rad * .55);
      s += '<path d="' + d + '" stroke="url(#mk-oro-v)" stroke-width="4.2" fill="none"/><path d="' + d2 + '" stroke="url(#mk-oro-v)" stroke-width="4.2" fill="none"/>';
      for (let k = 0; k < 3; k++) { const yy = top + 14 + k * 16; s += copa(cx - rad, yy) + copa(cx + rad, yy); }
      s += '<circle cx="' + cx + '" cy="' + (y0 + rad * .55) + '" r="3" fill="#E8C76F"/>';
    }
    s += '<rect x="' + (cx - 2.6) + '" y="' + top + '" width="5.2" height="' + (base - top - 10) + '" fill="url(#mk-oro-v)"/>';
    for (let k = 0; k < 4; k++) s += copa(cx, top + 14 + k * 16);
    s += '<path d="M' + (cx - 28) + ' ' + base + ' Q' + cx + ' ' + (base - 26) + ' ' + (cx + 28) + ' ' + base + 'Z" fill="url(#mk-oro)"/><rect x="' + (cx - 30) + '" y="' + base + '" width="60" height="5" rx="2" fill="#B98A2E"/>';
    [-54, -36, -18, 0, 18, 36, 54].forEach(dx => { s += '<path d="M' + (cx + dx - 5) + ' ' + (top - 1) + ' q5 6 10 0 z" fill="url(#mk-oro)"/><path d="M' + (cx + dx) + ' ' + (top - 3) + ' q-2.6 -5 0 -9 q2.6 4 0 9" fill="#FFD27A"/><circle cx="' + (cx + dx) + '" cy="' + (top - 7) + '" r="7" fill="#FFE9A8" opacity=".35" filter="url(#mk-brillo)"/>'; });
    return s;
  }
  function arcaPath() {
    let s = '';
    // alas de los querubines (de una pieza con la kaporet): extendidas hacia arriba y hacia el centro, cubriendo la kaporet (Shemot 25:20).
    // Solo se dibujan las alas, con plumas estilizadas: la Torá no describe la figura de los querubines.
    const ala = (x0, dir, sc) => { // x0: raíz del ala sobre la kaporet; dir: 1 hacia la derecha, -1 hacia la izquierda
      const X = v => x0 + dir * v * sc, Y = v => 74 - v * sc; let d = 'M' + X(0) + ' ' + Y(0) + ' C ' + X(-6) + ' ' + Y(30) + ' ' + X(8) + ' ' + Y(60) + ' ' + X(44) + ' ' + Y(66) + ' C ' + X(60) + ' ' + Y(68) + ' ' + X(70) + ' ' + Y(62) + ' ' + X(72) + ' ' + Y(56);
      for (let k = 0; k < 5; k++) { const t = k / 5; d += ' Q ' + X(70 - t * 58 - 2) + ' ' + Y(50 - t * 40 + 6) + ' ' + X(64 - (k + 1) * 11.6) + ' ' + Y(52 - (k + 1) * 9.4); }
      d += ' Z'; let f = ''; for (let k = 1; k < 5; k++) { const t = k / 5; f += '<path d="M' + X(8 + t * 20) + ' ' + Y(10 + t * 40) + ' Q ' + X(30 + t * 20) + ' ' + Y(30 + t * 26) + ' ' + X(66 - t * 50) + ' ' + Y(52 - t * 40) + '" stroke="#9C7323" stroke-width=".9" fill="none" opacity=".55"/>'; }
      return '<path d="' + d + '" fill="url(#mk-oro)" stroke="#9C7323" stroke-width=".8"/>' + f; };
    s += ala(82, 1, .95) + ala(218, -1, .95);
    s += '<path d="M78 74 q4 -10 10 -12 q2 6 -2 12z M222 74 q-4 -10 -10 -12 q-2 6 2 12z" fill="#D9AE4E"/>';
    s += '<rect x="70" y="74" width="160" height="7" fill="url(#mk-oro)"/>';  // kaporet
    s += '<rect x="74" y="81" width="152" height="70" fill="url(#mk-oro-v)"/><rect x="74" y="81" width="152" height="5" fill="#F6DC8E"/><rect x="74" y="140" width="152" height="4" fill="#E8C76F"/>';  // arca y moldura
    s += '<circle cx="86" cy="134" r="4" fill="none" stroke="#B98A2E" stroke-width="2"/><circle cx="214" cy="134" r="4" fill="none" stroke="#B98A2E" stroke-width="2"/><rect x="40" y="132" width="220" height="4" rx="2" fill="url(#mk-oro-v)"/>';  // anillos y vara
    s += '<rect x="74" y="151" width="8" height="6" fill="#B98A2E"/><rect x="218" y="151" width="8" height="6" fill="#B98A2E"/>';
    return s;
  }
  const D = {
    menora: () => '<svg class="mk-svg mk-det" viewBox="20 20 160 185" role="img" aria-label="La Menorá">' + DEFS + menoraPath() + '</svg>',
    arca: () => '<svg class="mk-svg mk-det" viewBox="30 0 240 170" role="img" aria-label="Arca del Pacto con la kaporet">' + DEFS + arcaPath() + '</svg>',
    mesa: () => '<svg class="mk-svg mk-det" viewBox="0 0 220 150" role="img" aria-label="Mesa de los panes">' + DEFS +
      '<polygon points="30,70 170,70 190,82 50,82" fill="#F1D27E"/><rect x="50" y="82" width="140" height="8" fill="url(#mk-oro-v)"/><rect x="50" y="90" width="140" height="6" fill="#B98A2E" opacity=".7"/>' +
      '<rect x="54" y="96" width="7" height="44" fill="url(#mk-oro-v)"/><rect x="179" y="96" width="7" height="44" fill="url(#mk-oro-v)"/><rect x="36" y="80" width="5" height="44" fill="#9C7323"/><circle cx="57" cy="100" r="3.5" fill="none" stroke="#9C7323" stroke-width="1.6"/><circle cx="183" cy="100" r="3.5" fill="none" stroke="#9C7323" stroke-width="1.6"/><rect x="10" y="98.5" width="200" height="3" rx="1.5" fill="url(#mk-oro-v)"/>' +
      [0, 1].map(k => [0, 1, 2, 3, 4, 5].map(i => '<ellipse cx="' + (85 + k * 60) + '" cy="' + (73 - i * 8) + '" rx="22" ry="5" fill="#EBD3A5" stroke="#B9935E" stroke-width=".8"/>').join('') + '<path d="M' + (78 + k * 60) + ' 22 q7 -8 14 0" fill="#F5F0E6" stroke="#C9B48A" stroke-width=".6"/>').join('') + '</svg>',
    'altar-incienso': () => '<svg class="mk-svg mk-det" viewBox="0 0 160 200" role="img" aria-label="Altar del incienso">' + DEFS +
      '<rect x="50" y="50" width="60" height="130" fill="url(#mk-oro-v)"/><rect x="45" y="44" width="70" height="8" fill="#F1D27E"/><rect x="45" y="52" width="70" height="4" fill="#B98A2E"/>' +
      '<rect x="46" y="34" width="10" height="11" fill="url(#mk-oro)"/><rect x="104" y="34" width="10" height="11" fill="url(#mk-oro)"/><circle cx="56" cy="66" r="4" fill="none" stroke="#9C7323" stroke-width="2"/><circle cx="104" cy="66" r="4" fill="none" stroke="#9C7323" stroke-width="2"/><rect x="10" y="64.5" width="140" height="3" rx="1.5" fill="url(#mk-oro-v)"/>' +
      '<path d="M80 40 q-6 -12 0 -20 q6 -8 0 -18" stroke="#CFC2AA" stroke-width="2" fill="none" opacity=".7"/></svg>',
    altar: () => '<svg class="mk-svg mk-det" viewBox="0 0 220 170" role="img" aria-label="Altar de los holocaustos">' + DEFS +
      '<polygon points="40,50 160,50 190,66 70,66" fill="#D99A62"/><rect x="70" y="66" width="120" height="84" fill="url(#mk-bronce-v)"/><polygon points="40,50 70,66 70,150 40,134" fill="#7A4520"/>' +
      '<g fill="url(#mk-bronce)"><rect x="38" y="38" width="10" height="13"/><rect x="152" y="38" width="10" height="13"/><rect x="182" y="54" width="10" height="13"/><rect x="66" y="54" width="10" height="13"/></g>' +
      '<rect x="66" y="100" width="128" height="22" fill="none" stroke="#5E3416" stroke-width="1"/>' + Array.from({ length: 15 }, (_, i) => '<line x1="' + (70 + i * 8.5) + '" y1="100" x2="' + (70 + i * 8.5) + '" y2="122" stroke="#5E3416" stroke-width=".8"/>').join('') + '<line x1="66" y1="111" x2="194" y2="111" stroke="#5E3416" stroke-width=".8"/>' +
      '<rect x="10" y="96" width="200" height="3.5" rx="1.7" fill="url(#mk-bronce-v)"/><path d="M110 40 q-10 -14 -2 -26 q4 10 10 4 q2 12 -8 22" fill="#F0A64A" opacity=".85"/><text x="130" y="135" class="mk-lbl" fill="#fff">rejilla (mijbar)</text></svg>',
    kiyor: () => '<svg class="mk-svg mk-det" viewBox="0 0 160 170" role="img" aria-label="Kiyor (representación)">' + DEFS +
      '<path d="M30 60 Q80 105 130 60 Z" fill="url(#mk-bronce-v)"/><ellipse cx="80" cy="60" rx="50" ry="10" fill="#D99A62"/><ellipse cx="80" cy="61" rx="44" ry="7.5" fill="#8DBFD2"/>' +
      '<rect x="72" y="84" width="16" height="50" fill="url(#mk-bronce-v)"/><path d="M50 150 Q80 128 110 150 Z" fill="url(#mk-bronce)"/><text x="80" y="165" class="mk-lbl mk-lbl-c">Forma no descrita en la Torá</text></svg>',
    tablas: () => '<svg class="mk-svg mk-det" viewBox="0 0 220 170" role="img" aria-label="Tablas, espigas y basas">' + DEFS +
      [0, 1, 2].map(i => '<rect x="' + (40 + i * 46) + '" y="16" width="44" height="118" fill="url(#mk-oro-v)" stroke="#8A6419" stroke-width=".8"/><rect x="' + (46 + i * 46) + '" y="134" width="9" height="10" fill="#9C7323"/><rect x="' + (69 + i * 46) + '" y="134" width="9" height="10" fill="#9C7323"/><rect x="' + (42 + i * 46) + '" y="144" width="18" height="14" fill="url(#mk-plata)"/><rect x="' + (64 + i * 46) + '" y="144" width="18" height="14" fill="url(#mk-plata)"/>').join('') +
      [38, 74, 110].map(y => '<rect x="20" y="' + y + '" width="180" height="4" rx="2" fill="url(#mk-oro-v)"/>').join('') + '<text x="110" y="168" class="mk-lbl mk-lbl-c">Tablas de 10 × 1,5 codos, dos espigas y dos basas de plata; barras de acacia y oro</text></svg>',
    cubiertas: () => '<svg class="mk-svg mk-det" viewBox="0 0 220 150" role="img" aria-label="Las cuatro capas">' + DEFS +
      [['url(#mk-tela)', 'Lino con querubines (10 cortinas)'], ['#3B2E25', 'Pelo de cabra (11 cortinas)'], ['#9E3B2E', 'Pieles de carnero teñidas de rojo'], ['#5C5248', 'Pieles de tajash']].map(([f, t], i) => '<rect x="' + (20 + i * 10) + '" y="' + (110 - i * 22) + '" width="' + (150 - i * 10) + '" height="16" rx="3" fill="' + f + '" stroke="#2a2016" stroke-width=".5"/><text x="' + (26 + i * 10) + '" y="' + (121 - i * 22) + '" class="mk-lbl" fill="#fff" text-anchor="start">' + t + '</text>').join('') + '</svg>',
    parojet: () => '<svg class="mk-svg mk-det" viewBox="0 0 220 150" role="img" aria-label="El velo">' + DEFS + '<rect x="20" y="14" width="180" height="120" fill="url(#mk-tela)"/>' + [20, 76, 144, 196].map(x => '<rect x="' + (x - 2.5) + '" y="10" width="5" height="128" fill="url(#mk-oro-v)"/><rect x="' + (x - 5) + '" y="136" width="10" height="8" fill="url(#mk-plata)"/>').join('') + '<text x="110" y="148" class="mk-lbl mk-lbl-c">Cuatro columnas de acacia y oro sobre basas de plata (Shemot 26:32)</text></svg>',
    columna: () => '<svg class="mk-svg mk-det" viewBox="0 0 160 170" role="img" aria-label="Columna del atrio">' + DEFS + '<rect x="40" y="30" width="80" height="110" fill="url(#mk-lino)"/><rect x="18" y="22" width="9" height="122" fill="url(#mk-madera)"/><rect x="133" y="22" width="9" height="122" fill="url(#mk-madera)"/>' +
      '<rect x="15" y="16" width="15" height="7" fill="url(#mk-plata)"/><rect x="130" y="16" width="15" height="7" fill="url(#mk-plata)"/><rect x="27" y="26" width="106" height="2" fill="url(#mk-plata)"/><rect x="12" y="144" width="21" height="10" fill="url(#mk-bronce)"/><rect x="127" y="144" width="21" height="10" fill="url(#mk-bronce)"/><text x="80" y="166" class="mk-lbl mk-lbl-c">Capitel y varillas de plata, basa de bronce</text></svg>',
    atrio: () => planoMishkan({ labels: true }), frontal, corte: () => escena({ corte: true }), interior, santisimo,
    templo1: () => templo1(), templo2: () => templo2(), kohen: () => kohen({ gadol: true })
  };

  /* ---------- el Kohen Gadol y sus vestiduras (seleccionables) ---------- */
  function kohen(o) {
    o = o || {}; const g = o.gadol !== false; const sel = (id, s, lab) => '<g class="mk-sel" data-id="' + id + '" role="button" tabindex="0" aria-label="' + lab + '">' + s + '</g>';
    let s = '<rect width="200" height="260" fill="none"/><ellipse cx="100" cy="250" rx="60" ry="6" fill="#000" opacity=".12"/>';
    s += '<circle cx="100" cy="40" r="17" fill="#D7A97C"/><path d="M86 52 q14 22 28 0 l2 12 q-16 14 -32 0z" fill="#3a2a1c"/>';
    s += sel('mijnasayim', '<rect x="84" y="196" width="32" height="34" fill="#F2EDE2" stroke="#d8cfbd"/>', 'Calzones de lino');
    s += sel('ketonet', '<path d="M70 70 L130 70 L140 238 L60 238 Z" fill="#F7F3EA" stroke="#d8cfbd"/><path d="M70 72 L52 128 L62 132 L78 90Z M130 72 L148 128 L138 132 L122 90Z" fill="#F7F3EA" stroke="#d8cfbd"/>' + Array.from({ length: 9 }, (_, i) => '<line x1="' + (64 + i * 9) + '" y1="200" x2="' + (63 + i * 9) + '" y2="238" stroke="#e8e0cf" stroke-width=".6"/>').join(''), 'Túnica de lino');
    if (g) {
      s += sel('meil', '<path d="M74 72 L126 72 L134 214 L66 214 Z" fill="#33498F"/>' + Array.from({ length: 9 }, (_, i) => '<circle cx="' + (70 + i * 7.5) + '" cy="216" r="2.6" fill="' + ['#33498F', '#6B2E62', '#A3262A'][i % 3] + '"/>' + (i < 8 ? '<circle cx="' + (73.7 + i * 7.5) + '" cy="219" r="1.6" fill="#F1D27E"/>' : '')).join(''), 'Manto de tejelet');
      s += sel('efod', '<path d="M80 74 L120 74 L124 150 L76 150 Z" fill="url(#mk-bordado)" opacity=".95"/><rect x="72" y="138" width="56" height="9" fill="url(#mk-oro-v)"/><circle cx="82" cy="76" r="5.5" fill="#2D5E52" stroke="url(#mk-oro)" stroke-width="2"/><circle cx="118" cy="76" r="5.5" fill="#2D5E52" stroke="url(#mk-oro)" stroke-width="2"/>', 'Efod');
      const ST = ['#B3262E', '#9DBF4A', '#3AA06B', '#3F8E8A', '#3D58A8', '#E6E3DA', '#C9772D', '#A99A8A', '#7A3E8E', '#C8A13E', '#1E1E1E', '#4F8E3A'];
      s += sel('joshen', '<rect x="86" y="88" width="28" height="34" rx="2" fill="url(#mk-oro)"/>' + ST.map((c, i) => '<rect x="' + (89 + (i % 3) * 8) + '" y="' + (91 + Math.floor(i / 3) * 7.8) + '" width="6" height="6" rx="1" fill="' + c + '" stroke="#7a5a1d" stroke-width=".5"/>').join(''), 'Pectoral (joshen)');
    }
    s += sel('avnet', '<rect x="72" y="' + (g ? 150 : 128) + '" width="56" height="7" fill="url(#mk-bordado)"/><path d="M96 ' + (g ? 157 : 135) + ' l-3 30 h6z" fill="#6B2E62"/>', 'Faja');
    if (g) { s += sel('mitznefet', '<path d="M82 34 q18 -26 36 0 q-2 -8 -18 -9 q-16 1 -18 9z" fill="#F7F3EA" stroke="#d8cfbd"/><ellipse cx="100" cy="30" rx="19" ry="11" fill="#F7F3EA" stroke="#d8cfbd"/>', 'Turbante');
      s += sel('tzitz', '<rect x="89" y="32" width="22" height="6" rx="1.5" fill="url(#mk-oro)"/><path d="M89 35 h-6 M111 35 h6" stroke="#33498F" stroke-width="1.6"/>', 'Lámina de oro (tzitz)'); }
    else s += sel('migbaot', '<ellipse cx="100" cy="27" rx="17" ry="10" fill="#F7F3EA" stroke="#d8cfbd"/>', 'Gorro de lino');
    return '<svg class="mk-svg mk-kohen" viewBox="0 0 200 260" role="img" aria-label="' + (g ? 'Vestiduras del Kohen Gadol' : 'Vestiduras del kohen') + '">' + DEFS + s + '</svg>';
  }

  /* ---------- Primer Templo (1 Melajim 6–7), isométrico ---------- */
  function modelTemplo1() {
    const M = []; const B = (id, x, y, z, w, d, h, mat, e) => M.push(Object.assign({ t: 'box', id, x, y, z, w, d, h, mat }, e || {})); const Cy = (id, x, y, z, r, h, mat, e) => M.push(Object.assign({ t: 'cyl', id, x, y, z, r, h, mat }, e || {}));
    B('templo1', 30, 10, 0, 60, 20, 30, 'piedra');               // la casa (60 × 20 × 30)
    B('ulam', 20, 10, 0, 10, 20, 30, 'piedra', { dz: .3 });      // pórtico de 10 de fondo
    B('templo1', 30, 4, 0, 60, 6, 15, 'piedra', { dz: -.3 }); B('templo1', 30, 30, 0, 60, 6, 15, 'piedra', { dz: .3 }); B('templo1', 90, 4, 0, 6, 32, 15, 'piedra', { dz: -.5 });  // cámaras laterales (tres pisos de 5 codos)
    Cy('yajin-boaz', 18.5, 13, 0, 1.9, 18, 'bronce', { grad: 'url(#mk-bronce-v)' }); Cy('yajin-boaz', 18.5, 13, 18, 2.4, 5, 'bronce'); Cy('yajin-boaz', 18.5, 27, 0, 1.9, 18, 'bronce', { grad: 'url(#mk-bronce-v)' }); Cy('yajin-boaz', 18.5, 27, 18, 2.4, 5, 'bronce');
    B('mizbeaj-shelomo', -18, 10, 0, 20, 20, 10, 'bronce', { dz: -1 });
    Cy('yam', 5, 42, 0, 4, 2.5, 'bronce'); Cy('yam', 5, 42, 2.5, 5, 5, 'bronce', { water: true });
    for (let i = 0; i < 5; i++) { B('mekhonot', 34 + i * 11, -6, 0, 4, 4, 3, 'bronce'); B('mekhonot', 34 + i * 11, 42, 0, 4, 4, 3, 'bronce'); }
    return M;
  }
  function templo1(o) {
    o = o || {}; const r = iso(modelTemplo1(), { angle: o.angle || 0, scale: 2.4, cx: 40, cy: 20, ground: [-26, -14, 132, 64], names: { templo1: 'La casa del Templo', ulam: 'Pórtico', 'yajin-boaz': 'Yajin y Boaz', 'mizbeaj-shelomo': 'Altar de bronce', yam: 'Mar de bronce', mekhonot: 'Bases y fuentes' } });
    const [x, y, w, h] = r.vb; const sky = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#mk-cielo)"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#mk-sol)"/><path d="M' + x + ' ' + R(y + h * .45) + ' Q ' + R(x + w * .3) + ' ' + R(y + h * .3) + ' ' + R(x + w * .6) + ' ' + R(y + h * .42) + ' T ' + R(x + w) + ' ' + R(y + h * .38) + ' V ' + R(y + h) + ' H ' + x + 'Z" fill="#CFB98F" opacity=".7"/>';
    return svgWrap(r, 'mk-escena', 'Reconstrucción del Primer Templo', sky);
  }
  function plano1(o) {  // planta del Primer Templo con sus medidas (1 Melajim 6)
    o = o || {}; const L = o.labels !== false, HE = o.he, MED = o.med; const sel = (id, s, lab) => '<g class="mk-sel" data-id="' + id + '" role="button" tabindex="0" aria-label="' + lab + '">' + s + '</g>';
    let s = '<rect x="-30" y="-16" width="140" height="66" fill="#F5EAD3"/>';
    s += sel('templo1', '<rect x="30" y="4" width="66" height="32" fill="#E9DCC2" stroke="#B8A684" stroke-width=".5"/>', 'Cámaras laterales');
    s += sel('heijal', '<rect x="30" y="10" width="40" height="20" fill="#F2E2B8" stroke="#9C7323" stroke-width=".6"/>', 'Heijal') + sel('devir', '<rect x="70" y="10" width="20" height="20" fill="#E8C76F" stroke="#8A6419" stroke-width=".6"/>', 'Devir') + sel('ulam', '<rect x="20" y="10" width="10" height="20" fill="#E3D3B0" stroke="#9C7323" stroke-width=".6"/>', 'Pórtico');
    s += sel('yajin-boaz', '<circle cx="18" cy="13" r="1.9" fill="url(#mk-bronce)"/><circle cx="18" cy="27" r="1.9" fill="url(#mk-bronce)"/>', 'Yajin y Boaz') + sel('mizbeaj-shelomo', '<rect x="-20" y="10" width="20" height="20" fill="url(#mk-bronce)" opacity=".85"/>', 'Altar de bronce') + sel('yam', '<circle cx="5" cy="42" r="5" fill="url(#mk-bronce)"/>', 'Mar de bronce');
    let m = ''; for (let i = 0; i < 5; i++) m += '<rect x="' + (34 + i * 11) + '" y="-6" width="4" height="4" fill="url(#mk-bronce)"/><rect x="' + (34 + i * 11) + '" y="42" width="4" height="4" fill="url(#mk-bronce)"/>'; s += sel('mekhonot', m, 'Bases y fuentes');
    if (L) s += '<text x="50" y="21" class="mk-lbl">Heijal</text><text x="80" y="21" class="mk-lbl">Devir</text><text x="25" y="21" class="mk-lbl mk-sm">Ulam</text><text x="-10" y="21" class="mk-lbl mk-sm">Altar</text><text x="5" y="49.5" class="mk-lbl mk-sm">Mar</text><text x="18" y="9" class="mk-lbl mk-sm">Yajin</text><text x="18" y="33" class="mk-lbl mk-sm">Boaz</text><text x="63" y="2.5" class="mk-lbl mk-sm">Cámaras laterales</text>';
    if (HE) s += '<text x="50" y="26" class="mk-lbl he">הֵיכָל</text><text x="80" y="26" class="mk-lbl he">דְּבִיר</text><text x="25" y="26" class="mk-lbl he mk-sm">אוּלָם</text>';
    if (MED) s += '<g class="mk-med"><path d="M30 39h60"/><text x="60" y="42">casa: 60 codos</text><path d="M93 10v20"/><text x="98" y="21" class="mk-sm">20</text><text x="50" y="13.5" class="mk-sm">40 codos</text><text x="80" y="13.5" class="mk-sm">20 × 20</text><text x="25" y="13.5" class="mk-sm">10</text></g>';
    s += '<g class="mk-rosa"><text x="-27" y="-12">E</text><text x="106" y="-12">O</text></g>';
    return '<svg class="mk-svg mk-plano" viewBox="-32 -18 144 70" role="img" aria-label="Planta del Primer Templo">' + DEFS + s + '</svg>';
  }
  /* ---------- Segundo Templo: esquema según la Mishná (Midot), Flavio Josefo y la arqueología ---------- */
  function templo2(o) {
    o = o || {}; const L = o.labels !== false, HE = o.he; const sel = (id, s, lab) => '<g class="mk-sel" data-id="' + id + '" role="button" tabindex="0" aria-label="' + lab + '">' + s + '</g>';
    let s = '<rect x="0" y="0" width="300" height="200" fill="#F2E6CE"/>';
    s += sel('har-habayit', '<path d="M20 14 L268 8 L282 192 L14 186 Z" fill="#E6D4AE" stroke="#A88E62" stroke-width="1.2"/>', 'Monte del Templo');
    s += sel('portico-shelomo', '<rect x="16" y="20" width="9" height="160" fill="#CDB58A"/>' + Array.from({ length: 16 }, (_, i) => '<circle cx="25.5" cy="' + (26 + i * 10) + '" r="1.1" fill="#8F7650"/>').join(''), 'Pórtico de Shelomó');
    s += sel('antonia', '<rect x="238" y="0" width="44" height="26" fill="#BFA77C" stroke="#7d6640"/><rect x="238" y="0" width="8" height="8" fill="#a68f66"/><rect x="274" y="0" width="8" height="8" fill="#a68f66"/>', 'Fortaleza Antonia');
    s += sel('soreg', '<rect x="70" y="40" width="170" height="120" rx="2" fill="none" stroke="#7d6640" stroke-width="1" stroke-dasharray="3 2"/>', 'Soreg');
    s += sel('ezrat-nashim', '<rect x="78" y="70" width="46" height="60" fill="#EADCB9" stroke="#9C8358"/>', 'Atrio de las mujeres');
    s += sel('shaar-nikanor', '<rect x="122" y="92" width="6" height="16" fill="url(#mk-bronce)"/>', 'Puerta de Nikanor');
    s += sel('ezrat-israel', '<rect x="128" y="64" width="104" height="72" fill="#F0E4C4" stroke="#9C8358"/><rect x="128" y="64" width="8" height="72" fill="#E6D6AE"/>', 'Atrio de Israel y de los kohanim');
    s += sel('mizbeaj-2', '<rect x="146" y="88" width="22" height="22" fill="#D9CDB6" stroke="#8a7b62"/><rect x="152" y="110" width="10" height="14" fill="#cbbfa6" opacity=".8"/>', 'Altar');
    s += sel('heijal-2', '<rect x="186" y="80" width="40" height="34" fill="#F6E8BE" stroke="#9C7323"/><rect x="214" y="86" width="12" height="22" fill="#E8C76F" stroke="#8A6419"/><rect x="180" y="74" width="6" height="46" fill="#EFE0B4" stroke="#9C7323"/>', 'Santuario');
    if (L) s += '<text x="150" y="182" class="mk-lbl">Monte del Templo (Har Habayit)</text><text x="101" y="102" class="mk-lbl mk-sm">Atrio de las mujeres</text><text x="157" y="84" class="mk-lbl mk-sm">Altar</text><text x="206" y="124" class="mk-lbl mk-sm">Santuario</text><text x="180" y="72" class="mk-lbl mk-sm">Atrio de Israel y de los kohanim</text><text x="260" y="34" class="mk-lbl mk-sm">Fortaleza</text><text x="40" y="100" class="mk-lbl mk-sm mk-l-v">Pórtico de Shelomó</text><text x="155" y="36" class="mk-lbl mk-sm">Soreg (balaustrada)</text><text x="125" y="88" class="mk-lbl mk-sm">Nikanor</text>';
    if (HE) s += '<text x="150" y="172" class="mk-lbl he">הַר הַבַּיִת</text><text x="101" y="112" class="mk-lbl he mk-sm">עֶזְרַת נָשִׁים</text><text x="206" y="98" class="mk-lbl he mk-sm">הֵיכָל</text>';
    s += '<g class="mk-rosa"><text x="6" y="12">E</text><text x="290" y="12">O</text></g><text x="150" y="196" class="mk-lbl mk-sm">Esquema no a escala: Mishná (Midot), Flavio Josefo y arqueología</text>';
    return '<svg class="mk-svg mk-plano mk-t2" viewBox="0 0 300 200" role="img" aria-label="Esquema del Segundo Templo">' + DEFS + s + '</svg>';
  }
  // comparación a la misma escala: la tienda (30 × 10) y la casa del Primer Templo (60 × 20)
  function escala() {
    const s = '<rect x="-4" y="-8" width="78" height="40" fill="#F5EAD3"/><g class="mk-sel" data-id="templo1" role="button" tabindex="0" aria-label="Primer Templo"><rect x="0" y="0" width="60" height="20" fill="#E9DCC2" stroke="#8C7A57" stroke-width=".4"/><rect x="40" y="0" width="20" height="20" fill="#E8C76F" opacity=".6"/></g>' +
      '<g class="mk-sel" data-id="ohel-moed" role="button" tabindex="0" aria-label="Ohel Moed"><rect x="0" y="5" width="30" height="10" fill="#F6E4A9" stroke="#8A6419" stroke-width=".5"/><rect x="20" y="5" width="10" height="10" fill="#D9AE4E"/></g>' +
      '<text x="30" y="25" class="mk-lbl">Casa del Primer Templo: 60 × 20 codos</text><text x="15" y="3.6" class="mk-lbl mk-sm">Ohel Moed: 30 × 10 (reconstrucción)</text><text x="30" y="29.5" class="mk-lbl mk-sm">Las medidas del Templo son el doble de las de la tienda</text>';
    return '<svg class="mk-svg mk-plano" viewBox="-4 -8 78 40" role="img" aria-label="Comparación de escala">' + s + '</svg>';
  }
  // portada: el Mishkán en el desierto y el Templo en Jerusalén
  function portada() { return escena({}); }

  EXT.mishkanArte = { iso, escena, planoMishkan, plano1, templo1, templo2, escala, interior, santisimo, frontal, kohen, D, NAMES, portada, DEFS };
})();
