/* BEIT HATZIRAH — Mi cuenta y Administración de usuarios.
   La interfaz solo muestra y envía; cada permiso se verifica en el servidor (functions/_middleware.js).
   Sin servidor de acceso (vista previa o copia local) estas pantallas explican que no hay cuentas. */
(function () {
  'use strict';
  const EXT = window.BH_EXT;
  let B = null;
  const prevInit = EXT.init;
  EXT.init = api => { if (prevInit) prevInit(api); B = api; };
  const esc = s => B.esc(s == null ? '' : String(s));
  const C = () => window.BH_CUENTA;
  const me = () => (C() && C().user) || null;
  const api = (p, o) => C().api(p, o);
  const fmt = t => t ? new Date(t).toLocaleString('es-CL', { dateStyle: 'medium', timeStyle: 'short' }) : '—';
  const rel = t => { if (!t) return 'nunca'; const m = Math.round((Date.now() - t) / 60000); if (m < 2) return 'ahora'; if (m < 60) return 'hace ' + m + ' min'; const h = Math.round(m / 60); if (h < 24) return 'hace ' + h + ' h'; const d = Math.round(h / 24); return d < 30 ? 'hace ' + d + (d === 1 ? ' día' : ' días') : fmt(t); };
  const EST = { activo: ['Activo', 'ok'], pendiente: ['Pendiente de activación', 'pend'], suspendido: ['Suspendido', 'susp'], bloqueado: ['Bloqueado', 'bloq'], desactivado: ['Desactivado', 'des'] };
  const ROL = { principal: 'Administrador principal', admin: 'Administrador', usuario: 'Usuario' };
  const PERMS = { 'usuarios.ver': 'Ver usuarios y estadísticas', 'usuarios.crear': 'Crear y editar usuarios', 'usuarios.estado': 'Activar, suspender, bloquear y desactivar', 'usuarios.claves': 'Restablecer contraseñas y atender solicitudes', 'usuarios.sesiones': 'Ver y cerrar sesiones', 'registro.ver': 'Consultar el registro de actividad' };
  const ACC = { nombre_incidente: 'Control del Nombre (adaptado a YAH)', reporte_contenido: 'Reporte de error en la academia', inicio_sesion: 'Inicio de sesión', cierre_sesion: 'Cierre de sesión', acceso_fallido: 'Intento fallido', acceso_rechazado: 'Acceso rechazado', acceso_limitado: 'Bloqueo temporal por intentos', acceso_denegado: 'Acción no autorizada', cambio_clave: 'Cambio de contraseña', cambio_clave_fallido: 'Cambio de contraseña fallido', clave_restablecida: 'Contraseña restablecida', solicitud_clave: 'Solicitud de contraseña', cuenta_creada: 'Cuenta creada', cuenta_editada: 'Cuenta editada', cuenta_eliminada: 'Cuenta eliminada', activacion: 'Activación', desbloqueo: 'Desbloqueo', bloqueo: 'Bloqueo', suspension: 'Suspensión', desactivacion: 'Desactivación', pendiente: 'Marcada pendiente', permisos_modificados: 'Permisos modificados', cierre_remoto: 'Cierre remoto de sesiones', dos_pasos_activado: 'Verificación en dos pasos activada', dos_pasos_desactivado: 'Verificación en dos pasos desactivada', codigo_recuperacion_usado: 'Código de recuperación usado', ajustes_seguridad: 'Ajustes de seguridad' };
  const badge = e => { const x = EST[e] || [e, '']; return '<span class="us-badge us-' + x[1] + '">' + esc(x[0]) + '</span>'; };
  const can = p => { const u = me(); return u && (u.rol === 'principal' || (u.rol === 'admin' && (u.permisos || []).includes(p))); };
  const msg = (t, k) => '<div class="us-msg ' + (k || 'err') + '" role="alert">' + esc(t) + '</div>';
  const noServer = t => { B.view().innerHTML = B.top(t, { back: 'menu' }) + '<div class="wrap"><div class="empty"><p><b>Esta copia de Beit Hatzirah no tiene servidor de acceso.</b></p><p class="muted">Las cuentas de usuario funcionan en la versión privada publicada en Cloudflare Pages.</p></div></div>'; };
  const guard = t => { if (!C() || C().mode !== 'servidor') { noServer(t); return false; } return true; };
  const head = (t, back) => B.top(t, { back: back || 'usuarios' });
  const loading = t => { B.view().innerHTML = head(t) + '<div class="wrap"><p class="muted">Cargando…</p></div>'; };
  const fail = (t, r) => { B.view().innerHTML = head(t) + '<div class="wrap">' + msg(r.error || 'No se pudo cargar la información.') + '</div>'; };
  const nav = '<nav class="us-nav">' + [['usuarios', 'Panel'], ['usuarios-nuevo', 'Nuevo usuario'], ['usuarios-solicitudes', 'Solicitudes'], ['usuarios-registro', 'Registro'], ['usuarios-ajustes', 'Ajustes']].map(([r, t]) => '<a href="#' + r + '" class="' + (location.hash === '#' + r ? 'on' : '') + '">' + t + '</a>').join('') + '</nav>';
  /* Mensajes listos para enviar por WhatsApp, SMS o correo */
  const MSGS = {}; let msgN = 0;
  const firma = () => { const u = me(); return (u && u.nombre ? u.nombre + '\n' : '') + 'Beit Hatzirah'; };
  const appUrl = () => location.origin + '/';
  const instalar = '\n\nPara tenerla como app en tu teléfono:\n• iPhone: abre el enlace en Safari → botón Compartir → «Agregar a pantalla de inicio».\n• Android: abre el enlace en Chrome → menú ⋮ → «Instalar app» o «Agregar a pantalla principal».';
  function msgBienvenida(u, pw, separado) {
    return 'Shalom 🌿\n\nTe doy la bienvenida a Beit Hatzirah (בֵּית הַצְּרָעָה), nuestra plataforma privada de estudio de las Escrituras y del hebreo.\n\nEntra aquí:\n' + appUrl() + '\n\nTu usuario: ' + u.usuario + '\n' +
      (separado ? '(En un mensaje aparte te envío tu contraseña temporal.)' : 'Tu contraseña temporal: ' + pw) +
      '\n\nAl ingresar por primera vez, la app te pedirá crear tu propia contraseña (al menos 8 caracteres, con letras y números).' + (separado ? '' : ' La contraseña temporal sirve una sola vez.') +
      instalar + '\n\nTus favoritos, notas y avances quedan guardados en tu cuenta y los recuperas en cualquier dispositivo.\n\nSi olvidas tu contraseña, toca «¿Olvidaste tu contraseña?» en la pantalla de acceso y te ayudaré a recuperarla.\n\nEl acceso es personal: por favor no compartas tu usuario ni tu contraseña.\n\nBendiciones,\n' + firma();
  }
  const msgSoloClave = (u, pw) => 'Tu contraseña temporal de Beit Hatzirah es: ' + pw + '\n(Usuario: ' + u.usuario + '. Sirve una sola vez: al entrar crearás tu propia contraseña.)';
  const msgRestablecer = (u, pw) => 'Shalom 🌿\n\nTe generé una nueva contraseña temporal para Beit Hatzirah.\n\nEntra aquí:\n' + appUrl() + '\n\nTu usuario: ' + u.usuario + '\nTu contraseña temporal: ' + pw + '\n\nAl ingresar, la app te pedirá crear tu propia contraseña. La contraseña temporal sirve una sola vez.\n\nBendiciones,\n' + firma();
  function msgBox(title, list) {
    return '<div class="us-share"><p><b>' + esc(title) + '</b></p>' + list.map(([lab, txt]) => { const k = 'm' + (++msgN); MSGS[k] = txt;
      return '<div class="us-share-item"><p class="us-share-lab">' + esc(lab) + '</p><textarea readonly rows="7" aria-label="' + esc(lab) + '">' + esc(txt) + '</textarea><div class="us-actions"><button class="btn primary" data-act="us-msg-copy" data-k="' + k + '">Copiar mensaje</button>' +
        (navigator.share ? '<button class="btn" data-act="us-msg-share" data-k="' + k + '">Compartir…</button>' : '') +
        '<a class="btn" href="https://wa.me/?text=' + encodeURIComponent(txt) + '" target="_blank" rel="noopener">WhatsApp</a></div></div>'; }).join('') + '</div>';
  }
  const secretBox = (title, value, note) => '<div class="us-secret"><p><b>' + esc(title) + '</b></p><p class="us-code" lang="und">' + esc(value) + '</p><button class="btn" data-act="us-copy" data-v="' + esc(value) + '">Copiar</button><p class="muted">' + esc(note) + '</p></div>';

  /* ================= Mi cuenta ================= */
  async function vMiCuenta() {
    if (!guard('Mi cuenta')) return;
    const u = me(); B.view().innerHTML = B.top('Mi cuenta', { back: 'menu' }) + '<div class="wrap"><p class="muted">Cargando…</p></div>';
    const r = await api('auth/mis-sesiones');
    const ses = r.ok ? r.sesiones : [];
    B.view().innerHTML = B.top('Mi cuenta', { back: 'menu' }) + '<div class="wrap us">' +
      '<section class="us-card"><h2>' + esc(u.nombre || u.usuario) + '</h2><p class="muted">Usuario <b>' + esc(u.usuario) + '</b> · ' + esc(ROL[u.rol]) + '</p><p class="muted">Último acceso: ' + esc(fmt(u.ultimo_acceso)) + '</p>' +
      (u.rol !== 'usuario' ? '<p><a class="btn primary" href="#usuarios">Administración de usuarios</a></p>' : '') + '</section>' +
      '<section class="us-card"><h3>Cambiar contraseña</h3><form data-us="clave"><label>Contraseña actual<input type="password" name="actual" autocomplete="current-password" required></label><label>Nueva contraseña<input type="password" name="nueva" autocomplete="new-password" required></label><label>Repite la nueva contraseña<input type="password" name="repite" autocomplete="new-password" required></label><p class="muted">Al menos ' + (u.rol === 'principal' ? 12 : 8) + ' caracteres, combinando letras y números. Al cambiarla se cierran tus sesiones en otros dispositivos.</p><button class="btn primary" type="submit">Guardar contraseña</button><div class="us-out"></div></form></section>' +
      '<section class="us-card"><h3>Mis sesiones</h3><div class="rows">' + ses.map(s => '<div class="row"><span class="t"><b>' + esc(s.dispositivo) + (s.actual ? ' · este dispositivo' : '') + '</b><span>Inicio: ' + esc(fmt(s.creada)) + ' · Actividad: ' + esc(rel(s.ultima_vista)) + '</span></span></div>').join('') + '</div>' +
      (ses.length > 1 ? '<p><button class="btn" data-act="us-cerrar-otras">Cerrar las demás sesiones</button></p>' : '') + '</section>' +
      (u.rol !== 'usuario' ? '<section class="us-card" id="us-2p"><h3>Verificación en dos pasos</h3>' + (u.dos_pasos ? '<p>' + badge('activo') + ' Tu cuenta pide un código de 6 dígitos además de la contraseña.</p><form data-us="2p-off"><label>Para desactivarla, escribe tu contraseña<input type="password" name="clave" required></label><button class="btn" type="submit">Desactivar</button><div class="us-out"></div></form>' : '<p class="muted">Agrega un código de 6 dígitos que cambia cada 30 segundos (app Contraseñas del iPhone, Google Authenticator u otra). Muy recomendado para administradores.</p><button class="btn primary" data-act="us-2p-iniciar">Activar verificación en dos pasos</button><div class="us-2p-box"></div>') + '</section>' : '') +
      '<section class="us-card"><button class="btn danger" data-act="us-salir">Cerrar sesión</button></section></div>';
  }

  /* ================= Panel ================= */
  let filtro = { q: '', estado: '' };
  async function vPanel() {
    if (!guard('Administración de usuarios')) return;
    loading('Administración de usuarios');
    const [R, U] = await Promise.all([api('admin/resumen'), api('admin/usuarios')]);
    if (!R.ok) return fail('Administración de usuarios', R);
    const c = R.conteo;
    const stat = (n, t, e) => '<button class="us-stat' + (filtro.estado === e ? ' on' : '') + '" data-act="us-filtro" data-e="' + (e || '') + '"><b>' + n + '</b><span>' + t + '</span></button>';
    B.view().innerHTML = head('Administración de usuarios', 'menu') + '<div class="wrap us">' + nav +
      '<div class="us-stats">' + stat(c.total, 'Registrados', '') + stat(c.activo, 'Activos', 'activo') + stat(R.conectados, 'Conectados ahora', 'conectado') + stat(c.pendiente, 'Pendientes', 'pendiente') + stat(c.suspendido, 'Suspendidos', 'suspendido') + stat(c.bloqueado, 'Bloqueados', 'bloqueado') + stat(c.desactivado, 'Desactivados', 'desactivado') + stat(c.nuevos_7d, 'Nuevos (7 días)', 'nuevo') + '</div>' +
      (R.solicitudes ? '<a class="us-alert" href="#usuarios-solicitudes"><b>' + R.solicitudes + '</b> ' + (R.solicitudes === 1 ? 'solicitud de contraseña pendiente' : 'solicitudes de contraseña pendientes') + ' →</a>' : '') +
      '<section class="us-card"><div class="us-tools"><input type="search" placeholder="Buscar por nombre o usuario" data-act="us-q" value="' + esc(filtro.q) + '" aria-label="Buscar usuarios">' + (can('usuarios.crear') ? '<a class="btn primary" href="#usuarios-nuevo">+ Nuevo usuario</a>' : '') + '</div>' +
      '<div class="us-table" id="us-lista">' + lista(U.ok ? U.usuarios : []) + '</div></section>' +
      '<div class="us-cols"><section class="us-card"><h3>Últimos accesos</h3><div class="rows">' + (R.recientes.length ? R.recientes.map(x => '<div class="row"><span class="t"><b>' + esc(x.nombre || x.usuario) + '</b><span>' + esc(x.usuario) + ' · ' + esc(rel(x.ultimo_acceso)) + '</span></span></div>').join('') : '<p class="muted">Todavía no hay accesos.</p>') + '</div></section>' +
      (R.actividad.length ? '<section class="us-card"><h3>Actividad reciente</h3>' + regRows(R.actividad) + '<p><a href="#usuarios-registro">Ver todo el registro →</a></p></section>' : '') + '</div></div>';
    vPanel._all = U.ok ? U.usuarios : [];
  }
  function lista(all) {
    const q = filtro.q.toLowerCase(); const t = Date.now();
    const L = all.filter(u => (!q || (u.usuario + ' ' + (u.nombre || '')).toLowerCase().includes(q)) && (!filtro.estado || (filtro.estado === 'conectado' ? u.conectado : filtro.estado === 'nuevo' ? t - u.creado < 7 * 86400000 : u.estado === filtro.estado)));
    if (!L.length) return '<p class="muted">No hay usuarios que coincidan.</p>';
    return '<div class="us-tr us-th"><span>Usuario</span><span>Rol</span><span>Estado</span><span>Último acceso</span></div>' + L.map(u => '<a class="us-tr" href="#usuario-' + u.id + '"><span><b>' + (u.conectado ? '<i class="us-dot" title="Conectado"></i>' : '') + esc(u.nombre || u.usuario) + '</b><small>' + esc(u.usuario) + '</small></span><span>' + esc(ROL[u.rol]) + '</span><span>' + badge(u.estado) + '</span><span>' + esc(rel(u.ultimo_acceso)) + '</span></a>').join('');
  }
  const regRows = rows => '<div class="us-reg">' + rows.map(x => '<div><time>' + esc(fmt(x.ts)) + '</time><b>' + esc(ACC[x.accion] || x.accion) + '</b><span>' + esc([x.actor, x.objetivo && x.objetivo !== x.actor ? '→ ' + x.objetivo : ''].filter(Boolean).join(' ')) + (x.detalle ? ' · ' + esc(x.detalle) : '') + '</span></div>').join('') + '</div>';

  /* ================= Ficha de un usuario ================= */
  async function vUsuario(parts) {
    if (!guard('Usuario')) return;
    const id = +parts[1]; loading('Usuario');
    const r = await api('admin/usuarios/' + id); if (!r.ok) return fail('Usuario', r);
    const u = r.usuario; const ed = r.editable; const P = r.soy_principal;
    const act = (a, t, k, extra) => '<button class="btn ' + (k || '') + '" data-act="us-estado" data-id="' + u.id + '" data-e="' + a + '"' + (extra || '') + '>' + t + '</button>';
    let estados = '';
    if (ed && can('usuarios.estado')) {
      const e = u.estado;
      estados = '<section class="us-card"><h3>Acceso</h3><p>Estado actual: ' + badge(e) + (e === 'suspendido' && u.suspendido_hasta ? ' hasta el ' + esc(fmt(u.suspendido_hasta)) : '') + '</p><div class="us-actions">' +
        (e !== 'activo' ? act('activo', e === 'bloqueado' ? 'Desbloquear' : 'Activar', 'primary') : '') +
        (e !== 'suspendido' ? '<button class="btn" data-act="us-suspender" data-id="' + u.id + '">Suspender…</button>' : '') +
        (e !== 'bloqueado' ? act('bloqueado', 'Bloquear', 'danger') : '') +
        (e !== 'desactivado' ? act('desactivado', 'Desactivar') : '') +
        (e !== 'pendiente' && e !== 'activo' ? act('pendiente', 'Marcar pendiente') : '') +
        '</div><p class="muted">Al bloquear, suspender o desactivar, sus sesiones se cierran de inmediato, aunque tenga la app abierta. Sus datos se conservan.</p></section>';
    }
    const sesiones = r.sesiones ? '<section class="us-card"><h3>Sesiones activas (' + r.sesiones.length + ')</h3>' + (r.sesiones.length ? '<div class="rows">' + r.sesiones.map(s => '<div class="row"><span class="t"><b>' + esc(s.dispositivo) + '</b><span>Inicio: ' + esc(fmt(s.creada)) + ' · Actividad: ' + esc(rel(s.ultima_vista)) + (s.ip ? ' · IP ' + esc(s.ip) : '') + '</span></span>' + (ed ? '<button class="btn" data-act="us-cerrar" data-id="' + u.id + '" data-s="' + esc(s.id) + '">Cerrar</button>' : '') + '</div>').join('') + '</div>' + (ed ? '<p><button class="btn" data-act="us-cerrar" data-id="' + u.id + '">Cerrar todas sus sesiones</button></p>' : '') : '<p class="muted">No tiene sesiones abiertas.</p>') + '</section>' : '';
    const modSel = Array.isArray(u.modulos) ? u.modulos : null;
    const permisos = P && ed ? '<section class="us-card"><h3>Rol y permisos</h3><form data-us="permisos" data-id="' + u.id + '"><label>Rol<select name="rol"><option value="usuario"' + (u.rol === 'usuario' ? ' selected' : '') + '>Usuario</option><option value="admin"' + (u.rol === 'admin' ? ' selected' : '') + '>Administrador</option></select></label>' +
      '<fieldset class="us-perms"><legend>Permisos de administrador</legend>' + Object.entries(PERMS).map(([k, t]) => '<label class="us-chk"><input type="checkbox" name="perm" value="' + k + '"' + (u.permisos.includes(k) ? ' checked' : '') + '> ' + esc(t) + '</label>').join('') + '<p class="muted">Solo se aplican si el rol es Administrador. Un administrador nunca puede modificar al administrador principal ni darse más permisos.</p></fieldset>' +
      '<fieldset class="us-perms"><legend>Módulos habilitados</legend><label class="us-chk"><input type="checkbox" name="todos"' + (modSel ? '' : ' checked') + '> Todos los módulos</label>' + Object.entries(C().MODULOS).map(([k, m]) => '<label class="us-chk"><input type="checkbox" name="mod" value="' + k + '"' + (!modSel || modSel.includes(k) ? ' checked' : '') + '> ' + esc(m.n) + '</label>').join('') + '</fieldset>' +
      '<button class="btn primary" type="submit">Guardar rol y permisos</button><div class="us-out"></div></form></section>' : '';
    const info = ed && can('usuarios.crear') ? '<section class="us-card"><h3>Datos</h3><form data-us="editar" data-id="' + u.id + '"><label>Nombre<input name="nombre" value="' + esc(u.nombre) + '" maxlength="80"></label><label>Correo (opcional)<input name="correo" type="email" value="' + esc(u.correo) + '" maxlength="120"></label><label>Notas internas<textarea name="notas" maxlength="500" rows="2">' + esc(u.notas) + '</textarea></label><button class="btn" type="submit">Guardar datos</button><div class="us-out"></div></form></section>' : '';
    B.view().innerHTML = head('Usuario') + '<div class="wrap us">' +
      '<section class="us-card us-hero"><h2>' + esc(u.nombre || u.usuario) + '</h2><p><b>' + esc(u.usuario) + '</b> · ' + esc(ROL[u.rol]) + ' ' + badge(u.estado) + (u.dos_pasos ? ' <span class="us-badge us-ok">Dos pasos</span>' : '') + '</p>' +
      '<dl class="us-dl"><dt>Cuenta creada</dt><dd>' + esc(fmt(u.creado)) + '</dd><dt>Primer ingreso</dt><dd>' + esc(fmt(u.primer_acceso)) + '</dd><dt>Último acceso</dt><dd>' + esc(fmt(u.ultimo_acceso)) + '</dd><dt>Contraseña</dt><dd>' + (u.cambiar_clave ? 'Temporal: deberá cambiarla al ingresar' : 'Personal' + (u.clave_cambiada ? ' (cambiada el ' + esc(fmt(u.clave_cambiada)) + ')' : '')) + '</dd><dt>Datos guardados</dt><dd>' + r.datos.claves + ' registros' + (r.datos.ultima ? ' · última sincronización ' + esc(rel(r.datos.ultima)) : '') + '</dd></dl>' +
      (!ed ? '<p class="muted">' + (u.rol === 'principal' ? 'La cuenta del administrador principal está protegida: solo él puede modificarla desde «Mi cuenta».' : 'Solo el administrador principal puede administrar a otros administradores.') + '</p>' : '') + '</section>' +
      estados + (ed && can('usuarios.claves') ? '<section class="us-card"><h3>Contraseña</h3><p class="muted">Genera una contraseña temporal de un solo uso. Sus sesiones se cerrarán y deberá crear una contraseña personal al ingresar. Verifica la identidad de la persona antes de entregársela.</p><button class="btn" data-act="us-restablecer" data-id="' + u.id + '" data-u="' + esc(u.usuario) + '">Generar contraseña temporal</button><div class="us-out" id="us-pw"></div></section>' : '') +
      sesiones + info + permisos +
      (r.registro ? '<section class="us-card"><h3>Actividad de esta cuenta</h3>' + (r.registro.length ? regRows(r.registro) : '<p class="muted">Sin actividad registrada.</p>') + '</section>' : '') +
      (P && ed ? '<section class="us-card us-dangerzone"><h3>Eliminar cuenta</h3><p class="muted">Operación definitiva. Si solo quieres impedir el acceso, usa «Bloquear» o «Desactivar».</p><form data-us="eliminar" data-id="' + u.id + '"><label>Para confirmar, escribe el nombre de usuario <b>' + esc(u.usuario) + '</b><input name="confirmar" autocomplete="off" autocapitalize="none"></label><label class="us-chk"><input type="checkbox" name="borrar"> Borrar también sus datos personales (favoritos, notas, progreso)</label><button class="btn danger" type="submit">Eliminar cuenta</button><div class="us-out"></div></form></section>' : '') +
      '</div>';
  }

  /* ================= Nuevo usuario ================= */
  function vNuevo() {
    if (!guard('Nuevo usuario')) return;
    if (!can('usuarios.crear')) return fail('Nuevo usuario', { error: 'No tienes permiso para crear usuarios.' });
    const P = me().rol === 'principal';
    B.view().innerHTML = head('Nuevo usuario') + '<div class="wrap us">' + nav + '<section class="us-card"><form data-us="crear">' +
      '<label>Nombre de usuario<input name="usuario" required autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="32" placeholder="por ejemplo: david.levi"></label><p class="muted">De 3 a 32 caracteres: letras sin acentos, números, punto, guion o guion bajo.</p>' +
      '<label>Nombre completo<input name="nombre" maxlength="80"></label><label>Correo (opcional)<input name="correo" type="email" maxlength="120"></label><label>Notas internas (opcional)<textarea name="notas" rows="2" maxlength="500"></textarea></label>' +
      (P ? '<label>Rol<select name="rol"><option value="usuario">Usuario</option><option value="admin">Administrador</option></select></label>' : '') +
      '<label>Estado inicial<select name="estado"><option value="activo">Activo: puede ingresar de inmediato</option><option value="pendiente">Pendiente de activación</option></select></label>' +
      '<fieldset class="us-perms"><legend>Contraseña inicial</legend><label class="us-chk"><input type="radio" name="modo" value="auto" checked> Generar una contraseña temporal segura</label><label class="us-chk"><input type="radio" name="modo" value="manual"> Escribirla yo</label><input type="text" name="clave" placeholder="Contraseña temporal" autocomplete="off" hidden><p class="muted">En ambos casos la persona deberá crear su propia contraseña al ingresar por primera vez.</p></fieldset>' +
      '<button class="btn primary" type="submit">Crear usuario</button><div class="us-out"></div></form></section></div>';
  }

  /* ================= Registro de actividad ================= */
  async function vRegistro() {
    if (!guard('Registro de actividad')) return;
    loading('Registro de actividad');
    const q = vRegistro.q || {}; const qs = new URLSearchParams(); if (q.accion) qs.set('accion', q.accion); if (q.usuario) qs.set('usuario', q.usuario);
    const r = await api('admin/registro?' + qs); if (!r.ok) return fail('Registro de actividad', r);
    B.view().innerHTML = head('Registro de actividad') + '<div class="wrap us">' + nav + '<section class="us-card"><form data-us="filtro-reg" class="us-tools"><select name="accion"><option value="">Todas las acciones</option>' + Object.entries(ACC).map(([k, t]) => '<option value="' + k + '"' + (q.accion === k ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select><input name="usuario" placeholder="Usuario" value="' + esc(q.usuario || '') + '" autocapitalize="none"><button class="btn" type="submit">Filtrar</button></form>' +
      (r.registro.length ? regRows(r.registro) : '<p class="muted">No hay registros con ese filtro.</p>') + '<p class="muted">Se muestran los últimos ' + r.registro.length + ' registros. Las contraseñas nunca se guardan en el registro.</p></section></div>';
  }

  /* ================= Solicitudes ================= */
  async function vSolicitudes() {
    if (!guard('Solicitudes de contraseña')) return;
    loading('Solicitudes de contraseña');
    const r = await api('admin/solicitudes'); if (!r.ok) return fail('Solicitudes de contraseña', r);
    const pend = r.solicitudes.filter(s => s.estado === 'pendiente'), rest = r.solicitudes.filter(s => s.estado !== 'pendiente').slice(0, 20);
    const row = s => '<div class="row us-sol"><span class="t"><b>' + esc(s.nombre || s.usuario) + ' (' + esc(s.usuario) + ')</b><span>' + esc(fmt(s.ts)) + (s.mensaje ? ' · «' + esc(s.mensaje) + '»' : '') + (s.estado !== 'pendiente' ? ' · ' + esc(s.estado) : '') + '</span></span>' + (s.estado === 'pendiente' && s.usuario_id ? '<span class="us-actions"><button class="btn primary" data-act="us-restablecer" data-id="' + s.usuario_id + '" data-u="' + esc(s.usuario) + '" data-sol="' + s.id + '">Contraseña temporal</button><button class="btn" data-act="us-descartar" data-id="' + s.id + '">Descartar</button></span>' : '') + '</div>';
    B.view().innerHTML = head('Solicitudes de contraseña') + '<div class="wrap us">' + nav + '<section class="us-card"><h3>Pendientes</h3><p class="muted">Antes de entregar una contraseña temporal, confirma por un medio conocido (teléfono, en persona) que la solicitud es de esa persona.</p>' + (pend.length ? '<div class="rows">' + pend.map(row).join('') + '</div>' : '<p class="muted">No hay solicitudes pendientes.</p>') + '<div class="us-out" id="us-pw"></div></section>' +
      (rest.length ? '<section class="us-card"><h3>Atendidas</h3><div class="rows">' + rest.map(row).join('') + '</div></section>' : '') + '</div>';
  }

  /* ================= Ajustes de seguridad ================= */
  async function vAjustes() {
    if (!guard('Ajustes de seguridad')) return;
    loading('Ajustes de seguridad');
    const R = await api('admin/resumen'); if (!R.ok) return fail('Ajustes de seguridad', R);
    const a = R.ajustes; const P = me().rol === 'principal';
    const opt = (v, list) => list.map(([x, t]) => '<option value="' + x + '"' + (+v === x ? ' selected' : '') + '>' + t + '</option>').join('');
    B.view().innerHTML = head('Ajustes de seguridad') + '<div class="wrap us">' + nav + '<section class="us-card"><form data-us="ajustes">' +
      '<label>Cerrar la sesión tras un período sin actividad<select name="idle_min"' + (P ? '' : ' disabled') + '>' + opt(a.idle_min, [[15, '15 minutos'], [30, '30 minutos'], [60, '1 hora'], [240, '4 horas'], [720, '12 horas'], [1440, '1 día'], [4320, '3 días'], [10080, '7 días'], [43200, '30 días']]) + '</select></label>' +
      '<label>Duración máxima de una sesión<select name="session_days"' + (P ? '' : ' disabled') + '>' + opt(a.session_days, [[1, '1 día'], [7, '7 días'], [14, '14 días'], [30, '30 días'], [60, '60 días'], [90, '90 días']]) + '</select></label>' +
      '<label>Intentos fallidos permitidos por usuario<select name="max_fallos_usuario"' + (P ? '' : ' disabled') + '>' + opt(a.max_fallos_usuario, [[3, '3'], [5, '5'], [8, '8'], [10, '10']]) + '</select></label>' +
      '<label>Espera tras superar los intentos<select name="ventana_min"' + (P ? '' : ' disabled') + '>' + opt(a.ventana_min, [[5, '5 minutos'], [15, '15 minutos'], [30, '30 minutos'], [60, '1 hora']]) + '</select></label>' +
      (P ? '<button class="btn primary" type="submit">Guardar ajustes</button>' : '<p class="muted">Solo el administrador principal puede cambiar estos ajustes.</p>') + '<div class="us-out"></div></form></section>' +
      '<section class="us-card"><h3>Protecciones activas</h3><ul class="us-list"><li>Contraseñas guardadas con PBKDF2-SHA256 (100.000 iteraciones) y sal aleatoria; nadie, ni el administrador, puede verlas.</li><li>Cada permiso se verifica en el servidor; la interfaz solo muestra lo permitido.</li><li>Límite de ' + a.max_fallos_usuario + ' intentos fallidos por usuario y ' + a.max_fallos_ip + ' por dirección IP cada ' + a.ventana_min + ' minutos.</li><li>Sesiones con un token aleatorio en una cookie protegida (HttpOnly, Secure, SameSite).</li><li>Ningún archivo de la app se entrega sin una sesión válida.</li><li>Verificación en dos pasos disponible para administradores (en «Mi cuenta»).</li></ul></section></div>';
  }

  /* ================= Acciones ================= */
  const out = (el, html) => { const f = el.closest('form') || el.closest('section'); const o = f && f.querySelector('.us-out'); if (o) o.innerHTML = html; else B.toast(html.replace(/<[^>]+>/g, '')); };
  Object.assign(EXT.act, {
    'us-q': () => { },
    'us-msg-copy': el => { const t = MSGS[el.dataset.k] || ''; const ta = el.closest('.us-share-item').querySelector('textarea');
      const done = () => { B.toast('Mensaje copiado: pégalo en WhatsApp, SMS o correo'); el.textContent = '✓ Copiado'; setTimeout(() => { el.textContent = 'Copiar mensaje'; }, 2500); };
      const manual = () => { ta.focus(); ta.select(); try { if (document.execCommand('copy')) return done(); } catch (e) { } B.toast('Mantén presionado el texto y elige Copiar'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, manual); else manual(); },
    'us-msg-share': el => { const t = MSGS[el.dataset.k] || ''; navigator.share({ text: t }).catch(() => { }); },
    'us-copy': el => { const v = el.dataset.v; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => B.toast('Copiado'), () => B.toast('Mantén presionado el texto para copiarlo')); },
    'us-salir': () => C().logout(),
    'us-cerrar-otras': async () => { const r = await api('auth/cerrar-otras', { method: 'POST' }); B.toast(r.ok ? 'Se cerraron tus otras sesiones' : r.error); vMiCuenta(); },
    'us-filtro': el => { filtro.estado = filtro.estado === el.dataset.e ? '' : el.dataset.e; document.querySelectorAll('.us-stat').forEach(b => b.classList.toggle('on', b.dataset.e === filtro.estado && !!filtro.estado)); const L = document.getElementById('us-lista'); if (L) L.innerHTML = lista(vPanel._all || []); },
    'us-estado': async el => {
      const e = el.dataset.e; const T = { activo: '¿Activar esta cuenta?', bloqueado: '¿Bloquear esta cuenta? La persona perderá el acceso de inmediato.', desactivado: '¿Desactivar esta cuenta? Sus datos se conservan.', pendiente: '¿Marcar la cuenta como pendiente?' };
      if (!confirm(T[e] || '¿Confirmas el cambio?')) return;
      const r = await api('admin/usuarios/' + el.dataset.id, { method: 'PATCH', body: { estado: e } }); B.toast(r.ok ? 'Estado actualizado' : r.error); if (r.ok) vUsuario(['usuario', el.dataset.id]);
    },
    'us-suspender': el => {
      B.sheet('<h3>Suspender temporalmente</h3><form data-us="suspender" data-id="' + el.dataset.id + '"><label>Duración<select name="dias"><option value="1">1 día</option><option value="3">3 días</option><option value="7" selected>7 días</option><option value="15">15 días</option><option value="30">30 días</option><option value="90">90 días</option><option value="">Hasta una fecha…</option></select></label><label>Fecha de término (si eliges «hasta una fecha»)<input type="datetime-local" name="hasta"></label><p class="muted">Sus sesiones se cerrarán ahora. La cuenta se reactivará sola al terminar el plazo.</p><button class="btn primary" type="submit">Suspender</button><div class="us-out"></div></form>');
    },
    'us-cerrar': async el => {
      if (!confirm(el.dataset.s ? '¿Cerrar esta sesión?' : '¿Cerrar todas las sesiones de este usuario?')) return;
      const r = await api('admin/usuarios/' + el.dataset.id + '/sesiones', { method: 'DELETE', body: el.dataset.s ? { sesion: el.dataset.s } : {} }); B.toast(r.ok ? (r.cerradas === 1 ? 'Se cerró 1 sesión' : 'Se cerraron ' + r.cerradas + ' sesiones') : r.error); if (r.ok) vUsuario(['usuario', el.dataset.id]);
    },
    'us-restablecer': async el => {
      if (!confirm('¿Generar una contraseña temporal? La contraseña actual dejará de funcionar y se cerrarán sus sesiones.')) return;
      const r = await api('admin/usuarios/' + el.dataset.id + '/restablecer', { method: 'POST', body: el.dataset.sol ? { solicitud: +el.dataset.sol } : {} });
      const box = document.getElementById('us-pw');
      const who = { usuario: el.dataset.u || '' };
      const html = r.ok ? secretBox('Contraseña temporal', r.clave_temporal, 'Se muestra solo esta vez. Envíala solo a esa persona; deberá cambiarla al ingresar.') + msgBox('Mensaje listo para enviar', [['Nueva contraseña temporal', msgRestablecer(who, r.clave_temporal)]]) : msg(r.error);
      if (box) box.innerHTML = html; else B.sheet(html);
      if (r.ok && el.dataset.sol) el.closest('.us-sol').querySelector('.us-actions').remove();
    },
    'us-descartar': async el => { const r = await api('admin/solicitudes/' + el.dataset.id, { method: 'PATCH', body: {} }); B.toast(r.ok ? 'Solicitud descartada' : r.error); if (r.ok) vSolicitudes(); },
    'us-2p-iniciar': async el => {
      const r = await api('auth/dos-pasos/iniciar', { method: 'POST' }); const box = document.querySelector('.us-2p-box'); if (!r.ok) { box.innerHTML = msg(r.error); return; }
      box.innerHTML = '<ol class="us-list"><li>En tu iPhone toca este enlace para agregar el código a la app Contraseñas: <a href="' + esc(r.uri) + '">Agregar a mi aplicación de códigos</a>.</li><li>O escribe esta clave en tu aplicación de verificación:</li></ol><p class="us-code">' + esc(r.secreto.replace(/(.{4})/g, '$1 ').trim()) + '</p><form data-us="2p-ok"><label>Escribe el código de 6 dígitos que muestra la aplicación<input name="codigo" inputmode="numeric" maxlength="6" autocomplete="one-time-code" required></label><button class="btn primary" type="submit">Confirmar</button><div class="us-out"></div></form>';
    }
  });

  /* formularios */
  document.addEventListener('submit', async e => {
    const f = e.target; const k = f.dataset && f.dataset.us; if (!k) return; e.preventDefault();
    const d = Object.fromEntries(new FormData(f)); const o = f.querySelector('.us-out'); const say = (t, kind) => { if (o) o.innerHTML = msg(t, kind); };
    const btn = f.querySelector('button[type=submit]'); if (btn) btn.disabled = true;
    try {
      if (k === 'clave') {
        if (d.nueva !== d.repite) return say('Las dos contraseñas nuevas no coinciden.');
        const r = await api('auth/cambiar-clave', { method: 'POST', body: { actual: d.actual, nueva: d.nueva } }); if (r.ok) { f.reset(); say('Contraseña guardada. Se cerraron tus sesiones en otros dispositivos.', 'ok'); } else say(r.error);
      } else if (k === 'crear') {
        const body = { usuario: d.usuario, nombre: d.nombre, correo: d.correo, notas: d.notas, rol: d.rol || 'usuario', estado: d.estado };
        if (d.modo === 'manual') body.clave = d.clave;
        const r = await api('admin/usuarios', { method: 'POST', body });
        if (!r.ok) return say(r.error);
        f.closest('section').innerHTML = '<h3>Usuario creado</h3><p><b>' + esc(r.usuario.nombre || r.usuario.usuario) + '</b> · usuario <b>' + esc(r.usuario.usuario) + '</b> · ' + badge(r.usuario.estado) + '</p>' + secretBox('Contraseña temporal', r.clave_temporal, 'Se muestra solo esta vez. Envíala solo a esa persona; deberá cambiarla al ingresar.') + msgBox('Mensaje listo para enviar', [['Todo en un mensaje', msgBienvenida(r.usuario, r.clave_temporal, false)], ['Más seguro: enlace y usuario (1.er mensaje)', msgBienvenida(r.usuario, r.clave_temporal, true)], ['Contraseña aparte (2.º mensaje)', msgSoloClave(r.usuario, r.clave_temporal)]]) + (r.usuario.estado === 'pendiente' ? '<p class="muted">La cuenta está pendiente de activación: actívala en su ficha antes de enviar el mensaje.</p>' : '') + '<p class="us-actions"><a class="btn primary" href="#usuario-' + r.usuario.id + '">Ver ficha del usuario</a><a class="btn" href="#usuarios">Volver al panel</a></p>';
      } else if (k === 'editar') {
        const r = await api('admin/usuarios/' + f.dataset.id, { method: 'PATCH', body: { nombre: d.nombre, correo: d.correo, notas: d.notas } }); say(r.ok ? 'Datos guardados.' : r.error, r.ok ? 'ok' : 'err');
      } else if (k === 'permisos') {
        const perms = [...f.querySelectorAll('[name=perm]:checked')].map(x => x.value); const todos = f.querySelector('[name=todos]').checked; const mods = [...f.querySelectorAll('[name=mod]:checked')].map(x => x.value);
        const r = await api('admin/usuarios/' + f.dataset.id, { method: 'PATCH', body: { rol: d.rol, permisos: perms, modulos: todos ? null : mods } }); say(r.ok ? 'Rol y permisos guardados. Si cambió el rol, sus sesiones se cerraron para aplicar el cambio.' : r.error, r.ok ? 'ok' : 'err');
      } else if (k === 'suspender') {
        const body = { estado: 'suspendido' }; if (d.dias) body.dias = +d.dias; else if (d.hasta) body.hasta = new Date(d.hasta).toISOString(); else return say('Elige una duración o una fecha de término.');
        const r = await api('admin/usuarios/' + f.dataset.id, { method: 'PATCH', body }); if (!r.ok) return say(r.error); B.closeSheet(); B.toast('Cuenta suspendida'); vUsuario(['usuario', f.dataset.id]);
      } else if (k === 'eliminar') {
        const r = await api('admin/usuarios/' + f.dataset.id, { method: 'DELETE', body: { confirmar: d.confirmar, borrar_datos: !!d.borrar } }); if (!r.ok) return say(r.error); B.toast('Cuenta eliminada'); location.hash = 'usuarios';
      } else if (k === 'filtro-reg') { vRegistro.q = { accion: d.accion, usuario: d.usuario }; vRegistro(); }
      else if (k === 'ajustes') { const body = {}; for (const x of ['idle_min', 'session_days', 'max_fallos_usuario', 'ventana_min']) body[x] = +d[x]; const r = await api('admin/ajustes', { method: 'POST', body }); say(r.ok ? 'Ajustes guardados.' : r.error, r.ok ? 'ok' : 'err'); }
      else if (k === '2p-ok') { const r = await api('auth/dos-pasos/confirmar', { method: 'POST', body: { codigo: d.codigo } }); if (!r.ok) return say(r.error); f.closest('.us-2p-box').innerHTML = msg('Verificación en dos pasos activada.', 'ok') + secretBox('Códigos de recuperación', r.codigos_recuperacion.join('   '), 'Guárdalos en un lugar seguro. Cada uno sirve una sola vez si pierdes el teléfono. No se volverán a mostrar.'); }
      else if (k === '2p-off') { const r = await api('auth/dos-pasos/desactivar', { method: 'POST', body: { clave: d.clave } }); if (!r.ok) return say(r.error); B.toast('Verificación en dos pasos desactivada'); }
    } finally { if (btn && document.body.contains(btn)) btn.disabled = false; }
  });
  document.addEventListener('change', e => { const t = e.target; if (t.name === 'modo' && t.form && t.form.dataset.us === 'crear') { const c = t.form.querySelector('[name=clave]'); c.hidden = t.value !== 'manual'; if (!c.hidden) c.focus(); } if (t.name === 'todos' && t.form) t.form.querySelectorAll('[name=mod]').forEach(x => { x.checked = t.checked; }); if (t.name === 'mod' && t.form) { const a = t.form.querySelector('[name=todos]'); a.checked = [...t.form.querySelectorAll('[name=mod]')].every(x => x.checked); } });
  document.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.act === 'us-q') { filtro.q = e.target.value; const L = document.getElementById('us-lista'); if (L) L.innerHTML = lista(vPanel._all || []); } });

  Object.assign(EXT.routes, { 'mi-cuenta': vMiCuenta, usuarios: vPanel, usuario: vUsuario, 'usuarios-nuevo': vNuevo, 'usuarios-registro': vRegistro, 'usuarios-solicitudes': vSolicitudes, 'usuarios-ajustes': vAjustes });
})();
