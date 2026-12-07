# Beit Hatzirah privado: guía de puesta en marcha

Esta guía se sigue **una sola vez** y se puede hacer completa desde el iPhone, con Safari. Usa Cloudflare Workers (el formato que ofrece hoy el panel); el mismo servidor también funciona en Cloudflare Pages. Al terminar, Beit Hatzirah tendrá una nueva dirección (`https://beit-hatzirah.….workers.dev`) a la que solo entran las personas que tú autorices.

Todo es gratuito. El plan gratuito de Cloudflare admite 100.000 peticiones al día, suficiente para un grupo privado de decenas de personas.

---

## Paso 1. Subir los archivos a GitHub

1. Sube los archivos de la versión 0.27.0 (ya hecho) y, en la página principal del repositorio, `_worker.js` y `wrangler.jsonc` de `actualizacion-0.27.1.zip`.
2. Crea el archivo `.assetsignore`, que empieza con punto y no se ve en la app Archivos del iPhone:
   - En la página principal del repositorio toca **«⋯» → «Create new file»** (o **Add file → Create new file**).
   - Nombre del archivo: `.assetsignore`
   - Contenido (una palabra por línea):

```
.git
.github
.wrangler
node_modules
_worker.js
wrangler.jsonc
.assetsignore
herramientas
```

   - Toca **Commit changes**.

Mientras sigas en GitHub Pages, la app funciona igual que antes, sin cuentas.

## Paso 2. Crear la cuenta de Cloudflare

Entra a **dash.cloudflare.com**, toca «Sign up» y crea una cuenta con tu correo. Confirma el correo que te envían.

## Paso 3. La base de datos de usuarios

No tienes que hacer nada: se crea sola en el primer despliegue, con el nombre `beit-hatzirah`. Si ya creaste una base D1 con ese nombre, se usa esa.

## Paso 4. Crear la aplicación en Cloudflare (conectada a GitHub)

Antes de este paso, el repositorio debe tener `_worker.js`, `wrangler.jsonc` y `.assetsignore` (ver paso 1). **No toques «Deploy» si faltan**: sin esos archivos, Cloudflare podría publicar la app sin protección.

1. Abre **Workers & Pages → Create application → From Git repository → Connect GitHub**, autoriza el repositorio **Beit-hatzirah**, elígelo y toca **Next**.
2. En «Set up your application»:
   - **Project name:** `beit-hatzirah`.
   - **Build command:** déjalo vacío.
   - **Deploy command:** `npx wrangler deploy` (ya viene escrito).
   - **Enable Preview builds:** puedes desactivarlo.
   - **Protect with Cloudflare Access:** déjalo desactivado; Beit Hatzirah tiene su propio inicio de sesión.
3. Toca **Deploy** y espera a que termine con éxito.

La dirección queda como `https://beit-hatzirah.TU-SUBDOMINIO.workers.dev` y aparece en la pantalla del proyecto. Si al abrirla ves un mensaje de que falta la base de datos, revisa que `wrangler.jsonc` esté en el repositorio.

## Paso 5. Agregar la clave de configuración

1. En el proyecto abre **Settings → Variables and Secrets → Add**:
   - **Type:** `Secret`.
   - **Variable name:** `SETUP_TOKEN`.
   - **Value:** una clave larga que inventes, por ejemplo cuatro palabras y números (al menos 20 caracteres). No la compartas con nadie.
2. Toca **Deploy** (o **Save and deploy**).

## Paso 6. Crear tu cuenta de administrador principal

1. Abre en Safari la dirección de tu proyecto (`https://beit-hatzirah.….workers.dev`).
2. Aparecerá **«Administrador principal — configuración inicial»**. Completa:
   - **Clave de configuración del servidor:** la `SETUP_TOKEN` del paso 5.
   - Tu nombre, tu nombre de usuario y una contraseña de al menos 12 caracteres (letras y números).
3. Toca **Crear administrador principal** e inicia sesión.

Esta configuración funciona **una sola vez**: después nadie más puede crear un administrador principal. Por seguridad, borra ahora `SETUP_TOKEN` en **Settings → Variables and Secrets**.

## Paso 7. Activar la verificación en dos pasos (muy recomendado)

1. En la app abre **Menú → Mi cuenta → Activar verificación en dos pasos**.
2. Toca **«Agregar a mi aplicación de códigos»**: el iPhone lo guarda en la app Contraseñas.
3. Escribe el código de 6 dígitos que aparece y toca **Confirmar**.
4. Guarda los 8 **códigos de recuperación** en un lugar seguro. Cada uno sirve una sola vez si pierdes el teléfono.

## Paso 8. Hacer privado el repositorio

Mientras el repositorio sea público, cualquiera puede descargar los archivos desde GitHub.

1. En GitHub abre el repositorio y luego **Settings → General**.
2. Al final de la página, en **Danger Zone**, toca **Change visibility → Make private** y confirma.

GitHub Pages deja de publicar la copia pública. Cloudflare sigue publicando la versión privada cada vez que subes archivos a GitHub, como hasta ahora.

## Paso 9. Instalar la app desde la nueva dirección

1. Borra el ícono antiguo de Beit Hatzirah de la pantalla de inicio.
2. Abre la nueva dirección en Safari, inicia sesión y toca **Compartir → Agregar a pantalla de inicio**.
3. Pide a cada persona autorizada que haga lo mismo.

Lo que tenían guardado en el teléfono (favoritos, notas, progreso) se sube a su cuenta la primera vez que inician sesión **en el mismo navegador**. Como la dirección cambia, los datos guardados con la dirección antigua no pasan solos.

## Paso 10. Servidores opcionales

Si ya configuraste el servidor de avisos del versículo del día o el servidor de IA del Moreh, cambia en ellos la variable `ORIGEN` por tu nueva dirección de Cloudflare.

---

# Cómo administrar a los usuarios

Abre **Menú → Administración de usuarios**.

- **Crear un usuario:** «+ Nuevo usuario» → nombre de usuario y nombre → «Crear usuario». La app muestra **una sola vez** una contraseña temporal. Entrégala en persona o por un medio seguro; al ingresar, la persona debe crear su propia contraseña. Si eliges «Pendiente de activación», no podrá entrar hasta que la actives.
- **Bloquear:** abre su ficha → «Bloquear». Pierde el acceso de inmediato, aunque tenga la app abierta. Sus datos se conservan.
- **Desbloquear o activar:** en su ficha → «Desbloquear» o «Activar».
- **Suspender por un tiempo:** «Suspender…» → elige 1 a 90 días o una fecha. Al terminar el plazo, la cuenta se reactiva sola.
- **Desactivar:** impide el acceso sin eliminar la cuenta.
- **Cerrar sesiones:** en su ficha ves cada dispositivo conectado; puedes cerrar uno o todos.
- **Olvidó su contraseña:** su solicitud aparece en «Solicitudes». Confirma su identidad por teléfono o en persona y toca «Contraseña temporal».
- **Roles y permisos (solo tú):** en su ficha → «Rol y permisos». Puedes nombrar administradores, elegir qué pueden hacer y limitar los módulos que ve cada usuario.
- **Eliminar una cuenta (solo tú):** al final de su ficha. Tienes que escribir su nombre de usuario para confirmar y puedes elegir si se borran o se conservan sus datos.
- **Registro:** quién entró, cuándo, intentos fallidos y todas las acciones de administración. Nunca muestra contraseñas.
- **Ajustes:** tiempo de inactividad antes de cerrar la sesión (por defecto, 1 día), duración máxima de una sesión (30 días) e intentos fallidos permitidos (5, con 15 minutos de espera).

## Límites que conviene conocer

- Una persona bloqueada que tenga la app abierta **sin conexión** puede seguir viendo lo que ya estaba guardado en su teléfono hasta que vuelva a conectarse (como máximo 7 días). Al conectarse, la app se cierra y se borra la copia guardada.
- La recuperación de contraseña la resuelve el administrador; no se envían correos.
- Si pierdes el acceso a tu cuenta principal y a tus códigos de recuperación, la única salida es borrar la verificación en dos pasos desde la base de datos D1 en Cloudflare (en la consola de D1: `UPDATE usuarios SET totp = NULL WHERE rol = 'principal';`).
