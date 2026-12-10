# Beit Hatzirah — בית הצרעה
Biblioteca digital de las Sagradas Escrituras en hebreo y español.

Proyecto y dirección de contenido: **Moreh Gabriel ben Eliyah**
Autoridad rabínica: **Rab Eliyah ben Eleazar**

Versión 0.27.0. Incluye el módulo «Yo aprendo hebreo con la Torá».

---

## 1. Qué contiene esta carpeta

```
index.html              Página principal de la app
manifest.webmanifest    Datos de instalación (nombre, iconos, colores)
sw.js                   Service Worker: funcionamiento sin conexión
capacitor.config.json   Preparación para APK Android y app iOS
css/app.css             Diseño visual (modo claro y oscuro)
js/books.js             Índice de los 66 libros y sus nombres
js/app.js               Lógica de la aplicación (Biblia, parashiot, calendario, etc.)
js/aprender.js          Módulo «Yo aprendo hebreo con la Torá» (juegos, niveles, repaso)
data/aprender.json      Contenido del curso: 15 mundos + 12 temáticos, 68 unidades, 374 elementos
js/pealim.js            PEALIM: buscador y analizador de verbos
js/audio.js             AUDIO LIBRO: lectura en voz alta sincronizada
js/besora.js            BESORÁ: evangelización, apologética y raíces hebreas
js/tefilot.js           TEFILOT: sidur digital
data/tefilot.json       Textos de las tefilot (hebreo, transliteración, traducción, fuente y estado)
data/besora.json        Contenido de Besorá (temas, profecías, raíces, fiestas, preguntas, simulador)
data/audio/indice.json  Lista de grabaciones reales (vacía por ahora)
data/pealim/            1.534 verbos bíblicos con todas sus formas atestiguadas
data/morph/             Análisis de cada palabra del Tanaj (por libro)
data/lexico.json        Léxico hebreo (8.638 entradas) con significados en español
data/lemas.json         Dónde aparece cada palabra
data/h2e.json           Correspondencia de versículos hebreo ↔ español
data/b/*.json           Un archivo por libro: [español RV1909, hebreo, numeración hebrea si difiere]
data/es/pdt/*.json      Palabra de Dios para ti (un archivo por libro)
data/es/blm/*.json      Biblia Libre para el Mundo (un archivo por libro)
data/parashiot.json     Las 54 parashiot: lecturas, aliyot, haftarot y estudio
data/calendario.json    Parashá de cada Shabat (Israel y diáspora) y fechas de moedim 2025-2036
data/mensajes.json      Mensajes diarios (se pueden editar sin tocar el código)
data/moedim.json        Contenido de las fiestas bíblicas
data/vocabulario.json   Vocabulario hebreo
data/estudios.json      Publicaciones, categorías y futuros estudios temáticos
img/, icons/            Logotipo oficial (logo.png original recortado; logo.webp y logo-sm.webp optimizados) e íconos de la app (192, 512, 1024, enmascarable, Apple y favicon)
fonts/                  Tipografías (Noto Serif Hebrew y Spectral, licencia OFL)
```

No necesita instalar nada ni compilar: son archivos estáticos.

## 2. Publicar gratis en internet (GitHub Pages)

1. Crea una cuenta gratuita en https://github.com
2. Crea un repositorio nuevo, por ejemplo `beit-hatzirah`, marcado como público.
3. Toca "Add file" → "Upload files" y arrastra **todo el contenido** de esta carpeta (no la carpeta en sí: `index.html` debe quedar en la raíz).
4. Ve a Settings → Pages. En "Branch" elige `main` y la carpeta `/ (root)`. Guarda.
5. En unos minutos la app estará en `https://TU-USUARIO.github.io/beit-hatzirah/`

Alternativa: Cloudflare Pages (arrastrar la carpeta en "Upload assets").
Verifica las condiciones vigentes de cada servicio; hoy ambos tienen planes gratuitos.

**Importante:** el modo sin conexión y la instalación como app solo funcionan desde una dirección `https://` (GitHub Pages y Cloudflare la dan automáticamente). Al abrir `index.html` directamente desde el teléfono o la computadora, la app no carga los libros.

## 3. Instalar en el teléfono

**Android (Chrome):** abre la dirección de la app → menú ⋮ → "Instalar aplicación" o "Agregar a pantalla principal". También aparece el botón "Instalar" en Configuración.

**iPhone (Safari):** abre la dirección en Safari → botón Compartir → "Agregar a pantalla de inicio". En iPhone debe hacerse desde Safari.

Para leer sin internet: Menú → Configuración → "Leer sin conexión" → Guardar (descarga los 66 libros, unos 9 MB). Las secciones y los libros que ya abriste también quedan guardados.

## 4. Actualizar contenido sin tocar el código

- **Mensajes diarios:** edita `data/mensajes.json`. Cada mensaje tiene `titulo`, `ref` (por ejemplo `"DEU 31:8"`), `reflexion`, `ensenanza`, `pregunta` y `cierre`. El texto del versículo se toma automáticamente de la Biblia, así nunca se escribe a mano.
- **Publicaciones del inicio:** `data/estudios.json` → `publicaciones`.
- **Vocabulario:** `data/vocabulario.json`.
- **Estudios de parashiot:** `data/parashiot.json` (campos `res`, `per`, `temas`).

Después de publicar cambios en el código, sube el número `VERSION` en `sw.js` (por ejemplo `bh-0.2.1`) para que los teléfonos descarguen la nueva versión. Si cambias los textos bíblicos (`data/b` o `data/es`), cambia también `LIBROS` (por ejemplo `bh-libros-3`).

Códigos de libros: GEN EXO LEV NUM DEU JOS JDG 1SA 2SA 1KI 2KI ISA JER EZK HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL PSA PRO JOB SNG RUT LAM ECC EST DAN EZR NEH 1CH 2CH MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV.

## 5. Generar el APK de Android (Capacitor)

Necesitas una computadora con Node.js (gratis) y Android Studio (gratis).

```bash
mkdir beit-hatzirah-app && cd beit-hatzirah-app
npm init -y
npm install @capacitor/core @capacitor/cli @capacitor/android
# copia aquí capacitor.config.json y crea la carpeta www con TODO el contenido de esta carpeta
npx cap add android
npx cap sync
npx cap open android
```

En Android Studio: Build → Build Bundle(s)/APK(s) → Build APK(s). El APK queda en `android/app/build/outputs/apk/`. Ese archivo se puede compartir e instalar directamente (el teléfono pedirá permitir "orígenes desconocidos").

Alternativa sin programar: https://www.pwabuilder.com — pega la dirección https de la app y descarga el paquete de Android.

## 6. Publicar en tiendas: requisitos y costos

Una PWA instalada **no es lo mismo** que una app publicada en Google Play o App Store.

- **Google Play:** requiere una cuenta de desarrollador de Google Play (pago único, hoy 25 USD), política de privacidad publicada y cumplir sus revisiones.
- **App Store (iPhone):** requiere el Apple Developer Program (hoy 99 USD por año), una Mac con Xcode y pasar la revisión de Apple. Con Capacitor: `npm install @capacitor/ios`, `npx cap add ios`, `npx cap open ios`.

Verifica los precios y condiciones vigentes antes de empezar; pueden cambiar. Sin publicar en tiendas, la PWA sigue siendo gratuita para toda la comunidad.

## 7. Fuentes y licencias

- Tanaj en hebreo: Westminster Leningrad Codex (Códice de Leningrado), dominio público.
- Español, a elección del lector (la predeterminada es Palabra de Dios para ti):
  - Palabra de Dios para ti © 2020 Asociación Bíblica Latinoamericana, licencia Creative Commons CC BY-SA 4.0. Obliga a citar la fuente y a compartir las adaptaciones (como la de nombres) con la misma licencia; la app lo indica en Acerca de.
  - Biblia Libre para el Mundo, de David Williams y Michael Paul Johnson, CC0 (dominio público). Es un borrador en revisión: faltan Ezequiel 5:17 y 10:13–22, y Ezequiel 5:16 y 10:12 están incompletos; la app lo indica.
  - Reina-Valera 1909, dominio público.
- La Reina-Valera 1960 no se incluye porque tiene derechos de autor de las Sociedades Bíblicas Unidas.
- Brit Hadashá en hebreo: traducción de Franz Delitzsch, texto sin vocales, tomado del corpus de eBible.org (BibleNLP/ebible), que lo publica como dominio público. En algunos pasajes la fuente une o divide versículos de otra manera; la app lo indica junto a la referencia. En 2 Corintios 13:13 y en la última frase de Hechos 19:40 la fuente no trae texto hebreo, y así se indica.
- Parashiot, aliyot, haftarot y fechas: calendario hebreo tradicional, generados con Hebcal.
- Correspondencia de versículos hebreo/español: tabla de versificación estándar (inglesa/original).
- Tipografías: Noto Serif Hebrew y Spectral, SIL Open Font License.

## 9. Estado del proyecto

| Etapa | Estado |
|---|---|
| 1. Estructura, diseño, PWA | Completa |
| 2. Biblia (Tanaj y Brit Hadashá en hebreo y español), búsqueda, favoritos | Completa |
| 3. Parashiot | 54 con resumen, personajes, temas, lectura, aliyot y haftará. Faltan los estudios completos de 24 apartados |
| 4. Estudios y mensaje diario | Mensaje diario funcionando (18 mensajes). Estudios temáticos pendientes |
| 5. Calendario y vocabulario | Calendario 2025-2036 y 26 palabras funcionando |
| 6. Pruebas en dispositivos reales | Pendiente: probar en Android e iPhone reales tras publicar |

## 10. Módulo «Yo aprendo hebreo con la Torá» (אֲנִי לוֹמֵד עִבְרִית עִם הַתּוֹרָה)

Está en la pestaña **Aprender** de la barra inferior.

**Recorrido:** 12 mundos y 49 unidades. Mundo 1: el Alef Bet (22 letras, letras finales, el punto que cambia el sonido y letras parecidas). Mundo 2: las vocalizaciones. Mundos 3 a 8: vocabulario (primeras palabras, la creación, la familia, la naturaleza, verbos y vocabulario de la Torá). Mundo 9: frases bíblicas. Mundo 10: lectura de Bereshit 1:1–5 palabra por palabra. Mundo 11: gramática (prefijos, número, pronombres, sufijos, raíces y vav consecutiva). Mundo 12: análisis del Shemá, de la bendición sacerdotal y de Bereshit 1:1.

**Juegos:** asocia imagen y palabra, selecciona la imagen, relaciona las parejas, construye la palabra (tocando o arrastrando), completa la palabra, escucha y selecciona, reconoce la letra y su sonido, memoria, ordena la frase o el versículo, traduce, detecta el error y contrarreloj de 60 segundos.

**Progreso:** XP y niveles, racha diaria, 5 corazones por lección (se pueden recuperar con monedas o repitiendo la lección gratis), monedas, protector de racha, 13 insignias, examen por unidad (80 % para desbloquear la siguiente), prueba de nivel y elección del punto de partida.

**Repaso inteligente:** cada respuesta actualiza el nivel de dominio de la palabra (cajas de Leitner: 0, 1, 3, 7, 14, 30 y 60 días). Las que se fallan vuelven a los 10 minutos. La sección «Mis palabras por repasar» muestra hebreo, transliteración, significado, audio, dominio y próximo repaso.

**Conexión con la Torá:** cada palabra tiene un versículo verificado donde aparece. «Hebreo de la parashá» busca en el texto hebreo de la parashá de la semana qué palabras del curso aparecen, cuántas veces y dónde, y permite practicarlas.

**Audio:** usa la voz en hebreo del propio teléfono (síntesis de voz, pronunciación israelí moderna), con opción lenta. No es una grabación del hebreo antiguo, y la app lo aclara. Si el teléfono no tiene voz en hebreo, los ejercicios de escuchar se ocultan:
- iPhone: Ajustes → Accesibilidad → Contenido leído → Voces → Hebreo.
- Android: Ajustes → Sistema → Idioma → Texto a voz → instalar datos de voz en hebreo.

**Verificación del contenido:** todas las palabras con referencia se comprobaron automáticamente contra el texto hebreo del versículo citado; las frases y versículos de los mundos 9, 10 y 12 se toman directamente del Códice de Leningrado (sin signos de cantilación).

**Agregar unidades:** edita `data/aprender.json`. Cada unidad tiene `id`, `name`, `type` (letters, vowels, read, words, phrases, reading, grammar, analysis), `intro` e `items` (`id`, `he`, `tr`, `es`, y opcionalmente `em` para la imagen y `ref` para el versículo).

**Pendiente:** grabaciones de audio reales, ilustraciones propias (hoy se usan emojis del teléfono), más unidades intermedias y avanzadas, y vocabulario de cada parashá con formas verbales conjugadas.

## 11. Novedades de la versión 0.4

**Alef-Bet revisado.** Cada letra tiene nombre, otros nombres usados (Beit, Gimel, Tzadik, Qof…), sonido explicado, forma final cuando la tiene, una palabra de ejemplo de la Torá con su versículo, audio y un ejercicio para trazarla con el dedo. Se explica que Kaf suena k o j (kh) y que su nombre no es la letra J; que Pe/Emunah suena p o f; y que Shin y Sin son la misma letra con distinto punto.

**Curso reorganizado.** 15 mundos principales (Alef-Bet, letras finales, niqqud, sílabas, lectura, primer vocabulario, sustantivos y adjetivos, verbos y conjugaciones, raíces, construcción de frases, expresiones bíblicas, fragmentos de la Torá, comprensión de versículos, intermedio y avanzado) y 12 mundos temáticos (creación, naturaleza, animales, familia, acciones, lugares, tiempo, pacto, mandamientos, Shabat, moedim y vida espiritual). Las unidades de conjugación usan formas que aparecen tal cual en la Biblia. Nuevos: desafío diario, metas semanales, práctica libre sin corazones, trazado de letras y animaciones.

**PEALIM (Menú → PEALIM).** Busca verbos por hebreo (también formas conjugadas, como וַיִּשְׁמְרוּ), transliteración, español o raíz. Cada ficha muestra raíz, binyanim, conjugaciones por binyan y tiempo (solo las formas atestiguadas en el Tanaj, con su versículo), palabras de la misma raíz, ejemplos bíblicos, audio y práctica. Incluye la sección «Los siete binyanim» y listas de favoritos, aprendidos y verbos con errores.

**Versículos con colores y notas.** Al tocar un versículo: siete colores para destacarlo, «Agregar nota» y «Analizar las palabras hebreas». En Guardados → Destacados (filtro por color) y Guardados → Notas (búsqueda, filtro por libro y orden).

**Integración.** El análisis de cada palabra del Tanaj lleva a PEALIM o a la ficha de la palabra, y permite guardarla en «Mis palabras por repasar». Cada parashá tiene «Hebreo de esta parashá» con sus 15 palabras más presentes.

**Fuentes de datos lingüísticos:** Open Scriptures Hebrew Bible (morfología, CC BY 4.0) y léxico de Strong (dominio público). Los significados en español de 508 palabras (los 250 verbos más frecuentes y las palabras más comunes) los redactó Beit Hatzirah; cubren el 72 % de las palabras del texto hebreo.

**Pendiente:** significado en español para el resto del léxico, ilustraciones propias y grabaciones de audio.

## 12. Audio libro (ספר שמע)

Pestaña **Audio** de la barra inferior, botón 🎧 en cada capítulo de la Biblia y tarjeta «Continuar escuchando» en el inicio.

**Qué hace:** selección de Tanaj o Brit Hadashá, libro, capítulo y pasuq; lectura en español, en hebreo o en ambos (cada pasuq en hebreo y luego en español); texto visible en hebreo, español o ambos; el pasuq que se escucha se resalta y la pantalla lo sigue; tocar un pasuq empieza la lectura desde allí. Reproductor con reproducir/pausar, pasuq anterior y siguiente, barra de progreso (tocándola se salta a esa parte), tiempo transcurrido y total, velocidad 0.75x a 1.5x, volumen, repetir pasuq, repetir capítulo, modo «Solo este pasuq», paso automático al capítulo siguiente, favoritos y reanudación desde el último punto.

**De dónde sale la voz:** por ahora, de la voz del propio teléfono (síntesis de voz), leyendo el texto bíblico: el español de la traducción elegida y el hebreo original con nikud. No se usa una voz española para el hebreo ni transliteraciones. El Nombre יהוה se lee «Adonay» (o «Elohim» cuando lleva esas vocales). La voz hebrea tiene pronunciación israelí moderna; no es la lectura cantada con te’amim. Si el teléfono no tiene voz en un idioma, la app lo avisa y no reproduce nada. Con voces sintéticas el tiempo es aproximado (≈) y, en iPhone, la lectura puede detenerse con la pantalla bloqueada.

**Agregar grabaciones reales:** sube archivos de audio por capítulo (por ejemplo `data/audio/he/GEN-1.mp3`) y regístralos en `data/audio/indice.json` con el segundo en que empieza cada pasuq:

```json
{ "he": { "GEN-1": { "src": "data/audio/he/GEN-1.mp3", "t": [0, 6.2, 14.8] } },
  "es": { "GEN-1": { "src": "data/audio/es/GEN-1.mp3", "t": [0, 4.1, 9.5] } } }
```

La app usará la grabación en ese capítulo, con tiempo exacto y la misma sincronización por pasuq. Las grabaciones deben tener derechos de uso (por ejemplo, grabadas por la comunidad).

**Voz neuronal masculina (como la de ChatGPT):** el programa `herramientas/generar_audio.py` genera un MP3 por pasuq con la voz de OpenAI y lo registra en `data/audio/indice.json` con este formato: `{"he": {"GEN-1": {"voz": "…", "v": [{"s": "data/audio/he/GEN/1/1.mp3", "d": 5.2}, …]}}}`. Instrucciones completas en `herramientas/COMO_GENERAR_EL_AUDIO.md`.

## 13. Besorá (בְּשׂוֹרָה): evangelización, apologética y raíces hebreas

Menú → Besorá, o la tarjeta del inicio.

- **¿Con quién voy a conversar?** 35 temas: judío tradicional o secular (15), Testigos (Watch Tower) (6), evangélico (6), católico (4) y ateo o agnóstico (4). Cada tema tiene respuesta breve, desarrollo bíblico, los textos (hebreo y español, tomados del texto de la app), palabras hebreas, las distintas interpretaciones con sus textos, preguntas que pueden surgir, una respuesta respetuosa y preguntas para continuar.
- **Profecías del Mashíaj:** 28 profecías en dos columnas (Tanaj y Escrituras apostólicas), organizadas por tema, con un indicador que distingue cumplimiento explícito, interpretación mesiánica, tipología, cumplimiento parcial y expectativa futura.
- **Shabat y fiestas bíblicas:** las ocho fiestas de Levítico 23 con su mandato, historia, celebración, significado espiritual y relación mesiánica (presentada como interpretación), y «¿Por qué estudiar las fiestas?».
- **Raíces hebreas:** 14 conceptos con pronunciación (audio), raíz, primera aparición en el Tanaj (calculada sobre el texto hebreo), pasajes, aplicación y relación con el Mashíaj. Se aclara cuando un término es posterior a la Biblia (Shejiná, kedushá).
- **El misterio del Alef-Tav:** función gramatical de אֵת, su lectura simbólica mesiánica, y la distinción clara entre ambas.
- **Preguntas difíciles:** 15 preguntas con los siete apartados pedidos.
- **Simulador:** 10 escenarios en tres niveles; el usuario escribe su respuesta y recibe una evaluación automática orientativa (referencias, contexto, términos hebreos, claridad y respeto) y una respuesta modelo.
- **Evangelización rápida:** persona y pregunta → respuesta preparada con texto hebreo, traducción, contexto, interpretaciones y respuesta respetuosa, con audio.

Incluye buscador, favoritos, historial y progreso. Todas las referencias se verifican automáticamente al generar `data/besora.json`.

**Pendiente:** los temas restantes de la lista original (por ejemplo, el Reino de Elohim y la resurrección para Testigos (Watch Tower), la oración para católicos, el origen de la creación para ateos) y más escenarios para el simulador. El contenido debe ser revisado por la autoridad rabínica y la dirección de contenido.

## 14. Tefilot (תְּפִלּוֹת): sidur digital

Menú → Tefilot, la tarjeta del inicio, o «Tefilot de Shabat» en cada parashá.

**Primera etapa (38 tefilot):** diarias (Modé Aní, Netilat Yadáyim, Asher Yatzar, Elohai Neshamá, Birkot HaShajar, Tefilat HaDérej, Hashkivénu, Adón Olam, Aleinu); Shemá (versículo, tres secciones completas, Vehavtá, Vayómer); bendiciones de alimentos (Hamotzí, Mezonot, Hagafen, HaEtz, HaAdamá, Shehakol, Al Hamijiá, Boré Nefashot, Birkat HaMazón) con la guía «¿Qué bendición digo?»; Shabat (velas, Shalom Aleijem, Éshet Jáyil, Kidush de la noche y del día, Hamotzí con dos panes, agregados de Birkat HaMazón, Havdalá); estudio de Torá (Birkot HaTorá, Birkat Kohanim, bendiciones de la aliyá, Gal einai); momentos especiales (Mi Sheberaj por los enfermos, Shehejeyanu, HaTov VehaMetiv, Birkat HaGomel).

**Cada tefilá** muestra nombre en hebreo y español, texto hebreo con nikud en letra grande, transliteración, traducción, explicación, momento, instrucciones, fuente y estado. Se puede mostrar u ocultar cada columna, cambiar el tamaño de letra, usar «Lectura cómoda», escuchar (todo o desde un párrafo, lento, repetir párrafo, en hebreo o español, con el párrafo resaltado), marcar como favorita o aprendida, agregar una nota, copiar el hebreo, la transliteración o la traducción por separado y compartir por WhatsApp. «Estudiar palabras» permite tocar una palabra para ver su significado, ir a PEALIM o guardarla para repasar. Hay buscador (nombre en español o hebreo, palabra, categoría, momento, festividad; tolera distintas transliteraciones), favoritas, más usadas e historial.

**Estado de los textos (importante):**
- *Texto bíblico* (verde): partes tomadas del Códice de Leningrado de la app (Shemá, Éshet Jáyil, Vayejulú, Kidush del día, Birkat Kohanim, Salmos). Las frases litúrgicas añadidas se marcan como «Texto litúrgico».
- *Dominio público* (azul): Havdalá y Birkat HaMazón, de una fuente CC0 (github.com/marcstober/siddur-text), con erratas evidentes corregidas. La Birkat HaMazón es la versión breve (zimún y cuatro bendiciones, sin los Harajamán).
- *Por verificar* (naranja): transcripciones del nusaj tradicional Ashkenaz hechas por Beit Hatzirah, porque no hubo acceso a un sidur con licencia abierta. Deben compararse con un sidur impreso. Cuando la autoridad rabínica las revise, se marcan como verificadas cambiando `"verificado": false` por `"verificado": true` en `data/tefilot.json`.

**Audio:** voz sintética del dispositivo, indicada como tal. No se presenta como grabación de pronunciación tradicional. Se puede reemplazar por grabaciones verificadas en una próxima etapa.

**Próximas etapas:** tefilot personales y familiares (composiciones devocionales identificadas como tales), versión completa de Birkat HaMazón, más cánticos de Shabat (Lejá Dodí, etc.) y variantes sefaradíes completas.

## 15. Identidad visual (versión 0.8)

El logotipo oficial es el archivo entregado por Beit Hatzirah (fondo transparente). Solo se recortó el margen vacío y se redujo de tamaño: no se modificó el dibujo, los colores ni las proporciones. Como es plateado con contornos oscuros sobre fondo transparente, se ve bien tanto en modo claro como en modo oscuro sin versiones alteradas.

Aparece en: pantalla de bienvenida, encabezado de todas las pantallas (en el lector se oculta para dar espacio al título), inicio, menú, pantallas de carga, Audio libro, Estudios, Parashiot, Aprender hebreo, PEALIM, Besorá, Tefilot y la imagen para compartir versículos. Los íconos de la app usan el logo sobre fondo negro #111111 (paleta oficial); el ícono enmascarable deja el margen de seguridad para Android.

## 16. Actualización maestra (versión 0.9)

**Identidad.** Inicio renovado con logo, lema y créditos («Pertenece a Ha’roeh Eliyah ben Eleazar · Desarrollado por Moreh Gabriel ben Eliyah»), cuadrícula de módulos con íconos propios y «Continuar leyendo / escuchando». «Acerca de» con lema, créditos, quiénes somos, misión, visión y propósito educativo.

**Nombres divinos (YAH).** En español, el Nombre se presenta como YAH en las cuatro traducciones y en todo el contenido: todas las formas tradicionales del Nombre de las traducciones → YAH; «Señor» + el Nombre → Adonay YAH; el Nombre + «de los ejércitos» → YAH Tzevaot; JAH/Jah/YA → YAH; Aleluya → AleluYAH; Jesús/Jesu → Yahshúa. El hebreo original nunca se modifica. La palabra hebrea אֲדֹנָי (Adonai, «Señor») se conserva como Adonay, y la organización se nombra «Testigos (Watch Tower)». La voz lee el Nombre como «YAH». El generador de audio usa las mismas reglas.

**Diccionario bíblico** (Menú → Diccionario): ficha de 8.638 palabras (hebreo, transliteración, pronunciación, significado, categoría, género, raíz, familia de palabras, frecuencia, primera aparición verificada, gematría, ejemplos y explicación cuando existe); explorador de 1.472 raíces (índice BDB); 21 nombres y títulos divinos; diccionario temático; 10 expresiones idiomáticas; lugares y personajes; concordancia completa calculada sobre el texto hebreo; flashcards; favoritos e historial; buscador por hebreo, español, transliteración, raíz o número.

**Gematría:** calculadora con teclado hebreo en pantalla, desglose letra por letra, Mispar Hejrejí, Gadol, Katán, Sidurí y reducción, palabras del Tanaj con el mismo valor, tabla de valores y aclaración de que no es prueba de doctrina. El valor numérico aparece también en el análisis de palabras y en las letras del curso.

**Biblia:** Reina-Valera 1865 (dominio público) como cuarta traducción; «Comparar versiones» y «Referencias cruzadas» (OpenBible.info, CC BY) en cada versículo; el análisis de palabras enlaza al diccionario, PEALIM y la concordancia.

**Tefilot:** 55 tefilot. Nuevas categorías: Tehilim (Salmos 23, 121, 150), Fiestas (Salmo 117 y bendiciones de las fiestas), Agradecimiento (Salmo 100, Salmo 136), Arrepentimiento (Salmo 51, Hoshea 14) y nueve oraciones personales y familiares marcadas como «Composición devocional». Filtros por momento del día.

**Búsqueda global:** botón de lupa del inicio; busca a la vez en la Biblia, el diccionario, Tefilot, Besorá, Parashiot, el curso, PEALIM y el calendario.

**Pendiente (próximas etapas):** estudios completos por parashá, libro, personaje y tema (con objetivos, desarrollo y preguntas); ampliación de Besorá (Reino de Elohim, resurrección y demás temas faltantes); nuevos minijuegos y niveles del curso (ranking personal, desafíos semanales nuevos, animación del trazado); Brit Hadashá en hebreo con nikud (no se encontró una edición con licencia abierta accesible; la de Delitzsch disponible no tiene vocales); grabaciones de audio verificadas; asistente de inteligencia artificial (la app no tiene IA integrada: requeriría un servicio externo con costo).

## 17. Ajuste global de contenido (versión 0.9.1)

**Sin contenido de idioma griego.** Se eliminaron el texto griego del Brit Hadashá (y su carpeta de datos), la opción de mostrarlo, la línea griega en «Comparar versiones», la sección «Hebreo y griego» del diccionario y sus datos, las referencias a términos griegos en las fichas y los análisis basados en palabras griegas dentro de Besorá (se reescribieron desde el texto y el trasfondo hebreo). Se conservan todos los libros y versículos del Brit Hadashá en español y en hebreo. Las menciones a la Septuaginta se mantienen solo como dato histórico sobre el texto del Tanaj (Salmo 22:16 e Isaías 7:14), sin términos griegos.

**Vav = V.** La letra ו se enseña y translitera siempre como V: se quitó «antigua w» del curso, las transliteraciones del léxico y de PEALIM se convirtieron a la forma de Beit Hatzirah (sin W), y los nombres de las formas verbales se escriben «vayiqtol» y «veqatal».

## 18. La avispa y el estudio de imágenes (versión 0.10)

**La avispa de Beit Hatzirah.** Ilustración vectorial propia (cintura fina, franjas amarillas y negras, ojos expresivos, alas translúcidas). Acompaña solo el curso «Yo aprendo hebreo con la Torá»:
- vuela al entrar al curso y saluda;
- en las lecciones se ubica en el encabezado, junto a la barra de progreso, y sus mensajes aparecen dentro de la tarjeta o de la barra de respuesta, sin tapar el contenido;
- señala cada letra nueva, mueve las alas al escuchar una pronunciación, celebra los aciertos con un giro, anima con un gesto amable ante un error, felicita las rachas (3, 5, 10… aciertos seguidos) y hace una celebración especial al terminar una lección, aprobar una unidad o subir de nivel;
- al tocarla da un consejo de pronunciación, escritura o vocabulario.

Las expresiones hebreas de sus mensajes llevan traducción: Shalom (paz), Kol hakavod (muy bien hecho), Yofí (qué bien), Jazak (sé fuerte), Todá (gracias). Se desactiva en Configuración → «La avispa en el curso de hebreo», y no se anima si el teléfono tiene activado «reducir movimiento».

**Estudio de imágenes de versículos.** Al tocar un versículo → «Imagen para compartir», o desde el Mensaje diario. Seis estilos (Minimalista, Inspiración bíblica, Hebreo original, Pergamino, Cinematográfico, Moderno), seis paisajes (amanecer, desierto, montañas, olivos, mar de Galilea, cielo estrellado), tres formatos (1:1, 4:5, 9:16) e idioma (español, hebreo o ambos). Los fondos son ilustraciones pintadas por la app; el texto se compone después con tipografía real, sin modificar el versículo y con la configuración de nombres (YAH). El estilo «Hebreo original» incluye transliteración automática con las reglas de Beit Hatzirah (ו = v), que conviene revisar antes de compartir. En el Brit Hadashá, el hebreo es la traducción de Delitzsch, sin vocales. Botones «Compartir» (cuando el teléfono lo permite) y «Descargar».

## 19. La avispa oficial, inspirada en el emblema (versión 0.11)

**Diseño.** La avispa anterior, de estilo caricaturesco, se reemplazó por una ilustración vectorial inspirada en la avispa del emblema: acabado metálico (plata, acero, grafito), cintura fina, abdomen afilado con bandas, tórax robusto con textura, ojo compuesto oscuro, mandíbulas, antenas segmentadas y alas con nervaduras. El logo oficial no se modificó.

**Sistema gráfico (js/avispa-arte.js).** Una sola anatomía y cuatro versiones: principal (detallada, con luces y sombras), simplificada (espacios pequeños, pantallas de carga, mensajes), monocromática (usa el color del texto: sirve sobre fondos claros u oscuros) e insignia (en un anillo metálico, para logros).

**Animaciones.** Vuelo suave (llegada), vuelo estacionario, aterrizaje, observación (leve giro de cabeza), celebración (vuelo circular y regreso), enseñanza (se inclina hacia la letra) y espera (casi inmóvil). Sin rebotes ni gestos infantiles.

**Presencia por contexto.**
- Inicio: pequeña, en vuelo estacionario junto al Mensaje diario.
- Curso de hebreo: guía; se posa en el encabezado del curso, de cada lección y de los resultados; señala letras, mueve las alas al escuchar, celebra, anima y da consejos (sus mensajes aparecen dentro de la página, nunca encima de opciones o botones).
- Diccionario: aterriza junto a la palabra consultada y observa en el análisis de raíces; consejo lingüístico en cada ficha.
- Estudios y parashiot: consejo de estudio al comenzar.
- Gematría: aterriza junto al resultado; nota de prudencia.
- Audio libro: pequeña junto al reproductor; solo mueve las alas mientras suena el audio.
- Tefilot: pequeña y quieta en la introducción de cada oración.
- Logros: celebración breve al subir de nivel, aprobar una unidad o ganar una insignia; insignia de la avispa en el perfil de aprendizaje.
- Cargas y estados vacíos: la avispa simplificada vuela en las pantallas de carga y acompaña los mensajes de «sin contenido».

**Configuración.** «Animaciones de la avispa»: al desactivarlas, la avispa sigue presente (identidad gráfica) pero sin movimiento. También se respeta la opción «reducir movimiento» del teléfono.

## 20. Fondo oficial para versículos: «Jerusalén» (versión 0.11.1)

La imagen oficial entregada por Beit Hatzirah (`img/fondos/jerusalen.png`, 1024 × 1536, copia idéntica al archivo original) es la primera plantilla destacada del estudio de imágenes y la que se abre por defecto.

- **La imagen no se modifica:** se dibuja completa, a su resolución original, sin recortes, sin cambios de color y sin objetos nuevos. El logo que contiene queda idéntico (se verificó píxel por píxel en todos los formatos).
- **Formatos:** Original 2:3 (la imagen exacta), 1:1, 4:5 y 9:16. En los formatos de otra proporción, el espacio sobrante se completa con la misma imagen difuminada y oscurecida, para no recortar el logo, el marco dorado ni el paisaje. La exportación es en PNG a la resolución de la imagen (1024 × 1536, 1536 × 1536, 1229 × 1536 o 1024 × 1820).
- **Texto:** se compone encima (nunca se regenera la imagen), centrado en el cielo y la ciudad, debajo del logo; hebreo en dorado claro y español en blanco, con un velo oscuro suave para el contraste que se aparta del logo. El tamaño se adapta a la extensión del versículo; en versículos muy largos la zona de texto se amplía hacia abajo antes de reducir más la letra, sin cortar palabras.
- **Nuevos fondos:** se agregan en el registro `FONDOS` de `js/imagen.js` (archivo, tamaño, zona del texto y zona del logo). En la vista previa de Claude se usa una copia JPEG de alta calidad por límite de tamaño; la app publicada usa el PNG original.

## 21. El Moreh de Beit Hatzirah (versión 0.12)

El Moreh reemplaza a la avispa como guía oficial y conserva todas sus funciones (acompañamiento del curso, consejos, celebraciones, presencia por contexto, configuración).

**Ilustración.** Se usa la imagen entregada tal cual: solo se quitó el fondo amarillo y se separó en tres capas (cuerpo, cabeza y brazo que señala). La cabeza gira sobre el cuello y el brazo sobre el hombro, con capas superpuestas para que nunca aparezcan uniones; en reposo, la composición coincide con la ilustración original. No se redibujó ni se generó con IA ningún rostro o pose: todas las animaciones mueven la ilustración original. Avatar circular para espacios pequeños.

**Animaciones.** Entrada desde un costado, caminar, señalar, explicar (brazo), asentir, atención/escucha, reflexión, celebración (con un pequeño salto y saludo), bienvenida y despedida (se retira hacia un costado). La expresión del rostro es la de la ilustración original (sonriente).

**Presencia.** Botón con su rostro en el encabezado de todas las pantallas (abre el panel de ayuda). Bienvenida en el inicio y avisos breves al entrar a cada sección (modo guía), que se retiran solos, al desplazarse o al tocar fuera. En el curso: se posa en el encabezado del curso y de los resultados, y su rostro acompaña cada lección; sus mensajes aparecen dentro de la tarjeta o de la barra de respuesta. Consejos integrados en diccionario, estudios, parashiot, gematría, audio, tefilot, Besorá y el estudio de imágenes. Celebraciones al subir de nivel, aprobar unidades, ganar insignias y alcanzar metas. Pantallas de carga y estados vacíos con su rostro.

**Panel de ayuda.** Saludo y mensaje según la sección (rotan para no repetirse), preguntas sugeridas, campo para escribir preguntas, «Aprende con el Moreh», recorrido guiado, «Mi camino», configuración y «Ocultar por ahora». Las respuestas usan el contenido de Beit Hatzirah: reconoce temas (alfabeto, raíces, lectura, gematría, diccionario, parashá, tefilot, audio, Besorá, imágenes, configuración), referencias bíblicas («Juan 3:16») y busca en tefilot, Besorá, parashiot y el diccionario. No es una inteligencia artificial y lo dice; si no encuentra respuesta, lo indica y ofrece la búsqueda global.

**Aprende con el Moreh** (`#aprende-…`): explicaciones paso a paso con datos reales: el alfabeto (22 letras del curso, con sonido, valor y ejemplo de la Torá), qué es una raíz (familia ש־מ־ר del índice BDB), leer un versículo palabra por palabra (el último versículo abierto del Tanaj, o Bereshit 1:1, con transliteración, significado y prefijos según el análisis morfológico), la gematría (cálculo de שלום), el uso del diccionario, la parashá de la semana y cómo leer una tefilá.

**Recorrido guiado.** Se ofrece la primera vez; ilumina cada sección del inicio mientras el Moreh camina hacia ella y la señala. Se puede omitir, retroceder y volver a iniciar desde el panel o desde Configuración.

**Mi camino de aprendizaje** (`#camino`, en el menú y en el inicio): letras aprendidas, lecciones, palabras consultadas, estudios y parashiot, capítulos escuchados, tefilot leídas, XP e insignias, y 14 reconocimientos con celebración del Moreh.

**Configuración → El Moreh:** activar o desactivar el asistente, animaciones, modo guía o discreto, frecuencia (baja, normal, alta), efectos sonoros (también los del curso), iniciar el recorrido, pedir ayuda y «Mi camino». «Ocultar por ahora» lo esconde hasta volver a abrir la app.

## 22. Moreh Gabriel ben Eliyah y la avispa (versión 0.13)

**Expresiones.** Sobre la misma ilustración se dibujaron rasgos intercambiables (cejas, párpados y bocas) en el estilo del dibujo; el resto del rostro, los lentes, el cabello, la kipá y el talit no se modifican. Expresiones: sonriente, serio, pensativo, sorprendido, entusiasmado, atento, reflexivo, comprensivo, celebración y explicativo. Parpadeo natural; la boca se mueve mientras el Moreh habla (con la voz del teléfono se sincroniza con cada palabra) y en sus intervenciones escritas.

**La avispa compañera.** Vuelve la avispa metálica, ahora junto al Moreh en todas sus apariciones: entra volando con él, revolotea mientras explica, presta atención cuando responde, vuela hasta la letra o la palabra que él enseña, aterriza junto al elemento que señala en el recorrido y celebra con él en un vuelo circular. En espacios pequeños (encabezado, lección, consejos) aparece posada sobre su avatar.

**Conversación (`#moreh`, botón con su rostro en el encabezado).** Historial guardado, preguntas sugeridas según la sección, respuestas organizadas por tipo (texto bíblico, traducción, análisis lingüístico, contexto, interpretación, enseñanza de Beit Hatzirah), referencias seleccionables, botones «Ver fuente en Beit Hatzirah», «Escuchar» (con la boca sincronizada) y «En hebreo», y preguntas de seguimiento. Recuerda la palabra, el versículo, la parashá o el estudio de los que se está hablando, y también la pantalla desde la que se abrió.

**Motor de consulta.** Recibe la pregunta, identifica tema y módulo, recupera el contenido (léxico y raíces, primera aparición y apariciones, texto hebreo y traducciones, referencias cruzadas, parashiot con aliyot y haftarot, moedim, profecías y temas de Besorá, tefilot, gematría, curso) y compone la respuesta con sus fuentes. Responde, entre otras: qué significa una palabra o un nombre (Bereshit), su raíz, pronunciación, primera aparición y apariciones; diferencias entre dos palabras; el contexto de un capítulo; qué enseña la parashá de la semana y su relación con otros pasajes; versículos sobre un concepto; referencias cruzadas; qué dice el Tanaj sobre el Mashíaj; fiestas; tefilot; gematría; «explícame este estudio» y «qué referencias lo respaldan»; «más sencillo». No es un modelo de lenguaje: no inventa; si no encuentra información, lo dice y sugiere dónde buscar.

**Aprendizaje.** «Hazme preguntas» genera un cuestionario (de la parashá, de las palabras que el usuario estudia o del vocabulario frecuente) y explica cada error; «¿por qué mi respuesta está equivocada?» lo explica. En las lecciones del curso, el mensaje del Moreh tras un error explica la respuesta correcta.

**Estudiemos juntos (`#estudiemos-N`).** Ocho pasos para cada parashá: presentación, estructura (aliyot), pasajes principales (texto hebreo y traducción), palabras hebreas importantes (calculadas sobre el texto), enseñanzas disponibles (resumen, temas, personajes y temas de Besorá relacionados), referencias (haftará y referencias cruzadas), preguntas con corrección y profundización (marcar como estudiada).

## 23. Los Compañeros de Beit Hatzirah (versión 0.14)

El Moreh y la avispa interactúan como un equipo.

**Miradas.** Nuevas variantes de la mirada (derecha, arriba a la derecha, izquierda, abajo), hechas desplazando el iris original dentro del ojo; el Moreh mira a la avispa cuando llega, se posa o celebra, e inclina la cabeza hacia ella.

**La avispa con personalidad propia.** Estados: vuelo (con orientación según la dirección), vuelo estacionario, reposo (posada, con un movimiento de alas ocasional), curiosidad, atención, entusiasmo y celebración. Lugares: el hombro del Moreh, su mano que señala, junto a su cabeza o al frente. Vuela con trayectorias en arco y rodea al Moreh en las celebraciones.

**Escenas.** Bienvenida (la avispa entra volando, él la mira y sonríe, ella se posa en su hombro y ambos saludan), enseñanza (ella se adelanta con curiosidad y él señala), descubrimiento (él se sorprende y ella acude rápidamente a observar), celebración (él celebra y la saluda; ella vuela a su alrededor y se posa en su mano), complicidad (él piensa; ella se acerca y llama su atención; él la mira, sonríe y explica), despedida (ella vuelve a su mano y ambos saludan antes de retirarse), calma (para lectura, oración y escucha) y presentación. Las escenas se eligen según la sección y evitan repetirse; de vez en cuando aparecen pequeñas escenas espontáneas en las figuras visibles, nunca en la lectura bíblica, las tefilot ni el audio.

**Interacción del usuario.** Tocar al Moreh: mira a su compañera y asiente. Tocar a la avispa: vuela hacia él. Tocarlos dos veces seguidas: animación conjunta. A veces el Moreh comenta: «Parece que mi compañera quiere mostrarte algo nuevo», «¡Muy bien! Hoy hemos aprendido algo juntos».

**Los Compañeros presentan.** Tarjeta reconocible en la que ambos presentan algo: novedades (en el inicio, se puede cerrar), la parashá de la semana con «Estudiemos juntos» (en el inicio) y el desafío diario (en el curso). Las celebraciones de logros, el asistente y «Aprende con el Moreh» también usan las escenas conjuntas.

**Configuración.** Con «Animaciones» desactivadas, la avispa queda posada en el hombro del Moreh y no hay movimiento; también se respeta «reducir movimiento» del teléfono.

## 24. El cerebro del Moreh (versión 0.15)

**Diccionario.** 509 palabras más con significado en español redactado por Beit Hatzirah: ahora 1.036 palabras, que cubren el 82,3 % de todas las apariciones del texto hebreo del Tanaj (antes, 72,3 %). Las demás muestran la definición de Strong en inglés, indicada como tal.

**Diccionario español-hebreo** (`#dices`): 26 fichas curadas con los distintos equivalentes hebreos según el contexto (amor, vida, muerte, luz, oscuridad, sabiduría, conocimiento, justicia, misericordia, fidelidad, verdad, paz, santidad, redención, salvación, reino, espíritu, alma, corazón, alianza, pacto, creación, bendición, obediencia, emunah, esperanza) y un índice inverso automático para cualquier palabra española presente en los significados.

**Biblioteca del Moreh** (`#biblioteca`): 92 registros estructurados con fuente, fecha y nivel de confiabilidad: 35 conceptos toráticos (21 nuevos y 14 de Besorá), 23 temas de gramática hebrea bíblica, 18 temas bíblicos y teológicos (personajes, Éxodo, Sinaí, Mishkán, sacerdocio, reyes, profetas, exilio, restauración, Reino, redención, resurrección, juicio, mundo venidero, mandamientos) y 12 registros de historia, geografía, cultura y arqueología. Las 32 categorías del proyecto enlazan a sus registros o al módulo de la app correspondiente. Todas las referencias bíblicas y los lemas se verifican al generar la biblioteca. Cada registro se presenta con el método del Moreh: respuesta directa, explicación sencilla, desarrollo, palabras hebreas, referencias, relación con parashiot, interpretación y fuente.

**Fuentes y licencias** (`#fuentes`): catálogo de las 14 fuentes de datos, con autor, versión, licencia, uso y confiabilidad.

**Estudio completo de una palabra** (`#estudio-palabra-N`, botón en cada ficha del diccionario): diez pasos y **mapa de conexiones** palabra → raíz → verbo → conjugación → gramática → apariciones → parashá → estudio.

**Verbos.** Cada verbo de PEALIM muestra su clase (primera נ, primera י/ו, guturales, «hueco», geminado, tercera ה o א) con su explicación.

**El Moreh** consulta además la biblioteca; reconoce «profundiza más», «muéstrame las referencias», «enséñame el hebreo», «desarrolla un estudio completo» y «retomemos»; actúa como agente («abre la ficha de jésed», «llévame a la parashá Noaj», «recomiéndame una lección»); pide confirmación antes de modificar datos («guarda esta palabra», «marca la parashá como estudiada»); explica verbos y equivalentes español-hebreo.

**Conocimiento general.** Sin servidor de IA, el Moreh dice con honestidad que la pregunta no está en la biblioteca. Con el servidor opcional (`herramientas/MOREH_IA.md`), responde marcando la información como externa.

**Panel para ampliar la biblioteca** (`#biblioteca-admin`): crear, editar, validar (referencias y lemas), importar y exportar registros en JSON. Los registros quedan en el dispositivo hasta que se agregan al proyecto.

**Evaluación del Moreh** (`#moreh-evaluacion`): 35 preguntas fáciles, intermedias y avanzadas con comprobación automática del contenido, incluidas preguntas que debe reconocer que no puede responder. Resultado en esta versión: 35 de 35.

## 25. Avispón amarillo y sistema verbal (versión 0.16)

**Avispón amarillo.** El mismo personaje y la misma anatomía, con nueva paleta: amarillo con franjas negras, alas translúcidas de tono ámbar, rostro amarillo con la parte superior oscura, ojo con brillo y puntas doradas en las antenas. Nuevos estados (alegre, pensativo, sorprendido) que se suman a vuelo, reposo, curiosidad, atención, entusiasmo y celebración; reacciona a las expresiones del Moreh y, en el inicio, se adelanta volando a mostrar una sección y regresa.

**Analizador de formas** (`#analizador`): cualquier forma del texto hebreo (con o sin vocales) → lema, raíz, binyán, forma verbal (qatal, vayiqtol, veqatal, yiqtol, imperativo, cohortativo, yusivo, infinitivos, participios), persona, género, número, sufijos (a quién se dirige o posesivo), otros análisis posibles, frecuencia y primera aparición. Índice de las 53.915 formas distintas del Westminster Leningrad Codex con la morfología del Open Scriptures Hebrew Bible. En la vista previa de Claude no está disponible por su tamaño.

**Laboratorio de conjugación** (`#laboratorio`): raíz + binyán → formas documentadas (con referencia) y, para raíces regulares, el paradigma completo generado por reglas (qatal, yiqtol, imperativo, participio, infinitivo) marcado como «generado por reglas» o «documentada». Las raíces guturales, débiles, geminadas y las sibilantes del Hitpael se explican y no se generan.

**Comparador de verbos** (`#comparar-verbos`): raíz, significado, binyanim con apariciones registradas, clase, frecuencia y primera aparición, de dos o tres verbos.

**Biblioteca: 186 registros** (antes 92): los 7 binyanim con ejemplos reales del texto; 9 temas más de gramática con niveles; los 5 libros de la Torá (capítulos, versículos y parashiot calculados); 15 períodos de historia con cronología aproximada, fuentes y debates; 16 sitios arqueológicos; 14 temas de cultura y vida cotidiana; 17 regiones geográficas; 11 fiestas (mandamiento, contexto, tradición posterior y práctica actual, enseñanza, lectura mesiánica), incluidas Januká y Purim con su origen histórico. Palabras fundamentales (`#fundamentales`): 95 palabras en 5 temas, con notas para formas flexionadas o posteriores.

**Clases «Estudiemos juntos»** (`#clase-…`): hebreo desde cero, los siete binyanim, aprender a conjugar, gramática intermedia, historia del antiguo Israel, contexto de los profetas, Bereshit, los cinco libros de la Torá, las fiestas y arqueología bíblica, con preguntas al final.

**El Moreh**: tres niveles (principiante, intermedio, avanzado) que cambian la profundidad de las respuestas; analiza formas hebreas en la conversación; abre las clases; responde sobre libros de la Torá, períodos, sitios, cultura, geografía y fiestas con la distinción entre cronología bíblica, propuestas históricas, evidencia arqueológica, mandamiento y tradición.

**Estado del conocimiento** (`#estado-moreh`): cifras reales calculadas en la app y limitaciones actuales. Evaluación: 49 de 49 preguntas correctas.

## 26. Academia del hebreo bíblico (versión 0.17)

**Datos nuevos verificables.** Flexión documentada de los 8.638 lemas (hasta 40 formas reales de cada uno, con su análisis y primera aparición en orden canónico), distribución por los 39 libros del Tanaj y cobertura en español por libro y por parashá.

**Diccionario.** Cada ficha muestra la flexión documentada (singular, plural, constructo, sufijos y prefijos tal como aparecen en el texto) y la distribución por libros. El buscador reconoce formas flexionadas y lleva al lema. Nuevo directorio de nombres propios (personas, lugares, pueblos).

**Análisis interlineal** (`#interlineal-LIBRO-capítulo`, botón en el lector y en el Audio libro): cada palabra con transliteración, significado y análisis morfológico; al tocarla, su ficha completa. Resumen del capítulo: palabras, lemas, vocabulario frecuente, verbos por binyán, raíces, hápax del Tanaj y repeticiones que marcan la estructura literaria (por ejemplo, «וַיְהִי עֶרֶב וַיְהִי בֹקֶר» seis veces en Bereshit 1). En los libros poéticos, cada versículo se divide por el acento atnaj para ver el paralelismo.



**El Moreh** analiza versículos palabra por palabra, estudia capítulos completos, muestra paradigmas distinguiendo formas documentadas y generadas, presenta variantes con su testimonio, analiza salmos y explica diferencias de significado con datos de uso.

**Ruta de aprendizaje** (`#ruta`): 36 pasos que conectan curso, biblioteca y herramientas, con registro de pasos visitados y constancia interna (no es un título académico). Se registra el tiempo de estudio.

**Informe del conocimiento** (`#informe-moreh`): totales de lemas, formas, raíces, verbos, paradigmas, categorías, expresiones, referencias, nikud, pronunciación y fuentes, con cobertura por libro y por parashá. Evaluación: 62 de 62 (incluidas las pruebas A a L del documento maestro).

## 27. El Versículo del día (versión 0.18)

**Contenido.** 57 entradas verificadas (`data/versiculo.json`): 42 para días ordinarios (Torá 15, Profetas 10, Escritos 9, Brit Hadashá 8, intercaladas), 4 de Shabat y 11 de fiestas y Rosh Jodesh. Cada una tiene contexto del pasaje, palabra hebrea (comprobada en el texto del versículo), reflexión marcada como aplicación devocional, pregunta para meditar y oración guiada; las fiestas indican si son mandamiento de la Torá o tradición posterior. El texto hebreo, la transliteración y la traducción se toman del texto bíblico de la app (con YAH).

**Selección diaria** (`js/vdd-core.js`, la misma en la app y en el service worker): programación del administrador → primer día de cada fiesta de la Torá → Januká, Purim y Rosh Jodesh (fechas 2025-2036 calculadas con Hebcal en `data/calendario-extra.json`) → Shabat → rotación de días ordinarios sin repeticiones hasta completar el ciclo, filtrada por los temas del usuario. Comprobado sobre 2026: 0 repeticiones y fiestas en sus fechas.

**Experiencia.** Pantalla del día (fecha civil y hebrea, hebreo, transliteración, traducción, contexto, palabra hebrea, reflexión, pregunta, oración, escuchar en español y en hebreo, favorito, compartir con el estudio de imágenes, capítulo, análisis palabra por palabra, Moreh, diccionario, tefilot); «Mi momento con YAH» en cinco pasos con reflexión, gratitud, petición y oración propia, guardadas solo en el dispositivo; «Hoy medité en la Palabra»; historial y calendario sin competencia; tarjeta en el inicio; bienvenida que explica antes de pedir el permiso.

**Configuración «Mi encuentro diario con YAH».** Activar o desactivar, hora (09:00 por defecto), versículo o solo recordatorio, recordatorio adicional, temas de interés y pruebas inmediatas.

**Notificaciones.** El service worker recibe avisos Web Push, muestra la notificación con el versículo del día (una por día), abre la pantalla de esa fecha al tocarla y no muestra nada si el usuario la desactivó. Respaldo sin servidor: sincronización periódica (Chrome Android instalado) y aviso al abrir la app. El envío a todos los usuarios a las 09:00 locales requiere el servidor de `herramientas/notificaciones` (guía incluida; 20 pruebas locales correctas).

**Administración** (`#versiculo-admin`): calendario mensual de publicación, programación de fechas, creación y edición de entradas con validación (referencia y palabra hebrea presente en el versículo), vista previa de la notificación, exportación de `versiculo.json` y estadísticas del servidor.

## 28.

**Auditoría del Moreh.** 603 preguntas generadas desde el contenido real (biblioteca, parashiot, Besorá, tefilot, fiestas, diccionario, verbos, versículos). Antes: 67 fallas (9 «no encontré», 58 respuestas sobre otro tema; Besorá 34 de 35). Causa: una cadena fija de reglas en la que ganaba la primera coincidencia, aunque hubiera un contenido más pertinente. Después: 15 casos, todos ambigüedades reales de transliteración; 0 «no encontré».

**Índice único de conocimiento** (`js/moreh-indice.js`): más de 11.000 contenidos de 13 fuentes (biblioteca, temas, preguntas difíciles, profecías y Alef-Tav de Besorá, parashiot, tefilot, mensajes, versículo del día, estudios, nombres divinos, expresiones, curso y léxico). Puntuación por relevancia con peso a títulos y nombres exactos, cobertura de la pregunta, hebreo con y sin nikud, transliteración y sinónimos. Se construye desde los archivos de datos: el contenido nuevo entra solo. Las reglas especializadas (raíz, gematría, apariciones, diferencias, paradigma, análisis palabra por palabra) siguen decidiendo cuando la pregunta lo pide. Sin coincidencia clara, el Moreh ofrece una respuesta parcial con lo más cercano y sus fuentes.

**Conversación.** Copiar, Guardar (página «Respuestas guardadas»), Compartir y Profundizar en cada respuesta; palabras hebreas pulsables hacia el análisis y el diccionario; aviso «Consultando la biblioteca de Beit Hatzirah…»; fuente indicada. Evaluación: 70 de 70 (incluidos los ejemplos del documento maestro y otras formulaciones).

**Audio libro.** Velocidades 0,3×, 0,5×, 0,75×, 1×, 1,25× y 1,5×, reales: medidas con una grabación (0,5× avanza 2,00 s en 4 s; 0,3×, 1,49 s en 5 s); tono conservado; sin reinicio al cambiar; la voz del dispositivo recibe la velocidad real y retoma en el mismo versículo; preferencia recordada.

**PEALIM.** Los 1.534 verbos hebreos con formas en el Tanaj ya estaban (100 %).  Las fichas hebreas enlazan al laboratorio y al Moreh. No hay verbos del hebreo moderno (sin fuente con licencia).

**Besorá.** Corregido el error que mostraba nombres de íconos en inglés («user», «scroll», «cal», «tree», «help»); nueva sección «Leer la Besorá» (evangelios y Hechos); botón «Estudiar con el Moreh» en cada tema. Auditoría de idioma en 75 pantallas: sin inglés en la interfaz (salvo el nombre propio «Open Scriptures»).

**Diseño.** Capa común de componentes: áreas táctiles de 40 px, cabecera sin desbordes, transiciones discretas que respetan «reducir movimiento», adaptación a tablet. Auditoría en 390 y 820 px: de 8 pantallas con problemas a 1 (interruptores con área táctil ampliada invisible).

## 29. Academia «Yo aprendo hebreo con la Torá» (versión 0.20)

Portada propia (`#academia`, también desde la barra inferior «Aprender») con nivel, experiencia, racha, lecciones, palabras aprendidas, verbos, partidas, constancias, desafío del día, juego recomendado según tus resultados y repaso pendiente. El curso por mundos se conserva y comparte el progreso (experiencia, racha y nivel).

**Aprendo la Torá jugando** (`#juegos`): 14 juegos funcionales con niveles adaptativos (sube tras 3 aciertos seguidos, baja tras 2 errores), puntuación, explicación y enlace a la fuente: Encuentra la letra (incluye letras parecidas y finales), Escucha y reconoce (voz hebrea del teléfono; si no hay, versión escrita avisada), Construye la palabra, Coloca el nikud, Une palabra y significado, Descubre la raíz (con su familia), Conjuga el verbo (formas atestiguadas de PEALIM), Completa el versículo (Torá), Ordena las palabras, ¿Qué significa?, Memoria hebrea, El desafío del Moreh (familia de una raíz), Carrera del conocimiento (60 s y récord personal) y Detecta el error.

**Desafíos de la Torá** (`#desafios-tora`): 51 preguntas verificadas con referencia y explicación, en siete modalidades (alternativa, verdadero o falso, respuesta escrita, ordenar 18 acontecimientos, identificar personajes por la explicación de su nombre en el texto, parashiot, períodos históricos) y un bloque de hebreo bíblico (raíces, binyanim, gramática y análisis morfológico).

**Historia de Israel** (`#historia-biblica`): línea de tiempo con cronología bíblica y fechas aproximadas; mapa esquemático del mundo bíblico (28 lugares, ríos y costas simplificados, tres niveles de acercamiento, viaje de Avraham y ruta tradicional del éxodo marcada como propuesta incierta); 27 personajes con su nombre hebreo, apariciones y, solo cuando el texto la da, la explicación del nombre.

**Explora la Torá** (`#explora-tora`): los 187 capítulos de la Torá, versículo por versículo, con palabras tocables (análisis, raíz y ficha), traducción opcional, audio y pregunta de comprensión; registro de capítulos leídos.

**Además:** vocabulario por 15 temas con listas personales; academia de raíces (60 más frecuentes); Escucha y pronuncia (velocidad normal y lenta, grabación de la propia voz para comparar de oído; no hay evaluación automática); El Moreh me enseña (fortalezas, temas débiles y prueba personalizada); pruebas de 15 preguntas por nivel con constancia interna al 80 % (no es un título oficial); 12 logros; repaso espaciado de errores (10 min, 1, 3, 7 y 21 días).

**Pruebas realizadas:** los 14 juegos, las 7 modalidades, el bloque de hebreo bíblico, las pruebas inicial y avanzada y el desafío del día, resueltos automáticamente con clics reales (todos con el resultado máximo); respuestas incorrectas con corrección y paso al repaso; carrera con récord; lectura completa de Bereshit 1; mapa; persistencia tras recargar.

## 30. Nikud en la Brit Hadashá

El texto hebreo de la Brit Hadashá (traducción de Franz Delitzsch) tiene ahora nikud, tomado de la edición vocalizada de Delitzsch (1885) del proyecto HebrewNewTestament/HebDelitzsch (módulo SWORD en GitHub; la traducción de 1885 es de dominio público; el repositorio no incluye un archivo de licencia propio).

Método: el texto existente no se cambió. Para cada versículo se alinearon las palabras con la edición vocalizada y se copiaron los signos vocálicos (vocales, shevá, daguesh, puntos de la shin) solo sobre las palabras con consonantes idénticas en la misma posición. No se copiaron signos de puntuación (maqaf, sof pasuq) ni se generó ninguna vocalización. Verificación automática: sin los signos agregados, cada versículo es idéntico carácter por carácter al texto anterior.

Resultado: 7.167 versículos vocalizados por completo; 777 con vocalización parcial (la edición vocalizada sigue una revisión distinta en algunas palabras, que quedan sin vocales); 1 sin vocalizar (1 Pedro 3:11); 12 versículos sin texto hebreo en la app. Palabras vocalizadas: 108.456 de 109.612 (98,95 %). La lista de versículos parciales está en `data/nikud-brit.json`.

## 31. סְפָרִים חִיצוֹנִים — Sefarim Jitzonim (versión 0.21)

Biblioteca de literatura judía antigua (`#sefarim`, en el menú). Ocho libros con ficha académica completa: datos generales, resumen, contexto histórico, religioso y cultural, estructura, temas, personajes y lugares, manuscritos y arqueología, relación con la Torá, el Tanaj, el Segundo Templo y la Brit Hadashá, reconocimiento en cinco cánones (judío, católico, protestante, ortodoxo y etíope), edición utilizada y bibliografía.

**Textos.** 1 y 2 Macabeos, Ben Sirá, Tobías, Judit y Baruc: texto completo en español de la Santa Biblia libre para el mundo (dominio público; corpus BibleNLP/ebible), 3.560 versículos; 49 versículos que esa edición no incluye se marcan como ausentes. Ben Sirá: manuscritos hebreos A–F de la Guenizá, Masada, 2Q18 y 11QPsa en la transcripción de F. M. Rey y E. D. Reymond (2024, CC BY-SA 4.0), con testimonio en 46 de 51 capítulos; los corchetes marcan reconstrucción editorial. 1 Enoc y Jubileos: texto completo pendiente (no hay traducción española de dominio público verificada); se muestran sus fragmentos originales.

Palabras hebreas enlazadas al analizador y al diccionario. No se reproducen imágenes de manuscritos (condiciones de uso de la Autoridad de Antigüedades de Israel); se indica dónde consultarlas.

**Herramientas.** Lector (capítulos, tamaño de letra y modo nocturno de la app, favoritos, notas, historial, continuar leyendo, copiar y compartir); 19 paralelos con la Biblia clasificados (cita explícita, reescritura, alusión, semejanza temática), cada uno con ambos textos; clasificación canónica explicada; buscador en fichas, textos, manuscritos hebreos de Ben Sirá y fragmentos de Qumrán.

**El Moreh** consulta la biblioteca a través del índice único (8 fichas, 19 paralelos y 117 capítulos). Evaluación: 74 de 74, incluidas las consultas sobre Jubileos y el calendario, y sobre los Vigilantes y Génesis 6.

**Actualización 0.21.1:** por decisión de la dirección, se retiraron de Sefarim Jitzonim el Libro de Enoc (1 Enoc) y el Libro de los Jubileos, con sus fichas, sus fragmentos de Qumrán y sus paralelos. La biblioteca queda con seis libros: 1 y 2 Macabeos, Ben Sirá, Tobías, Judit y Baruc; 13 paralelos con la Biblia; manuscritos de Qumrán de Tobit y Ben Sirá.

## 32. Sin arameo y «emunah» en lugar de «fe» (versión 0.22)

**Arameo.** Se retiraron de la app todas las menciones, explicaciones, ejemplos y contenidos de estudio en ese idioma: el registro correspondiente de la biblioteca, las expresiones y menciones de Besorá, una entrada de los nombres divinos, 678 palabras exclusivas de los pasajes no hebreos del Tanaj en el diccionario, 186 verbos de PEALIM, los manuscritos correspondientes de Tobit en Sefarim Jitzonim y el análisis gramatical de esas palabras (analizador, flexión, análisis palabra por palabra). El texto bíblico original (Westminster Leningrad Codex) se conserva completo e íntegro; esos pasajes se muestran sin análisis gramatical. Las traducciones bíblicas españolas no se modificaron (pueden mencionar a personas o el idioma, como en Bereshit 25:20 o 2 Reyes 18:26).

**Emunah.** La palabra «fe» en sentido religioso se presenta como «emunah» (אֱמוּנָה) en todos los contenidos de Beit Hatzirah y, al mostrarse, en las traducciones bíblicas y de Sefarim Jitzonim (sin alterar sus archivos), en las respuestas del Moreh, en su historial y en las respuestas guardadas. Se excluyen «dar fe», «buena fe» y «mala fe», y el nombre de la letra «Fe» (פ) en el curso. Buscar «emunah» encuentra esos versículos; escribir «fe» en el diccionario español-hebreo lleva a la ficha «emunah».

## 33. El Moreh y su avispa, más vivos (versión 0.23)

**Expresiones (20).** Sonriente, alegría, sonrisa amplia, risa y carcajada (ojos cerrados y boca que se abre y cierra), guiño, sorpresa, asombro, cejas levantadas, curiosidad, reflexión, concentración, seriedad, preocupación, tristeza, admiración, orgullo, satisfacción, serenidad y comprensión. Se combinan desde los rasgos recortados de la ilustración original, con transiciones suaves; el guiño se obtuvo de la misma capa de ojos cerrados.

**Gestos.** Además de saludar, señalar, explicar, asentir, reflexionar, celebrar y caminar: reírse inclinando el cuerpo, carcajada, negar con la cabeza, inclinar la cabeza con curiosidad, levantar el brazo, gesto de invitación, postura de orgullo, saltos de alegría, cabeza baja de tristeza, hablarle a la avispa, asombro y respiración serena. Cabeza, brazo y cuerpo se animan por separado sobre la ilustración en capas.

**La avispa.** Antenas y patas animadas por separado, ojos que se entrecierran de alegría o se agrandan de sorpresa, piruetas, nuevas trayectorias (vueltas alrededor de la cabeza, zigzag), esconderse detrás del Moreh y posarse en la mejilla, la cabeza, el hombro o la mano.

**Escenas entre los dos (once nuevas, además de las anteriores).** Juego, escondite, la avispa en la mano, conversación, saludo, risa compartida, travesura sobre la cabeza, pensamiento, celebración doble, ánimo ante un error y descanso. Las escenas espontáneas varían según la sección, no se repiten seguidas y nunca aparecen durante la lectura, la oración ni el audio.

**Reacciones.** Aciertos (alegría, sonrisa, risa, guiño o satisfacción, alternados), errores (gesto comprensivo y de ánimo), volver a intentar, actitud por sección (señala en el diccionario, sereno en las tefilot, reflexivo en el audio, maestro en las lecciones, alegre en la academia), celebraciones especiales de los dos con destellos discretos para la primera lección, primera palabra, 50 y 100 palabras, nuevo nivel, nueva insignia, rachas de 3, 7 y 30 días, primer capítulo leído, primera evaluación aprobada y desafío del día, y una sugerencia amable de descanso tras 45 minutos seguidos de estudio.

**Configuración.** Animaciones completas, reducidas (solo expresiones y gestos suaves, sin vuelos ni saltos) o desactivadas; movimientos espontáneos activables; se respeta «reducir movimiento» del teléfono.

**Límites de la ilustración.** La ilustración tiene un solo brazo separable y una postura de pie. Aplaudir, levantar los dos brazos, el pulgar arriba, la mano en el mentón, acariciar a la avispa y sentarse necesitan dibujos nuevos de un ilustrador; mientras tanto se usan gestos equivalentes (levantar el brazo, saltos, asentir, la avispa en la mano).

## 34. Auditoría técnica integral (versión 0.23.1)

Auditoría automática de 120 pantallas (texto «undefined», «NaN», «null», pantallas vacías, errores de JavaScript, enlaces a rutas inexistentes, botones sin función) y de unos 120 tipos de botón pulsados, más 575 preguntas de juego, 135 respuestas del Moreh, las 22 acciones de la hoja de versículo y los flujos de notas, favoritos, recorrido guiado, notificación de prueba y borrado de datos.

Errores corregidos:
1. **Caché de datos que nunca se renovaba** (causa del error «w.root» en el desafío del día en iPhone): el service worker guardaba de forma permanente el léxico, los textos bíblicos, PEALIM y la morfología con un nombre fijo, así que los teléfonos seguían usando datos antiguos. Ahora el nombre lleva una huella del contenido (`herramientas/actualizar-cache.py`, se ejecuta en cada publicación) y la copia vieja se reemplaza sola. Esto también hace llegar a los teléfonos el nikud de la Brit Hadashá y los demás cambios de datos.
2. **Las preferencias del versículo del día se borraban** en cada actualización: ahora se conservan.
3. **«Vocabulario por temas»** abría otra pantalla por un choque de rutas: nueva ruta propia.
4. **El recorrido guiado** podía quedar abierto sobre toda la app: ahora se cierra con Escape y al cambiar de sección.
5. **«Ampliar la biblioteca»** fallaba al abrirse directamente: ahora carga sus datos primero.
6. **Los juegos** ya no pueden romper la pantalla: si un generador no encuentra datos, usa otro.

## 35. Cinco módulos de estudio e investigación (versión 0.24)

**Moreh Gabriel ben Eliyah.** El índice único de conocimiento (búsqueda por relevancia, sinónimos, hebreo con y sin nikud) incluye ahora arqueología (hallazgos, manuscritos, personajes) y los cursos del Bet Midrash, además de la Biblia, el léxico, la biblioteca, Besorá, parashiot, Sefarim Jitzonim y PEALIM. Siete modos (`#moreh`): enseñanza, investigador (lista de fuentes consultadas), hebreo, preparar un estudio (crea un estudio editable en el cuaderno), preguntas, comparación y docente (crea el borrador de una clase). Memoria de estudio solo con permiso (`#moreh-memoria`): temas y preguntas pendientes, «Retomar» en la conversación, borrado completo. No es un modelo de lenguaje: responde con el contenido de la app y sus fuentes.

**Bet Midrash** (`#betmidrash`, `js/betmidrash.js`, `data/betmidrash.json`). 10 cursos en cinco niveles, 79 lecciones con contenido de la biblioteca, pasajes en hebreo y español, parashiot y fiestas; pregunta de comprensión y notas por lección; evaluación por curso (selección múltiple, verdadero o falso, comprensión de pasajes, raíces, formas verbales, letras y nikud, desarrollo) con explicación y fuente; certificado interno con identificador verificable (`#bm-verificar`; no es un título oficial). Constructor de clases con lecciones, pasajes, hebreo, preguntas y bibliografía; borrador del Moreh basado solo en la biblioteca; publicar y despublicar; versiones con restauración; exportación. Administración (`#bm-admin`): ocultar cursos, importar una versión corregida del archivo de cursos sin cambiar el código, exportar e importar clases, registro de cambios.

**Mikra** (`#mikra-LIBRO-cap-ver`, botón «Estudiar con Mikra» en cada versículo). Texto hebreo y español, contexto inmediato, contexto histórico (período de la biblioteca), contexto literario (género, miembros del verso en poesía, repeticiones del capítulo), palabra por palabra con análisis morfológico real (transliteración solo a pedido), referencias cruzadas de OpenBible.info clasificadas («relación lingüística» si comparten una palabra hebrea poco frecuente; las demás, «relación temática», nunca presentadas como citas), interpretaciones separadas (literal, literaria, histórica, lectura mesiánica de Besorá, paralelos de Sefarim Jitzonim, estudios que citan el versículo), estudio temático y generador de estudio profundo editable y exportable.

**Laboratorio de palabras hebreas** (`#lab`). Buscador universal: hebreo con o sin nikud, forma conjugada (analizador), raíz, español y transliteración, referencia bíblica. La ficha es la del diccionario con flexión, concordancia y distribución, más acciones: cuaderno, vocabulario de la academia, comparar, escuchar lento (voz del dispositivo, pronunciación didáctica moderna), practicar, añadir a una clase. Comparador (`#lab-comparar`) con raíz, categoría, frecuencia, distribución y coapariciones reales.

**Arqueología e historia** (`#arqueologia`, `data/arqueologia.json`). 17 hallazgos con fecha del hallazgo y datación del objeto separadas, institución, ubicación, relación con las Escrituras clasificada (evidencia directa, contexto compatible, indirecta, identificación debatida, relación temática) y debates; 8 manuscritos; 14 personajes clasificados por tipo de fuente; sitios y períodos de la biblioteca; cronología y mapa; buscador. Sin imágenes todavía: solo se incorporarán con procedencia y licencia verificadas. No se reproducen textos de idiomas excluidos.

**Integración.** Cuaderno personal unificado (`#cuaderno`: estudios, notas, pasajes, palabras, clases, respuestas del Moreh, colecciones; búsqueda y exportación), búsqueda global con resultados de todos los módulos, enlaces entre módulos (versículo → Mikra → Laboratorio → Moreh → clase → cuaderno).

## 36. Siete módulos: parashá, Mishkán, calendario, Tehilim, genealogías, enciclopedia y recorridos (versión 0.25)

**Parashá semanal** (`#psem`, `js/tiempos.js`): parashá de la semana calculada con el calendario de lecturas (Hebcal, Israel y diáspora), semanas cercanas, calendario anual con diferencias entre Israel y la diáspora; estudio completo (`#psem-N`) con identificación, capítulos y versículos calculados, aliyot con progreso, haftará en costumbre ashkenazí y sefaradí, palabras hebreas clave calculadas del análisis morfológico, conexiones con la Brit Hadashá (OpenBible, como relación temática; lecturas mesiánicas de Besorá como interpretación), notas y preguntas, recordatorios dentro de la app.

**Calendario hebreo** (`#luaj`): fecha hebrea con el calendario del sistema (ICU), año común o embolismal, próxima festividad y parashá; vista mensual con días hebreos, Rosh Jodesh, festividades, Januká, Purim, parashiot y fechas personales; los meses con sus nombres bíblicos; cuenta del Ómer con los dos métodos de inicio, fórmula hebrea generada, bendición tradicional y registro; horarios de Shabat con el algoritmo solar de la NOAA y criterios configurables.

**Tehilim** (`#tehilim`): los 150 salmos con hebreo y español, grupos (Hallel, Shir Hamaalot), favoritos, continuar leyendo y modo de oración (`#orar-PSA-N`, también para las tefilot: `#orar-t-ID`).

**Mishkán y Beit Hamikdash** (`#mishkan`, `js/mundo.js`, `data/mishkan.json`): 25 elementos con hebreo del texto, materiales, medidas en codos, función y referencias; plano interactivo a escala con acercar, alejar, desplazar y girar (2D; no hay modelo 3D); vestiduras; Primer y Segundo Templo; servicio y festividades. Las reconstrucciones se distinguen del texto.

**Genealogías** (`#genealogias`, `data/genealogias.json`): 98 personas con su nombre hebreo del léxico, árboles desplegables, fichas con padres, cónyuges, hijos, hermanos, generación y línea de ascendencia, las doce tribus y cuatro comparaciones de genealogías paralelas (incluidas Mateo y Lucas, sin armonizar).

**Enciclopedia** (`#enciclopedia`, `data/enciclopedia.json`): 56 entradas (animales, aves, plantas, alimentos, metales, vestimentas, objetos, instrumentos, medidas, símbolos) con palabra hebrea, identificación y debates, apariciones reales y concordancia.

**Recorridos** (`#recorridos`, `data/recorridos.json`): 41 lugares con coordenadas aproximadas y grado de certeza, 6 rutas paso a paso (Avraham, éxodo, Yehoshúa, David, Eliyahu, primer viaje de Shaúl), distancias en línea recta, mapa y ejercicio de ordenar.

**Integración**: el Moreh consulta todos estos datos (personas, elementos, lugares, rutas, Mishkán) y calcula distancias; Mikra muestra «En este versículo» (parashá, personas, lugares y elementos detectados en el texto hebreo); administración de contenidos (`#contenidos-admin`) con exportación, importación de versiones corregidas y registro de cambios. Sin imágenes todavía: solo se agregarán con procedencia y licencia.

## 37. Evaluación interactiva del Bet Midrash (versión 0.25.1)

Las evaluaciones funcionan como un examen: alternativas seleccionables con círculo (una respuesta) o casilla (varias respuestas) y letras A–D; navegación con Anterior, Siguiente y un mapa de preguntas; barra de progreso con las preguntas respondidas; respuestas guardadas en el dispositivo (la evaluación continúa si se sale y se vuelve); revisión antes de enviar con las preguntas sin responder destacadas y aviso al enviar; resultado con porcentaje, puntaje, aprobación (70 %), correctas, incorrectas y sin responder, y el detalle de cada pregunta con la respuesta elegida, la correcta, la explicación y la fuente. Cada evaluación incluye una pregunta de varias respuestas construida con las afirmaciones de la biblioteca, que se califica como correcta solo si se marcan exactamente las alternativas correctas. Las preguntas de desarrollo no se califican automáticamente. Las preguntas de comprensión de las lecciones y de las clases usan el mismo componente. Los fragmentos hebreos dentro de frases en español se aíslan para que se lean en la dirección correcta.

## 38. Sistema de evaluaciones (versión 0.26)

Centro de evaluaciones (`#evaluaciones`, `js/evaluaciones.js`), también desde cada curso del Bet Midrash.

**Modalidades.** Práctica libre (sin tiempo, explicación después de cada respuesta) y examen formal (temporizador opcional de 10 a 45 minutos, corrección al final, entrega automática al terminar el tiempo). Alcances: curso completo o módulo, nivel (principiante 8, intermedio 10, avanzado 12 y experto 15 preguntas), personalizada (lecciones completadas y dificultades detectadas) y repaso de respuestas incorrectas.

**Formatos (23).** Alternativa única, varias respuestas, verdadero o falso, completar espacios (definiciones y versículos), respuesta escrita, relacionar conceptos y vocabulario, ordenar acontecimientos, períodos y palabras, letras hebreas, nikud, vocabulario, raíces, conjugaciones, análisis morfológico, análisis de pasajes y de la Torá, pregunta con mapa (lugares con coordenadas reales) y pregunta con imagen (plano del Mishkán), y desarrollo (sin puntaje). Las preguntas salen de la biblioteca, los cursos, el léxico, el análisis morfológico, PEALIM, la academia y los recorridos.

**Corrección.** Puntaje, porcentaje, aprobación (70 %), tiempo, intento, correctas e incorrectas, revisión de todas las preguntas con la respuesta elegida, la correcta, la explicación, las referencias y la fuente; repetir con las mismas preguntas o con preguntas nuevas.

**Moreh.** Al terminar, el Moreh indica los temas a reforzar (registros de la biblioteca), las lecciones donde se estudian, los ejercicios complementarios de la academia según el tipo de error y crea una evaluación personalizada con esas dificultades.

**Seguimiento.** Historial con fecha, evaluación, materia, nivel, modalidad, puntaje, tiempo e intento; evolución del rendimiento; promedio por materia; preguntas con mayor dificultad; banco de errores para el repaso.

**Logros.** Niveles superados, dominio de materias (90 % en un curso), examen formal perfecto, rachas de 3, 7 y 30 días, meta semanal configurable y certificados de los cursos.

**Banco de preguntas** (`#ev-banco`): crear, editar, ocultar y eliminar preguntas propias (alternativa única, varias respuestas, verdadero o falso, escrita, ordenar, relacionar) con explicación, referencias, nivel y materia; validación de preguntas incompletas; exportar e importar.

**Técnica.** Guardado automático en cada respuesta, reanudación tras recargar (incluido el temporizador), protección contra entregas duplicadas, aviso de preguntas sin responder. Verificado: 594 preguntas generadas sin problemas de integridad; puntaje exacto en las pruebas (13 de 15 = 87 %).

## 39. Corrección de las respuestas del Moreh (versión 0.26.1)

**Sin inglés.** Ninguna pantalla muestra la definición inglesa del léxico de Strong. Una función única (`BH_glosa`, en `js/app.js`) entrega el significado en español; los nombres propios se describen en español (nombre de varón, de mujer, de lugar o de pueblo) y las demás palabras sin traducción verificada dicen «significado en español pendiente». Se aplicó al Moreh, diccionario, analizador, PEALIM, Tefilot, Biblioteca, academia, Mikra y versículo del día. Se agregaron 307 significados en español a palabras frecuentes del léxico.

**Raíz.** Los nombres propios ya no se presentan con una «raíz»: se explica que la clasificación del léxico Brown-Driver-Briggs no equivale a una raíz verbal y que la etimología de los nombres suele ser discutida. En las demás palabras se indica que la raíz es la del léxico Brown-Driver-Briggs.

**Conteos y primera aparición.** Las cifras se comprueban con el índice de distribución del texto y dicen qué cuentan: todas las formas (con prefijos, sufijos y conjugaciones), según el análisis morfológico del texto masorético; «1 vez» en singular. La primera aparición indica la categoría de la palabra, avisa si otra palabra de la misma raíz aparece antes (por ejemplo, el verbo אָהַב en Bereshit 22:2 antes del sustantivo אַהֲבָה en Devarim 7:8) y, si se pregunta por la Torá, dice cuándo la palabra no aparece en ella. Las palabras con prefijo se descomponen (בְּרֵאשִׁית = בְּ «en» + רֵאשִׁית).

**Revisión antes de mostrar cada respuesta** (`validar`, en `js/moreh-chat.js`): elimina bloques y párrafos repetidos, valores técnicos (undefined, NaN, caracteres dañados), texto en inglés, enlaces y referencias a pasajes inexistentes; convierte códigos de libro (EXO 12:1) en nombres (Shemot 12:1); corrige comillas anidadas, normaliza las sugerencias y, si no queda contenido verificado, lo dice con honestidad.

**Otras correcciones.** Sugerencia que aparecía como una sola letra («H»); campos vacíos («—») en las fichas del Mishkán; distancias con nombres habituales en español (Belén, Hebrón, Jericó, Beerseba…).

**Lectura.** La tarjeta de la respuesta no queda tapada por el campo de escritura (espacio inferior y separación del formulario), el hebreo se aísla en la dirección correcta y las tablas se desplazan dentro de la tarjeta.

## 40. Auditoría integral (versión 0.26.2)

**Respuestas del Moreh sobre palabras y nombres.** Cada cifra indica su corpus (texto masorético del Códice de Leningrado, edición Westminster, con el análisis morfológico de Open Scriptures) y distingue todas las formas de la forma exacta (por ejemplo, מוֹאָב: 181 apariciones en todas sus formas; 160 de la forma exacta). La gematría muestra el cálculo letra por letra. Los nombres propios ya no reciben una «raíz»; su significado se presenta solo cuando está documentado (`data/etimologias.json`), separando la explicación que da el propio relato (por ejemplo, Yitzjak en Bereshit 21:6) de las interpretaciones tradicionales no demostradas (Moav). Los gentilicios (מוֹאָבִי) se describen en español. Las cifras del diccionario se igualaron con el texto hebreo (17 lemas contaban apariciones en arameo, ya eliminado de la app).

**Biblia.** La Reina-Valera 1909 tenía versículos desplazados respecto del hebreo en 9 capítulos (1 Shemuel 24, Hoshea 12, Yoná 2, Bamidbar 13 y 30, 1 Divré Hayamim 21, 1 Melajim 22, 2 Divré Hayamim 33 y Shofetim 14): la fuente seguía otra división de versículos y unía o separaba versículos. Se realinearon con el mismo texto de la fuente, sin agregar ni quitar palabras. Se corrigió también 2 Divré Hayamim 33 en la Reina-Valera 1865. Nehemías 7:68 indica ahora que no figura en el Códice de Leningrado.

**Pantallas.** Los selectores largos (por ejemplo, en Besorá rápida) ya no desbordan la pantalla del teléfono.

## 41. Acceso privado y administración de usuarios (versión 0.27.0)

Beit Hatzirah pasa a ser una plataforma privada. Funciona en **Cloudflare Workers con archivos estáticos** (`wrangler.jsonc`, `.assetsignore`), conectado al repositorio de GitHub; el mismo `_worker.js` también funciona en Cloudflare Pages. Nadie puede registrarse por su cuenta: el administrador principal crea, activa, suspende, bloquea y elimina las cuentas.

**Servidor (`_worker.js`, en la raíz).** Recibe todas las peticiones. Sin una sesión válida solo entrega la pantalla de acceso, el logo, los íconos y las fuentes; la app, la Biblia y los datos responden 401 o redirigen a `/acceso/`. Guarda las cuentas en una base de datos **D1** (enlace `DB`, base `beit-hatzirah`, que Wrangler crea en el primer despliegue si no existe) y crea sus tablas solo la primera vez. `.assetsignore` impide publicar `_worker.js`, `wrangler.jsonc` y `herramientas/`. `_worker.js` se genera con `herramientas/acceso/construir.py` a partir de `herramientas/acceso/servidor.js` y `herramientas/acceso/pantalla-acceso.html`.

**Seguridad.**
- Contraseñas con PBKDF2-SHA256 (100.000 iteraciones y sal aleatoria); nunca se guardan ni se registran en texto plano, y nadie puede verlas.
- Sesiones con un token aleatorio en una cookie `__Host-` HttpOnly, Secure y SameSite=Lax; la base guarda solo su huella.
- Permisos verificados en el servidor.
- Límite de intentos fallidos por usuario y por IP.
- Protección CSRF (encabezado `X-BH` y mismo origen).
- Cierre por inactividad configurable y duración máxima de la sesión.
- Verificación en dos pasos (TOTP) para administradores, con códigos de recuperación.

**Roles.**
- *Administrador principal*: único, protegido; nadie más puede modificarlo, eliminarlo ni ascender a ese rol.
- *Administrador*: solo los permisos que le asigna el principal (ver usuarios, crear y editar, cambiar estados, restablecer contraseñas, cerrar sesiones, ver el registro). No puede tocar al principal, nombrar administradores ni darse permisos.
- *Usuario*: los módulos de estudio, que pueden limitarse por cuenta.

**Estados:** activo, pendiente de activación, suspendido (con plazo; se reactiva sola), bloqueado y desactivado. Bloquear, suspender, desactivar, cambiar el rol o restablecer la contraseña cierran de inmediato todas las sesiones de esa persona, aunque tenga la app abierta (la app comprueba la sesión cada minuto y al cambiar de sección).

**Recuperación de contraseña.** «¿Olvidaste tu contraseña?» envía una solicitud al administrador, sin revelar si el usuario existe. El administrador verifica la identidad por un medio conocido y genera una contraseña temporal de un solo uso, que debe cambiarse al ingresar.

**Datos personales.** Favoritos, notas, cuaderno, progreso, evaluaciones, historial del Moreh y preferencias (todas las claves `bh:` del almacenamiento local) se guardan en la cuenta (`js/cuenta.js`). Se recuperan en cualquier dispositivo, no se mezclan si dos personas usan el mismo teléfono y no se borran al bloquear una cuenta. Eliminar una cuenta es una operación aparte, con confirmación y la opción de conservar sus datos.

**Registro de actividad:** inicios y cierres de sesión, intentos fallidos, cambios y restablecimientos de contraseña, bloqueos, desbloqueos, suspensiones, creación y eliminación de cuentas, cambios de permisos, cierres remotos, acciones no autorizadas y ajustes de seguridad.

**Pantallas:** `/acceso/` (inicio de sesión, cambio de contraseña temporal, recuperación y configuración inicial), «Mi cuenta» (`#mi-cuenta`) y «Administración de usuarios» (`#usuarios`, `#usuario-ID`, `#usuarios-nuevo`, `#usuarios-solicitudes`, `#usuarios-registro`, `#usuarios-ajustes`).

**Sin servidor** (vista previa o copia local) la app funciona como antes, sin cuentas.

**Pruebas:** 74 pruebas de extremo a extremo con el simulador oficial de Cloudflare (Wrangler/Miniflare). La guía de puesta en marcha está en `GUIA-acceso-privado.md`.

**Versión 0.27.2.** Al crear un usuario o generarle una contraseña temporal, el panel muestra el mensaje de bienvenida listo para enviar, con la dirección de la app, el usuario y la contraseña temporal. Hay tres variantes: todo en un mensaje; enlace y usuario por un lado y contraseña por otro, que es la más segura; y nueva contraseña. Cada una tiene botones para copiar, compartir y enviar por WhatsApp.

## 42. Regla permanente del Nombre: siempre YAH (versión 0.27.3)

**Regla.** En ninguna parte de Beit Hatzirah se muestran las formas tradicionales del Nombre de las traducciones (la familia «J-h-v-h» y la familia «Y-h-w-h» en todas sus grafías) ni las siglas del tetragrámaton en letras latinas. El Nombre se presenta como **YAH**. El hebreo no se modifica.

**Corrección en el origen.**
- Biblias en español (Reina-Valera 1909, Palabra de Dios para ti, Biblia Libre, Reina-Valera 1965): 26.787 apariciones del Nombre pasadas a YAH en los archivos de datos (`data/b`, `data/es/*`), con las mismas reglas de presentación de siempre («Señor» + el Nombre → Adonay YAH; el Nombre + «de los ejércitos» → YAH Tzevaot). Prueba de equivalencia: cada versículo se ve exactamente igual que antes, salvo 20 versículos en mayúsculas (p. ej. Éxodo 6:3, Jeremías 23:6, Salmo 83:18) que antes se escapaban y ahora muestran YAH. El texto original de cada traducción queda conservado en el historial del repositorio.
- Léxico (`data/lexico.json`): transliteración de las entradas 3068, 3069 y 3071 (YAH, YAH nisi) y 5 definiciones de origen (8 campos).
- Besorá, guía del Moreh y documentación: la organización se nombra «Testigos (Watch Tower)» y se quitaron los paréntesis que repetían la forma tradicional.
- Lector: la ficha de cada palabra usa la transliteración de Beit Hatzirah (antes mostraba la del léxico de Strong).
- Descripciones de las traducciones y ajuste «Nombres hebreos»: el Nombre es YAH con o sin el ajuste.

**Control global (`js/nombre.js`).** Revisa todo texto antes de que se vea (pantalla, títulos, ventanas, campos), y también lo que sale de la app: copiar, compartir, lectura en voz alta, imágenes generadas, archivos descargados, título de la página y avisos del versículo del día (service worker). Si encuentra una forma prohibida la adapta a YAH, registra el incidente con la pantalla y el origen, y avisa al servidor. Los datos guardados en el dispositivo se corrigen en el origen y se sincronizan corregidos. Las búsquedas (Biblia y buscador general) y las preguntas al Moreh con una forma tradicional se responden con YAH y lo indican.

**Servidor.** Usa el mismo núcleo de la regla (lo copia `herramientas/acceso/construir.py`): corrige los datos personales al guardarlos y al leerlos (también los antiguos, en la base de datos), adapta el registro y recibe los incidentes en `POST /api/nombre/incidente`. El administrador los ve en **Registro de actividad → Control del Nombre**.

**Moreh.** Regla permanente n.º 1 en `js/moreh-chat.js`: toda respuesta (también las directas) pasa por `validar()`, que adapta título, bloques y sugerencias antes de mostrarlos.

**Pruebas (0.27.3).** 100 casos de la regla (52 variantes, 8 contextos, 40 palabras que no deben tocarse, como Yehoshua, Yehoyakim, AleluYAH o la transliteración de יָבֵא); 431 pantallas a 390 px con el control en pausa (prueba de que los datos ya están corregidos) y 431 a 1280 px con el control activo: 0 apariciones; 13 búsquedas con variantes; 11 preguntas al Moreh; 10 salidas (copiar, voz, imagen, archivo, título, datos guardados…); 13 pruebas del servidor; 74 del acceso; 400 rutas; 30 respuestas del Moreh.

## 43. Recorridos bíblicos renovados: mapas interactivos (versión 0.28.0)

**Cartografía propia, gratuita y sin claves.** Motor MapLibre GL JS (licencia BSD) incluido en la app. Relieve NASA Blue Marble (dominio público) entonado en arena, tierra y azul sobrio y empaquetado en un solo archivo (`data/mapa-relieve.bin`, 414 teselas, 2,4 MB) para que funcione sin conexión una vez abierto. Costas, ríos y lagos de Natural Earth (dominio público, `data/mapa-base.json`). No se dibujan fronteras modernas, ni canales o embalses modernos.

**Lugares.** 143 lugares (antes 41) con coordenadas e identificaciones de OpenBible.info, «Bible Geocoding Data» (CC BY 4.0), y cinco niveles de certeza: identificado arqueológicamente, ubicación conocida, localización tradicional, ubicación discutida y reconstrucción hipotética (más «región»). Cada ficha trae nombre en español y hebreo (del texto masorético, o del Brit Hadashá hebreo de Delitzsch, indicado), sitio identificado, descripción, ubicaciones alternativas en el mapa, acontecimientos con sus referencias, personajes, recorridos, foto del sitio de Wikimedia Commons con su crédito, enlaces al diccionario y botón «Preguntar al Moreh».

**Recorridos.** 27 recorridos animados (antes 6) en cinco grupos: Patriarcas, Éxodo, Conquista, Reyes y profetas, Brit Hadashá. La línea avanza con un marcador por el trayecto, con controles de inicio, anterior, reproducir/pausar y siguiente. Cada tramo indica si es corredor reconstruido, vía romana documentada, travesía por mar, hipotético, o si el texto no da el camino (no se dibuja). Solo se citan distancias y tiempos que da el propio texto; las distancias en línea recta solo entre lugares de ubicación segura.

**Capas.** Geografía física, ciudades y lugares, territorios de las tribus (zonas difusas, reconstrucción aproximada), reinos de Israel y Judá (frontera aproximada en Binyamín), imperios (Egipto, Asiria, Babilonia, Persia, Roma: descripción y capitales, sin fronteras dibujadas) y los grupos de recorridos. Filtro por épocas y buscador por ciudad, región, personaje, libro, acontecimiento o recorrido.

**Moreh.** Responde sobre cada lugar con su nivel de certeza y alternativas, y no da distancias cuando una ubicación no es segura.

**Fuentes y herramientas:** `herramientas/recorridos/`. Pruebas: 27 recorridos completos, 143 fichas, capas, búsqueda y animación en teléfono y escritorio; 400 rutas de la app; 30 respuestas del Moreh; regla del Nombre en 250 pantallas.

## 44. Academia «Yo aprendo hebreo con la Torá»: gran ampliación (versión 0.29.0)

Nada de la academia anterior se quitó: el curso por mundos, los 14 juegos, los Desafíos de la Torá, las pruebas, los logros y el repaso de errores siguen igual. Lo nuevo está en `js/academia-plus.js` y `data/academia-plus.json` (generado por `herramientas/academia/build_acad.py` a partir de la biblioteca, el curso y el léxico).

**Panel del estudiante** (`#academia-panel`). Porcentaje del programa, nivel y experiencia, racha, meta semanal (100, 200 o 400 puntos), unidades completas, letras dominadas, palabras aprendidas y dominadas, raíces, verbos, partidas, exámenes aprobados, próxima actividad, desafío diario, repaso pendiente, recomendaciones del Moreh, 12 logros (Maestro de las 22 letras, Dominio del nikud, Explorador de raíces, Maestro del vocabulario, Experto en PEALIM, Lector de la Torá, Investigador del hebreo bíblico y otros) y récords. Se guarda en la cuenta del usuario y se sincroniza.

**Programa de 7 niveles** (`#programa`). Fundamentos (introducción, 22 letras con sus finales, nikud, sílabas), vocabulario (19 categorías), raíces, gramática, verbos con PEALIM, comprensión de lectura y hebreo avanzado (morfología, sintaxis, poesía y paralelismo). Cada nivel reúne lecciones del curso, fichas de la biblioteca, ejercicios y juegos, con examen final. Si faltan bases, el sistema lo aconseja sin bloquear.

**Ejercicios de gramática con palabras reales de la Torá**: número, género, estado absoluto o constructo, artículo, prefijos, posesivos, clase de palabra, binyán, forma verbal y persona, a partir del análisis morfológico del Open Scriptures Hebrew Bible. Cuando una forma es ambigua (por ejemplo «tú» y «ella» en el yiqtol), no se ofrecen las dos como alternativas.

**Juegos de hebreo** (`#juegos`, «מִשְׂחָקֵי עִבְרִית»). 26 juegos: los 12 anteriores y 13 nuevos con mecánica propia (Desafío de las 22 letras, Escalera de letras, ¿Qué palabra escuchaste?, Memoria con tableros de 6, 8 o 10 parejas y cinco tipos de tarjetas, Une las parejas con arrastrar y soltar, Bingo, Adivina la palabra con pistas y teclado hebreo, Traductor desafío, Carrera de vocabulario con o sin reloj, Caza de raíces, Laboratorio de verbos con formas de PEALIM, Detective bíblico, Supera al Moreh), más los juegos de gramática y los juegos de preguntas que cree la administración.

**Aprendizaje adaptativo.** Registra qué letras confunde el estudiante (por ejemplo ה y ח), su acierto por binyán, en nikud y por área; recomienda actividades y ofrece un entrenamiento para diferenciar dos letras.

**Repaso espaciado** (`#repaso-palabras`): «No la recordé», «Difícil» o «Fácil»; vuelve a los 10 minutos o a los 1, 2, 4, 7, 15 y 30 días. Estados: nueva, aprendiendo, aprendida, para repasar, dominada.

**Desafío diario** (`#desafio-diario`): cinco letras, diez palabras, nikud, una raíz, una conjugación, un pasaje y un juego sorpresa; distinto cada día; 10 puntos por reto y 30 de bonificación.

**Aprende con el Moreh** (`#moreh-clase`): elige el tema según los resultados, explica con la ficha de la biblioteca y practica seis preguntas corregidas.

**Escritura** (`#escritura`): trazo con el dedo o el ratón sobre el modelo, letras finales y palabras, comparación superpuesta y autoevaluación. No se califica automáticamente ni se indica un orden de trazos que las fuentes no documentan.

**Lectura en voz alta** (`#lectura-voz`): velocidad regulable, palabra por palabra, versículos (Shemá, bendición sacerdotal y otros) y grabación propia para comparar. El Nombre se lee «YAH». No se evalúa la pronunciación.

**Biblioteca de vocabulario** (`#biblioteca-vocab`): 226 palabras en 19 categorías con hebreo vocalizado, significado, transliteración, categoría gramatical, raíz, frecuencia, primera aparición, palabras de la misma raíz, audio y botón para añadirlas al repaso.

**Exámenes y certificados** (`#examenes`): 7 exámenes por unidad y 7 por nivel, de 15 preguntas; resultado, porcentaje, respuestas incorrectas con explicación y qué repasar. Con 80 % o más, certificado digital imprimible y compartible como imagen (constancia interna, no título oficial).

**Administración** (`#academia-admin`, solo principal y administradores): preguntas propias (la referencia bíblica se verifica), lecciones, vocabulario por número del léxico, juegos de preguntas, publicar u ocultar exámenes, editar niveles y ver los reportes de error que envían los estudiantes desde cada pregunta (también en el Registro de actividad, «Reporte de error en la academia»). Los cambios se exportan como `data/academia-plus.json`.

**Servidor**: nuevo `POST /api/academia/reporte` (máximo 30 por hora y usuario), registrado como `reporte_contenido`.

## 45. Renovación visual integral (versión 0.30.0)

Todas las funciones, contenidos, datos y progresos se conservan: la renovación es una capa de diseño nueva (`css/diseno.css`, `js/diseno.js`) sobre la estructura existente, más una portada y un perfil nuevos. Copia de seguridad previa: versión 0.29.0 en el repositorio.

**Sistema de diseño.** Paleta oficial (marfil, crema, arena, beige, dorado, marrón profundo, negro cálido y verde oscuro como secundario) con colores de estado (correcto, error, aviso, información), superficies, bordes, radios, sombras y tiempos de animación definidos como variables. Modo oscuro diseñado aparte (tonos cálidos con detalles dorados), no una inversión automática.

**Tipografía.** Spectral para títulos y lectura, Inter para la interfaz (botones, etiquetas, menús) y Noto Serif Hebrew variable para el hebreo, con nikud y teamim completos, peso 500 en versículos y 600–700 en títulos. Las tres tienen licencia SIL Open Font License (`fonts/licencias`).

**Navegación.** En el teléfono, barra inferior flotante translúcida. En tablet, riel lateral con iconos; en computador, barra lateral completa con la marca, las secciones, Buscar, Moreh, Menú, Perfil y Ajustes. Encabezados translúcidos. En escritorio las ventanas se abren centradas, las listas largas (Biblia, Menú, Parashiot) se muestran en dos columnas y el texto de lectura conserva un ancho cómodo.

**Portada.** Saludo personalizado con la fecha civil y hebrea, logotipo original, continuar estudiando, versículo del día, tu progreso (nivel, racha, palabras, parashiot), parashá de la semana, actividades y desafíos, módulos principales (nueve visibles y «Ver todos»), acceso al Moreh y destacados. En computador, en dos columnas.

**Mi perfil** (`#perfil`): cuenta, progreso general, cursos, logros, actividad reciente, palabras guardadas, versículos favoritos, estudios personales, evaluaciones y configuración.

**Componentes y movimiento.** Tarjetas, botones (normal, presionado, deshabilitado, cargando, confirmación), chips, campos, hojas y avisos unificados. Transición al cambiar de pantalla, aparición escalonada de tarjetas, barra de progreso de carga, respuesta animada al acertar o fallar en juegos y evaluaciones, versículo guardado y marcador. Iconos de línea de una misma familia en lugar de emojis en botones y mosaicos. Encabezados de módulo con la misma presentación en toda la app.

**Lector bíblico.** Modo de lectura sin distracciones (botón con cuatro esquinas), título del capítulo siempre visible en el teléfono con las herramientas debajo, ventana de palabras y de acciones del versículo renovada.

**Preferencias.** Tema claro, oscuro o según el dispositivo; tamaño de letra; animaciones según el dispositivo, reducidas o completas (también frenan las animaciones del Moreh). Se guardan con la cuenta.

**El Moreh** conserva su apariencia y animaciones; sus apariciones espontáneas son más medidas (cada tres días por sección como máximo, nunca durante la lectura, juegos ni exámenes).

**Acceso.** Pantalla de ingreso con las nuevas tipografías, animación de entrada, mostrar u ocultar contraseña, recuperación por el administrador, mensajes claros e indicador de carga. Los permisos y bloqueos no cambiaron. Las nuevas rutas de la academia quedaron dentro del módulo «Academia» en los permisos por usuario.

**Auditoría.** 168 pantallas revisadas en teléfono (390 px), tablet (820 px) y computador (1366 px), y en modo oscuro: sin desbordes horizontales, sin errores y sin formas prohibidas del Nombre. Corrección: el mapa de Recorridos se ajusta a la barra lateral.

## 46. Museo digital del Mishkán y del Beit Hamikdash (versión 0.31.0)

Se conservan todas las fichas, el plano y la sección «Servicio y festividades» anteriores; las rutas antiguas (`#mishkan-e-…`, `#mishkan-plano`, `#mishkan-vestiduras`, `#mishkan-templos`) siguen funcionando y llevan a las nuevas fichas. Código: `js/mishkan.js` (museo) y `js/mishkan-arte.js` (reconstrucciones); datos: `data/mishkan-museo.json`, generado por `herramientas/mishkan/build_museo.py` a partir de `museo_src.py`.

**Reconstrucciones originales.** Todas las imágenes se dibujan con código a escala (1 unidad = 1 codo) a partir de las medidas del texto: vista exterior en el desierto (cuatro orientaciones), vista superior, fachada oriental, corte del Ohel Moed sin techo (tablas, barras, basas de plata, velo y objetos en su lugar), interior del Lugar Santo, Lugar Santísimo sobrio, detalles de la Menorá, la mesa con los doce panes, el altar del incienso, el altar de los holocaustos con su rejilla, el kiyor, el Arca con la kaporet, las tablas, las cuatro capas de cubiertas, el velo, las columnas del atrio, el Kohen Gadol y el kohen con sus vestiduras, el Primer Templo y el esquema del Segundo Templo. Todo es seleccionable, con acercamiento y desplazamiento con el dedo o el ratón.

**Rigor.** Cada dato indica su fuente con una etiqueta: Torá, libros históricos, Brit Hadashá, tradición judía (Mishná), historia antigua (Flavio Josefo), arqueología o reconstrucción. Lo que el texto no describe (forma de los cuernos y del kiyor, figura de los querubines, techo de la tienda, interior de 30 × 10 codos, colores exactos) se señala en cada ficha como decisión de representación. No se inventan medidas: donde el texto no las da, se dice.

**Secciones.** Portada · Explorar el Mishkán (seis vistas y panel explicativo) · recorrido por los seis espacios (הֶחָצֵר, מִזְבַּח הָעֹלָה, כִּיּוֹר, אֹהֶל מוֹעֵד, הַקֹּדֶשׁ, קֹדֶשׁ הַקֳּדָשִׁים) · 46 fichas completas (hebreo con nikud, transliteración, audio con la voz del dispositivo, función, materiales, medidas con equivalencias estimadas en codo común y codo largo, partes, utensilios, contexto, representación, referencias, conceptos y elementos relacionados) · Beit Hamikdash (Mishkán, Beit Hamikdash, Primer y Segundo Templo, etapas históricas y días de Yahshúa) · planos con etiquetas, nombres hebreos, medidas, vista superior o en perspectiva y comparación a escala · comparador histórico de 12 elementos («sin equivalencia directa» cuando corresponde) · diccionario de 109 conceptos enlazados con su objeto y con el diccionario general · Hakehuná con las ocho prendas del Kohen Gadol y las cuatro del kohen · laboratorio de materiales y medidas · siete juegos con puntuación, explicaciones y récords (Construye el Mishkán, Identifica el objeto, Explora el Santuario, Memoria, Desafío del Kohen con 30 preguntas verificadas, Orden de los espacios y Materiales).

**Moreh.** Cada ficha tiene «Preguntar al Moreh» con siete preguntas (significado, dónde aparece, función, materiales, medidas, pronunciación y relaciones); el Moreh responde con los datos del museo, sus referencias y su fuente.

## 47. Versión 0.31.1: el museo con sus propios estilos y actualización sin mezclas

- **Causa del problema visto en el iPhone:** al abrir la app justo después de subir la versión 0.31.0, la versión anterior todavía controlaba el teléfono. El código nuevo del museo llegó por internet, pero la hoja de estilos salió de la copia guardada de la versión anterior, que no tenía los estilos del museo. El resultado fueron textos enormes dentro de los dibujos y tarjetas sin forma.
- **Estilos dentro del código del museo:** los estilos del museo ya no están en `css/diseno.css`. Su fuente es `herramientas/mishkan/museo.css` y viajan dentro de `js/mishkan.js`, incrustados con `python3 herramientas/mishkan/incrustar_css.py`. El código y su aspecto llegan siempre juntos.
- **Recarga automática al actualizar:** cuando se instala una versión nueva, la app se recarga sola una vez y conserva la pantalla en la que estaba. Así no mezcla archivos nuevos con copias guardadas. En lecturas, juegos y evaluaciones que llevan un rato abiertos no se recarga: solo avisa.
- **Mejoras para celular:**
  - el comparador histórico se lee como tarjetas;
  - las pestañas de los planos se ordenan en 2 × 2;
  - las leyendas de las vistas frontal, interior y Santísimo pasan debajo de la imagen, para no tapar los objetos.

## 48. Centro de investigación: Moreh avanzado, Laboratorio de raíces, Atlas y Cronología (versión 0.32.0)

Cuatro herramientas conectadas entre sí y con el contenido existente. No se rehízo nada: el Atlas usa el motor de mapas de Recorridos, el Laboratorio reutiliza el léxico, el índice de raíces BDB, el analizador y PEALIM, y el Moreh consulta el mismo índice de conocimiento ampliado.

**Moreh Gabriel avanzado** (`js/investigar.js`)
- «Investigar un tema» (`#investigar`): diez secciones (introducción, definición, palabras hebreas, referencias con su texto hebreo y español, contexto histórico, relación con otros pasajes, interpretaciones, evidencia histórica o arqueológica, conclusiones y preguntas).
- Cada dato lleva su tipo: texto bíblico, traducción, interpretación, tradición, evidencia histórica, evidencia arqueológica o hipótesis académica.
- Si falta información, la sección lo dice. Las conclusiones solo resumen los datos reunidos.
- Shiurim de 30, 60 y 90 minutos (`#shiur`), con nivel y opción de estudio para Shabat, y un cuestionario con corrección.
- Todo se guarda en el cuaderno.
- En la conversación responde a «Investiga: …», «Prepárame un shiur de 30 minutos sobre…» y a preguntas sobre tribus, regiones, acontecimientos, períodos, raíces y objetos del museo.
- El índice de conocimiento (`js/moreh-indice.js`) incluye ahora la cronología, el Atlas, el catálogo de raíces y el museo.
- No es un modelo de lenguaje: recupera y organiza contenido verificado.

**Laboratorio de raíces hebreas** (`#raices`, `js/raices.js`, `data/raices-lab.json`, `herramientas/raices/`)
- Buscador: hebreo con o sin nikud, transliteración, español, raíz o forma conjugada.
- Catálogo de 40 raíces con significado, campo semántico y nota lingüística.
  - Las familias se verifican contra el índice Brown-Driver-Briggs.
  - Las raíces homónimas se advierten.
  - Las palabras del hebreo posterior (קְדֻשָּׁה, כְּתִיבָה, שְׁמִירָה, דִּבּוּר, שְׁכִינָה) se marcan como «no aparece en el Tanaj».
- Ficha lingüística de cada palabra: con y sin nikud, transliteración, raíz, campo, categoría, género, apariciones y usos en distintos versículos.
- Binyanim con las formas documentadas en el Tanaj, contadas sobre todo el análisis morfológico: frecuencia y primera aparición. No se inventan formas.
- Nueve ejercicios con corrección.
- «Analizar palabra» en el lector:
  - desde la hoja del versículo;
  - al seleccionar una palabra hebrea, sin salir del pasaje.

**Atlas bíblico** (`#atlas`, en `js/recorridos.js`; `data/atlas.json`, `herramientas/atlas/`)
- Portada con el mapa como protagonista y 45 mapas temáticos en 8 categorías.
- Las doce tribus como zonas aproximadas seleccionables (sin fronteras inventadas). Cada ficha trae:
  - el nombre hebreo;
  - el territorio de Yehoshúa;
  - la bendición de Yaakov y la de Moshé, con su texto;
  - los datos históricos;
  - las ciudades identificadas por OpenBible a partir de los versículos de Yehoshúa 13–19.
- Ciudades de refugio y 48 lugares levíticos por familias.
- Regiones del Segundo Templo y del siglo I.
- Jerusalén en imagen satelital Sentinel-2 (EOX, Copernicus), con 14 lugares y su certeza. Necesita conexión; sin ella se muestra el relieve.
- 296 lugares nuevos con coordenadas, certeza, nombre hebreo (lema común a sus versículos, verificado por sus consonantes), referencias, lugares cercanos y foto de Wikimedia cuando existe.
- Mapas históricos externos (`#atlas-historicos`): colecciones de Wikimedia Commons consultadas desde el dispositivo, con visor con acercamiento.

**Cronología histórica** (`#cronologia`, `js/cronologia.js`, `data/cronologia.json`, `herramientas/cronologia/`)
- 16 períodos y 95 acontecimientos, con 218 referencias verificadas.
- Cinco grados de certeza: cronología del texto, debatida, aproximada, firme y tradición. Antes de la monarquía, la posición en la línea es esquemática.
- Línea de tiempo con acercamiento y desplazamiento horizontal.
- Filtros por imperio, libro y personaje.
- Fichas con contexto político y religioso, pasajes, parashiot, lugares del Atlas, recorridos, hallazgos, fuentes históricas y acontecimientos simultáneos.
- Comparación de dos períodos o acontecimientos.
- Progreso guardado.

**Recursos visuales externos** (`#recursos`, `js/recursos.js`)
- Las fotos y los mapas se consultan en la API pública de Wikimedia Commons: existencia, resolución, autor, fecha, licencia y fuente.
- Solo licencias libres. Se descartan imágenes generadas por IA, duplicadas o de baja resolución.
- Carga diferida, alternativa sin conexión y créditos accesibles en cada imagen.
- Verificación de enlaces y licencias desde el dispositivo, y una biblioteca personal de recursos.
- Los hallazgos de Arqueología muestran la foto del objeto, salvo los que tienen texto en arameo.

**Correcciones:** los resultados de la búsqueda en el mapa de Recorridos no abrían la ficha (error anterior); el panel del mapa no se leía bien en modo oscuro.
