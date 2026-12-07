/* ARCHIVO GENERADO por herramientas/acceso/construir.py — no editar a mano. */
const LOGIN_HTML = "<!doctype html>\n<html lang=\"es\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n<title>Acceso — Beit Hatzirah</title>\n<meta name=\"robots\" content=\"noindex\">\n<meta name=\"theme-color\" content=\"#13110E\">\n<meta name=\"apple-mobile-web-app-capable\" content=\"yes\">\n<meta name=\"mobile-web-app-capable\" content=\"yes\">\n<meta name=\"apple-mobile-web-app-status-bar-style\" content=\"black-translucent\">\n<meta name=\"apple-mobile-web-app-title\" content=\"Beit Hatzirah\">\n<link rel=\"manifest\" href=\"/manifest.webmanifest\">\n<link rel=\"icon\" type=\"image/png\" sizes=\"32x32\" href=\"/icons/favicon-32.png\">\n<link rel=\"apple-touch-icon\" href=\"/icons/apple-touch-icon.png\">\n<style>\n@font-face{font-family:\"BH Hebrew\";src:url(\"/fonts/noto-serif-hebrew-wght.woff2\") format(\"woff2\");font-weight:100 900;font-display:swap}\n@font-face{font-family:\"BH Sans\";src:url(\"/fonts/inter-latin-wght.woff2\") format(\"woff2\");font-weight:100 900;font-display:swap}\n@font-face{font-family:\"BH Serif\";src:url(\"/fonts/spectral-latin-400-normal.woff2\") format(\"woff2\");font-weight:400;font-display:swap}\n@font-face{font-family:\"BH Serif\";src:url(\"/fonts/spectral-latin-ext-400-normal.woff2\") format(\"woff2\");font-weight:400;font-display:swap;unicode-range:U+0100-02BA,U+1E00-1E9F}\n@font-face{font-family:\"BH Serif\";src:url(\"/fonts/spectral-latin-600-normal.woff2\") format(\"woff2\");font-weight:600;font-display:swap}\n:root{--negro:#111;--dorado:#C6A15B;--dorado-claro:#E4C989;--marfil:#F6F1E7;--error:#E8907F;--ok:#9FD3A8;color-scheme:dark}\n*{box-sizing:border-box}\nhtml,body{margin:0;min-height:100%;background:#13110E}\nbody{font:17px/1.5 \"BH Serif\",Georgia,serif;color:var(--marfil);min-height:100vh;min-height:100dvh;display:flex;align-items:center;justify-content:center;\n  padding:max(24px,env(safe-area-inset-top)) 16px max(24px,env(safe-area-inset-bottom));\n  background:radial-gradient(90% 60% at 50% -10%,rgba(198,161,91,.28),transparent 62%),radial-gradient(60% 50% at 50% 115%,rgba(198,161,91,.12),transparent 70%),#13110E}\n.card{width:100%;max-width:400px;padding:34px 28px 28px;border-radius:24px;background:linear-gradient(180deg,rgba(32,29,23,.92),rgba(20,19,16,.94));\n  border:1px solid rgba(228,201,137,.22);box-shadow:0 30px 80px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.04)}\n.brand{text-align:center;margin-bottom:22px}\n.brand img{width:112px;height:auto;display:block;margin:0 auto 10px;filter:drop-shadow(0 8px 22px rgba(0,0,0,.5))}\n.brand .he{font:700 26px/1.2 \"BH Hebrew\",serif;color:var(--dorado-claro);direction:rtl}\n.brand .lat{letter-spacing:.32em;font-size:12px;color:rgba(246,241,231,.62);margin-top:4px}\nh1{font-weight:600;font-size:21px;margin:0 0 4px;text-align:center}\n.sub{margin:0 0 20px;text-align:center;color:rgba(246,241,231,.66);font-size:15px}\nlabel{display:block;font-size:14px;color:rgba(246,241,231,.78);margin:14px 0 6px}\n.field{position:relative}\ninput{width:100%;font:inherit;font-size:17px;color:var(--marfil);background:rgba(0,0,0,.35);border:1px solid rgba(228,201,137,.25);border-radius:12px;padding:12px 14px;outline:none;transition:border-color .2s,box-shadow .2s}\ninput:focus{border-color:var(--dorado);box-shadow:0 0 0 3px rgba(198,161,91,.22)}\ninput.code{letter-spacing:.35em;text-align:center;font-size:22px}\n.eye{position:absolute;right:6px;top:50%;transform:translateY(-50%);background:none;border:0;color:rgba(246,241,231,.7);font:inherit;font-size:13px;padding:8px 10px;cursor:pointer;border-radius:8px}\n.eye:focus-visible{outline:2px solid var(--dorado)}\n.field input[type=password],.field input.pw{padding-right:78px}\nbutton.main{width:100%;margin-top:22px;font:600 17px \"BH Serif\",serif;color:#16130d;background:linear-gradient(135deg,#E9D29A,#C6A15B);border:0;border-radius:14px;padding:13px 16px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;min-height:50px}\nbutton.main:disabled{opacity:.7;cursor:wait}\n.spin{width:18px;height:18px;border:2px solid rgba(22,19,13,.35);border-top-color:#16130d;border-radius:50%;animation:s .8s linear infinite;display:none}\nbutton.main.busy .spin{display:inline-block}\n@keyframes s{to{transform:rotate(360deg)}}\n.links{display:flex;justify-content:space-between;gap:12px;margin-top:16px;font-size:14px;flex-wrap:wrap}\na,.lnk{color:var(--dorado-claro);text-decoration:none;background:none;border:0;font:inherit;font-size:14px;cursor:pointer;padding:4px 0}\na:hover,.lnk:hover{text-decoration:underline}\n.msg{display:none;margin:16px 0 0;padding:11px 13px;border-radius:12px;font-size:15px;line-height:1.45}\n.msg.show{display:block}\n.msg.err{background:rgba(232,144,127,.12);border:1px solid rgba(232,144,127,.4);color:#F5C4B8}\n.msg.ok{background:rgba(159,211,168,.1);border:1px solid rgba(159,211,168,.35);color:#CBEBD0}\n.msg.info{background:rgba(228,201,137,.08);border:1px solid rgba(228,201,137,.3);color:#EADBB4}\n.hint{font-size:13px;color:rgba(246,241,231,.55);margin-top:6px}\n.view{display:none}.view.on{display:block}\n.foot{text-align:center;margin-top:22px;font-size:12px;color:rgba(246,241,231,.42)}\nlabel,input,.sub,.hint,.msg,.links,.foot,.eye,button.main{font-family:\"BH Sans\",-apple-system,\"Segoe UI\",Roboto,sans-serif}\nlabel{font-weight:550;letter-spacing:.01em}\nbutton.main{font-weight:650;letter-spacing:.01em;transition:transform .12s,filter .2s;box-shadow:0 8px 24px rgba(198,161,91,.25)}\nbutton.main:active{transform:scale(.98)}\n.card{animation:rise .5s cubic-bezier(.16,1,.3,1) both}\n.brand img{animation:rise .7s cubic-bezier(.16,1,.3,1) both}\n@keyframes rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}\n.msg.show{animation:rise .3s ease both}\n@media (prefers-reduced-motion:reduce){.card,.brand img,.msg.show{animation:none}}\n@media (max-width:360px){.card{padding:26px 18px 22px}.brand img{width:92px}}\n@media (prefers-reduced-motion:reduce){.spin{animation-duration:2s}}\n</style>\n</head>\n<body>\n<main class=\"card\" aria-labelledby=\"titulo\">\n  <div class=\"brand\"><img src=\"/img/logo.webp\" alt=\"Logo de Beit Hatzirah\" width=\"229\" height=\"240\"><div class=\"he\" lang=\"he\">בֵּית הַצְּרָעָה</div><div class=\"lat\">BEIT HATZIRAH</div></div>\n\n  <!-- Inicio de sesión -->\n  <section class=\"view on\" id=\"v-entrar\">\n    <h1 id=\"titulo\">Acceso privado</h1>\n    <p class=\"sub\">Ingresa con la cuenta que te entregó el administrador.</p>\n    <form id=\"f-entrar\" novalidate>\n      <label for=\"usuario\">Nombre de usuario</label>\n      <input id=\"usuario\" name=\"username\" autocomplete=\"username\" autocapitalize=\"none\" autocorrect=\"off\" spellcheck=\"false\" required>\n      <label for=\"clave\">Contraseña</label>\n      <div class=\"field\"><input id=\"clave\" name=\"password\" type=\"password\" class=\"pw\" autocomplete=\"current-password\" required><button type=\"button\" class=\"eye\" data-eye=\"clave\" aria-label=\"Mostrar contraseña\">Mostrar</button></div>\n      <div id=\"paso2\" hidden>\n        <label for=\"codigo\">Código de verificación</label>\n        <input id=\"codigo\" class=\"code\" inputmode=\"numeric\" autocomplete=\"one-time-code\" maxlength=\"9\" placeholder=\"000000\">\n        <p class=\"hint\">Escribe el código de 6 dígitos de tu aplicación de verificación, o uno de tus códigos de recuperación.</p>\n      </div>\n      <button class=\"main\" type=\"submit\"><span class=\"spin\" aria-hidden=\"true\"></span><span class=\"t\">Iniciar sesión</span></button>\n      <div class=\"msg\" role=\"alert\" id=\"m-entrar\"></div>\n    </form>\n    <div class=\"links\"><button class=\"lnk\" data-go=\"olvide\">¿Olvidaste tu contraseña?</button><button class=\"lnk\" data-go=\"configurar\" id=\"ir-configurar\" hidden>Configurar administrador principal</button></div>\n  </section>\n\n  <!-- Cambio de contraseña temporal -->\n  <section class=\"view\" id=\"v-cambiar\">\n    <h1>Crea tu contraseña</h1>\n    <p class=\"sub\">Estás usando una contraseña temporal. Crea una contraseña personal para continuar.</p>\n    <form id=\"f-cambiar\" novalidate>\n      <label for=\"c-actual\">Contraseña temporal</label>\n      <div class=\"field\"><input id=\"c-actual\" type=\"password\" class=\"pw\" autocomplete=\"current-password\"><button type=\"button\" class=\"eye\" data-eye=\"c-actual\" aria-label=\"Mostrar contraseña\">Mostrar</button></div>\n      <label for=\"c-nueva\">Nueva contraseña</label>\n      <div class=\"field\"><input id=\"c-nueva\" type=\"password\" class=\"pw\" autocomplete=\"new-password\"><button type=\"button\" class=\"eye\" data-eye=\"c-nueva\" aria-label=\"Mostrar contraseña\">Mostrar</button></div>\n      <p class=\"hint\">Al menos 8 caracteres, combinando letras y números.</p>\n      <label for=\"c-repite\">Repite la nueva contraseña</label>\n      <div class=\"field\"><input id=\"c-repite\" type=\"password\" class=\"pw\" autocomplete=\"new-password\"><button type=\"button\" class=\"eye\" data-eye=\"c-repite\" aria-label=\"Mostrar contraseña\">Mostrar</button></div>\n      <button class=\"main\" type=\"submit\"><span class=\"spin\" aria-hidden=\"true\"></span><span class=\"t\">Guardar y entrar</span></button>\n      <div class=\"msg\" role=\"alert\" id=\"m-cambiar\"></div>\n    </form>\n  </section>\n\n  <!-- ¿Olvidaste tu contraseña? -->\n  <section class=\"view\" id=\"v-olvide\">\n    <h1>Recuperar el acceso</h1>\n    <p class=\"sub\">Tu solicitud llegará al administrador. Él verificará tu identidad y te entregará una contraseña temporal de un solo uso.</p>\n    <form id=\"f-olvide\" novalidate>\n      <label for=\"o-usuario\">Nombre de usuario</label>\n      <input id=\"o-usuario\" autocomplete=\"username\" autocapitalize=\"none\" autocorrect=\"off\" spellcheck=\"false\">\n      <label for=\"o-msg\">Mensaje para el administrador (opcional)</label>\n      <input id=\"o-msg\" maxlength=\"300\" placeholder=\"Por ejemplo: cómo prefieres que te contacte\">\n      <button class=\"main\" type=\"submit\"><span class=\"spin\" aria-hidden=\"true\"></span><span class=\"t\">Enviar solicitud</span></button>\n      <div class=\"msg\" role=\"alert\" id=\"m-olvide\"></div>\n    </form>\n    <div class=\"links\"><button class=\"lnk\" data-go=\"entrar\">Volver al inicio de sesión</button></div>\n  </section>\n\n  <!-- Configuración inicial del administrador principal -->\n  <section class=\"view\" id=\"v-configurar\">\n    <h1>Administrador principal</h1>\n    <p class=\"sub\">Configuración inicial. Solo funciona una vez y requiere la clave de configuración guardada en el servidor.</p>\n    <form id=\"f-configurar\" novalidate>\n      <label for=\"k-clave\">Clave de configuración del servidor</label>\n      <div class=\"field\"><input id=\"k-clave\" type=\"password\" class=\"pw\" autocomplete=\"off\"><button type=\"button\" class=\"eye\" data-eye=\"k-clave\" aria-label=\"Mostrar clave\">Mostrar</button></div>\n      <label for=\"k-nombre\">Tu nombre</label>\n      <input id=\"k-nombre\" autocomplete=\"name\">\n      <label for=\"k-usuario\">Nombre de usuario</label>\n      <input id=\"k-usuario\" autocomplete=\"username\" autocapitalize=\"none\" autocorrect=\"off\" spellcheck=\"false\">\n      <label for=\"k-pass\">Contraseña</label>\n      <div class=\"field\"><input id=\"k-pass\" type=\"password\" class=\"pw\" autocomplete=\"new-password\"><button type=\"button\" class=\"eye\" data-eye=\"k-pass\" aria-label=\"Mostrar contraseña\">Mostrar</button></div>\n      <p class=\"hint\">Al menos 12 caracteres, combinando letras y números.</p>\n      <label for=\"k-repite\">Repite la contraseña</label>\n      <div class=\"field\"><input id=\"k-repite\" type=\"password\" class=\"pw\" autocomplete=\"new-password\"><button type=\"button\" class=\"eye\" data-eye=\"k-repite\" aria-label=\"Mostrar contraseña\">Mostrar</button></div>\n      <button class=\"main\" type=\"submit\"><span class=\"spin\" aria-hidden=\"true\"></span><span class=\"t\">Crear administrador principal</span></button>\n      <div class=\"msg\" role=\"alert\" id=\"m-configurar\"></div>\n    </form>\n    <div class=\"links\"><button class=\"lnk\" data-go=\"entrar\">Volver al inicio de sesión</button></div>\n  </section>\n\n  <p class=\"foot\">Beit Hatzirah · acceso exclusivo para usuarios autorizados</p>\n</main>\n<script>\n(() => {\n  const $ = id => document.getElementById(id);\n  const go = v => { document.querySelectorAll('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v)); const f = document.querySelector('#v-' + v + ' input'); if (f) setTimeout(() => f.focus(), 50); };\n  const show = (id, text, kind) => { const m = $(id); m.textContent = text; m.className = 'msg show ' + (kind || 'err'); };\n  const hide = id => { $(id).className = 'msg'; };\n  const busy = (form, on) => { const b = form.querySelector('button.main'); b.disabled = on; b.classList.toggle('busy', on); };\n  async function call(path, data) {\n    try {\n      const r = await fetch('/api/' + path, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-BH': '1' }, body: JSON.stringify(data || {}) });\n      let j = {}; try { j = await r.json(); } catch (e) { }\n      return Object.assign({ status: r.status }, j);\n    } catch (e) { return { status: 0, ok: false, error: 'No hay conexión con el servidor. Revisa tu conexión a internet e inténtalo de nuevo.' }; }\n  }\n  document.querySelectorAll('[data-eye]').forEach(b => b.addEventListener('click', () => { const i = $(b.dataset.eye); const vis = i.type === 'password'; i.type = vis ? 'text' : 'password'; b.textContent = vis ? 'Ocultar' : 'Mostrar'; b.setAttribute('aria-label', (vis ? 'Ocultar' : 'Mostrar') + ' contraseña'); }));\n  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));\n  const entrarApp = () => location.replace('/');\n\n  // motivo de la salida\n  const motivo = new URLSearchParams(location.search).get('motivo');\n  const MOT = { inactividad: 'Tu sesión se cerró por inactividad. Vuelve a iniciar sesión.', bloqueado: 'Tu cuenta fue bloqueada por el administrador.', suspendido: 'Tu cuenta fue suspendida por el administrador.', desactivado: 'Tu cuenta fue desactivada.', pendiente: 'Tu cuenta está pendiente de activación.', salida: 'Cerraste tu sesión.' , revocada: 'Tu sesión fue cerrada. Vuelve a iniciar sesión.' };\n  if (motivo && MOT[motivo]) show('m-entrar', MOT[motivo], motivo === 'salida' ? 'ok' : 'info');\n  if (new URLSearchParams(location.search).has('cambiar')) { go('cambiar'); show('m-cambiar', 'Debes cambiar tu contraseña temporal antes de continuar.', 'info'); }\n\n  // ¿falta configurar al administrador principal?\n  fetch('/api/auth/estado', { credentials: 'same-origin' }).then(r => r.json()).then(j => { if (j.configuracion_disponible) { $('ir-configurar').hidden = false; go('configurar'); } }).catch(() => { });\n\n  let tempPw = '';\n  $('f-entrar').addEventListener('submit', async e => {\n    e.preventDefault(); hide('m-entrar');\n    const usuario = $('usuario').value.trim(), clave = $('clave').value, codigo = $('codigo').value.trim();\n    if (!usuario || !clave) return show('m-entrar', 'Escribe tu nombre de usuario y tu contraseña.');\n    busy(e.target, true);\n    const r = await call('auth/entrar', { usuario, clave, codigo: codigo || undefined });\n    busy(e.target, false);\n    if (r.ok) { if (r.cambiar_clave) { tempPw = clave; $('c-actual').value = clave; go('cambiar'); show('m-cambiar', 'Bienvenido. Antes de continuar, crea tu contraseña personal.', 'info'); return; } return entrarApp(); }\n    if (r.requiere_codigo) { $('paso2').hidden = false; $('codigo').focus(); if (codigo) show('m-entrar', r.error); else show('m-entrar', r.error, 'info'); return; }\n    show('m-entrar', r.error || 'No se pudo iniciar sesión.');\n  });\n  $('f-cambiar').addEventListener('submit', async e => {\n    e.preventDefault(); hide('m-cambiar');\n    const actual = $('c-actual').value, nueva = $('c-nueva').value;\n    if (nueva !== $('c-repite').value) return show('m-cambiar', 'Las dos contraseñas nuevas no coinciden.');\n    busy(e.target, true); const r = await call('auth/cambiar-clave', { actual, nueva }); busy(e.target, false);\n    if (r.ok) { show('m-cambiar', 'Contraseña guardada. Entrando…', 'ok'); setTimeout(entrarApp, 600); } else show('m-cambiar', r.error || 'No se pudo guardar la contraseña.');\n  });\n  $('f-olvide').addEventListener('submit', async e => {\n    e.preventDefault(); hide('m-olvide'); const usuario = $('o-usuario').value.trim();\n    if (!usuario) return show('m-olvide', 'Escribe tu nombre de usuario.');\n    busy(e.target, true); const r = await call('auth/olvide', { usuario, mensaje: $('o-msg').value }); busy(e.target, false);\n    show('m-olvide', r.ok ? r.mensaje : (r.error || 'No se pudo enviar la solicitud.'), r.ok ? 'ok' : 'err');\n  });\n  $('f-configurar').addEventListener('submit', async e => {\n    e.preventDefault(); hide('m-configurar');\n    if ($('k-pass').value !== $('k-repite').value) return show('m-configurar', 'Las dos contraseñas no coinciden.');\n    busy(e.target, true);\n    const r = await call('auth/configurar', { clave_configuracion: $('k-clave').value, nombre: $('k-nombre').value, usuario: $('k-usuario').value.trim(), clave: $('k-pass').value });\n    busy(e.target, false);\n    if (r.ok) { $('usuario').value = $('k-usuario').value.trim(); $('ir-configurar').hidden = true; go('entrar'); show('m-entrar', 'Administrador principal creado. Ya puedes iniciar sesión. Por seguridad, borra ahora la clave SETUP_TOKEN del servidor.', 'ok'); }\n    else show('m-configurar', r.error || 'No se pudo crear el administrador principal.');\n  });\n})();\n</script>\n</body>\n</html>\n";
const NOMBRE = (function () {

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
    return { limpiar, tiene, contar };
})();
/*
 * Beit Hatzirah — servidor de acceso privado (Cloudflare Workers con archivos estáticos, o Pages en modo
 * _worker.js; base de datos D1).
 * FUENTE: herramientas/acceso/servidor.js. El archivo _worker.js de la raíz se genera con
 * herramientas/acceso/construir.py, que incorpora la pantalla de acceso (pantalla-acceso.html).
 *
 * Toda petición pasa por aquí. Sin una sesión válida solo se entregan la pantalla de acceso
 * (/acceso/), el logo, los íconos y las fuentes. Todo lo demás (la app, la Biblia, los datos)
 * exige una sesión activa de un usuario autorizado.
 *
 * Seguridad:
 *  - Contraseñas con PBKDF2-SHA256 (100.000 iteraciones, sal aleatoria). Nunca se guardan ni se
 *    registran en texto plano.
 *  - Sesiones con un token aleatorio de 256 bits en una cookie HttpOnly + Secure + SameSite=Lax;
 *    en la base se guarda solo su huella (SHA-256).
 *  - Permisos verificados siempre aquí, en el servidor.
 *  - Límite de intentos fallidos por usuario y por dirección IP.
 *  - Protección CSRF: las operaciones que cambian datos exigen el encabezado X-BH y el mismo origen.
 *  - Verificación en dos pasos (TOTP) opcional para administradores.
 *
 * Configuración (panel de Cloudflare Pages → Settings):
 *  - Enlace D1 con el nombre DB.
 *  - Secreto SETUP_TOKEN: clave de un solo uso para crear al administrador principal.
 */

const PBKDF2_ITER = 100000;
const PUBLIC_PREFIX = ['/icons/', '/fonts/'];
const PUBLIC_FILES = new Set(['/img/logo.webp', '/img/logo-sm.webp', '/img/logo.png', '/manifest.webmanifest', '/favicon.ico', '/robots.txt']);
const ADMIN_PERMS = ['usuarios.ver', 'usuarios.crear', 'usuarios.estado', 'usuarios.claves', 'usuarios.sesiones', 'registro.ver'];
const STATUSES = ['activo', 'pendiente', 'suspendido', 'bloqueado', 'desactivado'];
const DEFAULTS = { idle_min: 1440, session_days: 30, max_fallos_usuario: 5, max_fallos_ip: 20, ventana_min: 15 };

/* ---------- utilidades ---------- */
const enc = new TextEncoder();
const now = () => Date.now();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const rand = n => crypto.getRandomValues(new Uint8Array(n));
const sha256 = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
function safeEq(a, b) { a = String(a); b = String(b); let d = a.length ^ b.length; for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0); return d === 0; }
const normUser = u => String(u || '').trim().toLowerCase();
const validUser = u => /^[a-z0-9][a-z0-9._-]{2,31}$/.test(u);
function pwProblem(p) {
  p = String(p || '');
  if (p.length < 8) return 'La contraseña debe tener al menos 8 caracteres.';
  if (p.length > 200) return 'La contraseña es demasiado larga.';
  if (!/[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(p) || !/[0-9]/.test(p)) return 'La contraseña debe combinar letras y números.';
  return null;
}
function tempPassword() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'; const r = rand(12); let s = ''; for (const x of r) s += A[x % A.length]; return s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8) + '7'; }

async function hashPassword(pw, saltB64) {
  const salt = saltB64 ? unb64(saltB64) : rand(16);
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITER }, key, 256);
  return `pbkdf2$${PBKDF2_ITER}$${b64(salt)}$${b64(bits)}`;
}
async function checkPassword(pw, stored) {
  const parts = String(stored || '').split('$');
  if (parts.length !== 4) { await hashPassword(String(pw), b64(rand(16))); return false; }
  const h = await hashPassword(String(pw), parts[2]);
  return safeEq(h, stored);
}
const DUMMY_HASH = 'pbkdf2$100000$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';

/* ---------- TOTP (verificación en dos pasos) ---------- */
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function b32enc(bytes) { let bits = 0, val = 0, out = ''; for (const b of bytes) { val = (val << 8) | b; bits += 8; while (bits >= 5) { out += B32[(val >>> (bits - 5)) & 31]; bits -= 5; } } if (bits > 0) out += B32[(val << (5 - bits)) & 31]; return out; }
function b32dec(s) { s = s.replace(/=+$/, '').toUpperCase(); let bits = 0, val = 0; const out = []; for (const ch of s) { const i = B32.indexOf(ch); if (i < 0) continue; val = (val << 5) | i; bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } } return new Uint8Array(out); }
async function totpAt(secret, step) {
  const key = await crypto.subtle.importKey('raw', b32dec(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const msg = new ArrayBuffer(8); const dv = new DataView(msg); dv.setUint32(0, Math.floor(step / 4294967296)); dv.setUint32(4, step >>> 0);
  const h = new Uint8Array(await crypto.subtle.sign('HMAC', key, msg)); const o = h[19] & 15;
  const code = ((h[o] & 127) << 24 | h[o + 1] << 16 | h[o + 2] << 8 | h[o + 3]) % 1e6;
  return String(code).padStart(6, '0');
}
async function totpCheck(secret, code, lastStep) {
  code = String(code || '').replace(/\s/g, ''); if (!/^\d{6}$/.test(code)) return null;
  const st = Math.floor(now() / 30000);
  for (const d of [0, -1, 1]) { const s = st + d; if (lastStep && s <= lastStep) continue; if (safeEq(await totpAt(secret, s), code)) return s; }
  return null;
}

/* ---------- base de datos ---------- */
let migrated = false;
async function migrate(DB) {
  if (migrated) return;
  await DB.batch([
    DB.prepare(`CREATE TABLE IF NOT EXISTS usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario TEXT UNIQUE NOT NULL, nombre TEXT, correo TEXT, notas TEXT, rol TEXT NOT NULL DEFAULT 'usuario', permisos TEXT NOT NULL DEFAULT '[]', modulos TEXT, estado TEXT NOT NULL DEFAULT 'pendiente', suspendido_hasta INTEGER, clave TEXT NOT NULL, cambiar_clave INTEGER NOT NULL DEFAULT 1, totp TEXT, totp_paso INTEGER, recuperacion TEXT, creado INTEGER NOT NULL, creado_por INTEGER, primer_acceso INTEGER, ultimo_acceso INTEGER, clave_cambiada INTEGER)`),
    DB.prepare(`CREATE TABLE IF NOT EXISTS sesiones (id TEXT PRIMARY KEY, usuario_id INTEGER NOT NULL, creada INTEGER NOT NULL, ultima_vista INTEGER NOT NULL, ultima_actividad INTEGER NOT NULL, expira INTEGER NOT NULL, ip TEXT, dispositivo TEXT, paso2 INTEGER NOT NULL DEFAULT 1)`),
    DB.prepare(`CREATE INDEX IF NOT EXISTS ses_usuario ON sesiones(usuario_id)`),
    DB.prepare(`CREATE TABLE IF NOT EXISTS registro (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, actor_id INTEGER, actor TEXT, objetivo_id INTEGER, objetivo TEXT, accion TEXT NOT NULL, detalle TEXT, ip TEXT)`),
    DB.prepare(`CREATE INDEX IF NOT EXISTS reg_ts ON registro(ts)`),
    DB.prepare(`CREATE TABLE IF NOT EXISTS intentos (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, usuario TEXT, ip TEXT, ok INTEGER NOT NULL)`),
    DB.prepare(`CREATE INDEX IF NOT EXISTS int_ts ON intentos(ts)`),
    DB.prepare(`CREATE TABLE IF NOT EXISTS datos (usuario_id INTEGER NOT NULL, clave TEXT NOT NULL, valor TEXT, t INTEGER NOT NULL, PRIMARY KEY (usuario_id, clave))`),
    DB.prepare(`CREATE TABLE IF NOT EXISTS solicitudes (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, usuario TEXT NOT NULL, mensaje TEXT, ip TEXT, estado TEXT NOT NULL DEFAULT 'pendiente', atendida INTEGER, atendida_por INTEGER)`),
    DB.prepare(`CREATE TABLE IF NOT EXISTS ajustes (clave TEXT PRIMARY KEY, valor TEXT)`)
  ]);
  migrated = true;
}
async function settings(DB) {
  const rows = (await DB.prepare('SELECT clave, valor FROM ajustes').all()).results || [];
  const s = Object.assign({}, DEFAULTS); for (const r of rows) s[r.clave] = isNaN(+r.valor) ? r.valor : +r.valor; return s;
}
/* Regla del Nombre en datos JSON: las letras acentuadas pueden venir escritas como \u00e1; se leen como letras antes de revisar */
const desesc = s => typeof s === 'string' ? s.replace(/\\u(00[c-fC-F][0-9a-fA-F]|01[0-7][0-9a-fA-F])/g, (m, h) => String.fromCharCode(parseInt(h, 16))) : s;
const limpiarDato = s => { if (typeof s !== 'string') return s; if (NOMBRE.tiene(s)) return NOMBRE.limpiar(s); const d = desesc(s); return NOMBRE.tiene(d) ? NOMBRE.limpiar(d) : s; };
async function audit(DB, req, actor, objetivo, accion, detalle) {
  await DB.prepare('INSERT INTO registro (ts, actor_id, actor, objetivo_id, objetivo, accion, detalle, ip) VALUES (?,?,?,?,?,?,?,?)')
    .bind(now(), actor ? actor.id : null, actor ? actor.usuario : null, objetivo ? objetivo.id : null, objetivo ? objetivo.usuario : null, accion, detalle ? NOMBRE.limpiar(String(detalle)).slice(0, 500) : null, ipOf(req)).run();
}
const ipOf = req => req.headers.get('CF-Connecting-IP') || req.headers.get('X-Forwarded-For') || '';
function deviceOf(req) {
  const ua = req.headers.get('User-Agent') || '';
  const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Macintosh/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : 'Dispositivo';
  const br = /Edg\//.test(ua) ? 'Edge' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /FxiOS|Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Navegador';
  return os + ' · ' + br;
}

/* Estado efectivo: una suspensión vencida vuelve a «activo» */
function effStatus(u) { if (u.estado === 'suspendido' && u.suspendido_hasta && u.suspendido_hasta <= now()) return 'activo'; return u.estado; }
function publicUser(u, full) {
  const o = { id: u.id, usuario: u.usuario, nombre: u.nombre || '', rol: u.rol, estado: effStatus(u), suspendido_hasta: u.suspendido_hasta || null, permisos: JSON.parse(u.permisos || '[]'), modulos: u.modulos ? JSON.parse(u.modulos) : null, cambiar_clave: !!u.cambiar_clave, dos_pasos: !!u.totp, primer_acceso: u.primer_acceso || null, ultimo_acceso: u.ultimo_acceso || null, creado: u.creado };
  if (full) { o.correo = u.correo || ''; o.notas = u.notas || ''; o.clave_cambiada = u.clave_cambiada || null; o.creado_por = u.creado_por || null; }
  return o;
}
const can = (u, p) => u && (u.rol === 'principal' || (u.rol === 'admin' && JSON.parse(u.permisos || '[]').includes(p)));

/* ---------- respuestas ---------- */
const SEC_HEADERS = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'DENY' };
function json(data, status = 200, extra = {}) { return new Response(JSON.stringify(data), { status, headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, SEC_HEADERS, extra) }); }
const err = (status, error, more) => json(Object.assign({ ok: false, error }, more || {}), status);
function cookieFor(token, days) { return `__Host-bh=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${Math.round(days * 86400)}`; }
const CLEAR_COOKIE = '__Host-bh=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0';
function readCookie(req) { const m = (req.headers.get('Cookie') || '').match(/(?:^|;\s*)__Host-bh=([A-Za-z0-9_-]{20,})/); return m ? m[1] : null; }

/* ---------- sesiones ---------- */
async function loadSession(env, req) {
  const tok = readCookie(req); if (!tok) return null;
  const sid = await sha256(tok);
  const r = await env.DB.prepare('SELECT s.id sid, s.ultima_vista, s.ultima_actividad, s.expira, s.paso2, s.dispositivo, u.* FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id WHERE s.id = ?').bind(sid).first();
  if (!r) return null;
  const st = await settings(env.DB); const t = now();
  const status = effStatus(r);
  if (r.expira < t || t - r.ultima_actividad > st.idle_min * 60000 || status !== 'activo') {
    await env.DB.prepare('DELETE FROM sesiones WHERE id = ?').bind(sid).run();
    return { expired: true, reason: status !== 'activo' ? status : 'inactividad' };
  }
  if (r.estado === 'suspendido' && status === 'activo') await env.DB.prepare("UPDATE usuarios SET estado = 'activo', suspendido_hasta = NULL WHERE id = ?").bind(r.id).run();
  return { sid, user: r, settings: st };
}
async function newSession(env, req, user, paso2) {
  const st = await settings(env.DB); const token = b64(rand(32)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const t = now();
  await env.DB.prepare('INSERT INTO sesiones (id, usuario_id, creada, ultima_vista, ultima_actividad, expira, ip, dispositivo, paso2) VALUES (?,?,?,?,?,?,?,?,?)')
    .bind(await sha256(token), user.id, t, t, t, t + st.session_days * 86400000, ipOf(req), deviceOf(req), paso2 ? 1 : 0).run();
  return { token, days: st.session_days };
}
const revokeAll = (DB, uid, exceptSid) => exceptSid ? DB.prepare('DELETE FROM sesiones WHERE usuario_id = ? AND id != ?').bind(uid, exceptSid).run() : DB.prepare('DELETE FROM sesiones WHERE usuario_id = ?').bind(uid).run();

/* ---------- límite de intentos ---------- */
async function rateLimited(env, req, usuario) {
  const st = await settings(env.DB); const since = now() - st.ventana_min * 60000;
  await env.DB.prepare('DELETE FROM intentos WHERE ts < ?').bind(now() - 86400000).run();
  const byUser = await env.DB.prepare('SELECT COUNT(*) n, MIN(ts) t FROM intentos WHERE usuario = ? AND ok = 0 AND ts > ?').bind(usuario, since).first();
  const byIp = await env.DB.prepare('SELECT COUNT(*) n, MIN(ts) t FROM intentos WHERE ip = ? AND ok = 0 AND ts > ?').bind(ipOf(req), since).first();
  const hit = byUser.n >= st.max_fallos_usuario ? byUser : byIp.n >= st.max_fallos_ip ? byIp : null;
  if (!hit) return null;
  return Math.max(1, Math.ceil((hit.t + st.ventana_min * 60000 - now()) / 60000));
}
const logAttempt = (env, req, usuario, ok) => env.DB.prepare('INSERT INTO intentos (ts, usuario, ip, ok) VALUES (?,?,?,?)').bind(now(), usuario, ipOf(req), ok ? 1 : 0).run();

/* ---------- API ---------- */
async function body(req) { try { return await req.json(); } catch (e) { return {}; } }
function sameOrigin(req) { const o = req.headers.get('Origin'); const host = new URL(req.url).host; return (!o || new URL(o).host === host) && req.headers.get('X-BH') === '1'; }

async function api(ctx, path) {
  const { request: req, env } = ctx; const DB = env.DB; const M = req.method;
  if (M !== 'GET' && !sameOrigin(req)) return err(403, 'Solicitud no permitida.');

  /* --- públicos --- */
  if (path === 'auth/estado' && M === 'GET') {
    const owner = await DB.prepare("SELECT COUNT(*) n FROM usuarios WHERE rol = 'principal'").first();
    return json({ ok: true, configurado: owner.n > 0, configuracion_disponible: owner.n === 0 && !!env.SETUP_TOKEN });
  }
  if (path === 'auth/configurar' && M === 'POST') {
    const b = await body(req);
    const owner = await DB.prepare("SELECT COUNT(*) n FROM usuarios WHERE rol = 'principal'").first();
    if (owner.n > 0) return err(403, 'El administrador principal ya fue configurado.');
    if (!env.SETUP_TOKEN) return err(403, 'Falta la clave de configuración en el servidor (SETUP_TOKEN).');
    const wait = await rateLimited(env, req, '__configurar__'); if (wait) return err(429, `Demasiados intentos. Espera ${wait} min.`);
    if (!safeEq(b.clave_configuracion || '', env.SETUP_TOKEN)) { await logAttempt(env, req, '__configurar__', false); return err(403, 'La clave de configuración no es correcta.'); }
    const usuario = normUser(b.usuario); if (!validUser(usuario)) return err(400, 'El nombre de usuario debe tener de 3 a 32 caracteres: letras sin acentos, números, punto, guion o guion bajo.');
    const pp = pwProblem(b.clave); if (pp) return err(400, pp);
    if (String(b.clave).length < 12) return err(400, 'La contraseña del administrador principal debe tener al menos 12 caracteres.');
    const r = await DB.prepare("INSERT INTO usuarios (usuario, nombre, rol, permisos, estado, clave, cambiar_clave, creado, clave_cambiada) VALUES (?,?, 'principal', '[]', 'activo', ?, 0, ?, ?)")
      .bind(usuario, String(b.nombre || '').slice(0, 80), await hashPassword(b.clave), now(), now()).run();
    const u = await DB.prepare('SELECT * FROM usuarios WHERE id = ?').bind(r.meta.last_row_id).first();
    await audit(DB, req, u, u, 'cuenta_creada', 'Administrador principal configurado');
    return json({ ok: true });
  }
  if (path === 'auth/entrar' && M === 'POST') {
    const b = await body(req); const usuario = normUser(b.usuario);
    await new Promise(r => setTimeout(r, 250));
    const wait = await rateLimited(env, req, usuario);
    if (wait) { await audit(DB, req, null, { id: null, usuario }, 'acceso_limitado', 'Demasiados intentos fallidos'); return err(429, `Demasiados intentos fallidos. Por seguridad, espera ${wait} ${wait === 1 ? 'minuto' : 'minutos'} antes de volver a intentarlo.`, { espera_min: wait }); }
    const u = validUser(usuario) ? await DB.prepare('SELECT * FROM usuarios WHERE usuario = ?').bind(usuario).first() : null;
    const ok = await checkPassword(String(b.clave || ''), u ? u.clave : DUMMY_HASH);
    if (!u || !ok) { await logAttempt(env, req, usuario, false); await audit(DB, req, null, u || { id: null, usuario }, 'acceso_fallido', u ? 'Contraseña incorrecta' : 'Usuario inexistente'); return err(401, 'El nombre de usuario o la contraseña no son correctos.'); }
    const status = effStatus(u);
    if (status !== 'activo') {
      await logAttempt(env, req, usuario, true); await audit(DB, req, u, u, 'acceso_rechazado', 'Cuenta ' + status);
      const MSG = { pendiente: 'Tu cuenta todavía está pendiente de activación. El administrador debe habilitarla.', suspendido: 'Tu cuenta está suspendida' + (u.suspendido_hasta ? ' hasta el ' + new Date(u.suspendido_hasta).toLocaleString('es-CL', { timeZone: 'America/Santiago', dateStyle: 'long', timeStyle: 'short' }) : '') + '.', bloqueado: 'Tu cuenta está bloqueada. Comunícate con el administrador de Beit Hatzirah.', desactivado: 'Tu cuenta está desactivada.' };
      return err(403, MSG[status] || 'Tu cuenta no está activa.', { estado: status });
    }
    if (u.totp) {
      const step = b.codigo ? await totpCheck(u.totp, b.codigo, u.totp_paso) : null;
      let usedRecovery = false;
      if (!step && b.codigo && u.recuperacion) {
        const list = JSON.parse(u.recuperacion); const h = await sha256(String(b.codigo).replace(/[\s-]/g, '').toUpperCase()); const i = list.indexOf(h);
        if (i >= 0) { list.splice(i, 1); await DB.prepare('UPDATE usuarios SET recuperacion = ? WHERE id = ?').bind(JSON.stringify(list), u.id).run(); usedRecovery = true; await audit(DB, req, u, u, 'codigo_recuperacion_usado', 'Quedan ' + list.length); }
      }
      if (!step && !usedRecovery) {
        if (b.codigo) { await logAttempt(env, req, usuario, false); await audit(DB, req, u, u, 'acceso_fallido', 'Código de verificación incorrecto'); return err(401, 'El código de verificación no es correcto.', { requiere_codigo: true }); }
        return json({ ok: false, requiere_codigo: true, error: 'Escribe el código de 6 dígitos de tu aplicación de verificación.' }, 401);
      }
      if (step) await DB.prepare('UPDATE usuarios SET totp_paso = ? WHERE id = ?').bind(step, u.id).run();
    }
    await logAttempt(env, req, usuario, true);
    const s = await newSession(env, req, u, true);
    await DB.prepare('UPDATE usuarios SET ultimo_acceso = ?, primer_acceso = COALESCE(primer_acceso, ?) WHERE id = ?').bind(now(), now(), u.id).run();
    await audit(DB, req, u, u, 'inicio_sesion', deviceOf(req));
    return json({ ok: true, cambiar_clave: !!u.cambiar_clave, usuario: publicUser(u) }, 200, { 'Set-Cookie': cookieFor(s.token, s.days) });
  }
  if (path === 'auth/olvide' && M === 'POST') {
    const b = await body(req); const usuario = normUser(b.usuario);
    const wait = await rateLimited(env, req, '__olvide__' + ipOf(req));
    if (!wait && validUser(usuario)) {
      await logAttempt(env, req, '__olvide__' + ipOf(req), false);
      const exists = await DB.prepare('SELECT id FROM usuarios WHERE usuario = ?').bind(usuario).first();
      if (exists) { await DB.prepare('INSERT INTO solicitudes (ts, usuario, mensaje, ip) VALUES (?,?,?,?)').bind(now(), usuario, String(b.mensaje || '').slice(0, 300), ipOf(req)).run(); await audit(DB, req, null, { id: exists.id, usuario }, 'solicitud_clave', 'Solicitud de restablecimiento'); }
    }
    // misma respuesta exista o no la cuenta (no revela qué usuarios existen)
    return json({ ok: true, mensaje: 'Si el usuario existe, tu solicitud llegó al administrador. Él verificará tu identidad y te entregará una contraseña temporal.' });
  }

  /* --- requieren sesión --- */
  const S = await loadSession(env, req);
  if (!S || S.expired) return err(401, S && S.expired ? (S.reason === 'inactividad' ? 'Tu sesión se cerró por inactividad.' : 'Tu sesión ya no es válida.') : 'Debes iniciar sesión.', { motivo: S && S.reason });
  const me = S.user;
  const touch = async active => { const t = now(); if (t - me.ultima_vista > 60000 || (active && t - me.ultima_actividad > 60000)) await DB.prepare('UPDATE sesiones SET ultima_vista = ?' + (active ? ', ultima_actividad = ?' : '') + ' WHERE id = ?').bind(...(active ? [t, t, S.sid] : [t, S.sid])).run(); };

  if (path === 'auth/yo' && M === 'GET') {
    await touch(new URL(req.url).searchParams.get('activo') === '1');
    return json({ ok: true, usuario: publicUser(me), inactividad_min: S.settings.idle_min, sesion: S.sid.slice(0, 12) });
  }
  if (path === 'auth/salir' && M === 'POST') {
    await DB.prepare('DELETE FROM sesiones WHERE id = ?').bind(S.sid).run(); await audit(DB, req, me, me, 'cierre_sesion', null);
    return json({ ok: true }, 200, { 'Set-Cookie': CLEAR_COOKIE });
  }
  if (path === 'auth/cambiar-clave' && M === 'POST') {
    const b = await body(req);
    if (!(await checkPassword(String(b.actual || ''), me.clave))) { await audit(DB, req, me, me, 'cambio_clave_fallido', 'Contraseña actual incorrecta'); return err(400, 'La contraseña actual no es correcta.'); }
    const pp = pwProblem(b.nueva); if (pp) return err(400, pp);
    if (me.rol === 'principal' && String(b.nueva).length < 12) return err(400, 'La contraseña del administrador principal debe tener al menos 12 caracteres.');
    if (b.nueva === b.actual) return err(400, 'La nueva contraseña debe ser distinta de la actual.');
    await DB.prepare('UPDATE usuarios SET clave = ?, cambiar_clave = 0, clave_cambiada = ? WHERE id = ?').bind(await hashPassword(b.nueva), now(), me.id).run();
    await revokeAll(DB, me.id, S.sid);
    await audit(DB, req, me, me, 'cambio_clave', 'Las demás sesiones se cerraron');
    return json({ ok: true });
  }
  // con contraseña temporal, solo se permite cambiarla y salir
  if (me.cambiar_clave) return err(403, 'Debes cambiar tu contraseña temporal antes de continuar.', { cambiar_clave: true });

  if (path === 'auth/mis-sesiones' && M === 'GET') {
    const r = await DB.prepare('SELECT id, creada, ultima_vista, dispositivo, ip FROM sesiones WHERE usuario_id = ? ORDER BY ultima_vista DESC').bind(me.id).all();
    return json({ ok: true, sesiones: r.results.map(x => ({ id: x.id.slice(0, 12), creada: x.creada, ultima_vista: x.ultima_vista, dispositivo: x.dispositivo, actual: x.id === S.sid })) });
  }
  if (path === 'auth/cerrar-otras' && M === 'POST') { await revokeAll(DB, me.id, S.sid); await audit(DB, req, me, me, 'cierre_remoto', 'Cerró sus otras sesiones'); return json({ ok: true }); }
  if (path === 'auth/dos-pasos/iniciar' && M === 'POST') {
    if (me.rol === 'usuario') return err(403, 'La verificación en dos pasos está disponible para administradores.');
    const secret = b32enc(rand(20));
    await DB.prepare('INSERT OR REPLACE INTO ajustes (clave, valor) VALUES (?, ?)').bind('totp_pendiente_' + me.id, secret).run();
    return json({ ok: true, secreto: secret, uri: `otpauth://totp/Beit%20Hatzirah:${encodeURIComponent(me.usuario)}?secret=${secret}&issuer=Beit%20Hatzirah&digits=6&period=30` });
  }
  if (path === 'auth/dos-pasos/confirmar' && M === 'POST') {
    const b = await body(req); const p = await DB.prepare('SELECT valor FROM ajustes WHERE clave = ?').bind('totp_pendiente_' + me.id).first();
    if (!p) return err(400, 'Primero inicia la configuración.');
    const step = await totpCheck(p.valor, b.codigo, 0); if (!step) return err(400, 'El código no es correcto. Revisa que la hora del teléfono esté bien.');
    const codes = [...Array(8)].map(() => b32enc(rand(5)).slice(0, 8)); const hashed = await Promise.all(codes.map(c => sha256(c)));
    await DB.batch([DB.prepare('UPDATE usuarios SET totp = ?, totp_paso = ?, recuperacion = ? WHERE id = ?').bind(p.valor, step, JSON.stringify(hashed), me.id), DB.prepare('DELETE FROM ajustes WHERE clave = ?').bind('totp_pendiente_' + me.id)]);
    await audit(DB, req, me, me, 'dos_pasos_activado', null);
    return json({ ok: true, codigos_recuperacion: codes.map(c => c.slice(0, 4) + '-' + c.slice(4)) });
  }
  if (path === 'auth/dos-pasos/desactivar' && M === 'POST') {
    const b = await body(req); if (!(await checkPassword(String(b.clave || ''), me.clave))) return err(400, 'La contraseña no es correcta.');
    await DB.prepare('UPDATE usuarios SET totp = NULL, totp_paso = NULL, recuperacion = NULL WHERE id = ?').bind(me.id).run();
    await audit(DB, req, me, me, 'dos_pasos_desactivado', null); return json({ ok: true });
  }

  /* --- datos personales (favoritos, notas, progreso…) --- */
  if (path === 'datos' && M === 'GET') {
    const r = await DB.prepare('SELECT clave, valor, t FROM datos WHERE usuario_id = ?').bind(me.id).all();
    // Regla del Nombre: los datos guardados se corrigen en la base de datos (origen) antes de entregarlos
    const items = {}; const fixes = []; let nn = 0;
    for (const x of r.results) { let v = x.valor; const v2 = limpiarDato(v); if (v2 !== v) { nn += NOMBRE.contar(desesc(v)); v = v2; fixes.push(DB.prepare('UPDATE datos SET valor = ? WHERE usuario_id = ? AND clave = ?').bind(v, me.id, x.clave)); } items[x.clave] = { v, t: x.t }; }
    if (fixes.length) { await DB.batch(fixes); await audit(DB, req, me, me, 'nombre_incidente', 'Datos guardados corregidos en el servidor: ' + fixes.length + ' elemento(s), ' + nn + ' aparición(es)'); }
    return json({ ok: true, items });
  }
  if (path === 'datos' && M === 'POST') {
    const b = await body(req); const set = b.set || {}; const del = Array.isArray(b.del) ? b.del : [];
    const keys = Object.keys(set); if (keys.length + del.length > 400) return err(400, 'Demasiados cambios en una sola vez.');
    const stmts = [];
    for (const k of keys) {
      if (!/^[\w:.-]{1,80}$/.test(k)) continue; const it = set[k] || {}; const v = limpiarDato(typeof it.v === 'string' ? it.v : JSON.stringify(it.v)); if (v.length > 400000) continue;
      const t = Math.min(+it.t || now(), now() + 60000);
      stmts.push(DB.prepare('INSERT INTO datos (usuario_id, clave, valor, t) VALUES (?,?,?,?) ON CONFLICT(usuario_id, clave) DO UPDATE SET valor = excluded.valor, t = excluded.t WHERE excluded.t >= datos.t').bind(me.id, k, v, t));
    }
    for (const k of del) if (/^[\w:.-]{1,80}$/.test(k)) stmts.push(DB.prepare('DELETE FROM datos WHERE usuario_id = ? AND clave = ?').bind(me.id, k));
    if (stmts.length) await DB.batch(stmts);
    return json({ ok: true, guardados: stmts.length });
  }

  /* --- regla del Nombre: incidentes que la app detectó y corrigió antes de mostrarlos --- */
  if (path === 'nombre/incidente' && M === 'POST') {
    const b = await body(req); const L = Array.isArray(b.incidentes) ? b.incidentes.slice(0, 20) : [];
    const hora = await DB.prepare("SELECT COUNT(*) n FROM registro WHERE actor_id = ? AND accion = 'nombre_incidente' AND ts > ?").bind(me.id, now() - 3600000).first();
    let n = 0; for (const it of L) { if ((hora.n || 0) + n >= 120) break; const d = ['Pantalla #' + String(it.ruta || '').slice(0, 80), String(it.origen || '').slice(0, 120), (+it.n || 1) + ' aparición(es)', String(it.muestra || '').slice(0, 160)].filter(Boolean).join(' · '); await audit(DB, req, me, null, 'nombre_incidente', d); n++; }
    return json({ ok: true, registrados: n });
  }

  /* --- academia: un estudiante reporta un error en una pregunta o un contenido --- */
  if (path === 'academia/reporte' && M === 'POST') {
    const b = await body(req); const txt = String(b.texto || '').trim().slice(0, 400); if (!txt) return err(400, 'Falta la descripción.');
    const hora = await DB.prepare("SELECT COUNT(*) n FROM registro WHERE actor_id = ? AND accion = 'reporte_contenido' AND ts > ?").bind(me.id, now() - 3600000).first();
    if ((hora.n || 0) >= 30) return err(429, 'Demasiados reportes en una hora.');
    await audit(DB, req, me, null, 'reporte_contenido', 'Academia #' + String(b.ruta || '').slice(0, 80) + ' · ' + txt);
    return json({ ok: true });
  }

  /* --- administración (permisos verificados aquí) --- */
  if (!path.startsWith('admin/')) return err(404, 'No encontrado.');
  if (me.rol === 'usuario') { await audit(DB, req, me, null, 'acceso_denegado', 'Intento de usar la administración: ' + path); return err(403, 'No tienes permisos de administración.'); }
  const need = p => can(me, p) ? null : err(403, 'No tienes permiso para esta acción.');
  const target = async id => { const u = await DB.prepare('SELECT * FROM usuarios WHERE id = ?').bind(+id).first(); return u; };
  // quién puede actuar sobre quién: nadie toca al principal salvo él mismo; solo el principal administra administradores
  const canTouch = t => t && t.rol !== 'principal' && (me.rol === 'principal' || t.rol === 'usuario');
  const denied = async (t, what) => { await audit(DB, req, me, t, 'acceso_denegado', what); return err(403, t && t.rol === 'principal' ? 'La cuenta del administrador principal está protegida.' : 'Solo el administrador principal puede administrar a otros administradores.'); };

  if (path === 'admin/resumen' && M === 'GET') {
    let x; if ((x = need('usuarios.ver'))) return x;
    const t = now();
    const all = (await DB.prepare('SELECT estado, suspendido_hasta, creado FROM usuarios').all()).results;
    const c = { total: all.length, activo: 0, pendiente: 0, suspendido: 0, bloqueado: 0, desactivado: 0, nuevos_7d: all.filter(u => t - u.creado < 7 * 86400000).length };
    for (const u of all) c[effStatus(u)]++;
    const online = await DB.prepare('SELECT COUNT(DISTINCT usuario_id) n FROM sesiones WHERE ultima_vista > ?').bind(t - 5 * 60000).first();
    const recientes = (await DB.prepare('SELECT usuario, nombre, ultimo_acceso FROM usuarios WHERE ultimo_acceso IS NOT NULL ORDER BY ultimo_acceso DESC LIMIT 8').all()).results;
    const actividad = can(me, 'registro.ver') ? (await DB.prepare('SELECT ts, actor, objetivo, accion, detalle FROM registro ORDER BY id DESC LIMIT 12').all()).results : [];
    const sol = (await DB.prepare("SELECT COUNT(*) n FROM solicitudes WHERE estado = 'pendiente'").first()).n;
    return json({ ok: true, conteo: c, conectados: online.n, recientes, actividad, solicitudes: sol, ajustes: S.settings });
  }
  if (path === 'admin/usuarios' && M === 'GET') {
    let x; if ((x = need('usuarios.ver'))) return x;
    const rows = (await DB.prepare('SELECT u.*, (SELECT COUNT(*) FROM sesiones s WHERE s.usuario_id = u.id) sesiones, (SELECT MAX(ultima_vista) FROM sesiones s WHERE s.usuario_id = u.id) visto FROM usuarios u ORDER BY u.usuario').all()).results;
    return json({ ok: true, usuarios: rows.map(u => Object.assign(publicUser(u), { sesiones: u.sesiones, conectado: !!u.visto && now() - u.visto < 5 * 60000 })) });
  }
  if (path === 'admin/usuarios' && M === 'POST') {
    let x; if ((x = need('usuarios.crear'))) return x;
    const b = await body(req); const usuario = normUser(b.usuario);
    if (!validUser(usuario)) return err(400, 'El nombre de usuario debe tener de 3 a 32 caracteres: letras sin acentos, números, punto, guion o guion bajo.');
    const rol = b.rol === 'admin' ? 'admin' : 'usuario';
    if (rol === 'admin' && me.rol !== 'principal') return denied(null, 'Intentó crear un administrador');
    if (await DB.prepare('SELECT id FROM usuarios WHERE usuario = ?').bind(usuario).first()) return err(409, 'Ese nombre de usuario ya existe.');
    const estado = b.estado === 'pendiente' ? 'pendiente' : 'activo';
    let clave = b.clave ? String(b.clave) : tempPassword(); if (b.clave) { const pp = pwProblem(clave); if (pp) return err(400, pp); }
    const perms = rol === 'admin' ? (Array.isArray(b.permisos) ? b.permisos.filter(p => ADMIN_PERMS.includes(p)) : ['usuarios.ver']) : [];
    const r = await DB.prepare('INSERT INTO usuarios (usuario, nombre, correo, notas, rol, permisos, modulos, estado, clave, cambiar_clave, creado, creado_por) VALUES (?,?,?,?,?,?,?,?,?,1,?,?)')
      .bind(usuario, String(b.nombre || '').slice(0, 80), String(b.correo || '').slice(0, 120), String(b.notas || '').slice(0, 500), rol, JSON.stringify(perms), Array.isArray(b.modulos) ? JSON.stringify(b.modulos) : null, estado, await hashPassword(clave), now(), me.id).run();
    const u = await target(r.meta.last_row_id);
    await audit(DB, req, me, u, 'cuenta_creada', `Rol ${rol}, estado ${estado}`);
    return json({ ok: true, usuario: publicUser(u, true), clave_temporal: clave });
  }
  let m;
  if ((m = path.match(/^admin\/usuarios\/(\d+)$/)) && M === 'GET') {
    let x; if ((x = need('usuarios.ver'))) return x;
    const u = await target(m[1]); if (!u) return err(404, 'Usuario no encontrado.');
    const ses = can(me, 'usuarios.sesiones') || me.rol === 'principal' ? (await DB.prepare('SELECT id, creada, ultima_vista, ultima_actividad, dispositivo, ip FROM sesiones WHERE usuario_id = ? ORDER BY ultima_vista DESC').bind(u.id).all()).results.map(s => ({ id: s.id.slice(0, 16), creada: s.creada, ultima_vista: s.ultima_vista, dispositivo: s.dispositivo, ip: s.ip })) : null;
    const reg = can(me, 'registro.ver') ? (await DB.prepare('SELECT ts, actor, accion, detalle FROM registro WHERE objetivo_id = ? OR actor_id = ? ORDER BY id DESC LIMIT 30').bind(u.id, u.id).all()).results : null;
    const datos = (await DB.prepare('SELECT COUNT(*) n, MAX(t) t FROM datos WHERE usuario_id = ?').bind(u.id).first());
    return json({ ok: true, usuario: publicUser(u, true), sesiones: ses, registro: reg, datos: { claves: datos.n, ultima: datos.t }, editable: canTouch(u), soy_principal: me.rol === 'principal' });
  }
  if ((m = path.match(/^admin\/usuarios\/(\d+)$/)) && M === 'PATCH') {
    const u = await target(m[1]); if (!u) return err(404, 'Usuario no encontrado.');
    if (!canTouch(u)) return denied(u, 'Intentó modificar la cuenta');
    const b = await body(req); const changes = []; const sets = []; const vals = [];
    const put = (col, v, label) => { sets.push(col + ' = ?'); vals.push(v); changes.push(label); };
    if ('nombre' in b || 'correo' in b || 'notas' in b) { let x; if ((x = need('usuarios.crear'))) return x; if ('nombre' in b) put('nombre', String(b.nombre).slice(0, 80), 'nombre'); if ('correo' in b) put('correo', String(b.correo).slice(0, 120), 'correo'); if ('notas' in b) put('notas', String(b.notas).slice(0, 500), 'notas'); }
    if ('estado' in b) {
      let x; if ((x = need('usuarios.estado'))) return x;
      if (!STATUSES.includes(b.estado)) return err(400, 'Estado no válido.');
      put('estado', b.estado, 'estado → ' + b.estado);
      let hasta = null;
      if (b.estado === 'suspendido') { hasta = b.hasta ? +new Date(b.hasta) : null; if (b.dias) hasta = now() + Math.max(1, Math.min(3650, +b.dias)) * 86400000; if (!hasta || hasta <= now()) return err(400, 'Indica hasta cuándo dura la suspensión.'); }
      put('suspendido_hasta', hasta, hasta ? 'hasta ' + new Date(hasta).toISOString() : 'sin plazo');
    }
    if ('rol' in b || 'permisos' in b || 'modulos' in b) {
      if (me.rol !== 'principal') return denied(u, 'Intentó modificar roles o permisos');
      if ('rol' in b) { if (!['admin', 'usuario'].includes(b.rol)) return err(400, 'Rol no válido.'); put('rol', b.rol, 'rol → ' + b.rol); if (b.rol === 'usuario') put('permisos', '[]', 'permisos vaciados'); }
      if ('permisos' in b && (b.rol || u.rol) === 'admin') put('permisos', JSON.stringify((b.permisos || []).filter(p => ADMIN_PERMS.includes(p))), 'permisos → ' + (b.permisos || []).join(', '));
      if ('modulos' in b) put('modulos', Array.isArray(b.modulos) ? JSON.stringify(b.modulos) : null, 'módulos → ' + (Array.isArray(b.modulos) ? b.modulos.join(', ') : 'todos'));
    }
    if (!sets.length) return err(400, 'No hay cambios.');
    vals.push(u.id); await DB.prepare('UPDATE usuarios SET ' + sets.join(', ') + ' WHERE id = ?').bind(...vals).run();
    if ('estado' in b && b.estado !== 'activo') await revokeAll(DB, u.id);
    if ('rol' in b && b.rol !== u.rol) await revokeAll(DB, u.id);
    const ACC = { activo: u.estado === 'bloqueado' ? 'desbloqueo' : 'activacion', bloqueado: 'bloqueo', suspendido: 'suspension', desactivado: 'desactivacion', pendiente: 'pendiente' };
    await audit(DB, req, me, u, 'estado' in b ? ACC[b.estado] : ('rol' in b || 'permisos' in b || 'modulos' in b) ? 'permisos_modificados' : 'cuenta_editada', changes.join('; '));
    return json({ ok: true, usuario: publicUser(await target(u.id), true) });
  }
  if ((m = path.match(/^admin\/usuarios\/(\d+)\/restablecer$/)) && M === 'POST') {
    let x; if ((x = need('usuarios.claves'))) return x;
    const u = await target(m[1]); if (!u) return err(404, 'Usuario no encontrado.'); if (!canTouch(u)) return denied(u, 'Intentó restablecer la contraseña');
    const clave = tempPassword();
    await DB.prepare('UPDATE usuarios SET clave = ?, cambiar_clave = 1, clave_cambiada = ? WHERE id = ?').bind(await hashPassword(clave), now(), u.id).run();
    await revokeAll(DB, u.id);
    const b = await body(req); if (b.solicitud) await DB.prepare("UPDATE solicitudes SET estado = 'atendida', atendida = ?, atendida_por = ? WHERE id = ?").bind(now(), me.id, +b.solicitud).run();
    await audit(DB, req, me, u, 'clave_restablecida', 'Contraseña temporal generada; sesiones cerradas');
    return json({ ok: true, clave_temporal: clave });
  }
  if ((m = path.match(/^admin\/usuarios\/(\d+)\/sesiones$/)) && M === 'DELETE') {
    let x; if ((x = need('usuarios.sesiones'))) return x;
    const u = await target(m[1]); if (!u) return err(404, 'Usuario no encontrado.'); if (!canTouch(u)) return denied(u, 'Intentó cerrar sesiones');
    const b = await body(req);
    if (b.sesion) { const r = await DB.prepare('DELETE FROM sesiones WHERE usuario_id = ? AND substr(id, 1, 16) = ?').bind(u.id, String(b.sesion).slice(0, 16)).run(); await audit(DB, req, me, u, 'cierre_remoto', 'Una sesión'); return json({ ok: true, cerradas: r.meta.changes }); }
    const r = await revokeAll(DB, u.id); await audit(DB, req, me, u, 'cierre_remoto', 'Todas las sesiones'); return json({ ok: true, cerradas: r.meta.changes });
  }
  if ((m = path.match(/^admin\/usuarios\/(\d+)$/)) && M === 'DELETE') {
    if (me.rol !== 'principal') return denied(null, 'Intentó eliminar una cuenta');
    const u = await target(m[1]); if (!u) return err(404, 'Usuario no encontrado.'); if (u.rol === 'principal') return denied(u, 'Intentó eliminar la cuenta principal');
    const b = await body(req); if (normUser(b.confirmar) !== u.usuario) return err(400, 'Para eliminar, escribe exactamente el nombre de usuario.');
    const stmts = [DB.prepare('DELETE FROM sesiones WHERE usuario_id = ?').bind(u.id), DB.prepare('DELETE FROM usuarios WHERE id = ?').bind(u.id)];
    if (b.borrar_datos) stmts.push(DB.prepare('DELETE FROM datos WHERE usuario_id = ?').bind(u.id));
    await DB.batch(stmts);
    await audit(DB, req, me, u, 'cuenta_eliminada', b.borrar_datos ? 'Con sus datos personales' : 'Datos personales conservados');
    return json({ ok: true });
  }
  if (path === 'admin/registro' && M === 'GET') {
    let x; if ((x = need('registro.ver'))) return x;
    const q = new URL(req.url).searchParams; const lim = Math.min(500, +q.get('limite') || 200); const acc = q.get('accion'); const usr = normUser(q.get('usuario') || '');
    let sql = 'SELECT ts, actor, objetivo, accion, detalle, ip FROM registro WHERE 1=1'; const v = [];
    if (acc) { sql += ' AND accion = ?'; v.push(acc); } if (usr) { sql += ' AND (actor = ? OR objetivo = ?)'; v.push(usr, usr); }
    sql += ' ORDER BY id DESC LIMIT ?'; v.push(lim);
    return json({ ok: true, registro: (await DB.prepare(sql).bind(...v).all()).results });
  }
  if (path === 'admin/solicitudes' && M === 'GET') {
    let x; if ((x = need('usuarios.claves'))) return x;
    return json({ ok: true, solicitudes: (await DB.prepare('SELECT s.id, s.ts, s.usuario, s.mensaje, s.estado, u.id usuario_id, u.nombre FROM solicitudes s LEFT JOIN usuarios u ON u.usuario = s.usuario ORDER BY s.id DESC LIMIT 100').all()).results });
  }
  if ((m = path.match(/^admin\/solicitudes\/(\d+)$/)) && M === 'PATCH') {
    let x; if ((x = need('usuarios.claves'))) return x;
    await DB.prepare("UPDATE solicitudes SET estado = 'descartada', atendida = ?, atendida_por = ? WHERE id = ?").bind(now(), me.id, +m[1]).run();
    return json({ ok: true });
  }
  if (path === 'admin/ajustes' && M === 'POST') {
    if (me.rol !== 'principal') return denied(null, 'Intentó cambiar los ajustes de seguridad');
    const b = await body(req); const ok = { idle_min: [15, 43200], session_days: [1, 90], max_fallos_usuario: [3, 20], ventana_min: [5, 120] };
    const stmts = []; for (const [k, [lo, hi]] of Object.entries(ok)) if (k in b) { const v = Math.round(+b[k]); if (!(v >= lo && v <= hi)) return err(400, `Valor fuera de rango para ${k}.`); stmts.push(DB.prepare('INSERT OR REPLACE INTO ajustes (clave, valor) VALUES (?, ?)').bind(k, String(v))); }
    if (stmts.length) await DB.batch(stmts);
    const LBL = { idle_min: 'inactividad (min)', session_days: 'duración de sesión (días)', max_fallos_usuario: 'intentos por usuario', ventana_min: 'espera (min)' };
    await audit(DB, req, me, null, 'ajustes_seguridad', Object.keys(ok).filter(k => k in b).map(k => LBL[k] + ': ' + Math.round(+b[k])).join(', '));
    return json({ ok: true, ajustes: await settings(DB) });
  }
  return err(404, 'No encontrado.');
}

/* ---------- entrada ---------- */
async function onRequest(ctx) {
  const { request: req, env, next } = ctx; const url = new URL(req.url); const p = url.pathname;
  if (!env.DB) return new Response('Falta configurar la base de datos (enlace D1 con el nombre DB) en Cloudflare Pages.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  try {
    await migrate(env.DB);
    if (p.startsWith('/api/')) return await api(ctx, p.slice(5).replace(/\/+$/, ''));
    if (p === '/acceso') return Response.redirect(url.origin + '/acceso/' + url.search, 301);
    if (p === '/acceso/' || p === '/acceso/index.html') return new Response(LOGIN_HTML, { headers: Object.assign({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'" }, SEC_HEADERS) });
    if (PUBLIC_FILES.has(p) || PUBLIC_PREFIX.some(x => p.startsWith(x))) return next();
    const S = await loadSession(env, req);
    if (S && !S.expired) {
      let res = await next();
      // /index.html: algunos alojamientos redirigen a «/»; se entrega la página directamente (el modo sin conexión la necesita sin redirección)
      if ([301, 302, 307, 308].includes(res.status) && p.endsWith('/index.html')) res = await next(new Request(url.origin + p.slice(0, -10), req));
      const r = new Response(res.body, res);
      r.headers.set('Cache-Control', /\.(html)$|\/$/.test(p) ? 'no-cache' : (r.headers.get('Cache-Control') || 'private, max-age=0, must-revalidate'));
      r.headers.set('Vary', 'Cookie'); for (const [k, v] of Object.entries(SEC_HEADERS)) if (k !== 'X-Frame-Options') r.headers.set(k, v);
      return r;
    }
    // sin sesión: las páginas van a la pantalla de acceso; los archivos responden 401
    const isPage = req.method === 'GET' && (p === '/' || p.endsWith('.html') || (req.headers.get('Accept') || '').includes('text/html'));
    const headers = { 'Cache-Control': 'no-store' }; if (S && S.expired) headers['Set-Cookie'] = CLEAR_COOKIE;
    if (isPage) return new Response(null, { status: 302, headers: Object.assign(headers, { Location: '/acceso/' + (S && S.expired ? '?motivo=' + encodeURIComponent(S.reason) : '') }) });
    return new Response('Acceso privado: inicia sesión en Beit Hatzirah.', { status: 401, headers: Object.assign(headers, { 'Content-Type': 'text/plain; charset=utf-8' }) });
  } catch (e) {
    return new Response('Error del servidor de acceso.', { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
  }
}

/* Cloudflare Pages en modo avanzado: este archivo recibe todas las peticiones; los archivos de la app
   se entregan con env.ASSETS solo cuando hay una sesión válida. */
export default {
  fetch(request, env, ctx) { return onRequest({ request, env, next: r => env.ASSETS.fetch(r || request), waitUntil: p => ctx.waitUntil(p) }); }
};
