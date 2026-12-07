# Beit Hatzirah privado: guía de puesta en marcha

Esta guía se sigue **una sola vez** y se puede hacer completa desde el iPhone, con Safari. Al terminar, Beit Hatzirah tendrá una nueva dirección (`https://…pages.dev`) a la que solo entran las personas que tú autorices.

Todo es gratuito. El plan gratuito de Cloudflare admite 100.000 peticiones al día, suficiente para un grupo privado de decenas de personas.

---

## Paso 1. Subir la versión 0.27.0 a GitHub

Sube los archivos de `actualizacion-0.27.0.zip` igual que en las versiones anteriores, entrando primero a cada carpeta y luego usando «⋯» → «Upload files»:

| Dónde | Archivos |
|---|---|
| Página principal del repositorio | `_worker.js`, `index.html`, `sw.js`, `LEEME.md`, `GUIA-acceso-privado.md` |
| `css` | `app.css` |
| `js` | `cuenta.js`, `usuarios.js`, `app.js`, `tiempos.js` |

Mientras sigas en GitHub Pages, la app funciona igual que antes, sin cuentas.

## Paso 2. Crear la cuenta de Cloudflare

Entra a **dash.cloudflare.com**, toca «Sign up» y crea una cuenta con tu correo. Confirma el correo que te envían.

## Paso 3. Crear la base de datos de usuarios

1. En el menú de Cloudflare abre **Storage & Databases → D1 SQL Database**.
2. Toca **Create database**.
3. Ponle de nombre `beit-hatzirah` y toca **Create**.

No hace falta crear tablas: el servidor las crea solo la primera vez.

## Paso 4. Crear el sitio en Cloudflare Pages

1. Abre **Workers & Pages → Create**. Elige la pestaña **Pages** y luego **Import an existing Git repository** (o «Connect to Git»).
2. Toca **Connect GitHub**, autoriza a Cloudflare y elige el repositorio **Beit-hatzirah**.
3. Configura el proyecto:
   - **Project name:** el que quieras, por ejemplo `beit-hatzirah`. Será tu dirección: `beit-hatzirah.pages.dev`.
   - **Production branch:** `main`.
   - **Framework preset:** `None`.
   - **Build command:** déjalo vacío.
   - **Build output directory:** `/` (o déjalo vacío si no te pide valor).
4. Toca **Save and Deploy** y espera a que diga «Success».

Si abres la dirección ahora, verás un mensaje de que falta la base de datos. Es normal: se resuelve en el paso 5.

## Paso 5. Conectar la base de datos y la clave de configuración

En el proyecto de Pages abre **Settings** (en algunas versiones del panel, las conexiones están en **Settings → Functions**):

1. En **Bindings**, toca **Add** → **D1 database**:
   - **Variable name:** `DB` (en mayúsculas, exactamente así).
   - **D1 database:** `beit-hatzirah`.
   - Guarda.
2. En **Variables and Secrets**, toca **Add**:
   - **Type:** `Secret`.
   - **Variable name:** `SETUP_TOKEN`.
   - **Value:** una clave larga que inventes, por ejemplo cuatro palabras y números (al menos 20 caracteres). No la compartas con nadie.
   - Guarda.
3. Ve a **Deployments**, toca los tres puntos del último despliegue y elige **Retry deployment**, para que tome estos cambios.

## Paso 6. Crear tu cuenta de administrador principal

1. Abre en Safari tu dirección `https://beit-hatzirah.pages.dev` (con el nombre que elegiste).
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

Si ya configuraste el servidor de avisos del versículo del día o el servidor de IA del Moreh, cambia en ellos la variable `ORIGEN` por tu nueva dirección `https://beit-hatzirah.pages.dev`.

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
