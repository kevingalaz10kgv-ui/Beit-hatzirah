/* BEIT HATZIRAH — Mi perfil (versión 0.30): un panel con la cuenta, el progreso, los cursos, los logros,
   la actividad reciente, las palabras y versículos guardados, los estudios personales, las evaluaciones
   y la configuración. Solo muestra datos reales del estudiante (guardados en su cuenta o en el dispositivo). */
(function () {
  'use strict';
  const EXT = window.BH_EXT;
  let B = null;
  const prevInit = EXT.init;
  EXT.init = api => { if (prevInit) prevInit(api); B = api; };
  const esc = s => B.esc(s);
  const ROL = { principal: 'Administrador principal', admin: 'Administrador', usuario: 'Estudiante' };
  const idRef = id => { const m = String(id).match(/^([1-3]?[A-Z]{2,3})-(\d+)-(\d+)$/); return m ? m[1] + ' ' + m[2] + ':' + m[3] : ''; };
  const fdate = t => { try { return new Date(t).toLocaleDateString('es', { day: 'numeric', month: 'short' }); } catch (e) { return ''; } };
  const card = (title, link, body, extra) => '<section class="pf-card' + (extra ? ' ' + extra : '') + '"><header><h3>' + title + '</h3>' + (link ? '<a href="#' + link[1] + '">' + link[0] + '</a>' : '') + '</header>' + body + '</section>';
  const empty = t => '<p class="pf-empty">' + t + '</p>';

  async function vPerfil() {
    const C = window.BH_CUENTA; const u = C && C.user ? C.user : null;
    const S = B.Store;
    const learn = EXT.learnApi ? EXT.learnApi.get() : { xp: 0, streak: { n: 0 }, srs: {}, units: {}, badges: {} };
    const nivel = EXT.learnApi ? EXT.learnApi.levelOf(learn.xp || 0) : 1;
    let E = null; try { if (EXT.academiaApi) { await EXT.academiaApi.data(); E = EXT.academiaPlus ? EXT.academiaPlus.estad() : null; } } catch (e) { E = null; }
    let P = null; try { P = EXT.academiaPlus ? await EXT.academiaPlus.pdata() : null; } catch (e) { P = null; }
    const favs = (S.get('favs', []) || []).filter(f => f.type === 'v');
    const notes = S.get('notes', {}) || {}; const marks = S.get('marks', []) || [];
    const hist = S.get('hist', []) || []; const studied = S.get('studied', {}) || {};
    const lista = S.get('academia:lista', []) || [];
    const srsLx = Object.keys(learn.srs || {}).filter(k => k.startsWith('lx-')).map(k => k.slice(3));
    const words = [...new Set(lista.concat(srsLx))];
    let LX = null; if (words.length) { try { LX = await B.getJSON('lexico.json'); } catch (e) { LX = null; } }
    const a = EXT.academiaApi ? EXT.academiaApi.ST() : { pruebas: {}, cert: {}, juegos: {} };
    const ex = P ? P.examenes : {};
    const progPct = (() => { if (!P || !E) return 0; const it = P.programa.flatMap(n => n.unidades.flatMap(x => x.items)); return Math.round(it.filter(i => E.s.visto[i[1]]).length / it.length * 100); })();
    const logros = E && EXT.academiaPlus.logros ? EXT.academiaPlus.logros(E) : [];
    const ini = ((u && (u.nombre || u.usuario)) || 'Estudiante').split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
    // actividad reciente: lectura, juegos y exámenes con su fecha real
    const act = [];
    hist.slice(0, 6).forEach(h => { if (B.BY[h.b]) act.push([h.t, 'book', 'Leíste ' + B.bookName(h.b) + ' ' + h.c, 'leer-' + h.b + '-' + h.c]); });
    if (E) Object.entries(E.s.j2 || {}).forEach(([id, j]) => { if (j.last) { const g = (EXT.academiaPlus.JUEGOS.find(x => x[0] === id) || [0, id])[1]; act.push([j.last, 'games', 'Jugaste «' + g + '» · récord ' + j.best, 'juego2-' + id]); } });
    Object.entries(studied).forEach(([n, t]) => act.push([t, 'scroll', 'Estudiaste la parashá ' + n, 'parasha-' + n]));
    act.sort((x, y) => y[0] - x[0]);
    const ic = n => EXT.icon ? EXT.icon(n) : '';

    B.view().innerHTML = B.top('Mi perfil', { back: 'inicio', right: '<a class="icon-btn" href="#ajustes" aria-label="Configuración">' + B.ic('gear') + '</a>' }) + '<div class="wrap pf">' +
      '<section class="pf-hero"><span class="pf-av" aria-hidden="true">' + esc(ini) + '</span><div><h2>' + esc((u && (u.nombre || u.usuario)) || 'Estudiante de Beit Hatzirah') + '</h2>' +
      '<p>' + (u ? 'Usuario <b>' + esc(u.usuario) + '</b> · ' + esc(ROL[u.rol] || u.rol) : 'Tu progreso se guarda en este dispositivo') + '</p>' +
      '<div class="pf-chips"><span>' + ic('cap') + 'Nivel ' + nivel + '</span><span>' + ic('fire') + ((learn.streak || {}).n || 0) + ' días seguidos</span><span>' + ic('spark') + (learn.xp || 0) + ' puntos</span></div></div></section>' +
      '<div class="pf-grid">' +
      card('Progreso general', ['Panel del estudiante', 'academia-panel'], '<div class="pf-prog"><div class="ac2-ring" style="--p:' + progPct + '"><b>' + progPct + ' %</b><small>programa</small></div><ul>' +
        '<li><b>' + (E ? E.vocab : 0) + '</b> palabras aprendidas</li><li><b>' + (E ? E.letras : 0) + '/27</b> letras dominadas</li><li><b>' + (E ? E.raices : 0) + '</b> raíces estudiadas</li><li><b>' + Object.keys(studied).length + '/54</b> parashiot estudiadas</li></ul></div>') +
      card('Cursos', null, '<div class="rows">' +
        '<a class="row" href="#programa"><span class="t"><b>Programa de 7 niveles</b><span>' + progPct + ' % completado</span></span><span class="pf-bar"><i style="width:' + progPct + '%"></i></span></a>' +
        '<a class="row" href="#aprender"><span class="t"><b>Curso por mundos</b><span>' + Object.keys(learn.units || {}).length + ' lecciones completadas</span></span><span class="chev">›</span></a>' +
        '<a class="row" href="#parashiot"><span class="t"><b>Las 54 parashiot</b><span>' + Object.keys(studied).length + ' estudiadas</span></span><span class="pf-bar"><i style="width:' + Math.round(Object.keys(studied).length / 54 * 100) + '%"></i></span></a>' +
        '<a class="row" href="#betmidrash"><span class="t"><b>Bet Midrash</b><span>Cursos, clases y evaluaciones</span></span><span class="chev">›</span></a></div>') +
      card('Logros', ['Ver todos', 'academia-panel'], logros.length ? '<div class="pf-badges">' + logros.map(([i, t, d, ok]) => '<span class="pf-badge' + (ok ? ' got' : '') + '" title="' + esc(d) + '"><i' + (/[א-ת]/.test(i) ? ' class="he" lang="he"' : '') + '>' + i + '</i>' + esc(t) + '</span>').join('') + '</div>' : empty('Juega y estudia en la academia para obtener logros.')) +
      card('Actividad reciente', ['Historial', 'historial'], act.length ? '<div class="rows">' + act.slice(0, 6).map(([t, i, txt, r]) => '<a class="row" href="#' + r + '"><span class="pf-ri">' + ic(i) + '</span><span class="t"><b>' + esc(txt) + '</b><span>' + fdate(t) + '</span></span></a>').join('') + '</div>' : empty('Aquí aparecerá lo que leas, juegues y estudies.')) +
      card('Palabras guardadas', ['Repaso', 'repaso-palabras'], words.length && LX ? '<div class="pf-words">' + words.slice(0, 12).map(k => LX[k] ? '<a href="#dic-' + k + '"><span class="he" lang="he">' + esc(LX[k][0]) + '</span><small>' + esc((LX[k][3] || '').split(/[;,(]/)[0]) + '</small></a>' : '').join('') + '</div>' + (words.length > 12 ? '<p class="pf-more">y ' + (words.length - 12) + ' más</p>' : '') : empty('Guarda palabras desde el diccionario, el vocabulario o la academia.')) +
      card('Versículos favoritos', ['Guardados', 'guardados'], favs.length ? '<div class="rows">' + favs.slice(0, 5).map(f => { const r = idRef(f.id); return r ? '<a class="row" href="#' + B.refRoute(r) + '"><span class="pf-ri">' + ic('star') + '</span><span class="t"><b>' + esc(B.refLabel(r)) + '</b><span>Guardado el ' + fdate(f.t) + '</span></span></a>' : ''; }).join('') + '</div>' : empty('Toca un versículo mientras lees y elige «Guardar en favoritos».')) +
      card('Estudios personales', ['Mi cuaderno', 'cuaderno'], '<div class="pf-nums"><a href="#guardados-notas"><b>' + Object.keys(notes).length + '</b>notas</a><a href="#guardados-marcadores"><b>' + marks.length + '</b>marcadores</a><a href="#cuaderno"><b>' + ((S.get('bm:notas', {}) && Object.keys(S.get('bm:notas', {}) || {}).length) || 0) + '</b>apuntes de clases</a></div>') +
      card('Evaluaciones', ['Exámenes', 'examenes'], Object.keys(a.pruebas || {}).length ? '<div class="rows">' + Object.entries(a.pruebas).slice(0, 6).map(([k, r]) => '<a class="row" href="#' + ((a.cert || {})[k] && ex[k] ? 'certificado-' + k : 'examenes') + '"><span class="pf-ri">' + ic((a.cert || {})[k] ? 'cap' : 'trophy') + '</span><span class="t"><b>' + esc((ex[k] || (EXT.academiaApi.LEVELS[k] || [k]))[0]) + '</b><span>' + Math.round(r.pct * 100) + ' % · ' + esc(r.fecha) + ((a.cert || {})[k] ? ' · certificado' : '') + '</span></span></a>').join('') + '</div>' : empty('Aún no rendiste exámenes. Cada uno muestra tu resultado y qué repasar.')) +
      card('Configuración', ['Abrir', 'ajustes'], '<div class="rows"><a class="row" href="#ajustes"><span class="pf-ri">' + ic('gear') + '</span><span class="t"><b>Tema, tamaño de letra y animaciones</b><span>Modo claro, oscuro o según el dispositivo</span></span></a>' +
        (u ? '<a class="row" href="#mi-cuenta"><span class="pf-ri">' + ic('lock') + '</span><span class="t"><b>Seguridad de la cuenta</b><span>Contraseña, sesiones y verificación</span></span></a>' : '') +
        (u && u.rol !== 'usuario' ? '<a class="row" href="#usuarios"><span class="pf-ri">' + ic('chart') + '</span><span class="t"><b>Administración de usuarios</b><span>Cuentas, permisos y registro</span></span></a>' : '') + '</div>') +
      '</div></div>';
  }
  Object.assign(EXT.routes, { perfil: vPerfil });
  EXT.tabs.perfil = 'perfil';
})();
