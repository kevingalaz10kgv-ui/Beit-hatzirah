#!/usr/bin/env python3
"""Genera data/academia-plus.json: programa de 7 niveles, introducción, categorías de vocabulario y evaluaciones.
El contenido lingüístico de detalle vive en la biblioteca (data/biblioteca.json), el curso (data/aprender.json),
el léxico y PEALIM; aquí solo se organiza y se enlaza."""
import json, sys, os
APP = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vocab_src import CATS

INTRO = {
  't': 'Introducción al hebreo bíblico', 'he': 'מָבוֹא לָעִבְרִית הַמִּקְרָאִית',
  'secciones': [
    ['Una lengua semítica', 'El hebreo pertenece a la familia de las lenguas semíticas, como el árabe o el acadio. Es la lengua en que está escrita la mayor parte del Tanaj. En Beit Hatzirah se estudia el hebreo bíblico a partir del texto masorético.'],
    ['De derecha a izquierda', 'El hebreo se escribe y se lee de derecha a izquierda. Un libro hebreo comienza por lo que, para un lector de español, es la última página. Los números de los versículos y las palabras se siguen en ese mismo sentido.'],
    ['Un alfabeto de consonantes', 'El alef-bet tiene 22 letras y todas son consonantes. No hay mayúsculas ni minúsculas. Cinco letras (כ מ נ פ צ) tienen una forma distinta al final de la palabra: ך ם ן ף ץ. Algunas letras (א ה ו י) pueden además indicar una vocal: se las llama «madres de la lectura».'],
    ['Las vocales vinieron después', 'Durante siglos el texto se copió solo con consonantes. Entre los siglos VII y X, los masoretas de Tiberíades añadieron puntos y rayas (el nikud) para fijar la pronunciación tradicional, además de los signos de cantilación. Por eso una misma serie de consonantes puede leerse de varias maneras sin nikud.'],
    ['Dos escrituras', 'El texto bíblico que leemos usa la escritura «cuadrada», que los judíos adoptaron en la época del exilio y el regreso. Antes se usaba la escritura paleohebrea, que se conserva en inscripciones y en algunos manuscritos.'],
    ['La estructura de las palabras', 'La mayoría de las palabras se forma sobre una raíz de tres consonantes que lleva un significado básico. A la raíz se le añaden vocales según patrones fijos, y prefijos y sufijos. Por ejemplo, de la raíz ש־מ־ר («guardar») salen שָׁמַר «guardó» y מִשְׁמֶרֶת «guardia, encargo». En una sola palabra hebrea pueden ir juntos «y», «el», «en» y el sustantivo.'],
    ['Hebreo bíblico y hebreo moderno', 'El hebreo moderno se basa en el bíblico, pero cambió el sistema verbal, parte del vocabulario y la pronunciación. Las voces de los teléfonos hablan hebreo moderno: sirven para practicar, pero no reproducen la pronunciación antigua.'],
  ],
  'enlaces': [['El alef-bet', 'bib-g-alefbet'], ['La escritura paleohebrea', 'bib-l-paleo'], ['Hebreo bíblico y hebreo moderno', 'bib-g-biblico-moderno'], ['Los masoretas', 'bib-masoretas'], ['El sistema tiberiense', 'bib-tiberiense']],
  'preguntas': [
    ['¿En qué dirección se escribe el hebreo?', 'De derecha a izquierda', ['De izquierda a derecha', 'De arriba abajo', 'Depende del libro']],
    ['¿Cuántas letras tiene el alef-bet?', '22', ['27', '24', '20']],
    ['¿Qué son las letras del alef-bet?', 'Consonantes', ['Vocales', 'Sílabas', 'Mayúsculas y minúsculas']],
    ['¿Quiénes añadieron el nikud al texto bíblico?', 'Los masoretas', ['Moshé', 'Los escribas del Templo de Shlomó', 'Los primeros reyes de Israel']],
    ['¿Cuántas letras tienen forma final?', 'Cinco', ['Tres', 'Siete', 'Ninguna']],
    ['¿Sobre qué se construye la mayoría de las palabras hebreas?', 'Una raíz, casi siempre de tres consonantes', ['Una sílaba fija', 'Una vocal larga', 'Un prefijo obligatorio']],
  ],
}

# Programa: cada elemento es [etiqueta, ruta de la app, tipo]
P = [
 dict(n=1, t='Fundamentos del hebreo', he='יְסוֹדוֹת', desc='De cero a leer palabras con nikud.', examen='n1', unidades=[
   dict(id='n1u1', t='Introducción al hebreo bíblico', items=[['Lección: introducción', 'intro-hebreo', 'leccion'], ['El alef-bet', 'bib-g-alefbet', 'biblioteca'], ['La escritura paleohebrea', 'bib-l-paleo', 'biblioteca'], ['Hebreo bíblico y moderno', 'bib-g-biblico-moderno', 'biblioteca']]),
   dict(id='n1u2', t='Las 22 letras', items=[['Las 22 letras, una por una', 'letras-hebreas', 'leccion'], ['Curso: Álef a He', 'leccion-m1u1-l', 'curso'], ['Curso: Vav a Yod', 'leccion-m1u2-l', 'curso'], ['Curso: Kaf a Sámej', 'leccion-m1u3-l', 'curso'], ['Curso: Áyin a Resh', 'leccion-m1u4-l', 'curso'], ['Curso: Shin y Tav', 'leccion-m1u5-l', 'curso'], ['Letras parecidas', 'leccion-m1u6-l', 'curso'], ['Las cinco letras finales', 'leccion-m2u1-l', 'curso'], ['Escritura de letras', 'escritura', 'herramienta'], ['Desafío de las 22 letras', 'juego2-letras22', 'juego'], ['Escalera de letras', 'juego2-escalera', 'juego']]),
   dict(id='n1u3', t='Nikud: vocales y signos', items=[['Laboratorio de nikud (22 fichas)', 'bibcat-nikud', 'biblioteca'], ['Curso: sonidos a y e', 'leccion-m3u1-l', 'curso'], ['Curso: sonidos i, o y u', 'leccion-m3u2-l', 'curso'], ['Curso: shevá y vocales breves', 'leccion-m3u3-l', 'curso'], ['Curso: vocales con letras', 'leccion-m3u4-l', 'curso'], ['El daguesh', 'bib-g-daguesh', 'biblioteca'], ['Las letras begadkefat', 'bib-g-begadkefat', 'biblioteca'], ['El shvá', 'bib-g-shva', 'biblioteca'], ['Juego: coloca el nikud', 'juego-nikud', 'juego']]),
   dict(id='n1u4', t='Sílabas y lectura', items=[['Curso: primeras sílabas', 'leccion-m4u1-l', 'curso'], ['Curso: más sílabas', 'leccion-m4u2-l', 'curso'], ['Curso: primeras lecturas', 'leccion-m5u1-l', 'curso'], ['Curso: lee más palabras', 'leccion-m5u2-l', 'curso'], ['Lectura en voz alta', 'lectura-voz', 'herramienta'], ['Juego: ¿qué palabra escuchaste?', 'juego2-escuchaste', 'juego']])]),
 dict(n=2, t='Vocabulario bíblico', he='אוֹצַר מִלִּים', desc='Las palabras más frecuentes del Tanaj, por categorías.', examen='n2', unidades=[
   dict(id='n2u1', t='Biblioteca de vocabulario', items=[['Vocabulario por categorías', 'biblioteca-vocab', 'leccion'], ['Vocabulario por temas', 'vocab-temas', 'leccion'], ['Curso: primeras palabras I', 'leccion-m6u1-l', 'curso'], ['Curso: primeras palabras II', 'leccion-m6u2-l', 'curso']]),
   dict(id='n2u2', t='Memorizar y repasar', items=[['Repaso espaciado de palabras', 'repaso-palabras', 'herramienta'], ['Memoria hebrea', 'juego2-memoria', 'juego'], ['Une las parejas', 'juego2-parejas', 'juego'], ['Carrera de vocabulario', 'juego2-carrera', 'juego'], ['Bingo hebreo', 'juego2-bingo', 'juego'], ['Adivina la palabra', 'juego2-adivina', 'juego'], ['Traductor desafío', 'juego2-traductor', 'juego']])]),
 dict(n=3, t='Raíces hebreas', he='שָׁרָשִׁים', desc='Qué es una raíz, cómo reconocerla y sus familias de palabras.', examen='n3', unidades=[
   dict(id='n3u1', t='La raíz y sus patrones', items=[['Formación de palabras (patrones)', 'bib-g-mishkal', 'biblioteca'], ['Prefijos inseparables', 'bib-g-prefijos', 'biblioteca'], ['Sufijos pronominales', 'bib-g-sufijos', 'biblioteca'], ['Curso: familias de raíces I', 'leccion-m9u1-l', 'curso'], ['Curso: familias de raíces II', 'leccion-m9u2-l', 'curso']]),
   dict(id='n3u2', t='Explorador de raíces', items=[['Academia de raíces', 'raices-academia', 'leccion'], ['Diccionario de raíces', 'dicraices', 'herramienta'], ['Caza de raíces', 'juego2-caza', 'juego'], ['Juego: descubre la raíz', 'juego-raiz', 'juego']])]),
 dict(n=4, t='Gramática hebrea', he='דִּקְדּוּק', desc='Del sustantivo a la sintaxis, con ejercicios sobre palabras reales de la Torá.', examen='n4', unidades=[
   dict(id='n4u1', t='El sustantivo', items=[['Género y número', 'bib-g-genero-numero', 'biblioteca'], ['El número dual', 'bib-g-dual', 'biblioteca'], ['El estado constructo', 'bib-g-constructo', 'biblioteca'], ['Ejercicio: número', 'juego-gram-numero', 'ejercicio'], ['Ejercicio: género', 'juego-gram-genero', 'ejercicio'], ['Ejercicio: absoluto o constructo', 'juego-gram-estado', 'ejercicio']]),
   dict(id='n4u2', t='Artículo, prefijos y sufijos', items=[['El artículo definido', 'bib-g-articulo', 'biblioteca'], ['Prefijos inseparables', 'bib-g-prefijos', 'biblioteca'], ['Sufijos pronominales', 'bib-g-sufijos', 'biblioteca'], ['Cómo se expresa la posesión', 'bib-g-posesion', 'biblioteca'], ['Ejercicio: ¿lleva artículo?', 'juego-gram-articulo', 'ejercicio'], ['Ejercicio: el prefijo', 'juego-gram-prefijo', 'ejercicio'], ['Ejercicio: el posesivo', 'juego-gram-sufijo', 'ejercicio']]),
   dict(id='n4u3', t='Adjetivos, pronombres y partículas', items=[['El adjetivo y la concordancia', 'bib-g-adjetivo', 'biblioteca'], ['Los pronombres personales', 'bib-g-pronombres', 'biblioteca'], ['El marcador אֵת', 'bib-g-et', 'biblioteca'], ['Partículas negativas', 'bib-g-negacion', 'biblioteca'], ['Interrogativas y relativo', 'bib-g-interrogativas', 'biblioteca'], ['Ejercicio: clase de palabra', 'juego-gram-clase', 'ejercicio']]),
   dict(id='n4u4', t='La oración', items=[['La oración nominal', 'bib-g-oracion-nominal', 'biblioteca'], ['La oración verbal y el orden', 'bib-g-oracion-verbal', 'biblioteca'], ['Oraciones subordinadas', 'bib-g-subordinadas', 'biblioteca'], ['Partículas discursivas', 'bib-g-discursivas', 'biblioteca'], ['Construye oraciones', 'juego-ordena', 'juego'], ['Detective bíblico', 'juego2-detective', 'juego']])]),
 dict(n=5, t='PEALIM y verbos', he='פְּעָלִים', desc='Los siete binyanim, las formas verbales y la conjugación con datos reales.', examen='n5', unidades=[
   dict(id='n5u1', t='Los siete binyanim', items=[['Los siete binyanim', 'bib-g-binyanim', 'biblioteca'], ['Qal', 'bib-b-qal', 'biblioteca'], ['Nifal', 'bib-b-nifal', 'biblioteca'], ['Piel', 'bib-b-piel', 'biblioteca'], ['Pual', 'bib-b-pual', 'biblioteca'], ['Hifil', 'bib-b-hifil', 'biblioteca'], ['Hofal', 'bib-b-hofal', 'biblioteca'], ['Hitpael', 'bib-b-hitpael', 'biblioteca'], ['Academia de verbos', 'clase-binyanim', 'leccion'], ['Ejercicio: identifica el binyán', 'juego-gram-binyan', 'ejercicio']]),
   dict(id='n5u2', t='Formas y conjugación', items=[['Formas verbales: qatal, yiqtol…', 'bib-g-aspectos', 'biblioteca'], ['Persona, género y número', 'bib-g-personas', 'biblioteca'], ['La vav consecutiva', 'bib-g-vav-consecutiva', 'biblioteca'], ['Verbos débiles y especiales', 'bib-g-verbos-debiles', 'biblioteca'], ['PEALIM: tablas de conjugación', 'pealim', 'herramienta'], ['Laboratorio de conjugación', 'laboratorio', 'herramienta'], ['Ejercicio: forma verbal', 'juego-gram-tiempo', 'ejercicio'], ['Ejercicio: persona', 'juego-gram-persona', 'ejercicio'], ['Laboratorio de verbos (juego)', 'juego2-verbolab', 'juego']])]),
 dict(n=6, t='Comprensión de lectura', he='קְרִיאָה', desc='De palabras sueltas a pasajes completos del Tanaj.', examen='n6', unidades=[
   dict(id='n6u1', t='Frases y versículos', items=[['Curso: frases de Bereshit', 'leccion-m11u1-l', 'curso'], ['Curso: frases de los patriarcas', 'leccion-m11u2-l', 'curso'], ['Curso: Bereshit 1:1', 'leccion-m12u1-l', 'curso'], ['Curso: el Shemá', 'leccion-m13u1-l', 'curso'], ['Curso: la bendición sacerdotal', 'leccion-m13u2-l', 'curso'], ['Completa el versículo', 'juego-versiculo', 'juego']]),
   dict(id='n6u2', t='Lectura guiada', items=[['Explora la Torá', 'explora-tora', 'leccion'], ['Lectura en voz alta', 'lectura-voz', 'herramienta'], ['Detective bíblico', 'juego2-detective', 'juego']])]),
 dict(n=7, t='Hebreo bíblico avanzado', he='עִבְרִית מִקְרָאִית מִתְקַדֶּמֶת', desc='Análisis morfológico y sintáctico, poesía y formas literarias.', examen='n7', unidades=[
   dict(id='n7u1', t='Análisis', items=[['Analizador de formas', 'analizador', 'herramienta'], ['Curso: el verbo narrativo', 'leccion-m14u1-l', 'curso'], ['Curso: reconoce el binyán', 'leccion-m14u2-l', 'curso'], ['Curso: verbos débiles', 'leccion-m15u1-l', 'curso'], ['Curso: Devarim 6:5', 'leccion-m15u2-l', 'curso'], ['Ketiv y qere', 'bib-g-ketiv-qere', 'biblioteca'], ['Formas pausales', 'bib-pausa', 'biblioteca']]),
   dict(id='n7u2', t='Poesía y formas literarias', items=[['Paralelismo sinónimo', 'bib-p-sinonimo', 'biblioteca'], ['Paralelismo antitético', 'bib-p-antitetico', 'biblioteca'], ['Paralelismo sintético', 'bib-p-sintetico', 'biblioteca'], ['Paralelismo escalonado', 'bib-p-escalonado', 'biblioteca'], ['Quiasmo', 'bib-p-quiasmo', 'biblioteca'], ['Acrósticos', 'bib-p-acrostico', 'biblioteca'], ['Juegos de palabras', 'bib-p-juego', 'biblioteca'], ['Análisis del Salmo 1', 'bib-p-salmo1', 'biblioteca']]),
   dict(id='n7u3', t='Expresiones y vocabulario especializado', items=[['Expresiones bíblicas', 'bibcat-expresiones', 'biblioteca'], ['Diferencias de significado', 'bibcat-semantica', 'biblioteca'], ['Supera al Moreh', 'juego2-supera', 'juego']])]),
]
# Evaluaciones: [título, descripción, generadores, dificultad]
EX = {
  'u-letras': ['Examen de letras', 'Las 22 letras, las parecidas y las formas finales', ['letra', 'letra', 'letra', 'construye'], 2],
  'u-nikud': ['Examen de nikud', 'Vocalización correcta de palabras bíblicas', ['nikud'], 2],
  'u-vocab': ['Examen de vocabulario', 'Significado, traducción y detección de errores', ['significa', 'une', 'error', 'significa'], 2],
  'u-raices': ['Examen de raíces', 'Identificar la raíz y su familia', ['raiz', 'moreh'], 2],
  'u-gramatica': ['Examen de gramática', 'Número, género, estado, artículo, prefijos y posesivos en palabras reales', ['gram-numero', 'gram-genero', 'gram-estado', 'gram-articulo', 'gram-prefijo', 'gram-sufijo', 'gram-clase'], 2],
  'u-verbos': ['Examen de verbos', 'Binyán, forma verbal, persona y conjugación', ['gram-binyan', 'gram-tiempo', 'gram-persona', 'conjuga'], 2],
  'u-lectura': ['Comprensión de lectura', 'Versículos de la Torá y expresiones', ['versiculo', 'ordena', 'versiculo', 'gram-clase'], 2],
  'n1': ['Nivel 1 · Fundamentos', 'Examen general del nivel 1', ['letra', 'nikud', 'letra', 'construye', 'significa'], 1],
  'n2': ['Nivel 2 · Vocabulario', 'Examen general del nivel 2', ['significa', 'une', 'error', 'significa'], 2],
  'n3': ['Nivel 3 · Raíces', 'Examen general del nivel 3', ['raiz', 'moreh', 'raiz'], 2],
  'n4': ['Nivel 4 · Gramática', 'Examen general del nivel 4', ['gram-numero', 'gram-genero', 'gram-estado', 'gram-articulo', 'gram-prefijo', 'gram-sufijo', 'gram-clase'], 3],
  'n5': ['Nivel 5 · Verbos', 'Examen general del nivel 5', ['gram-binyan', 'gram-tiempo', 'gram-persona', 'conjuga'], 3],
  'n6': ['Nivel 6 · Lectura', 'Examen general del nivel 6', ['versiculo', 'ordena', 'gram-clase', 'versiculo'], 3],
  'n7': ['Nivel 7 · Avanzado', 'Examen general del nivel 7', ['gram-binyan', 'gram-tiempo', 'analisis', 'gramatica', 'raiz'], 3],
}
L = json.load(open(APP + '/data/lexico.json'))
vocab = []
for cid, t, he, ks in CATS:
    ok = [str(k) for k in ks if str(k) in L and L[str(k)][3]]
    vocab.append(dict(id=cid, t=t, he=he, ks=ok))
out = dict(v=1, intro=INTRO, programa=P, examenes=EX, vocab=vocab, preguntas=[], lecciones=[])
json.dump(out, open(APP + '/data/academia-plus.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('niveles', len(P), 'unidades', sum(len(n['unidades']) for n in P), 'elementos', sum(len(u['items']) for n in P for u in n['unidades']), 'categorías', len(vocab), 'palabras', sum(len(v['ks']) for v in vocab), 'exámenes', len(EX))
